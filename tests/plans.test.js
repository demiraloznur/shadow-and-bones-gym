import { expect, it } from 'vitest';
import { PLANS, formatPrice } from '../src/data/plans.js';

it('fiyatı lira işareti ve binlik noktayla yazar', () => {
  expect(formatPrice(1900)).toBe('₺1.900');
  expect(formatPrice(16900)).toBe('₺16.900');
});

it('üç planın adını ve örnek fiyatını içerir', () => {
  expect(PLANS.map((plan) => [plan.id, plan.name, plan.price])).toEqual([
    ['aylik', 'Aylık', 1900],
    ['alti-aylik', '6 Aylık', 9900],
    ['yillik', 'Yıllık', 16900],
  ]);
});
