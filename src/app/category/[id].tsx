import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { K } from '@/constants/konbini';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // find returns the single matching shelf, or undefined for an unknown id.
  const category = categories.find((item) => item.id === id);
  // filter returns every product that lives on this shelf (possibly none).
  const categoryProducts = products.filter((product) => product.categoryId === id);

  // Placeholder only: there is no cart state yet.
  const handleAdd = (product: Product) => {
    Alert.alert('カート · Cart coming soon', `${product.name} will be addable to your cart soon, senpai!`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <ScrollView contentContainerStyle={styles.listContent}>
          <View style={styles.listHeader}>
            <Text style={styles.headerKanji}>{category.kanji}</Text>
            <View style={styles.headerText}>
              <Text style={styles.listTitle}>{category.name}</Text>
              <Text style={styles.meta}>{categoryProducts.length} items on this shelf</Text>
            </View>
          </View>

          <View style={styles.grid}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.gridItem}>
                <ProductCard product={product} onAdd={handleAdd} />
              </View>
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.center}>
          <Text style={styles.kanji}>迷子</Text>
          <Text style={styles.heading}>Category not found</Text>
          <Text style={styles.body}>
            No shelf exists with ID &quot;{id ?? 'unknown'}&quot;. Even the konbini cat is lost.
          </Text>
          <Pressable style={styles.button} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityRole="button">
            <Text style={styles.buttonText}>Back to the store</Text>
          </Pressable>
        </View>
      )}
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  gridItem: {
    width: '50%',
    padding: 6,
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
