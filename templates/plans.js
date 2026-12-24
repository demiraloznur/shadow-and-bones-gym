import { PLANS, formatPrice } from '../src/data/plans.js';
import { consentField, contactFields, errorHtml } from './fields.js';
import { each, pageHead } from './shared.js';

const FEATURED = 'alti-aylik';
const PLATE_WORDS = ['birer', 'ikişer', 'üçer'];

const loadImage = ({ plates }, attributes) =>
  `<img src="/renders/load-${plates}.webp" width="1200" height="760" alt="Her iki yanında ${PLATE_WORDS[plates - 1]} plaka takılı dumbbell" ${attributes} />`;

/** Ana sayfadaki plan kartları. */
export function planCards() {
  return each(PLANS, (plan) => {
    const { id, name, price, features } = plan;
    const isFeatured = id === FEATURED;
    return `
    <li class="plan${isFeatured ? ' plan--featured' : ''}">
      ${loadImage(plan, 'loading="lazy"')}
      <div class="plan__card">
        <div class="plan__title">
          <h3>${name}</h3>
          <p class="plan__price">${formatPrice(price)}</p>
        </div>
        <ul>
          ${each(features, (feature) => `<li>${feature}</li>`)}
        </ul>
        <a class="button button--${isFeatured ? 'primary' : 'secondary'}" href="%BASE_URL%uyelik/?plan=${id}">Planı seç<span class="visually-hidden">: ${name}</span></a>
      </div>
    </li>`;
  });
}

export function membershipHead() {
  return pageHead({
    title: 'Üyelik',
    description: 'Planını seç, aylık karşılığını ve kazancını gör, başlangıç gününü belirle.',
    path: 'uyelik/',
  });
}

const planOption = ({ id, name, price }) => `
  <label class="plan-option">
    <input id="plan-${id}" type="radio" name="plan" value="${id}" autocomplete="off" />
    <span class="plan-option__name">${name}</span>
    <span class="plan-option__price">${formatPrice(price)}</span>
  </label>`;

/** Üyelik sayfası. Üç adım da sayfadadır, src/ui/membership.js sırayla gösterir. */
export function membershipMain() {
  return `
    <main id="icerik" tabindex="-1">
      <section class="membership" id="hero">
        <div class="wrap membership__inner">
          <div class="membership__visual">
            ${each(PLANS, (plan) => loadImage(plan, `data-load="${plan.id}" hidden`))}
          </div>
          <div class="membership__content">
            <ol class="steps" aria-label="Üyelik adımları">
              <li aria-current="step">Plan</li>
              <li>Bilgiler</li>
              <li>Onay</li>
            </ol>

            <form class="form" data-step="1" novalidate>
              <h1 tabindex="-1">Üyelik planın</h1>
              <fieldset class="field">
                <legend class="visually-hidden">Üyelik planı</legend>
                ${each(PLANS, planOption)}
                ${errorHtml(`plan-${PLANS[0].id}`)}
              </fieldset>
              <dl class="summary" data-summary="plan" aria-live="polite" hidden></dl>
              <div class="actions">
                <button class="button button--primary" type="submit">Devam et</button>
                <p class="form__note">Fiyatlar örnektir.</p>
              </div>
              <noscript>Üyelik adımlarını görmek için tarayıcında JavaScript'i açmalısın.</noscript>
            </form>

            <form class="form" data-step="2" novalidate hidden>
              <h1 tabindex="-1">Bilgilerin</h1>
              <dl class="summary" data-summary="short"></dl>
              ${contactFields()}
              <fieldset class="field" id="baslangic" tabindex="-1">
                <legend>Başlangıç günü</legend>
                <div class="start-days">
                  <div class="start-days__quick" data-quick></div>
                  <button class="start-day start-day--more" type="button" aria-expanded="false" aria-controls="takvim">Başka gün<small></small></button>
                </div>
                <div class="calendar" id="takvim" hidden>
                  <p></p>
                  <div class="calendar__week" aria-hidden="true">
                    ${each(['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], (day) => `<span>${day}</span>`)}
                  </div>
                  <div class="calendar__days"></div>
                </div>
                ${errorHtml('baslangic')}
                <p class="form__note" role="status" data-end></p>
              </fieldset>
              ${consentField()}
              <div class="actions">
                <button class="button button--primary" type="submit">Onayla</button>
                <button class="button button--secondary" type="button" data-back>Geri</button>
              </div>
            </form>

            <div class="form" data-step="3" hidden>
              <h1 tabindex="-1">Örnek üyeliğin hazır</h1>
              <dl class="summary" data-summary="full"></dl>
              <p>Gerçek bir salonda ödeme girişte alınırdı.</p>
              <p>Bu bir örnek proje. Bilgilerin gönderilmedi ve kaydedilmedi.</p>
              <div class="actions">
                <a class="button button--primary" href="%BASE_URL%">Ana sayfaya dön</a>
                <button class="button button--secondary" type="button" data-back>Geri</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>`;
}
