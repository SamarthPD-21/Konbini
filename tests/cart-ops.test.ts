// Run with: npm test   (Node's built-in test runner; Node strips the TypeScript types)
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addItem, countOf, decrementItem, formatRupees, removeItem, totalsOf } from '../src/context/cart-ops.ts';
import type { Product } from '../src/types/product.ts';

const product = (id: string, name: string, price: number): Product => ({
  id, name, price, image: '', category_id: '1', quantity: '1 pc',
});
const notebook = product('9', 'B5 Grid Notebook', 50);
const pen = product('5', 'Gel Pen', 30);

test('adding the same product twice keeps ONE row with count 2', () => {
  const basket = addItem(addItem([], notebook), notebook);
  assert.equal(basket.length, 1);
  assert.equal(countOf(basket, '9'), 2);
});

test('same display name but different id gives two independent rows', () => {
  const twin = product('99', 'B5 Grid Notebook', 50);
  const basket = addItem(addItem([], notebook), twin);
  assert.equal(basket.length, 2);
  assert.equal(countOf(basket, '9'), 1);
  assert.equal(countOf(basket, '99'), 1);
});

test('ADD → 1 → + → 2 → − → 1 → − → removed', () => {
  let basket = addItem([], notebook);
  assert.equal(countOf(basket, '9'), 1);
  basket = addItem(basket, notebook);
  assert.equal(countOf(basket, '9'), 2);
  basket = decrementItem(basket, '9');
  assert.equal(countOf(basket, '9'), 1);
  basket = decrementItem(basket, '9');
  assert.equal(countOf(basket, '9'), 0);
  assert.equal(basket.length, 0, 'zero-count row must be filtered out');
});

test('decrementing an unknown id is a no-op for other rows', () => {
  const basket = addItem(addItem([], notebook), pen);
  const after = decrementItem(basket, 'does-not-exist');
  assert.deepEqual(after, basket);
});

test('operations never mutate the previous basket', () => {
  const before = addItem([], notebook);
  const snapshot = structuredClone(before);
  addItem(before, notebook);
  decrementItem(before, '9');
  assert.deepEqual(before, snapshot);
});

test('A13: two ₹50 notebooks + one ₹30 pen = 3 items, ₹130.00; minus one notebook = 2 items, ₹80.00', () => {
  let basket = addItem(addItem(addItem([], notebook), notebook), pen);
  let totals = totalsOf(basket);
  assert.equal(totals.totalItems, 3);
  assert.equal(formatRupees(totals.totalAmount), '₹130.00');
  assert.equal(basket.length, 2, 'two rows, three units');

  basket = decrementItem(basket, '9');
  totals = totalsOf(basket);
  assert.equal(totals.totalItems, 2);
  assert.equal(formatRupees(totals.totalAmount), '₹80.00');
});

test('A13: empty basket totals are zero', () => {
  assert.deepEqual(totalsOf([]), { totalItems: 0, totalAmount: 0 });
});

test('A14: ₹80 × 2 and ₹25 × 3 = 5 units, 2 rows, ₹235.00; removing the ₹80 row leaves ₹75.00', () => {
  const flask = product('1', 'Flask', 80);
  const onigiri = product('2', 'Onigiri', 25);
  let basket = addItem(addItem([], flask), flask);
  basket = addItem(addItem(addItem(basket, onigiri), onigiri), onigiri);
  assert.equal(basket.length, 2);
  assert.equal(totalsOf(basket).totalItems, 5);
  assert.equal(formatRupees(totalsOf(basket).totalAmount), '₹235.00');

  basket = removeItem(basket, '1');
  assert.equal(basket.length, 1);
  assert.equal(countOf(basket, '2'), 3, 'unrelated product untouched');
  assert.equal(formatRupees(totalsOf(basket).totalAmount), '₹75.00');
});

test('A15 bug: adding again with a newer product snapshot (price changed in DB) updates the stored price', () => {
  const calcOld = product('17', 'Scientific Calculator', 899);
  const calcNew = { ...calcOld, price: 799 };
  let basket = addItem([], calcOld);
  basket = addItem(basket, calcNew); // shelf was reopened and shows the new price
  assert.equal(countOf(basket, '17'), 2);
  assert.equal(basket[0].product.price, 799);
  assert.equal(formatRupees(totalsOf(basket).totalAmount), '₹1598.00');
});
