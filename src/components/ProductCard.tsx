import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  // Remote images can fail on a flaky network; fall back to a 品 (goods) tile.
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = product.image.length > 0 && !imageFailed;

  return (
    <View style={styles.card}>
      <View style={styles.imageBox}>
        {showImage ? (
          <Image
            source={{ uri: product.image }}
            onError={() => setImageFailed(true)}
            style={styles.image}
            resizeMode="cover"
            accessibilityLabel={product.name}
          />
        ) : (
          <View style={styles.fallback}>
            <Text style={styles.fallbackText}>品</Text>
          </View>
        )}
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity}>{product.quantity}</Text>

      <View style={styles.bottomRow}>
        <Text style={styles.price}>₹{product.price}</Text>
        <Pressable
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
          onPress={() => onAdd(product)}
          accessibilityRole="button"
          accessibilityLabel={`Add ${product.name} to cart`}>
          {({ pressed }) => (
            <Text style={[styles.addText, pressed && styles.addTextPressed]}>ADD</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: K.paper,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: K.border,
    padding: 10,
  },
  imageBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: K.cream,
    marginBottom: 10,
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
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: K.ink,
    minHeight: 38,
  },
  quantity: {
    fontSize: 12,
    color: K.muted,
    marginTop: 2,
    marginBottom: 10,
  },
  bottomRow: {
    marginTop: 'auto',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 16,
    fontWeight: '900',
    color: K.ink,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: K.vermilion,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  addButtonPressed: {
    backgroundColor: K.vermilion,
  },
  addText: {
    fontSize: 12,
    fontWeight: '900',
    color: K.vermilion,
    letterSpacing: 1,
  },
  addTextPressed: {
    color: K.paper,
  },
});
