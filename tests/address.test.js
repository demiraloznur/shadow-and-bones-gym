import { describe, expect, it } from 'vitest';
import { programFromSearch, withoutProgram } from '../src/ui/address.js';

describe('adresteki program', () => {
  it('bilinen programı okur', () => {
    expect(programFromSearch('?program=kuvvet')).toBe('kuvvet');
  });

  it.each(['', '?program=', '?program=yoga', '?program=KUVVET', '?plan=aylik'])('program yoksa ya da geçersizse null verir: "%s"', (search) => {
    expect(programFromSearch(search)).toBeNull();
  });

  it('programı siler, bölümü ve diğer değerleri korur', () => {
    const site = 'https://ornek.test/shadow-and-bones-gym-3d/';
    expect(withoutProgram(`${site}?program=kuvvet#ucretsiz-dene`)).toBe('/shadow-and-bones-gym-3d/#ucretsiz-dene');
    expect(withoutProgram(`${site}?a=1&program=kuvvet#ucretsiz-dene`)).toBe('/shadow-and-bones-gym-3d/?a=1#ucretsiz-dene');
  });
});
