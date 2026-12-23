import { findProgram } from '../data/programs.js';

// Adresteki seçimler. Adrese yalnızca program yazılır; ad ya da telefon asla yazılmaz.

/** "?program=kuvvet" -> "kuvvet". Yoksa ya da bilinmiyorsa null. */
export function programFromSearch(search) {
  return findProgram(new URLSearchParams(search).get('program'))?.id ?? null;
}

/** Adresten yalnızca programı siler; bölüm (#) ve diğer değerler kalır. */
export function withoutProgram(href) {
  const url = new URL(href);
  url.searchParams.delete('program');
  return url.pathname + url.search + url.hash;
}
