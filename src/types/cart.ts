import type { Product } from './product';

// One basket row. `count` is how many the shopper picked,
// which is different from product.quantity (the pack size, e.g. '3 pcs').
export type CartItem = {
  product: Product;
  count: number;
};
