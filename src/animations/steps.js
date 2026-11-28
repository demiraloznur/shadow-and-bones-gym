// NASIL BAŞLARSIN — üst üste binen (stacking) kartlar (yalnızca masaüstü).
// Yapışma işini CSS position: sticky yapar; GSAP sadece "alttaki" kartı küçültüp soldurur.
// Soldurma kartın kendi opaklığıyla değil, üstündeki zemin renkli katmanla yapılır:
// kart yarı saydam olsaydı altındaki kartın yazıları içinden görünürdü.
// Katman opaklığı 0 → 0.5 = kartın zemin üzerinde %50 soluk görünmesi.
// Kullanılan GSAP özellikleri:
// - ScrollTrigger + scrub: her kartın animasyonu, BİR SONRAKİ kartın ekrana girişine bağlı.
//   Sonraki kart ekranın altından girdiğinde başlar, yapışacağı noktaya varınca biter.
// - end için fonksiyon + invalidateOnRefresh: sticky "top" değeri ekran yüksekliğine
//   bağlı (svh), pencere boyu değişince yeniden ölçülür.
// Neden pin değil de sticky? Üç ayrı pin, araya boşluk ekleyip hesap karmaşası yaratır;
// sticky tarayıcının kendi işi, daha sağlam ve okunması kolay.
import { gsap } from 'gsap';
import { STEPS } from '../config.js';

export function initSteps({ isDesktop }) {
  const section = document.querySelector('.steps');
  if (!section || !isDesktop) return;

  section.classList.add('is-stacking');

  const cards = [...section.querySelectorAll('.step-card')];
  // Kartın CSS'te hesaplanan sticky "top" değeri (piksel)
  const stickyTop = (el) => parseFloat(getComputedStyle(el).top) || 0;

  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return; // son kartın üstüne binen yok

    const shade = card.querySelector('.step-card__shade');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: next,
        start: 'top bottom',
        end: () => `top ${stickyTop(next)}px`,
        scrub: true,
        invalidateOnRefresh: true,
      },
    });
    tl.to(card, { scale: STEPS.scaleTo }, 0).to(shade, { opacity: 1 - STEPS.fadeTo }, 0);
  });

  return () => section.classList.remove('is-stacking');
}
