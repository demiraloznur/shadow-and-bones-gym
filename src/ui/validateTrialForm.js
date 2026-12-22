const PHONE_CHARACTERS = /^[\d\s+\-.()]+$/;
const MOBILE_PHONE = /^(90|0)?5\d{9}$/;

const isMobilePhone = (phone) =>
  PHONE_CHARACTERS.test(phone) && MOBILE_PHONE.test(phone.replace(/\D/g, ''));

/**
 * Deneme formunun bütün kuralları. Sayfayı bilmez: değerleri alır, hataları verir.
 * @returns {{ name?: string, phone?: string, program?: string, consent?: string }} Hata yoksa {}
 */
export function validateTrialForm({ name, phone, program, consent }) {
  const errors = {};

  if (!name.trim()) errors.name = 'Ad soyad eksik';

  if (!phone.trim()) {
    errors.phone = 'Telefon numarası eksik';
  } else if (!isMobilePhone(phone)) {
    errors.phone = 'Telefon numarası 05XX XXX XX XX biçiminde olmalı';
  }

  if (!program) errors.program = 'Program seçmelisin';
  if (!consent) errors.consent = 'Aydınlatma metnini okuduğunu işaretlemelisin';

  return errors;
}
