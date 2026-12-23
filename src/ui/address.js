import { findPlan } from '../data/plans.js';
import { findProgram } from '../data/programs.js';
import { findClass } from '../data/schedule.js';

// Adresteki seçimler. Adrese yalnızca kimlik yazılır; ad ya da telefon asla yazılmaz.

/** "?program=kuvvet" -> "kuvvet". Yoksa ya da bilinmiyorsa null. */
export function programFromSearch(search) {
  return findProgram(new URLSearchParams(search).get('program'))?.id ?? null;
}

/** "?ders=car-1830" -> o ders. Yoksa, bilinmiyorsa ya da ders doluysa null. */
export function classFromSearch(search) {
  const found = findClass(new URLSearchParams(search).get('ders'));
  return found && !found.isFull ? found : null;
}

/** "?plan=alti-aylik" -> o plan. Yoksa ya da bilinmiyorsa null. */
export function planFromSearch(search) {
  return findPlan(new URLSearchParams(search).get('plan')) ?? null;
}

/** Üyelik sayfasının seçilen planı gösteren adresi. */
export function withPlan(href, planId) {
  return `${new URL(href).pathname}?plan=${planId}`;
}

/** Adresten yalnızca program ve ders seçimini siler; bölüm (#) ve diğer değerler kalır. */
export function withoutSelection(href) {
  const url = new URL(href);
  url.searchParams.delete('program');
  url.searchParams.delete('ders');
  return url.pathname + url.search + url.hash;
}
