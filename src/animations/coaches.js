// ANTRENÖRLER — kartlar ekrana girince sırayla yükselir, fotoğraflar alttan açılır (bir kez).
// Kullanılan GSAP özellikleri:
// - ScrollTrigger.batch: aynı anda ekrana giren kartları tek grupta toplar, stagger ile
//   sırayla oynatır. Masaüstünde 3 kart birlikte girer; mobilde her kart kendi sırası gelince.
// - once: true: animasyon bir kez oynar, yukarı kaydırınca geri sarılmaz.
// - Maske açılımı (clip-path yerine transform): dış katman %100 aşağıdan yukarı kayarken
//   içindeki görsel aynı miktarda ters yöne kayar. Görsel yerinde sabit durur, sadece
//   kırpan pencere alttan yukarı açılır. Böylece yalnızca transform animasyonu yapılır.
// Bu efekt mobilde de çalışır (pin/yatay değil); reduced-motion'da hiç kurulmaz.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COACHES } from '../config.js';

export function initCoaches() {
  const cards = gsap.utils.toArray('.coach-card');
  if (!cards.length) return;

  const masks = cards.map((c) => c.querySelector('.coach-card__mask'));
  const imgs = cards.map((c) => c.querySelector('.coach-card__mask img'));

  // Başlangıç: kart aşağıda ve görünmez, maske kapalı
  gsap.set(cards, { y: COACHES.rise, opacity: 0 });
  gsap.set(masks, { yPercent: 100 });
  gsap.set(imgs, { yPercent: -100 });

  const triggers = ScrollTrigger.batch(cards, {
    start: COACHES.start,
    once: true,
    onEnter: (batch) => {
      const inner = (list) => batch.map((card) => list[cards.indexOf(card)]);
      const opts = { duration: COACHES.duration, ease: COACHES.ease, stagger: COACHES.stagger };

      gsap.to(batch, { y: 0, opacity: 1, ...opts });
      gsap.to(inner(masks), { yPercent: 0, ...opts });
      gsap.to(inner(imgs), { yPercent: 0, ...opts });
    },
  });

  // batch, matchMedia bağlamı dışında kalabilecek tetikleyiciler döndürür; elle temizle
  return () => triggers.forEach((t) => t.kill());
}
