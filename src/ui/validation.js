// Formların bütün kuralları. Sayfayı bilmez: değerleri alır, hataları verir. Hata yoksa {} döner.

const PHONE_CHARACTERS = /^[\d\s+\-.()]+$/;
const MOBILE_PHONE = /^(90|0)?5\d{9}$/;

const isMobilePhone = (phone) =>
  PHONE_CHARACTERS.test(phone) && MOBILE_PHONE.test(phone.replace(/\D/g, ''));

/** İki formda da bulunan alanlar. */
function validateContact({ name, phone, consent }) {
  const errors = {};

  if (!name.trim()) errors.name = 'Ad soyad eksik';

  if (!phone.trim()) {
    errors.phone = 'Telefon numarası eksik';
  } else if (!isMobilePhone(phone)) {
    errors.phone = 'Telefon numarası 05XX XXX XX XX biçiminde olmalı';
  }

  if (!consent) errors.consent = 'Aydınlatma metnini okuduğunu işaretlemelisin';

  return errors;
}

/** @returns {{ name?: string, phone?: string, program?: string, consent?: string }} */
export function validateTrialForm(values) {
  const errors = validateContact(values);
  if (!values.program) errors.program = 'Program seçmelisin';
  return errors;
}

/**
 * @param {string[]} days Başlangıç için seçilebilen günler
 * @returns {{ name?: string, phone?: string, start?: string, consent?: string }}
 */
export function validateMembership(values, days) {
  const errors = validateContact(values);
  if (!days.includes(values.start)) errors.start = 'Başlangıç günü seçmelisin';
  return errors;
}
