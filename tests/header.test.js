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
