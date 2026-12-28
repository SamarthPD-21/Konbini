import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar, { FLOATING_BAR_SPACE } from '@/components/FloatingCartBar';
import KatanaSlash from '@/components/KatanaSlash';
import SakuraPetals from '@/components/SakuraPetals';
import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { friendlyError, missingConfigMessage, supabase } from '../../../utils/supabase';

// On web the custom tab bar floats over the bottom (~76px); native tabs already inset the screen.
const TAB_BAR_CLEARANCE = Platform.OS === 'web' ? 84 : 12;

// Shape of a row as it arrives from the database (id is a bigint number).
type CategoryRow = {
  id: number;
  name: string;
  image: string | null;
  kanji: string | null;
};

// Normalise a database row into the app's Category (string id for routing).
const toCategory = (row: CategoryRow): Category => ({
  id: String(row.id),
  name: row.name,
  image: row.image ?? '',
  kanji: row.kanji ?? '店',
});

// Noren curtain flaps hanging under the shop sign.
const NOREN = ['コ', 'ン', 'ビ', 'ニ'];

export default function HomeScreen() {
  // Controlled search: the TextInput always shows whatever is in this state.
  const [searchQuery, setSearchQuery] = useState('');
  // Bumping this number replays the katana slash across the sign.
  const [slashKey, setSlashKey] = useState(0);
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();
  const { totalItems } = useCart();

  // Live shelves from Supabase. A missing client is reported immediately instead of crashing.
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(supabase !== null);
  const [error, setError] = useState(supabase ? '' : missingConfigMessage);
  const [refreshing, setRefreshing] = useState(false);
  // Bumping this re-runs the fetch (Retry button and pull-to-refresh).
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    // Ignore a response that arrives after this effect was cleaned up (unmount or a newer fetch).
    let active = true;

    const load = async () => {
      try {
        const { data, error: requestError } = await client
          .from('category')
          .select('id, name, image, kanji')
          .order('id');
        if (!active) return;
        if (requestError) {
          setError(friendlyError(requestError.message));
        } else {
          setCategoryList(((data ?? []) as CategoryRow[]).map(toCategory));
          setError('');
        }
      } catch {
        if (active) setError('Network request failed. Check your connection and try again.');
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  };

  const refresh = () => {
    if (!supabase) return;
    setRefreshing(true);
    setReloadKey((k) => k + 1);
  };

  // Every shelf opens the same dynamic screen; only the id param changes.
  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* SHOP SIGN HEADER */}
      <View style={styles.header}>
        <SakuraPetals fall={200} />
        <View style={styles.topRow}>
          <Pressable
            style={styles.brandBlock}
            onPress={() => setSlashKey((k) => k + 1)}
            accessibilityRole="button"
            accessibilityLabel="Konbini Campus. Tap for a katana slash">
            <Text style={styles.brandJp}>コンビニ・キャンパス</Text>
            <Text style={styles.brand}>KONBINI CAMPUS</Text>
            <Text style={styles.tagline}>Ready for your next class, senpai</Text>
            <KatanaSlash playKey={slashKey} delay={slashKey === 0 ? 2300 : 0} />
          </Pressable>

          <View style={styles.openBadge}>
            <Text style={styles.openKanji}>営業中</Text>
            <Text style={styles.openText}>OPEN</Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationPin}>📍</Text>
          <View style={styles.locationDetails}>
            <Text style={styles.locationTitle}>Hostel Gate Konbini</Text>
            <Text style={styles.locationSub}>Main Campus · Open 7 AM – 2 AM</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.accountButton, pressed && styles.accountPressed]}
            onPress={() => router.push('/profile')}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Account">
            <Text style={styles.accountKanji}>会員</Text>
            <Text style={styles.accountText}>Account</Text>
          </Pressable>
        </View>
      </View>

      {/* NOREN CURTAIN */}
      <View style={styles.norenRow}>
        {NOREN.map((letter) => (
          <View key={letter} style={styles.norenFlap}>
            <Text style={styles.norenText}>{letter}</Text>
          </View>
        ))}
      </View>

      {/* SEARCH */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search onigiri, gel pens, matcha..."
            placeholderTextColor={K.muted}
            accessibilityLabel="Search the konbini"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        {trimmedQuery.length > 0 && (
          <Text style={styles.searchPreview}>
            探索中 · Searching for: <Text style={styles.searchTerm}>{trimmedQuery}</Text>
          </Text>
        )}
      </View>

      {/* MAIN CONTENT */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          // Reserve room for the floating bar so it never covers the last shelf.
          totalItems > 0 && { paddingBottom: 120 + FLOATING_BAR_SPACE },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={K.vermilion} />
        }>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionKanji}>棚</Text>
        </View>
        <Text style={styles.sectionIntro}>
          Every shelf of your campus konbini in one place: bento and snacks for the
          lecture marathon, stationery for exam week, study gear, cold drinks and the
          little dorm essentials you always forget to pack.
        </Text>

        {loading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator color={K.vermilion} />
            <Text style={styles.stateText}>Opening the shelves…</Text>
          </View>
        ) : error ? (
          <View style={[styles.stateBox, styles.errorBox]}>
            <Text style={styles.stateKanji}>錯誤</Text>
            <Text style={styles.stateTitle}>Couldn&apos;t load the shelves</Text>
            <Text style={styles.stateText}>{error}</Text>
            {supabase && (
              <Pressable style={styles.retryButton} onPress={retry} accessibilityRole="button">
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            )}
          </View>
        ) : categoryList.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateKanji}>空</Text>
            <Text style={styles.stateTitle}>No shelves yet</Text>
            <Text style={styles.stateText}>The konbini is still being stocked. Pull down to refresh.</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {categoryList.map((category) => (
              <View key={category.id} style={styles.gridItem}>
                <CategoryCard category={category} onPress={handleCategoryPress} />
              </View>
            ))}
          </View>
        )}

        <View style={styles.noticeCard}>
          <Text style={styles.noticeLabel}>本日のお知らせ · TODAY&apos;S NOTICE</Text>
          <Text style={styles.noticeText}>
            Fresh onigiri restocked before the 9 AM lecture rush. Exam-week stationery
            shelf is now open, senpai!
          </Text>
        </View>
      </ScrollView>
      <FloatingCartBar bottom={TAB_BAR_CLEARANCE} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: K.sumi,
  },

  // SHOP SIGN HEADER
  header: {
    backgroundColor: K.sumi,
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandBlock: {
    flex: 1,
  },
  brandJp: {
    color: K.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
  },
  brand: {
    color: K.paper,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 2,
  },
  tagline: {
    color: K.cream,
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 4,
  },
  accountButton: {
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: K.gold,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 8,
  },
  accountPressed: {
    backgroundColor: 'rgba(227,180,72,0.18)',
  },
  accountKanji: {
    color: K.gold,
    fontSize: 14,
    fontWeight: '900',
  },
  accountText: {
    color: K.paper,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  openBadge: {
    backgroundColor: K.vermilion,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: K.gold,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    marginLeft: 12,
  },
  openKanji: {
    color: K.paper,
    fontSize: 14,
    fontWeight: '900',
  },
  openText: {
    color: K.gold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    backgroundColor: K.sumiSoft,
    borderRadius: 12,
    padding: 10,
  },
  locationPin: {
    fontSize: 20,
    marginRight: 10,
  },
  locationDetails: {
    flex: 1,
  },
  locationTitle: {
    color: K.paper,
    fontSize: 15,
    fontWeight: '700',
  },
  locationSub: {
    color: K.cream,
    fontSize: 12,
    marginTop: 2,
  },

  // NOREN CURTAIN
  norenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: K.washi,
    paddingHorizontal: 16,
    gap: 6,
  },
  norenFlap: {
    flex: 1,
    backgroundColor: K.vermilion,
    paddingVertical: 8,
    alignItems: 'center',
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  norenText: {
    color: K.paper,
    fontSize: 16,
    fontWeight: '900',
  },

  // SEARCH
  searchSection: {
    backgroundColor: K.washi,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.paper,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: K.ink,
    paddingVertical: 0,
  },
  clearButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: K.sumi,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  clearText: {
    color: K.paper,
    fontSize: 12,
    fontWeight: '900',
  },
  searchPreview: {
    fontSize: 13,
    color: K.muted,
    marginTop: 10,
  },
  searchTerm: {
    color: K.vermilion,
    fontWeight: '800',
  },

  // MAIN CONTENT
  scroll: {
    flex: 1,
    backgroundColor: K.washi,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 120,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: K.ink,
  },
  sectionKanji: {
    fontSize: 22,
    fontWeight: '900',
    color: K.vermilion,
  },
  sectionIntro: {
    fontSize: 14,
    lineHeight: 21,
    color: K.muted,
    marginTop: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginTop: 16,
  },
  gridItem: {
    width: '50%',
    padding: 6,
  },
  stateBox: {
    alignItems: 'center',
    backgroundColor: K.paper,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    gap: 6,
  },
  errorBox: {
    borderColor: K.vermilion,
  },
  stateKanji: {
    fontSize: 36,
    fontWeight: '900',
    color: K.vermilion,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: K.ink,
  },
  stateText: {
    fontSize: 13,
    lineHeight: 19,
    color: K.muted,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 8,
    backgroundColor: K.vermilion,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    color: K.paper,
    fontWeight: '800',
  },
  noticeCard: {
    marginTop: 20,
    backgroundColor: K.paper,
    borderLeftWidth: 4,
    borderLeftColor: K.vermilion,
    borderRadius: 12,
    padding: 14,
  },
  noticeLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: K.vermilion,
    letterSpacing: 1,
  },
  noticeText: {
    fontSize: 14,
    lineHeight: 20,
    color: K.ink,
    marginTop: 6,
  },
});
