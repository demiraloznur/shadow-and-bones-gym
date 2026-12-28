import { readFileSync } from 'node:fs';
import { aboutHead, aboutMain } from './about.js';
import { consentField, contactFields } from './fields.js';
import { headerHtml } from './header.js';
import { membershipHead, membershipMain, planCards } from './plans.js';
import { programHead, programMain, programOptions, programRows } from './programs.js';

const file = (name) => readFileSync(new URL(name, import.meta.url), 'utf8');

/** HTML'deki "<!-- @ad değer -->" işaretlerinin karşılıkları. */
const PARTS = {
  header: (_, path) => headerHtml(path),
  footer: () => file('footer.html'),
  'arrival-head': () => file('arrival-head.html'),
  arrival: () => file('arrival.html'),
  'program-rows': programRows,
  'program-options': programOptions,
  'program-head': programHead,
  'program-main': programMain,
  'plan-cards': planCards,
  'membership-head': membershipHead,
  'membership-main': membershipMain,
  'about-head': aboutHead,
  'about-main': aboutMain,
  'contact-fields': contactFields,
  'consent-field': consentField,
};

/**
 * Ortak parçaları (üst menü, footer) ve src/data verisini HTML'e derleme sırasında yazar.
 * Böylece menü tek yerde durur, sayfalar JavaScript olmadan da eksiksizdir.
 */
export function htmlParts() {
  return {
    name: 'html-parts',
    transformIndexHtml: {
      order: 'pre', // Vite görsel yollarını ve %BASE_URL% yazısını bundan sonra düzeltir
      handler(html, { path }) {
        // Ana sayfada bağlantı yalnızca "#programlar"dır: sayfa yeniden yüklenmez.
        const home = path === '/index.html' ? '' : '%BASE_URL%';
        return html
          .replace(/<!-- @([a-z-]+)(?: ([a-z]+))? -->/g, (_, name, value) => PARTS[name](value, path))
          .replaceAll('{{home}}', home);
      },
    },
  };
}
