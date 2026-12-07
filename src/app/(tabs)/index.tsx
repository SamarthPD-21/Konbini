import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import KatanaSlash from '@/components/KatanaSlash';
import SakuraPetals from '@/components/SakuraPetals';
import { K } from '@/constants/konbini';
import { categories, type Category } from '@/data/categories';

// Noren curtain flaps hanging under the shop sign.
const NOREN = ['コ', 'ン', 'ビ', 'ニ'];

export default function HomeScreen() {
  // Controlled search: the TextInput always shows whatever is in this state.
  const [searchQuery, setSearchQuery] = useState('');
  // Bumping this number replays the katana slash across the sign.
  const [slashKey, setSlashKey] = useState(0);
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();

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
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionKanji}>棚</Text>
        </View>
        <Text style={styles.sectionIntro}>
          Every shelf of your campus konbini in one place: bento and snacks for the
          lecture marathon, stationery for exam week, study gear, cold drinks and the
          little dorm essentials you always forget to pack.
        </Text>

        <View style={styles.grid}>
          {categories.map((category) => (
            <View key={category.id} style={styles.gridItem}>
              <CategoryCard category={category} onPress={handleCategoryPress} />
            </View>
          ))}
        </View>

        <View style={styles.noticeCard}>
          <Text style={styles.noticeLabel}>本日のお知らせ · TODAY&apos;S NOTICE</Text>
          <Text style={styles.noticeText}>
            Fresh onigiri restocked before the 9 AM lecture rush. Exam-week stationery
            shelf is now open, senpai!
          </Text>
        </View>
      </ScrollView>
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
