/**
 * Formun hatalarını alanların altında gösterir.
 * @param {HTMLFormElement} form
 * @param {Record<string, HTMLElement>} fields Alanlar, ekrandaki sırayla
 * @param {() => Record<string, string>} validate Alan adına göre hataları verir
 * @returns {() => boolean} Formu denetler: hataları gösterir, odağı ilk hatalı alana taşır, hata yoksa true verir
 */
export function initFormErrors(form, fields, validate) {
  // Hatalı alan düzeltilirken mesajı güncellenir; henüz hatası gösterilmemiş alana dokunulmaz.
  form.addEventListener('input', ({ target }) => {
    const name = Object.keys(fields).find((key) => fields[key] === target);
    if (name && target.getAttribute('aria-invalid') === 'true') showError(target, validate()[name]);
  });

  return () => {
    const errors = validate();
    for (const [name, field] of Object.entries(fields)) showError(field, errors[name]);
    const firstInvalid = Object.keys(fields).find((name) => errors[name]);
    fields[firstInvalid]?.focus();
    return !firstInvalid;
  };
}

/** Hatayı alanın altında gösterir ve ekran okuyucu için alana bağlar. Mesaj yoksa temizler. */
export function showError(field, message = '') {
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
