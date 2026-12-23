import { expect, it } from 'vitest';
import { currentSection } from '../src/ui/currentSection.js';

const sections = [
  { id: 'hero', top: -900 },
  { id: 'programlar', top: -100 },
  { id: 'ders-saatleri', top: 700 },
  { id: 'iletisim', top: 1500 },
];

it('çizginin üstünde kalan son bölüm, bulunulan bölümdür', () => {
  expect(currentSection(sections, 400, false)).toBe('programlar');
  expect(currentSection(sections, 700, false)).toBe('ders-saatleri');
});

it('sayfanın sonunda kısa kalan son bölümü verir', () => {
  expect(currentSection(sections, 400, true)).toBe('iletisim');
});

it('hiçbir bölüme varılmadıysa boştur', () => {
  expect(currentSection([{ id: 'hero', top: 72 }], 40, false)).toBeUndefined();
});
