import { readFileSync } from 'node:fs';

const HTML = new URL('header.html', import.meta.url);

/** Üst menü. Alt sayfalarda sayfanın ait olduğu bölüm işaretlidir; ana sayfada src/ui/currentSection.js işaretler. */
export function headerHtml(path) {
  const section = ['programlar', 'uyelik'].find((id) => path.startsWith(`/${id}/`));
  return readFileSync(HTML, 'utf8').replace(`#${section}"`, `#${section}" aria-current="true"`);
}
