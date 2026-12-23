import { PROGRAMS, findProgram } from '../src/data/programs.js';
import { ARROW, each, pageHead } from './shared.js';

const PLATE = '<img class="plate" src="/renders/plate-front.webp" width="874" height="874" alt=""';

/** Ana sayfadaki satırlar. Plakalar ağırlaştıkça büyür. */
export function programRows() {
  return each(
    PROGRAMS,
    ({ id, name, audience }) => `
    <li>
      <a class="program program--${id}" href="%BASE_URL%programlar/${id}/">
        ${PLATE} loading="lazy" />
        <h3>${name}</h3>
        <p>${audience} için.</p>
        ${ARROW}
      </a>
    </li>`,
  );
}

export function programOptions() {
  return each(PROGRAMS, ({ id, name }) => `<option value="${id}">${name}</option>`);
}

export function programHead(id) {
  const { name, audience, minutes } = findProgram(id);
  return pageHead({
    title: `${name} programı`,
    description: `${audience} için. ${minutes} dakikalık dersler ve örnek antrenman.`,
    path: `programlar/${id}/`,
  });
}

const exerciseHtml = ({ name, amount, lang }) => `
  <li>
    <span class="workout__name"${lang ? ` lang="${lang}"` : ''}>${name}</span>
    <span class="workout__amount">${amount}</span>
  </li>`;

/** Açılıştaki üç basamak: program ağırlaştıkça plaka büyür. Bulunulan program parlar, diğerleri bağlantıdır. */
const loadSteps = (currentId) =>
  each(PROGRAMS, ({ id, name }) => {
    const content = `${PLATE} /><span>${name}</span>`;
    return id === currentId
      ? `<li><div class="load load--${id}" aria-current="page">${content}</div></li>`
      : `<li><a class="load load--${id}" href="%BASE_URL%programlar/${id}/">${content}</a></li>`;
  });

/** Program sayfasının içeriği. Üç sayfa aynı düzeni paylaşır. */
export function programMain(id) {
  const { name, audience, minutes, workout } = findProgram(id);
  return `
    <main id="icerik" tabindex="-1">
      <section class="opening" id="hero">
        <div class="wrap opening__inner">
          <h1>${name}</h1>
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
          <div class="opening__training">
            <nav aria-label="Programlar">
              <ul class="loads">
                ${loadSteps(id)}
              </ul>
            </nav>
            <h2>Örnek antrenman</h2>
            <ol class="workout">
              ${each(workout, exerciseHtml)}
            </ol>
            <p class="opening__note">Örnek antrenmandır, kişiye özel program değildir.</p>
          </div>
        </div>
      </section>
    </main>`;
}
