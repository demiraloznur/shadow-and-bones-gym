import { ARROW, each, pageHead } from './shared.js';

// İsmin hikâyesi. Plakanın ışığı her adımda değişir (src/motion/story.js).
const STORY = [
  {
    title: 'Gölge, kimsenin görmediği tekrarlar.',
    text: 'Canın istemediği hâlde geldiğin günler. Bırakmak üzereyken tamamladığın son set. Kimse alkışlamaz ama güç orada birikir.',
  },
  {
    title: 'Kemik, bütün yükü taşıyan temel.',
    text: 'Plaka eklemek kolaydır, onu taşıyacak temeli kurmak zaman ister. Bu yüzden önce tekniği öğretir, ağırlığı sonra artırırız.',
  },
  {
    title: 'Burada ikisiyle de çalışırız.',
    text: "Temel'de hareketi öğrenir, Kuvvet'te yükü artırır, Performans'ta sınırını zorlarsın. Ağırlığı sen seçersin, antrenörün yanında olur.",
    action: `<a class="button button--primary" href="%BASE_URL%#programlar">Programları gör ${ARROW}</a>`,
  },
];

const stepHtml = ({ title, text, action = '' }) => `
  <div class="story__step">
    <h2>${title}</h2>
    <p>${text}</p>
    ${action}
  </div>`;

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
          <h1 lang="en">Shadow <br />and Bones</h1>
          <div class="story__stage">
            <div class="story__plate">
              <img src="/renders/plate-front.webp" width="874" height="874" alt="Bir kısmı ışıkta, bir kısmı gölgede duran ağırlık plakası" />
            </div>
          </div>
          <div class="story__steps">
            ${each(STORY, stepHtml)}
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
