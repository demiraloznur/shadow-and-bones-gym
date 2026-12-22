import { describe, expect, it } from 'vitest';
import {
  classLine,
  planLine,
  toggleClass,
  withClass,
  withPlan,
  withProgram,
} from '../src/ui/trialSelection.js';

const kuvvet = { id: 'pzt-1830', day: 'Pzt', time: '18:30', program: 'Kuvvet', isFull: false };
const temel = { id: 'pzt-0800', day: 'Pzt', time: '08:00', program: 'Temel', isFull: false };
const empty = { program: 'temel', selectedClass: null, selectedPlan: null };

describe('ders seçimi', () => {
  it('derse tıklamak seçer, aynı derse tekrar tıklamak seçimi kaldırır', () => {
    expect(toggleClass(null, kuvvet)).toBe(kuvvet);
    expect(toggleClass(temel, kuvvet)).toBe(kuvvet);
    expect(toggleClass(kuvvet, kuvvet)).toBeNull();
  });

  it('ders seçilince program derse uyar', () => {
    expect(withClass(empty, kuvvet)).toEqual({ ...empty, program: 'kuvvet', selectedClass: kuvvet });
  });

  it('ders seçimi kalkınca program olduğu gibi kalır', () => {
    expect(withClass(withClass(empty, kuvvet), null)).toEqual({ ...empty, program: 'kuvvet' });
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

  it('plan seçimine dokunmaz', () => {
    const plan = { id: 'aylik', name: 'Aylık', price: 1900 };
    expect(withProgram(withPlan(empty, plan), 'kuvvet').selectedPlan).toBe(plan);
  });
});

describe('formdaki satırlar', () => {
  it('seçilen dersi yazar', () => {
    expect(classLine(kuvvet)).toBe('Seçilen ders: Pzt 18:30, Kuvvet');
    expect(classLine(null)).toBe('');
  });

  it('seçilen planı yazar', () => {
    expect(planLine({ id: 'alti-aylik', name: '6 Aylık', price: 9900 })).toBe('Seçilen plan: 6 Aylık');
    expect(planLine(null)).toBe('');
  });
});
