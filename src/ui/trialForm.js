import { classFromSearch, programFromSearch, withoutSelection } from './address.js';
import { emit } from './events.js';
import { initFormErrors } from './formErrors.js';
import { writeRows } from './summary.js';
import { classLine, trialResult, withClass, withProgram } from './trialSelection.js';
import { validateTrialForm } from './validation.js';

/** Deneme dersi formunu çalıştırır. Hiçbir yere istek atmaz, hiçbir şey saklamaz. */
export function initTrialForm() {
  const form = document.querySelector('.trial__form');
  const result = document.querySelector('.trial__result');
  const classText = form.querySelector('.trial__class');

  // Sıra, ekrandaki sıradır: odak ilk hatalı alana bu sırayla gider.
  const fields = {
    name: form.querySelector('#ad-soyad'),
    phone: form.querySelector('#telefon'),
    program: form.querySelector('#program'),
    consent: form.querySelector('#aydinlatma'),
  };

  form.reset(); // tarayıcı yenilemede yazılanları geri koyabilir; bilgiler sayfayla birlikte silinmelidir
  let selection = { program: fields.program.value, selectedClass: null };

  function setSelection(next) {
    selection = next;
    fields.program.value = selection.program;
    classText.textContent = classLine(selection.selectedClass);
    classText.hidden = !selection.selectedClass;
  }

  function changeProgram(program) {
    const hadClass = selection.selectedClass !== null;
    setSelection(withProgram(selection, program));
    // Ders tablosu da seçimin kalktığını bilsin.
    if (hadClass && !selection.selectedClass) emit('class:selected', null);
  }

  function showResult(isShown) {
    form.hidden = isShown;
    result.hidden = !isShown;
  }

  const check = initFormErrors(form, fields, () =>
    validateTrialForm({
      name: fields.name.value,
      phone: fields.phone.value,
      program: fields.program.value,
      consent: fields.consent.checked,
    }),
  );

  document.addEventListener('class:selected', (event) => {
    setSelection(withClass(selection, event.detail));
    if (event.detail) showResult(false); // sonuç ekranındayken yeni ders seçen kişi yeni talep açıyordur
  });

  // Program sayfasından gelen seçim. Adreste kalırsa yenilemede kişinin sonraki seçimini ezer.
  const classInAddress = classFromSearch(location.search);
  const programInAddress = programFromSearch(location.search);
  if (classInAddress) emit('class:selected', classInAddress);
  else if (programInAddress) changeProgram(programInAddress);
  history.replaceState(history.state, '', withoutSelection(location.href));

  fields.program.addEventListener('change', () => changeProgram(fields.program.value));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!check()) return;

    writeRows(result.querySelector('.summary'), trialResult(selection));
    form.reset();
    emit('class:selected', null);
    changeProgram(fields.program.value);
    showResult(true);
    result.querySelector('h3').focus();
  });

  result.querySelector('button').addEventListener('click', () => {
    showResult(false);
    fields.name.focus();
  });
}
