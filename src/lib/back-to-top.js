// "Başa dön" butonu: hero bölümü geçilince sağ altta belirir, tıklanınca en üste kaydırır.
// Görünürlük, CSS'teki .is-visible sınıfıyla (opacity + transform geçişi) yönetilir.
// Kaydırma Lenis üzerinden yapılır; reduced-motion'da tarayıcının kendi kaydırması kullanılır.
// Klavye kullanıcıları için kaydırma sonrası odak sayfa başındaki markaya taşınır.
import { scrollToTop } from './smooth-scroll.js';

export function initBackToTop() {
  const button = document.querySelector('.back-to-top');
  if (!button) return;

  const hero = document.querySelector('.hero');
  const brand = document.querySelector('.site-header__brand');

  // Hero yüksekliği kadar kaydırılınca göster
  let ticking = false;
  const update = () => {
    const threshold = hero ? hero.offsetHeight : window.innerHeight;
    button.classList.toggle('is-visible', window.scrollY > threshold);
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  button.addEventListener('click', (event) => {
    event.preventDefault();
    scrollToTop();
    // Odak markaya geçsin; preventScroll ile odak kaydırmayı bozmasın
    brand?.focus({ preventScroll: true });
  });
}
