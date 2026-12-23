import { expect, it } from 'vitest';
import { PLANS, costRows, findPlan, formatPrice, planCost } from '../src/data/plans.js';

it('fiyatı lira işareti ve binlik noktayla yazar', () => {
  expect(formatPrice(1900)).toBe('₺1.900');
  expect(formatPrice(16900)).toBe('₺16.900');
  expect(formatPrice(16900 / 12)).toBe('₺1.408');
});

it('üç planın adını ve örnek fiyatını içerir', () => {
  expect(PLANS.map((plan) => [plan.id, plan.name, plan.price])).toEqual([
    ['aylik', 'Aylık', 1900],
    ['alti-aylik', '6 Aylık', 9900],
    ['yillik', 'Yıllık', 16900],
  ]);
});

it('aylık karşılığı ve Aylık plana göre kazancı hesaplar', () => {
  expect(planCost(findPlan('aylik'))).toEqual({ monthly: 1900, saving: 0 });
  expect(planCost(findPlan('alti-aylik'))).toEqual({ monthly: 1650, saving: 1500 });
  expect(planCost(findPlan('yillik'))).toEqual({ monthly: expect.closeTo(1408.33), saving: 5900 });
});

it('bilinmeyen planda undefined verir', () => {
  expect(findPlan('haftalik')).toBeUndefined();
  expect(findPlan(null)).toBeUndefined();
});

it('tutar satırlarında aylık karşılığını yalnızca fiyatla yazar', () => {
  expect(costRows(findPlan('aylik'))).toEqual([
    ['Toplam', '₺1.900'],
    ['Aylık karşılığı', '₺1.900 / ay'],
  ]);
  expect(costRows(findPlan('yillik'))).toEqual([
    ['Toplam', '₺16.900'],
    ['Aylık karşılığı', '₺1.408 / ay'],
    ['Aylık plana göre kazanç', '₺5.900'],
  ]);
});
