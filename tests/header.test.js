import { expect, it } from 'vitest';
import { headerHtml } from '../templates/header.js';

const marked = (path) => [...headerHtml(path).matchAll(/#([a-z-]+)" aria-current="true"/g)].map((match) => match[1]);

it('alt sayfalarda menüde sayfanın bölümü işaretlidir', () => {
  expect(marked('/programlar/kuvvet/index.html')).toEqual(['programlar']);
  expect(marked('/uyelik/index.html')).toEqual(['uyelik']);
});

it('ana sayfada işareti kaydırma belirler, derlemede işaret yoktur', () => {
  expect(marked('/index.html')).toEqual([]);
});

it('menüde beş bağlantı sırayla durur', () => {
  const nav = headerHtml('/index.html').match(/<nav[\s\S]+<\/nav>/)[0];
  expect([...nav.matchAll(/<a [^>]+>([^<]+)</g)].map((match) => match[1])).toEqual([
    'Programlar',
    'Ders Saatleri',
    'Üyelik',
    'Hakkımızda',
    'İletişim',
  ]);
});

it('Hakkımızda sayfasında yalnızca kendi bağlantısı, "bulunulan sayfa" olarak işaretlidir', () => {
  const html = headerHtml('/hakkimizda/index.html');
  expect(html).toContain('<a href="%BASE_URL%hakkimizda/" aria-current="page">Hakkımızda</a>');
  expect(html.match(/aria-current/g)).toHaveLength(1);
  expect(headerHtml('/uyelik/index.html')).not.toContain('aria-current="page"');
});
