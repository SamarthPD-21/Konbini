import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { K } from '@/constants/konbini';
import { categories } from '@/data/categories';

export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  // find returns the single matching shelf, or undefined for an unknown id.
  const category = categories.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.center}>
          <Text style={styles.kanji}>{category.kanji}</Text>
          <Text style={styles.heading}>{category.name}</Text>
          <Text style={styles.meta}>Shelf #{category.id}</Text>
          <Text style={styles.body}>
            Products are being stacked onto this shelf. They arrive in the next update, senpai!
          </Text>
        </View>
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
