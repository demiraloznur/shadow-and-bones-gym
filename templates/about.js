import { ARROW, pageHead } from './shared.js';

export function aboutHead() {
  return pageHead({
    title: 'Hakkımızda',
    description: 'İsmin hikâyesi ve siteyi yapan kişi.',
    path: 'hakkimizda/',
  });
}

/** Site dışına giden bağlantı. Ok ve ekran okuyucu notu footer'daki GitHub düğmesiyle aynıdır. */
const outsideLink = (kind, href, text) => `
  <a class="button button--${kind}" href="${href}" target="_blank" rel="noopener">
    ${text}<span class="visually-hidden"> (yeni sekmede açılır)</span>
    <svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
  </a>`;

export function aboutMain() {
  return `
    <main id="icerik" tabindex="-1">
      <section class="story" id="hero">
        <div class="wrap story__inner">
          <h1>Gölge <br />ve kemik</h1>
          <div class="story__plate">
            <img src="/renders/plate-front.webp" width="874" height="874" alt="Bir yarısı ışıkta, diğer yarısı gölgede duran ağırlık plakası" />
          </div>
          <div class="story__content">
            <p>Gölge, kimsenin görmediği tekrarlar.</p>
            <p>Kemik, bütün yükü taşıyan temel.</p>
            <p>Burada ikisiyle de çalışırız.</p>
            <a class="button button--primary" href="%BASE_URL%#programlar">Programları gör ${ARROW}</a>
          </div>
        </div>
      </section>

      <section class="maker">
        <div class="wrap maker__inner">
          <h2 class="section-title">Bu siteyi kim yaptı?</h2>
          <div class="maker__content">
            <p>Ben Öznur Demiral, junior yazılım geliştiriciyim. SHADOW AND BONES GYM, kurgusal bir spor salonu için hazırladığım portfolyo projesi.</p>
            <p>Fikir, yönlendirme ve kararlar bana ait. Kodu ve 3D modeli Claude Code ile geliştirdim.</p>
            <div class="actions">
              ${outsideLink('primary', 'https://demiraloznur.github.io/', 'Portfolyom')}
              ${outsideLink('secondary', 'https://www.linkedin.com/in/%C3%B6znur-demiral-27ba5334b', 'LinkedIn')}
            </div>
          </div>
        </div>
      </section>
    </main>`;
}
