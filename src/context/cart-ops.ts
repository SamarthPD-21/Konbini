import type { CartItem } from '../types/cart.ts';
import type { Product } from '../types/product.ts';

// Pure basket operations: each takes the old array and returns a NEW one (no mutation).
// CartProvider calls them inside functional setState updates; tests/cart-ops.test.ts checks them directly.

export function addItem(items: CartItem[], product: Product): CartItem[] {
  const existing = items.find((item) => item.product.id === product.id);
  if (existing) {
    return items.map((item) =>
      // Keep the NEWEST product snapshot: if the shelf was refetched with a new price/name/image,
      // the cart must charge what the shopper just saw, not what was loaded at the first ADD.
      item.product.id === product.id ? { product, count: item.count + 1 } : item,
    );
  }
  return [...items, { product, count: 1 }];
}

// Minus one; a row that reaches zero is filtered out, not kept as an invisible 0.
// An unknown id matches nothing, so the basket comes back unchanged.
export function decrementItem(items: CartItem[], productId: string): CartItem[] {
  return items
    .map((item) => (item.product.id === productId ? { ...item, count: item.count - 1 } : item))
    .filter((item) => item.count > 0);
}

// Removes the whole row for this id (every unit); other rows are untouched.
export function removeItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}

// Totals are always DERIVED from the rows; they are never kept in their own state.
// Two units of one product = 2 items but 1 row.
export function totalsOf(items: CartItem[]): { totalItems: number; totalAmount: number } {
  return items.reduce(
    (acc, item) => ({
      totalItems: acc.totalItems + item.count,
      totalAmount: acc.totalAmount + item.product.price * item.count,
    }),
    { totalItems: 0, totalAmount: 0 },
  );
}

export const formatRupees = (amount: number) => `₹${amount.toFixed(2)}`;
