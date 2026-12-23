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

/** Hazır seçenekler: bugün, yarın ve gelecek pazartesi. Pazar kapalıdır; yarın pazartesiyse bir kez yazılır. */
export function quickDays(now) {
  const dayAfter = (count) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + count);
  const toMonday = (8 - now.getDay()) % 7 || 7;
  return [
    { name: 'Bugün', date: dayAfter(0) },
    { name: 'Yarın', date: dayAfter(1) },
    { name: 'Pazartesi', date: dayAfter(toMonday) },
  ]
    .filter(({ name, date }) => date.getDay() !== SUNDAY && !(name === 'Pazartesi' && toMonday === 1))
    .map(({ name, date }) => ({ name, day: toDay(date) }));
}

/**
 * Pazartesiden cumartesiye altı sütunlu takvim.
 * emptyDays: ilk günden önceki boş sütunlar. note: ayın ilk açık gününde ayın kısa adı.
 */
export function calendarOf(days) {
  const dates = days.map(toDate);
  const months = dates.map((date) => date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }));
  return {
    title: [...new Set(months)].join(' – '),
    emptyDays: dates[0].getDay() - 1,
    days: days.map((day, i) => ({
      day,
      date: String(dates[i].getDate()),
      note: months[i] === months[i - 1] ? '' : dates[i].toLocaleDateString('tr-TR', { month: 'short' }),
    })),
  };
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
