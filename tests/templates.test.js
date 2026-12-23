import { describe, expect, it } from 'vitest';
import { PROGRAMS } from '../src/data/programs.js';
import { getClassesByProgram } from '../src/data/schedule.js';
import { planCards } from '../templates/plans.js';
import { programMain, programRows } from '../templates/programs.js';

const count = (html, text) => html.split(text).length - 1;
const names = (html) => [...html.matchAll(/<h3>(.+?)<\/h3>/g)].map((match) => match[1]);

describe('ana sayfadaki program satırları', () => {
  it('üçü de bağlantıdır ve kimler için olduğunu yazar', () => {
    const html = programRows();
    expect(count(html, '<a class="program ')).toBe(3);
    expect(html).toContain('<p>Ağırlıkla ilk kez çalışanlar için.</p>');
    expect(html).not.toContain('aria-current');
  });
});

it('ana sayfadaki plan kartları fiyatı yazar ve kendi planıyla üyelik sayfasına gider', () => {
  const html = planCards();
  const links = [...html.matchAll(/href="%BASE_URL%uyelik\/\?plan=([a-z-]+)"/g)].map((match) => match[1]);
  expect(links).toEqual(['aylik', 'alti-aylik', 'yillik']);
  expect([...html.matchAll(/₺[\d.]+/g)].map(String)).toEqual(['₺1.900', '₺9.900', '₺16.900']);
});

describe.each(PROGRAMS)('$name sayfası', ({ id, name }) => {
  const html = programMain(id);
  const all = html.slice(html.indexOf('Tüm programlar'));

  const opening = html.slice(html.indexOf('<section class="opening'), html.indexOf('</section>'));

  it('açılışta üç basamak vardır, bulunulan program parlar, diğer ikisi kendi sayfasına gider', () => {
    expect([...opening.matchAll(/class="load load--([a-z]+)"/g)].map((match) => match[1])).toEqual(['temel', 'kuvvet', 'performans']);
    expect(opening).toContain(`<div class="load load--${id}" aria-current="page">`);
    expect(count(opening, '<a class="load ')).toBe(2);
  });

  it('örnek antrenman açılışın içindedir ve bir kez yazılır', () => {
    expect(count(opening, '<ol class="workout">')).toBe(1);
    expect(count(html, 'Örnek antrenman</h2>')).toBe(1);
  });

  it('üç programı her sayfada aynı sırada gösterir', () => {
    expect(names(all)).toEqual(['Temel', 'Kuvvet', 'Performans']);
  });

  it('bulunulan program bağlantı değildir, diğer ikisi bağlantıdır', () => {
    expect(all).toMatch(new RegExp(`<div class="program program--${id} program--current" aria-current="page">`));
    expect(count(all, 'Buradasın')).toBe(1);
    expect(count(all, '<a class="program ')).toBe(2);
    expect(all).not.toContain(`href="%BASE_URL%programlar/${id}/"`);
  });

  it('müsait dersler kimlikleriyle forma gider, dolu dersler bağlantı değildir', () => {
    const links = [...html.matchAll(/\?ders=([a-z0-9-]+)#ucretsiz-dene/g)].map((match) => match[1]);
    const available = getClassesByProgram(name).filter((item) => !item.isFull);
    expect(links).toEqual(available.map((item) => item.id));
  });

  it('"Kimler için" altındaki metin "için" ile bitmez', () => {
    expect(html).toMatch(/<dt>Kimler için<\/dt>\s*<dd>[^<]*(çalışanlar|bilenler|sporcular)<\/dd>/);
  });
});
