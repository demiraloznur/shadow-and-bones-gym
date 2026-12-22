/** Üyelik planları ve örnek fiyatları (lira). */
export const PLANS = [
  { id: 'aylik', name: 'Aylık', price: 1900 },
  { id: 'alti-aylik', name: '6 Aylık', price: 9900 },
  { id: 'yillik', name: 'Yıllık', price: 16900 },
];

/** 1900 -> "₺1.900" */
export function formatPrice(price) {
  return `₺${price.toLocaleString('tr-TR')}`;
}
