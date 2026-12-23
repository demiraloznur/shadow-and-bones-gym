import { describe, expect, it } from 'vitest';
import { PROGRAMS, findProgram } from '../src/data/programs.js';
import { DAYS, describeClass, findClass, getClassesByDay, getClassesByProgram } from '../src/data/schedule.js';

describe('program verisi', () => {
  it('üç programı süresi ve plaka sayısıyla, hafiften ağıra verir', () => {
    expect(PROGRAMS.map(({ id, name, minutes, plates }) => [id, name, minutes, plates])).toEqual([
      ['temel', 'Temel', 60, 1],
      ['kuvvet', 'Kuvvet', 60, 2],
      ['performans', 'Performans', 75, 3],
    ]);
  });

  it('her programda dört hareketlik örnek antrenman vardır', () => {
    const workout = (id) => findProgram(id).workout.map(({ name, amount }) => `${name} ${amount}`);
    expect(workout('temel')).toEqual(['Goblet squat 3 × 10', 'Tek kol dumbbell row 3 × 10', 'Omuz press 2 × 10', 'Plank 3 × 30 sn']);
    expect(workout('kuvvet')).toEqual(['Squat 5 × 5', 'Bench press 5 × 5', 'Deadlift 3 × 5', 'Barfiks 3 × 6']);
    expect(workout('performans')).toEqual(['Power clean 5 × 3', 'Front squat 4 × 4', 'Kızak itme 6 × 20 m', 'Kürek 4 × 500 m']);
  });

  it('bilinmeyen programda undefined verir', () => {
    expect(findProgram('yoga')).toBeUndefined();
    expect(findProgram(null)).toBeUndefined();
  });
});

describe('describeClass', () => {
  it('dersin panelde yazan bilgilerini programından toplar', () => {
    expect(describeClass(findClass('car-1830'))).toEqual({
      when: 'Çarşamba 18:30',
      program: findProgram('kuvvet'),
    });
    expect(describeClass(findClass('cmt-1400')).program.minutes).toBe(75);
  });

  it('her programın panelde yazacak kısa açıklaması vardır', () => {
    expect(PROGRAMS.every(({ summary }) => summary?.endsWith('.'))).toBe(true);
  });
});

describe('getClassesByProgram', () => {
  it('programın haftalık derslerini gün sırasıyla verir', () => {
    expect(getClassesByProgram('Temel').map((c) => `${c.day} ${c.time}`)).toEqual([
      'Pzt 08:00', 'Sal 18:30', 'Çar 08:00', 'Per 18:30', 'Cum 08:00', 'Cmt 10:00',
    ]);
  });

  it('programdaki her ders adı bir programa aittir', () => {
    const names = PROGRAMS.map((program) => program.name);
    const classes = DAYS.flatMap((day) => getClassesByDay(day.short));
    expect(classes.filter((c) => !names.includes(c.program))).toEqual([]);
  });
});
