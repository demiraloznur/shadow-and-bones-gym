import { PROGRAMS } from './programs.js';

/**
 * Ders programının tek kaynağı. Masaüstü ve mobil görünüm aynı veriyi kullanır.
 * @typedef {{ id: string, day: string, time: string, program: string, isFull: boolean }} Class
 */

export const DAYS = [
  { short: 'Pzt', long: 'Pazartesi' },
  { short: 'Sal', long: 'Salı' },
  { short: 'Çar', long: 'Çarşamba' },
  { short: 'Per', long: 'Perşembe' },
  { short: 'Cum', long: 'Cuma' },
  { short: 'Cmt', long: 'Cumartesi' },
];

/** @type {Class[]} */
const CLASSES = [
  { id: 'pzt-0800', day: 'Pzt', time: '08:00', program: 'Temel', isFull: false },
  { id: 'pzt-1830', day: 'Pzt', time: '18:30', program: 'Kuvvet', isFull: false },
  { id: 'pzt-2000', day: 'Pzt', time: '20:00', program: 'Performans', isFull: true },
  { id: 'sal-0900', day: 'Sal', time: '09:00', program: 'Kuvvet', isFull: false },
  { id: 'sal-1830', day: 'Sal', time: '18:30', program: 'Temel', isFull: true },
  { id: 'sal-2000', day: 'Sal', time: '20:00', program: 'Performans', isFull: false },
  { id: 'car-0800', day: 'Çar', time: '08:00', program: 'Temel', isFull: false },
  { id: 'car-1830', day: 'Çar', time: '18:30', program: 'Kuvvet', isFull: false },
  { id: 'car-2000', day: 'Çar', time: '20:00', program: 'Performans', isFull: false },
  { id: 'per-0900', day: 'Per', time: '09:00', program: 'Kuvvet', isFull: true },
  { id: 'per-1830', day: 'Per', time: '18:30', program: 'Temel', isFull: false },
  { id: 'per-2000', day: 'Per', time: '20:00', program: 'Performans', isFull: false },
  { id: 'cum-0800', day: 'Cum', time: '08:00', program: 'Temel', isFull: false },
  { id: 'cum-1830', day: 'Cum', time: '18:30', program: 'Kuvvet', isFull: false },
  { id: 'cum-1930', day: 'Cum', time: '19:30', program: 'Performans', isFull: true },
  { id: 'cmt-1000', day: 'Cmt', time: '10:00', program: 'Temel', isFull: false },
  { id: 'cmt-1200', day: 'Cmt', time: '12:00', program: 'Kuvvet', isFull: false },
  { id: 'cmt-1400', day: 'Cmt', time: '14:00', program: 'Performans', isFull: false },
];

/** Bir günün derslerini verir. Ders yoksa boş liste döner. */
export function getClassesByDay(day) {
  return CLASSES.filter((item) => item.day === day);
}

/** Kimliği verilen dersi bulur. Yoksa undefined. */
export function findClass(id) {
  return CLASSES.find((item) => item.id === id);
}

/** "Çar" -> "Çarşamba" */
export const dayName = (day) => DAYS.find(({ short }) => short === day).long;

/** Dersin panelde yazan bilgileri: günü, saati ve programı. */
export function describeClass({ day, time, program }) {
  return { when: `${dayName(day)} ${time}`, program: PROGRAMS.find(({ name }) => name === program) };
}

/** Bir programın haftalık derslerini gün sırasıyla verir. */
export function getClassesByProgram(name) {
  return CLASSES.filter((item) => item.program === name);
}
