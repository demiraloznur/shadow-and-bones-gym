import { expect, it } from 'vitest';
import { PLANS, formatPrice } from '../src/data/plans.js';

it('fiyatı lira işareti ve binlik noktayla yazar', () => {
  expect(formatPrice(1900)).toBe('₺1.900');
  expect(formatPrice(16900)).toBe('₺16.900');
});

it('üç planın örnek fiyatını içerir', () => {
  expect(PLANS.map((plan) => [plan.id, plan.price])).toEqual([
    ['aylik', 1900],
    ['alti-aylik', 9900],
    ['yillik', 16900],
  ]);
});
