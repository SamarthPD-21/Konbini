import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';
import { artwork } from '@/data/artwork';
import type { Category } from '@/data/categories';

type CategoryCardProps = {
  category: Category;
  onPress: (category: Category) => void;
};

export default function CategoryCard({ category, onPress }: CategoryCardProps) {
  const source = artwork[category.image];

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`Browse ${category.name}`}>
      <View style={styles.imageBox}>
        {source ? (
          <Image source={source} style={styles.image} resizeMode="cover" />
        ) : (
          // Fallback tile if an illustration is missing.
          <View style={styles.fallback}>
            <Text style={styles.fallbackText}>{category.kanji}</Text>
          </View>
        )}
      </View>

      <View style={styles.labelRow}>
        <Text style={styles.name} numberOfLines={2}>
          {category.name}
        </Text>
        <Text style={styles.arrow}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: K.paper,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: K.border,
    padding: 8,
  },
  cardPressed: {
    borderColor: K.vermilion,
    transform: [{ scale: 0.97 }],
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: K.cream,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    fontSize: 36,
    fontWeight: '900',
    color: K.vermilion,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  name: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: K.ink,
  },
  arrow: {
    fontSize: 22,
    fontWeight: '900',
    color: K.vermilion,
    marginLeft: 4,
  },
});
