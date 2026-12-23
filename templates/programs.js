import { PROGRAMS, findProgram } from '../src/data/programs.js';
import { DAYS, getClassesByProgram } from '../src/data/schedule.js';

const SITE = 'https://demiraloznur.github.io/shadow-and-bones-gym-3d/';
const ARROW = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>';
const PLATE = '<img class="plate" src="/renders/plate-front.webp" width="874" height="874" alt=""';

const each = (items, html) => items.map(html).join('\n');

/**
 * Ana sayfadaki ve program sayfalarının sonundaki satırlar. Plakalar ağırlaştıkça büyür.
 * currentId: bulunulan programın sayfası. O satır bağlantı değildir.
 */
export function programRows(currentId) {
  return each(PROGRAMS, ({ id, name, audience }) => {
    const isCurrent = id === currentId;
    const content = `
        ${PLATE} loading="lazy" />
        <h3>${name}</h3>
        <p>${audience} için.</p>
        ${isCurrent ? '<span class="program__here">Buradasın</span>' : ARROW}`;
    return isCurrent
      ? `<li><div class="program program--${id} program--current" aria-current="page">${content}</div></li>`
      : `<li><a class="program program--${id}" href="%BASE_URL%programlar/${id}/">${content}</a></li>`;
  });
}

export function programOptions() {
  return each(PROGRAMS, ({ id, name }) => `<option value="${id}">${name}</option>`);
}

/** Program sayfasının başlığı, açıklaması ve paylaşım bilgisi. */
export function programHead(id) {
  const { name, audience, minutes } = findProgram(id);
  const title = `${name} programı`;
  const description = `${audience} için. ${minutes} dakikalık dersler, örnek antrenman ve haftalık ders saatleri.`;
  const url = `${SITE}programlar/${id}/`;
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

const exerciseHtml = ({ name, amount, lang }) => `
  <li>
    <span class="workout__name"${lang ? ` lang="${lang}"` : ''}>${name}</span>
    <span class="workout__amount">${amount}</span>
  </li>`;

const weekClassHtml = ({ id, day, time, isFull }) => {
  const when = `<h3>${DAYS.find(({ short }) => short === day).long}</h3> <time>${time}</time>`;
  return isFull
    ? `<li><div class="week__class week__class--full">${when} <p>Dolu</p></div></li>`
    : `<li><a class="week__class" href="%BASE_URL%?ders=${id}#ucretsiz-dene">${when} <p>Müsait ${ARROW}</p></a></li>`;
};

/** Program sayfasının içeriği. Üç sayfa aynı düzeni paylaşır; açılış yerleşimi CSS'te programa göre değişir. */
export function programMain(id) {
  const { name, audience, minutes, plates, workout } = findProgram(id);
  return `
    <main id="icerik" tabindex="-1">
      <section class="opening opening--${id}" id="hero">
        <div class="wrap opening__inner">
          <h1>${name}</h1>
          <div class="opening__plates">
            ${each(Array.from({ length: plates }), () => `${PLATE} />`)}
          </div>
          <div class="opening__content">
            <dl class="contact">
              <div>
                <dt>Kimler için</dt>
                <dd>${audience}</dd>
              </div>
              <div>
                <dt>Ders süresi</dt>
                <dd>${minutes} dakika</dd>
              </div>
            </dl>
            <a class="button button--primary" href="%BASE_URL%?program=${id}#ucretsiz-dene">Bu programla dene ${ARROW}</a>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <h2 class="section-title">Örnek antrenman</h2>
          <ol class="workout">
            ${each(workout, exerciseHtml)}
          </ol>
          <p class="section-note">Örnek antrenmandır, kişiye özel program değildir.</p>
        </div>
      </section>

      <section class="section schedule">
        <div class="wrap">
          <h2 class="section-title">Haftalık dersler</h2>
          <ol class="week">
            ${each(getClassesByProgram(name), weekClassHtml)}
          </ol>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <h2 class="section-title">Tüm programlar</h2>
          <ul class="programs__list programs__list--all">
            ${programRows(id)}
          </ul>
        </div>
      </section>
    </main>`;
}
