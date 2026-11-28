// İletişim formu (demo): hiçbir veri gönderilmez veya kaydedilmez.
// Zorunlu alanları tarayıcının kendi doğrulaması kontrol eder (required, type="email");
// geçerli bir gönderimde sayfa yenilenmez, aria-live alanında bilgilendirme mesajı çıkar.
export function initContactForm() {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const status = form.querySelector('.contact-form__status');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = 'Bu bir demo sitedir; form gönderilmedi ve hiçbir bilgi kaydedilmedi.';
  });
}
