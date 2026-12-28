import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import { addItem, countOf, decrementItem } from './cart-ops';
import type { Product } from '@/types/product';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
  totalItems: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// Mounted once around the root Stack, so the basket belongs to the whole app, not one screen.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional updates: each builds on the latest basket (safe for rapid taps), never mutates it.
  const addToCart = (product: Product) => setCartItems((prev) => addItem(prev, product));
  const decrementQuantity = (productId: string) =>
    setCartItems((prev) => decrementItem(prev, productId));
  const getProductCount = (productId: string) => countOf(cartItems, productId);

  // Temporary (A11) visible total for testing; derived, never stored.
  const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, decrementQuantity, getProductCount, totalItems }}>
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
