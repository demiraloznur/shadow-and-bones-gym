import { describe, expect, it } from 'vitest';
import { DAYS, getClassesByDay } from '../src/data/schedule.js';

const allClasses = () => DAYS.flatMap((day) => getClassesByDay(day.short));

describe('getClassesByDay', () => {
  it('günün derslerini saat sırasıyla verir', () => {
    expect(getClassesByDay('Pzt').map((c) => c.time)).toEqual(['08:00', '18:30', '20:00']);
  });

  it('dolu dersi işaretler', () => {
    expect(getClassesByDay('Sal')[1].isFull).toBe(true);
  });

  it('ders olmayan günde boş liste verir', () => {
    expect(getClassesByDay('Paz')).toEqual([]);
  });

  it('dersi sonraki görevlerin beklediği alanlarla verir', () => {
    expect(getClassesByDay('Pzt')[1]).toEqual({
      id: 'pzt-1830',
      day: 'Pzt',
      time: '18:30',
      program: 'Kuvvet',
      isFull: false,
    });
  });
});

describe('ders verisi', () => {
  it('altı günde 18 ders içerir ve kimlikler benzersizdir', () => {
    expect(DAYS.map((day) => day.short)).toEqual(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt']);
    expect(allClasses()).toHaveLength(18);
    expect(new Set(allClasses().map((c) => c.id)).size).toBe(18);
  });

  it('yalnızca plandaki dört ders doludur', () => {
    const full = allClasses().filter((c) => c.isFull);
    expect(full.map((c) => `${c.day} ${c.time} ${c.program}`)).toEqual([
      'Pzt 20:00 Performans',
      'Sal 18:30 Temel',
      'Per 09:00 Kuvvet',
      'Cum 19:30 Performans',
    ]);
  });
});
