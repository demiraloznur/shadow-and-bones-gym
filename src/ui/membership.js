import { findPlan, formatPrice, planCost } from '../data/plans.js';
import { planFromSearch, withPlan } from './address.js';
import { initFormErrors, showError } from './formErrors.js';
import { endDay, formatDay, startDays } from './membershipDates.js';
import { reachableStep } from './membershipSteps.js';
import { validateMembership } from './validation.js';

/**
 * Üyelik sayfasının üç adımı: plan, bilgiler, onay. Hiçbir yere istek atmaz, hiçbir şey saklamaz.
 * Ad ve telefon yalnızca form alanlarında durur; adreste ve tarayıcı geçmişinde plan ile adım numarası vardır.
 *
 * Her adım geçmişte bir kayıttır, tarayıcının geri düğmesi adımlar arasında çalışır. Kayıtta duranlar:
 * step: adım, depth: ilk kayda uzaklık, previous: önceki adımın depth değeri.
 */
export function initMembership() {
  const page = document.querySelector('.membership');
  const sections = [...page.querySelectorAll('[data-step]')];
  const markers = page.querySelectorAll('.steps li');
  const images = page.querySelectorAll('[data-load]');
  const planForm = page.querySelector('[data-step="1"]');
  const detailsForm = page.querySelector('[data-step="2"]');
  const planInputs = [...planForm.querySelectorAll('input')];
  const endText = page.querySelector('[data-end]');
  const fields = {
    name: page.querySelector('#ad-soyad'),
    phone: page.querySelector('#telefon'),
    start: page.querySelector('#baslangic'),
    consent: page.querySelector('#aydinlatma'),
  };

  let plan = null;
  let place = history.state ?? { step: 1, depth: 0, previous: 0 };
  let shownStep = 1;

  const validate = () =>
    validateMembership(
      {
        name: fields.name.value,
        phone: fields.phone.value,
        start: fields.start.value,
        consent: fields.consent.checked,
      },
      startDays(new Date()),
    );
  const checkDetails = initFormErrors(detailsForm, fields, validate);

  function setPlan(next) {
    plan = next;
    for (const input of planInputs) input.checked = input.value === plan?.id;
    showError(planInputs[0]);
    for (const image of images) image.hidden = image.dataset.load !== (plan?.id ?? planInputs[0].value);
    writeSummaries();
  }

  /** Günler adım açılırken yazılır: sayfa gece yarısını geçerse liste eskimez. */
  function writeDays() {
    const chosen = fields.start.value;
    const days = startDays(new Date());
    fields.start.replaceChildren(new Option('Gün seç', ''), ...days.map((day) => new Option(formatDay(day), day)));
    fields.start.value = days.includes(chosen) ? chosen : '';
  }

  function writeSummaries() {
    const cost = plan ? costRows(plan) : [];
    const end = plan && fields.start.value ? formatDay(endDay(fields.start.value, plan.months)) : '';
    endText.textContent = end && `Bitiş: ${end}`;
    writeRows(page.querySelector('[data-summary="plan"]'), cost);
    writeRows(page.querySelector('[data-summary="short"]'), plan ? [['Plan', plan.name], ...cost.slice(0, 1)] : []);
    writeRows(page.querySelector('[data-summary="full"]'), end ? [
      ['Plan', plan.name],
      ...cost,
      ['Başlangıç', formatDay(fields.start.value)],
      ['Bitiş', end],
      ['Ad soyad', fields.name.value.trim()],
      ['Telefon', fields.phone.value.trim()],
    ] : []);
  }

  function showStep(wanted) {
    const step = reachableStep(wanted, { hasPlan: plan !== null, isComplete: Object.keys(validate()).length === 0 });
    if (step === shownStep) return;
    shownStep = step;
    if (step === 2) writeDays();
    writeSummaries();
    for (const section of sections) section.hidden = section.dataset.step !== String(step);
    markers.forEach((marker, i) => {
      if (i + 1 === step) marker.setAttribute('aria-current', 'step');
      else marker.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
    sections[step - 1].querySelector('h1').focus({ preventScroll: true });
  }

  function goForward(step) {
    place = { step, depth: place.depth + 1, previous: place.depth };
    history.pushState(place, '', withPlan(location.href, plan.id));
    showStep(step);
  }

  planForm.addEventListener('change', (event) => {
    setPlan(findPlan(event.target.value));
    // Yenileyince de bu plan gelsin. Geçmişe yeni kayıt eklenmez.
    history.replaceState(place, '', withPlan(location.href, plan.id));
  });

  planForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (plan) return goForward(2);
    showError(planInputs[0], 'Bir plan seçmelisin');
    planInputs[0].focus();
  });

  fields.start.addEventListener('change', writeSummaries);

  detailsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (checkDetails()) goForward(3);
  });

  for (const button of page.querySelectorAll('[data-back]')) {
    button.addEventListener('click', () => history.go(place.previous - place.depth));
  }

  window.addEventListener('popstate', (event) => {
    if (event.state) {
      place = event.state;
      // Plan sonradan değiştiyse bu kaydın adresi de ona uyar.
      if (plan) history.replaceState(place, '', withPlan(location.href, plan.id));
      showStep(place.step);
    } else {
      // Sayfa içi bağlantı ("Yukarı çık") yeni bir kayıt açtı; adım aynı kalır.
      place = { ...place, depth: place.depth + 1 };
      history.replaceState(place, '');
    }
  });

  history.scrollRestoration = 'manual'; // her adım baştan görünür
  // Tarayıcı yenilemede yazılanları geri koyabilir; bilgiler sayfa kapanınca silinmelidir.
  detailsForm.reset();
  setPlan(planFromSearch(location.search));
  // Yenilemede bilgiler gider, bu yüzden geçmişte de ilk adıma dönülür.
  if (place.step > 1) history.go(-place.depth);
  else history.replaceState(place, '');
}

/** @returns {[string, string][]} Planın tutarı, aylık karşılığı ve varsa kazancı */
function costRows(plan) {
  const { monthly, saving } = planCost(plan);
  const about = Number.isInteger(monthly) ? '' : 'yaklaşık ';
  const rows = [
    ['Toplam', formatPrice(plan.price)],
    ['Aylık karşılığı', `${about}${formatPrice(monthly)} / ay`],
  ];
  if (saving > 0) rows.push(['Aylık plana göre kazanç', formatPrice(saving)]);
  return rows;
}

/** Yazılar textContent ile konur: kişinin yazdığı ad HTML olarak çalışmaz. */
function writeRows(list, rows) {
  list.hidden = rows.length === 0;
  list.replaceChildren(...rows.map(([label, value]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    return row;
  }));
}
