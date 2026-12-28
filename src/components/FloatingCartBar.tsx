import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/context/cart-ops';

// Height the bar occupies; screens add this to their bottom padding so the last card stays reachable.
export const FLOATING_BAR_SPACE = 84;

type FloatingCartBarProps = {
  // Distance from the bottom edge (e.g. to sit above the web tab bar or the safe-area inset).
  bottom?: number;
};

export default function FloatingCartBar({ bottom = 12 }: FloatingCartBarProps) {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  // Hidden while the basket is empty.
  if (totalItems === 0) return null;

  const itemLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  return (
    <View style={[styles.wrap, { bottom }]} pointerEvents="box-none">
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.pressed]}
        onPress={() => router.push('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart: ${itemLabel}, ${formatRupees(totalAmount)}`}>
        <View style={styles.seal}>
          <Text style={styles.sealText}>籠</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.count} testID="cart-bar-count">
            {itemLabel}
          </Text>
          <Text style={styles.amount} testID="cart-bar-amount">
            {formatRupees(totalAmount)}
          </Text>
        </View>
        <Text style={styles.cta}>View Cart ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 12,
    right: 12,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.vermilion,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: K.gold,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: K.sumi,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  pressed: {
    backgroundColor: K.vermilionDark,
  },
  seal: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: K.paper,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  sealText: {
    fontSize: 20,
    fontWeight: '900',
    color: K.vermilion,
  },
  info: {
    flex: 1,
  },
  count: {
    color: K.cream,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  amount: {
    color: K.paper,
    fontSize: 18,
    fontWeight: '900',
  },
  cta: {
    color: K.gold,
    fontSize: 15,
    fontWeight: '900',
  },
});
