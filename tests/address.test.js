import { describe, expect, it } from 'vitest';
import { classFromSearch, programFromSearch, withoutSelection } from '../src/ui/address.js';

describe('adresteki program', () => {
  it('bilinen programı okur', () => {
    expect(programFromSearch('?program=kuvvet')).toBe('kuvvet');
  });

  it.each(['', '?program=', '?program=yoga', '?program=KUVVET', '?plan=aylik'])('program yoksa ya da geçersizse null verir: "%s"', (search) => {
    expect(programFromSearch(search)).toBeNull();
  });
});

describe('adresteki ders', () => {
  it('müsait dersi kimliğinden bulur', () => {
    expect(classFromSearch('?ders=car-1830')).toMatchObject({ day: 'Çar', time: '18:30', program: 'Kuvvet' });
  });

  it('dolu dersi yok sayar', () => {
    expect(classFromSearch('?ders=pzt-2000')).toBeNull();
  });

  it.each(['', '?ders=', '?ders=paz-0800', '?program=kuvvet'])('ders yoksa ya da geçersizse null verir: "%s"', (search) => {
    expect(classFromSearch(search)).toBeNull();
  });
});

it('seçimleri adresten siler, bölümü ve diğer değerleri korur', () => {
  const site = 'https://ornek.test/shadow-and-bones-gym-3d/';
  expect(withoutSelection(`${site}?program=kuvvet#ucretsiz-dene`)).toBe('/shadow-and-bones-gym-3d/#ucretsiz-dene');
  expect(withoutSelection(`${site}?a=1&ders=car-1830#ucretsiz-dene`)).toBe('/shadow-and-bones-gym-3d/?a=1#ucretsiz-dene');
});
