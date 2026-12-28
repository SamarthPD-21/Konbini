import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import { addItem, countOf, decrementItem, removeItem, totalsOf } from './cart-ops';
import type { Product } from '@/types/product';
import { supabase } from '../../utils/supabase';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
  totalItems: number;
  totalAmount: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// Mounted once around the root Stack, so the basket belongs to the whole app, not one screen.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Any sign-out (logout button, revoked or expired session) empties the basket, so the next
  // person on this phone never sees the previous shopper's selection.
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setCartItems([]);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Functional updates: each builds on the latest basket (safe for rapid taps), never mutates it.
  const addToCart = (product: Product) => setCartItems((prev) => addItem(prev, product));
  const decrementQuantity = (productId: string) =>
    setCartItems((prev) => decrementItem(prev, productId));
  const removeFromCart = (productId: string) => setCartItems((prev) => removeItem(prev, productId));
  const clearCart = () => setCartItems([]);
  const getProductCount = (productId: string) => countOf(cartItems, productId);

  // Derived on every render from the one source of truth, never stored in a second useState.
  const { totalItems, totalAmount } = totalsOf(cartItems);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decrementQuantity,
        removeFromCart,
        clearCart,
        getProductCount,
        totalItems,
        totalAmount,
      }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside <CartProvider>');
  }
  return context;
}
