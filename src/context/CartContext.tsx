import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  getProductCount: (productId: string) => number;
  totalItems: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

// Mounted once around the root Stack, so the basket belongs to the whole app, not one screen.
export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Functional update: always builds on the latest basket, never mutates the old array.
  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, count: item.count + 1 } : item,
        );
      }
      return [...prev, { product, count: 1 }];
    });
  };

  const getProductCount = (productId: string) =>
    cartItems.find((item) => item.product.id === productId)?.count ?? 0;

  // Temporary (A11) visible total for testing; derived, never stored.
  const totalItems = cartItems.reduce((sum, item) => sum + item.count, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, getProductCount, totalItems }}>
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
