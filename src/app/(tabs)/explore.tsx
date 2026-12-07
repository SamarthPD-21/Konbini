import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { K } from '@/constants/konbini';

type GlossaryEntry = {
  word: string;
  jp: string;
  meaning: string;
};

const GLOSSARY: GlossaryEntry[] = [
  { word: 'Konbini', jp: 'コンビニ', meaning: 'Corner convenience store: snacks, stationery, daily needs.' },
  { word: 'Senpai', jp: '先輩', meaning: 'Senior student. Here, that means you.' },
  { word: 'Bento', jp: '弁当', meaning: 'Packed boxed meal, perfect between lectures.' },
  { word: 'Gakuen', jp: '学園', meaning: 'School or academy, i.e. your campus.' },
  { word: 'Noren', jp: '暖簾', meaning: 'Fabric curtain hung at a shop entrance.' },
];

const HOURS = [
  { label: 'Weekdays', value: '7 AM – 2 AM' },
  { label: 'Weekends', value: '9 AM – 2 AM' },
  { label: 'Exam week', value: 'Open 24h 🌙' },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>案内 · STORE GUIDE</Text>
        <Text style={styles.title}>Explore the Konbini</Text>
        <Text style={styles.intro}>
          Konbini Campus is your hostel-gate corner store in an app. Browse every shelf, peek at
          prices and plan your next snack run before class.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🕰️ Store hours</Text>
          {HOURS.map((row) => (
            <View key={row.label} style={styles.hoursRow}>
              <Text style={styles.hoursLabel}>{row.label}</Text>
              <Text style={styles.hoursValue}>{row.value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>🗺️ How to browse</Text>
          <Text style={styles.step}>1. Pick a shelf on Home</Text>
          <Text style={styles.step}>2. Scroll that shelf&apos;s products</Text>
          <Text style={styles.step}>3. Tap ADD to reserve a spot in the (coming soon) cart</Text>
        </View>

        <Text style={styles.sectionTitle}>言葉 · Konbini glossary</Text>
        {GLOSSARY.map((entry) => (
          <View key={entry.word} style={styles.glossaryRow}>
            <View style={styles.glossaryBadge}>
              <Text style={styles.glossaryJp}>{entry.jp}</Text>
            </View>
            <View style={styles.glossaryText}>
              <Text style={styles.glossaryWord}>{entry.word}</Text>
              <Text style={styles.glossaryMeaning}>{entry.meaning}</Text>
            </View>
          </View>
        ))}

        <Text style={styles.footer}>Konbini Campus · Samarth Deshpande · 24BCS10331</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: K.washi,
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  kicker: {
    color: K.vermilion,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: K.ink,
    marginTop: 4,
  },
  intro: {
    fontSize: 14,
    lineHeight: 21,
    color: K.muted,
    marginTop: 8,
  },
  card: {
    backgroundColor: K.paper,
    borderWidth: 1.5,
    borderColor: K.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: K.ink,
    marginBottom: 8,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: K.border,
  },
  hoursLabel: {
    fontSize: 14,
    color: K.muted,
  },
  hoursValue: {
    fontSize: 14,
    fontWeight: '700',
    color: K.ink,
  },
  step: {
    fontSize: 14,
    lineHeight: 22,
    color: K.ink,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: K.ink,
    marginTop: 24,
    marginBottom: 8,
  },
  glossaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
  },
  glossaryBadge: {
    backgroundColor: K.sumi,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 76,
    alignItems: 'center',
    marginRight: 12,
  },
  glossaryJp: {
    color: K.gold,
    fontSize: 15,
    fontWeight: '900',
  },
  glossaryText: {
    flex: 1,
  },
  glossaryWord: {
    fontSize: 15,
    fontWeight: '800',
    color: K.ink,
  },
  glossaryMeaning: {
    fontSize: 13,
    color: K.muted,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: K.muted,
    marginTop: 28,
  },
});
