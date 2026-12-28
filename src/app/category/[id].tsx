import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import FloatingCartBar, { FLOATING_BAR_SPACE } from '@/components/FloatingCartBar';
import KatanaSlash from '@/components/KatanaSlash';
import ProductCard from '@/components/ProductCard';
import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { friendlyError, missingConfigMessage, supabase } from '../../../utils/supabase';

// Rows exactly as the database returns them (bigint ids are numbers, numeric may arrive as text).
type CategoryRow = { id: number; name: string; image: string | null; kanji: string | null };
type ProductRow = {
  id: number;
  name: string;
  image: string | null;
  category_id: number;
  quantity: string;
  price: number | string;
};

const toCategory = (row: CategoryRow): Category => ({
  id: String(row.id),
  name: row.name,
  image: row.image ?? '',
  kanji: row.kanji ?? '店',
});

const toProduct = (row: ProductRow): Product => ({
  id: String(row.id),
  name: row.name,
  image: row.image ?? '',
  category_id: String(row.category_id),
  quantity: row.quantity,
  price: Number(row.price),
});

// One fetch result, tagged with the request it answers so a stale result is never shown.
type LoadResult = {
  requestKey: string;
  error: string;
  category: Category | null;
  products: Product[];
};

// A grid cell is a real product or a layout-only spacer that fills the last odd row.
type GridCell = { key: string; product: Product | null };

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { totalItems } = useCart();

  // Ids are bigints; anything else cannot exist, so it skips the request and shows "not found".
  const validId = typeof id === 'string' && /^\d+$/.test(id);

  const [result, setResult] = useState<LoadResult | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${id}#${reloadKey}`;

  // Re-runs whenever the route id changes (or Retry is pressed).
  useEffect(() => {
    const client = supabase;
    if (!client || !validId) return;
    let active = true;
    const thisRequest = `${id}#${reloadKey}`;

    const load = async () => {
      try {
        // Two independent queries, sent together. Both are filtered on the server with eq().
        const [categoryRes, productRes] = await Promise.all([
          client.from('category').select('id, name, image, kanji').eq('id', id).maybeSingle(),
          client
            .from('products')
            .select('id, name, image, category_id, quantity, price')
            .eq('category_id', id)
            .order('price'),
        ]);
        if (!active) return;
        const requestError = categoryRes.error ?? productRes.error;
        setResult({
          requestKey: thisRequest,
          error: requestError ? friendlyError(requestError.message) : '',
          category: categoryRes.data ? toCategory(categoryRes.data as CategoryRow) : null,
          products: ((productRes.data ?? []) as ProductRow[]).map(toProduct),
        });
      } catch {
        if (!active) return;
        setResult({
          requestKey: thisRequest,
          error: friendlyError('network'),
          category: null,
          products: [],
        });
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [id, validId, reloadKey]);

  // Only trust a result that answers the current id + attempt; anything older counts as still loading.
  const current = result?.requestKey === requestKey ? result : null;
  const category = current?.category ?? null;
  const categoryProducts = current?.products ?? [];


  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Pad the UI list (never the data) so an odd last card keeps its half width.
  const gridCells: GridCell[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));
  if (gridCells.length % 2 === 1) gridCells.push({ key: 'spacer', product: null });

  const notFound = (
    <View style={styles.center}>
      <Text style={styles.kanji}>迷子</Text>
      <Text style={styles.heading}>Category not found</Text>
      <Text style={styles.body}>
        No shelf exists with ID &quot;{id ?? 'unknown'}&quot;. Even the konbini cat is lost.
      </Text>
      <Pressable style={styles.button} onPress={goBack} accessibilityRole="button">
        <Text style={styles.buttonText}>Back to the store</Text>
      </Pressable>
    </View>
  );

  let body;
  if (!supabase) {
    body = (
      <View style={styles.center}>
        <Text style={styles.kanji}>錯誤</Text>
        <Text style={styles.heading}>Not configured</Text>
        <Text style={styles.body}>{missingConfigMessage}</Text>
      </View>
    );
  } else if (!validId) {
    body = notFound;
  } else if (!current) {
    body = (
      <View style={styles.center}>
        <ActivityIndicator color={K.vermilion} size="large" />
        <Text style={styles.body}>Stocking the shelf…</Text>
      </View>
    );
  } else if (current.error) {
    body = (
      <View style={styles.center}>
        <Text style={styles.kanji}>錯誤</Text>
        <Text style={styles.heading}>Couldn&apos;t load this shelf</Text>
        <Text style={styles.body}>{current.error}</Text>
        <Pressable
          style={styles.button}
          onPress={() => setReloadKey((k) => k + 1)}
          accessibilityRole="button">
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  } else if (!category) {
    body = notFound;
  } else {
    body = (
      <FlatList
        data={gridCells}
        keyExtractor={(cell) => cell.key}
        numColumns={2}
        renderItem={({ item }) => (
          <View style={styles.gridItem}>
            {item.product && <ProductCard product={item.product} />}
          </View>
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.listContent,
          totalItems > 0 && { paddingBottom: 32 + FLOATING_BAR_SPACE },
        ]}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.headerKanji}>{category.kanji}</Text>
            <View style={styles.headerText}>
              <Text style={styles.listTitle}>{category.name}</Text>
              <Text style={styles.meta}>
                {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} on this
                shelf
              </Text>
            </View>
            <KatanaSlash playKey={0} delay={250} angle="-4deg" />
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyKanji}>空</Text>
            <Text style={styles.emptyTitle}>This shelf is empty… for now</Text>
            <Text style={styles.body}>
              {category.name} is a real shelf, but nothing is stocked yet. Check back soon, senpai!
            </Text>
          </View>
        }
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      {body}
      <FloatingCartBar bottom={12 + insets.bottom} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: K.washi,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 6,
  },
  headerKanji: {
    fontSize: 30,
    fontWeight: '900',
    color: K.paper,
    backgroundColor: K.vermilion,
    borderRadius: 12,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  listTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: K.ink,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  // Each cell (product or spacer) takes half the row.
  gridItem: {
    width: '48.5%',
  },
  emptyBox: {
    alignItems: 'center',
    backgroundColor: K.paper,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: K.border,
    borderRadius: 16,
    padding: 24,
    marginTop: 8,
  },
  emptyKanji: {
    fontSize: 48,
    fontWeight: '900',
    color: K.gold,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: K.ink,
    marginTop: 4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  kanji: {
    fontSize: 56,
    fontWeight: '900',
    color: K.vermilion,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: K.ink,
    marginTop: 8,
    textAlign: 'center',
  },
  meta: {
    fontSize: 12,
    fontWeight: '700',
    color: K.muted,
    letterSpacing: 1,
    marginTop: 4,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: K.muted,
    textAlign: 'center',
    marginTop: 12,
  },
  button: {
    marginTop: 20,
    backgroundColor: K.vermilion,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  buttonText: {
    color: K.paper,
    fontWeight: '800',
  },
});
