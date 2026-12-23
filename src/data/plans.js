/**
 * Üyelik planlarının tek kaynağı: ana sayfadaki kartlar ve üyelik sayfası buradan yazılır. Fiyatlar örnektir (lira).
 * plates: görseldeki plaka sayısı (bir yanda).
 * @typedef {{ id: string, name: string, months: number, price: number, plates: number, features: string[] }} Plan
 */

/** @type {Plan[]} */
export const PLANS = [
  {
    id: 'aylik',
    name: 'Aylık',
    months: 1,
    price: 1900,
    plates: 1,
    features: ['Tüm grup derslerine erişim', 'Antrenör eşliğinde başlangıç', 'Aylık yenileme esnekliği'],
  },
  {
    id: 'alti-aylik',
    name: '6 Aylık',
    months: 6,
    price: 9900,
    plates: 2,
    features: ['Tüm programlara sınırsız katılım', 'Kişisel ağırlık artış planı', 'Üç ayda bir form değerlendirmesi'],
  },
  {
    id: 'yillik',
    name: 'Yıllık',
    months: 12,
    price: 16900,
    plates: 3,
    features: ['Tüm programlara öncelikli kayıt', 'Birebir teknik kontrol seansları', 'Yıllık sabit üyelik avantajı'],
  },
];

export function findPlan(id) {
  return PLANS.find((plan) => plan.id === id);
}

/** Planın aylık karşılığı ve aynı süreyi Aylık planla almaya göre kazancı. */
export function planCost({ months, price }) {
  return { monthly: price / months, saving: findPlan('aylik').price * months - price };
}

/** 1900 -> "₺1.900". Kuruş yazmaz. */
export function formatPrice(price) {
  return `₺${price.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}`;
}

/** @returns {[string, string][]} Planın tutarı, aylık karşılığı ve varsa kazancı */
export function costRows(plan) {
  const { monthly, saving } = planCost(plan);
  const rows = [
    ['Toplam', formatPrice(plan.price)],
    ['Aylık karşılığı', `${formatPrice(monthly)} / ay`],
  ];
  if (saving > 0) rows.push(['Aylık plana göre kazanç', formatPrice(saving)]);
  return rows;
}
