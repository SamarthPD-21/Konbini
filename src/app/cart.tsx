import { useRouter } from 'expo-router';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import { K } from '@/constants/konbini';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/context/cart-ops';

// Ask before wiping the basket. react-native-web's Alert has no buttons, so web uses confirm().
function confirmClear(onConfirm: () => void) {
  const title = 'Clear cart?';
  const message = 'Every item will be removed from your basket.';
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear', style: 'destructive', onPress: onConfirm },
  ]);
}

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems,
    addToCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalAmount,
  } = useCart();

  // Back to the catalogue: pop the stack if possible, otherwise open Home.
  const startShopping = () => (router.canDismiss() ? router.dismissAll() : router.replace('/'));

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <View style={styles.center}>
          <Text style={styles.emptyKanji}>空</Text>
          <Text style={styles.emptyTitle}>Your basket is empty</Text>
          <Text style={styles.emptyBody}>
            Grab an onigiri or a fresh notebook before class, senpai!
          </Text>
          <Pressable style={styles.primary} onPress={startShopping} accessibilityRole="button">
            <Text style={styles.primaryText}>Start Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>
              {cartItems.length} {cartItems.length === 1 ? 'product' : 'products'} in your basket
            </Text>
            <Pressable
              onPress={() => confirmClear(clearCart)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear cart">
              <Text style={styles.clear}>Clear cart</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onIncrease={() => addToCart(item.product)}
            onDecrease={() => decrementQuantity(item.product.id)}
            onRemove={() => removeFromCart(item.product.id)}
          />
        )}
      />

      {/* Footer totals come from the same context as the rows and the floating bar. */}
      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel} testID="cart-footer-count">
            {totalItems} {totalItems === 1 ? 'item' : 'items'}
          </Text>
          <Text style={styles.footerTotal} testID="cart-footer-total">
            {formatRupees(totalAmount)}
          </Text>
        </View>
        <Text style={styles.footerNote}>Pay at the counter · お会計</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: K.washi,
  },
  list: {
    padding: 16,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: K.muted,
    letterSpacing: 0.5,
  },
  clear: {
    fontSize: 13,
    fontWeight: '800',
    color: K.vermilion,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: K.sumi,
    borderTopWidth: 2,
    borderTopColor: K.gold,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  footerLabel: {
    color: K.cream,
    fontSize: 12,
    fontWeight: '700',
  },
  footerTotal: {
    color: K.paper,
    fontSize: 22,
    fontWeight: '900',
  },
  footerNote: {
    color: K.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  emptyKanji: {
    fontSize: 56,
    fontWeight: '900',
    color: K.gold,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: K.ink,
    marginTop: 6,
  },
  emptyBody: {
    fontSize: 15,
    color: K.muted,
    textAlign: 'center',
    marginTop: 10,
  },
  primary: {
    marginTop: 20,
    backgroundColor: K.vermilion,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  primaryText: {
    color: K.paper,
    fontWeight: '800',
  },
});
