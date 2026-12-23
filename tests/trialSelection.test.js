import { describe, expect, it } from 'vitest';
import { classLine, trialResult, withClass, withProgram } from '../src/ui/trialSelection.js';

const kuvvet = { id: 'pzt-1830', day: 'Pzt', time: '18:30', program: 'Kuvvet', isFull: false };
const empty = { program: 'temel', selectedClass: null };

describe('ders seçimi', () => {
  it('ders seçilince program derse uyar', () => {
    expect(withClass(empty, kuvvet)).toEqual({ program: 'kuvvet', selectedClass: kuvvet });
  });

  it('ders seçimi kalkınca program olduğu gibi kalır', () => {
    expect(withClass(withClass(empty, kuvvet), null)).toEqual({ program: 'kuvvet', selectedClass: null });
  });
});

describe('program değişimi', () => {
  it('dersle çelişen program ders seçimini kaldırır', () => {
    expect(withProgram(withClass(empty, kuvvet), 'temel')).toEqual(empty);
  });

  it('dersle aynı program ders seçimini korur', () => {
    const state = withClass(empty, kuvvet);
    expect(withProgram(state, 'kuvvet')).toEqual(state);
  });
});

it('seçilen dersi forma yazar', () => {
  expect(classLine(kuvvet)).toBe('Seçilen ders: Pzt 18:30, Kuvvet');
  expect(classLine(null)).toBe('');
});

describe('sonuç ekranı', () => {
  it('seçilen programı ve dersi gösterir', () => {
    expect(trialResult(withClass(empty, kuvvet))).toEqual([['Program', 'Kuvvet'], ['Ders', 'Pazartesi 18:30']]);
  });

  it('ders seçilmediyse bunu yazar', () => {
    expect(trialResult(empty)).toEqual([['Program', 'Temel'], ['Ders', 'Seçilmedi']]);
  });
});
