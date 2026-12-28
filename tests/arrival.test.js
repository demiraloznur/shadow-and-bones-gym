import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { htmlParts } from '../templates/plugin.js';

const PAGES = ['index.html', 'hakkimizda/index.html', 'uyelik/index.html', 'programlar/temel/index.html', 'programlar/kuvvet/index.html', 'programlar/performans/index.html'];

it.each(PAGES)('%s yazı tipleri hazır olmadan görünmez', (page) => {
  const source = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
  const html = htmlParts().transformIndexHtml.handler(source, { path: `/${page}` });
  const [head, body] = html.split('<body>');
  expect(head).toContain("classList.add('is-arriving')");
  expect(head).toMatch(/rel="preload"[^>]+barlow-condensed-latin-800/);
  expect(head).toMatch(/<style>\s*@view-transition/); // CSS dosyasından geç okunur, geçiş atlanır
  expect(body).toContain("classList.remove('is-arriving')");
});
