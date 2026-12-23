import { describe, expect, it } from 'vitest';
import { PROGRAMS } from '../src/data/programs.js';
import { planCards } from '../templates/plans.js';
import { programMain, programRows } from '../templates/programs.js';

const count = (html, text) => html.split(text).length - 1;

describe('ana sayfadaki program satırları', () => {
  it('üçü de bağlantıdır ve kimler için olduğunu yazar', () => {
    const html = programRows();
    expect(count(html, '<a class="program ')).toBe(3);
    expect(html).toContain('<p>Ağırlıkla ilk kez çalışanlar için.</p>');
  });
});

it('ana sayfadaki plan kartları fiyatı yazar ve kendi planıyla üyelik sayfasına gider', () => {
  const html = planCards();
  const links = [...html.matchAll(/href="%BASE_URL%uyelik\/\?plan=([a-z-]+)"/g)].map((match) => match[1]);
  expect(links).toEqual(['aylik', 'alti-aylik', 'yillik']);
  expect([...html.matchAll(/₺[\d.]+/g)].map(String)).toEqual(['₺1.900', '₺9.900', '₺16.900']);
});

describe.each(PROGRAMS)('$name sayfası', ({ id }) => {
  const html = programMain(id);
  it('açılışta üç basamak vardır, bulunulan program parlar, diğer ikisi kendi sayfasına gider', () => {
    expect([...html.matchAll(/class="load load--([a-z]+)"/g)].map((match) => match[1])).toEqual(['temel', 'kuvvet', 'performans']);
    expect(html).toContain(`<div class="load load--${id}" aria-current="page">`);
    expect(count(html, '<a class="load ')).toBe(2);
  });

  it('örnek antrenman bir kez yazılır', () => {
    expect(count(html, '<ol class="workout">')).toBe(1);
    expect(count(html, 'Örnek antrenman</h2>')).toBe(1);
  });

  it('tek bölümden oluşur ve deneme formuna kendi programıyla gider', () => {
    expect(count(html, '<section')).toBe(1);
    expect(html).toContain(`href="%BASE_URL%?program=${id}#ucretsiz-dene"`);
  });

  it('"Kimler için" altındaki metin "için" ile bitmez', () => {
    expect(html).toMatch(/<dt>Kimler için<\/dt>\s*<dd>[^<]*(çalışanlar|bilenler|sporcular)<\/dd>/);
  });
});
