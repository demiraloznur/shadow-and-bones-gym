// PROGRAMLAR — dikey kaydırma ile yatay akan kartlar (yalnızca masaüstü).
// Kullanılan GSAP özellikleri:
// - pin + scrub: bölüm sabitlenir; kart şeridi (track) kaydırma miktarı kadar sola kayar.
//   Kaydırma mesafesi = şeridin genişliği - ekran genişliği, yani son kart tam görünür.
// - Fonksiyon değerleri + invalidateOnRefresh: pencere boyutu değişince mesafe yeniden ölçülür.
// - containerAnimation: kartların içindeki görseller, dikey kaydırmaya değil yatay
//   şeridin hareketine bağlanır. Görsel kart içinde ters yönde hafifçe kayar → derinlik.
//   Not: containerAnimation'a verilen tween'in ease'i 'none' olmalı.
// Mobilde ve reduced-motion'da bu dosya çalışmaz; kartlar CSS'teki ızgarada kalır.
import { gsap } from 'gsap';
import { PROGRAMS, SCRUB } from '../config.js';

export function initPrograms({ isDesktop }) {
  const section = document.querySelector('.programs');
  if (!section || !isDesktop) return;

  // Önce yatay düzene geç, ölçümler bu düzene göre yapılsın
  section.classList.add('is-horizontal');

  const track = section.querySelector('.programs__track');
  // clientWidth: kaydırma çubuğu hariç görünür genişlik
  const distance = () => track.scrollWidth - section.clientWidth;

  const trackTween = gsap.to(track, {
    x: () => -distance(),
    ease: 'none', // containerAnimation için zorunlu
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: () => `+=${distance()}`,
      pin: true,
      scrub: SCRUB,
      invalidateOnRefresh: true,
    },
  });

  // Kart içi parallax: her görsel, kart ekrana sağdan girdiğinden soldan çıkana kadar
  section.querySelectorAll('.program-card__media img').forEach((img) => {
    gsap.fromTo(
      img,
      { xPercent: -PROGRAMS.innerShift },
      {
        xPercent: PROGRAMS.innerShift,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.program-card'),
          containerAnimation: trackTween,
          start: 'left right',
          end: 'right left',
          scrub: true,
        },
      },
    );
  });

  // Bağlam kapanınca (ör. pencere 768px altına inince) ızgaraya dön
  return () => section.classList.remove('is-horizontal');
}
