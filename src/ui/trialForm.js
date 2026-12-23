import { classFromSearch, programFromSearch, withoutSelection } from './address.js';
import { emit } from './events.js';
import { classLine, planLine, withClass, withPlan, withProgram } from './trialSelection.js';
import { validateTrialForm } from './validateTrialForm.js';

const SUCCESS_MESSAGE = 'Bu bir demo. Bilgilerin gönderilmedi ve kaydedilmedi.';

/** Formu çalıştırır. Hiçbir yere istek atmaz, hiçbir şey saklamaz. */
export function initTrialForm() {
  const form = document.querySelector('.trial__form');
  const status = form.querySelector('.trial__status');
  const classText = form.querySelector('[data-selected-class]');
  const planText = form.querySelector('[data-selected-plan]');

  // Sıra, ekrandaki sıradır: odak ilk hatalı alana bu sırayla gider.
  const fields = {
    name: form.querySelector('#ad-soyad'),
    phone: form.querySelector('#telefon'),
    program: form.querySelector('#program'),
    consent: form.querySelector('#aydinlatma'),
  };

  let selection = { program: fields.program.value, selectedClass: null, selectedPlan: null };

  function setSelection(next) {
    selection = next;
    status.textContent = ''; // yeni seçim, önceki gönderimin mesajını kaldırır
    fields.program.value = selection.program;
    showLine(classText, classLine(selection.selectedClass));
    showLine(planText, planLine(selection.selectedPlan));
  }

  function changeProgram(program) {
    const hadClass = selection.selectedClass !== null;
    setSelection(withProgram(selection, program));
    // Ders tablosu da seçimin kalktığını bilsin.
    if (hadClass && !selection.selectedClass) emit('class:selected', null);
  }

  function validate() {
    return validateTrialForm({
      name: fields.name.value,
      phone: fields.phone.value,
      program: fields.program.value,
      consent: fields.consent.checked,
    });
  }

  document.addEventListener('class:selected', (event) => {
    setSelection(withClass(selection, event.detail));
  });

  document.addEventListener('plan:selected', (event) => {
    setSelection(withPlan(selection, event.detail));
  });

  // Program sayfasından gelen seçim. Adreste kalırsa yenilemede kişinin sonraki seçimini ezer.
  const classInAddress = classFromSearch(location.search);
  const programInAddress = programFromSearch(location.search);
  if (classInAddress) emit('class:selected', classInAddress);
  else if (programInAddress) changeProgram(programInAddress);
  history.replaceState(history.state, '', withoutSelection(location.href));

  fields.program.addEventListener('change', () => changeProgram(fields.program.value));

  // Hatalı alan düzeltilirken mesajı güncellenir; henüz hatası gösterilmemiş alana dokunulmaz.
  form.addEventListener('input', (event) => {
    status.textContent = '';
    const name = Object.keys(fields).find((key) => fields[key] === event.target);
    if (name && event.target.getAttribute('aria-invalid') === 'true') {
      showError(event.target, validate()[name]);
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';

    const errors = validate();
    for (const [name, field] of Object.entries(fields)) showError(field, errors[name]);

    const [firstInvalid] = Object.keys(errors);
    if (firstInvalid) {
      fields[firstInvalid].focus();
      return;
    }

    form.reset();
    changeProgram(fields.program.value);
    emit('class:selected', null);
    emit('plan:selected', null);
    status.textContent = SUCCESS_MESSAGE;
  });
}

function showLine(element, text) {
  element.textContent = text;
  element.hidden = !text;
}

/** Hatayı alanın altında gösterir ve ekran okuyucu için alana bağlar. Mesaj yoksa temizler. */
function showError(field, message = '') {
  const error = document.getElementById(`${field.id}-hata`);
  error.querySelector('span').textContent = message;
  error.hidden = !message;

  if (message) {
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
  } else {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }
}
