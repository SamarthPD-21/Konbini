import { StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';

// Temporary A11 test badge: how many units are in the shared basket.
export default function CartCountBadge() {
  const { totalItems } = useCart();
  return (
    <View style={styles.badge} accessibilityLabel={`${totalItems} items in cart`}>
      <Text style={styles.text}>カート {totalItems}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: K.vermilion,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    color: K.paper,
    fontWeight: '800',
    fontSize: 13,
  },
});
