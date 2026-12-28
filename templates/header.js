import { readFileSync } from 'node:fs';

const HTML = new URL('header.html', import.meta.url);

/** Üst menü. Alt sayfalarda sayfanın ait olduğu bölüm ya da sayfanın kendi bağlantısı işaretlidir; ana sayfada src/ui/currentSection.js işaretler. */
export function headerHtml(path) {
  const section = ['programlar', 'uyelik'].find((id) => path.startsWith(`/${id}/`));
  const html = readFileSync(HTML, 'utf8');
  return path.startsWith('/hakkimizda/')
    ? html.replace('hakkimizda/"', 'hakkimizda/" aria-current="page"')
    : html.replace(`#${section}"`, `#${section}" aria-current="true"`);
}
