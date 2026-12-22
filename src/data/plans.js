/** Örnek üyelik fiyatları, lira. */
export const PLANS = [
  { id: 'aylik', price: 1900 },
  { id: 'alti-aylik', price: 9900 },
  { id: 'yillik', price: 16900 },
];

/** 1900 -> "₺1.900" */
export function formatPrice(price) {
  return `₺${price.toLocaleString('tr-TR')}`;
}
