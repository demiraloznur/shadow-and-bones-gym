const SITE = 'https://demiraloznur.github.io/shadow-and-bones-gym-3d/';

export const ARROW = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>';

export const each = (items, html) => items.map(html).join('\n');

/** Sayfanın başlığı, açıklaması ve paylaşım bilgisi. path: sitenin ana adresinden sonrası. */
export function pageHead({ title, description, path }) {
  const url = SITE + path;
  return `
    <title>${title} | SHADOW AND BONES GYM</title>
    <meta name="description" content="${description} Kurgusal bir spor salonu için hazırlanmış portfolyo projesi." />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="tr_TR" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="SHADOW AND BONES GYM: ${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}paylasim.jpg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Siyah zeminde üç plakalı dumbbell ve Ağırlığı sen seç yazısı" />
    <meta name="twitter:card" content="summary_large_image" />`;
}
