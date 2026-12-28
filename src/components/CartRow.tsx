import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';
import { formatRupees } from '@/context/cart-ops';
import type { CartItem } from '@/types/cart';

type CartRowProps = {
  item: CartItem;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
};

// Presentational only: every change goes through the provider callbacks it receives.
export default function CartRow({ item, onIncrease, onDecrease, onRemove }: CartRowProps) {
  const { product, count } = item;
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.row}>
      {product.image && !imageFailed ? (
        <Image
          source={{ uri: product.image }}
          onError={() => setImageFailed(true)}
          style={styles.image}
          accessibilityLabel={product.name}
        />
      ) : (
        <View style={[styles.image, styles.fallback]}>
          <Text style={styles.fallbackText}>品</Text>
        </View>
      )}

      <View style={styles.info}>
        <View style={styles.topLine}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Pressable
            onPress={onRemove}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}>
            <Text style={styles.remove}>✕</Text>
          </Pressable>
        </View>
        {/* Pack size (from the database) vs. how many the shopper picked (count). */}
        <Text style={styles.meta}>
          {product.quantity} · {formatRupees(product.price)} each
        </Text>

        <View style={styles.bottomLine}>
          <View style={styles.stepper}>
            <Pressable
              style={styles.stepButton}
              onPress={onDecrease}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Decrease ${product.name} quantity`}>
              <Text style={styles.stepText}>−</Text>
            </Pressable>
            <Text style={styles.count} accessibilityLabel={`${count} ${product.name} in cart`}>
              {count}
            </Text>
            <Pressable
              style={styles.stepButton}
              onPress={onIncrease}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Increase ${product.name} quantity`}>
              <Text style={styles.stepText}>+</Text>
            </Pressable>
          </View>
          <Text
            style={styles.lineTotal}
            accessibilityLabel={`Line total ${formatRupees(product.price * count)}`}>
            {formatRupees(product.price * count)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: K.paper,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: K.border,
    padding: 10,
    marginBottom: 12,
  },
  image: {
    width: 84,
    height: 84,
    borderRadius: 12,
    marginRight: 12,
  },
  fallback: {
    backgroundColor: K.cream,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fallbackText: {
    fontSize: 30,
    fontWeight: '900',
    color: K.vermilion,
  },
  info: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: K.ink,
    marginRight: 8,
  },
  remove: {
    fontSize: 16,
    fontWeight: '900',
    color: K.muted,
  },
  meta: {
    fontSize: 12,
    color: K.muted,
    marginTop: 2,
  },
  bottomLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.vermilion,
    borderRadius: 8,
  },
  stepButton: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepText: {
    color: K.paper,
    fontSize: 17,
    fontWeight: '900',
  },
  count: {
    minWidth: 20,
    textAlign: 'center',
    color: K.paper,
    fontWeight: '900',
  },
  lineTotal: {
    fontSize: 17,
    fontWeight: '900',
    color: K.ink,
  },
});
