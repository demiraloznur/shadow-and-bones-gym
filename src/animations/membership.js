// ÜYELİK — fiyat kartları ekrana girince sırayla yükselir (bir kez).
// Kullanılan GSAP özellikleri:
// - ScrollTrigger.batch: birlikte ekrana giren kartları gruplar; stagger ile soldan sağa
//   (mobilde yukarıdan aşağı) sırayla oynatır.
// - once: true: animasyon bir kez oynar, geri sarılmaz.
// "Önerilen" kartın vurgusu CSS'te statik; animasyon tüm kartlarda aynıdır.
// Reduced-motion'da bu dosya hiç çalışmaz, kartlar baştan görünür.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MEMBERSHIP } from '../config.js';

export function initMembership() {
  const cards = gsap.utils.toArray('.plan-card');
  if (!cards.length) return;

  gsap.set(cards, { y: MEMBERSHIP.rise, opacity: 0 });

  const triggers = ScrollTrigger.batch(cards, {
    start: MEMBERSHIP.start,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        y: 0,
        opacity: 1,
        duration: MEMBERSHIP.duration,
        ease: MEMBERSHIP.ease,
        stagger: MEMBERSHIP.stagger,
      }),
  });

  return () => triggers.forEach((t) => t.kill());
}
