// HERO — iki katmanlı parallax + harf harf kaybolan başlık.
// Kullanılan GSAP özellikleri:
// - ScrollTrigger + scrub: animasyonun ilerlemesi kaydırma miktarına bağlanır (zamana değil).
// - Farklı yPercent değerleri: arka plan ve sporcu farklı hızda kayar → derinlik hissi.
// - SplitText: başlık kelimelere ve harflere bölünür; aria-label otomatik eklenir,
//   ekran okuyucu başlığı tek parça okur.
// - stagger: her harf bir öncekinden biraz sonra hareket eder.
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { HERO, SCRUB } from '../config.js';

export function initHero({ isDesktop }) {
  const section = document.querySelector('.hero');
  if (!section) return;

  const bg = section.querySelector('.hero__bg img');
  const athlete = section.querySelector('.hero__athlete'); // yoksa null
  const title = section.querySelector('.hero__title');
  const cta = section.querySelector('.hero__content .button');

  // Ortak tetikleyici: hero ekranın üstüne yaslandığı andan tamamen çıkana kadar
  const scrollTrigger = {
    trigger: section,
    start: 'top top',
    end: 'bottom top',
    scrub: SCRUB,
  };

  // Parallax: arka plan aşağı itilir (yavaş görünür)
  gsap.to(bg, { yPercent: HERO.bgShift, ease: 'none', scrollTrigger });

  // Sporcu yalnızca dosya varsa (media.js yoksa kaldırır)
  if (athlete) {
    gsap.to(athlete, { yPercent: HERO.athleteShift, ease: 'none', scrollTrigger });
  }

  // Başlığı harflere böl. "words" da istenir ki satır kelime ortasından kırılmasın.
  const split = SplitText.create(title, { type: 'words,chars' });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      // mobilde hero daha kısa; başlık daha erken kaybolsun
      end: isDesktop ? '55% top' : '45% top',
      scrub: SCRUB,
    },
  });

  tl.to(split.chars, {
    yPercent: -120,
    opacity: 0,
    ease: 'power2.in',
    duration: HERO.charDuration,
    stagger: HERO.charStagger,
  }).to(cta, { y: -40, opacity: 0, ease: 'power1.in' }, 0);

  // matchMedia bağlamı kapanınca harf bölmeyi geri al (orijinal HTML döner)
  return () => split.revert();
}
