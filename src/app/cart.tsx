import { StyleSheet, Text, View } from 'react-native';

import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/context/cart-ops';

// A13 placeholder: proves navigation + shared state. The full cart list arrives in A14.
export default function CartScreen() {
  const { totalItems, totalAmount } = useCart();
  return (
    <View style={styles.center}>
      <Text style={styles.kanji}>籠</Text>
      <Text style={styles.title}>Your basket</Text>
      <Text style={styles.body}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatRupees(totalAmount)}
      </Text>
      <Text style={styles.body}>The full cart list opens here soon, senpai.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28, backgroundColor: K.washi },
  kanji: { fontSize: 56, fontWeight: '900', color: K.vermilion },
  title: { fontSize: 24, fontWeight: '800', color: K.ink, marginTop: 8 },
  body: { fontSize: 15, color: K.muted, marginTop: 10, textAlign: 'center' },
});
