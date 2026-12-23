/**
 * Üyelik günleri. Bir gün "2026-12-30" diye yazılır.
 * Bütün hesaplar kişinin yerel gününe göredir. toISOString kullanılmaz: UTC'ye çevirir, gece yarısından sonra dünü verir.
 */
const START_DAY_COUNT = 30;
const SUNDAY = 0;

const pad = (number) => String(number).padStart(2, '0');

const toDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

function toDate(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

/** Üyeliğin başlayabileceği günler: bugünle birlikte 30 gün, pazarlar hariç. */
export function startDays(now) {
  return Array.from({ length: START_DAY_COUNT }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i))
    .filter((date) => date.getDay() !== SUNDAY)
    .map(toDay);
}

/** Bitiş, son ayın aynı günüdür. O ayda o gün yoksa ayın son günüdür. */
export function endDay(start, months) {
  const date = toDate(start);
  const month = date.getMonth() + months;
  const lastDate = new Date(date.getFullYear(), month + 1, 0).getDate();
  return toDay(new Date(date.getFullYear(), month, Math.min(date.getDate(), lastDate)));
}

/** "2027-01-04" -> "4 Ocak 2027 Pazartesi" */
export function formatDay(day) {
  return toDate(day).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });
}
