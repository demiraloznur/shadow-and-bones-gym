/**
 * Programların tek kaynağı: program sayfaları, ana sayfadaki satırlar ve formdaki seçenekler buradan yazılır.
 * minutes: ders süresi. plates: açılıştaki plaka sayısı, programın ağırlığını anlatır.
 * summary: ders panelindeki kısa açıklama.
 * lang: İngilizce hareket adı. Büyük harfe çevrilince "DEADLİFT" olmaz, ekran okuyucu doğru okur.
 * @typedef {{ name: string, amount: string, lang?: string }} Exercise
 * @typedef {{ id: string, name: string, audience: string, summary: string, minutes: number, plates: number, workout: Exercise[] }} Program
 */

/** @type {Program[]} */
export const PROGRAMS = [
  {
    id: 'temel',
    name: 'Temel',
    audience: 'Ağırlıkla ilk kez çalışanlar',
    summary: 'Temel hareketleri hafif ağırlıkla ve doğru formla öğrenirsin.',
    minutes: 60,
    plates: 1,
    workout: [
      { name: 'Goblet squat', amount: '3 × 10', lang: 'en' },
      { name: 'Tek kol dumbbell row', amount: '3 × 10' },
      { name: 'Omuz press', amount: '2 × 10' },
      { name: 'Plank', amount: '3 × 30 sn', lang: 'en' },
    ],
  },
  {
    id: 'kuvvet',
    name: 'Kuvvet',
    audience: 'Temel hareketleri bilenler',
    summary: 'Squat, bench press ve deadlift gibi büyük hareketlerde az tekrarla ağır çalışırsın.',
    minutes: 60,
    plates: 2,
    workout: [
      { name: 'Squat', amount: '5 × 5', lang: 'en' },
      { name: 'Bench press', amount: '5 × 5', lang: 'en' },
      { name: 'Deadlift', amount: '3 × 5', lang: 'en' },
      { name: 'Barfiks', amount: '3 × 6' },
    ],
  },
  {
    id: 'performans',
    name: 'Performans',
    audience: 'Hedefi olan sporcular',
    summary: 'Power clean, kızak itme ve kürekle güç ve dayanıklılığı birlikte çalışırsın.',
    minutes: 75,
    plates: 3,
    workout: [
      { name: 'Power clean', amount: '5 × 3', lang: 'en' },
      { name: 'Front squat', amount: '4 × 4', lang: 'en' },
      { name: 'Kızak itme', amount: '6 × 20 m' },
      { name: 'Kürek', amount: '4 × 500 m' },
    ],
  },
];

export function findProgram(id) {
  return PROGRAMS.find((program) => program.id === id);
}
