// FELSEFE — sabitlenen (pinned) bölüm, büyüyen arka plan, sırayla aydınlanan üç satır.
// Kullanılan GSAP özellikleri:
// - ScrollTrigger pin: bölüm, belirlenen kaydırma mesafesi boyunca ekranda sabit kalır.
// - timeline + scrub: arka plan büyümesi ve satırlar tek zaman çizelgesinde,
//   kaydırma ilerledikçe oynar. Konum parametresi (ör. 0.4) adımların sırasını belirler.
// - gsap.set: başlangıç durumu JS'te verilir. Böylece JS yoksa veya reduced-motion
//   açıksa CSS'teki tam görünür hal kalır.
// Mobilde pin yok: her satır ekranın ortasına gelince kendi küçük scrub'ıyla aydınlanır.
import { gsap } from 'gsap';
import { PHILOSOPHY, SCRUB } from '../config.js';

export function initPhilosophy({ isDesktop }) {
  const section = document.querySelector('.philosophy');
  if (!section) return;

  const bg = section.querySelector('.philosophy__bg img');
  const lines = [...section.querySelectorAll('.philosophy__line')];
  const bases = lines.map((l) => l.querySelector('.philosophy__base'));
  const lits = lines.map((l) => l.querySelector('.philosophy__lit'));

  // Başlangıç: satırlar soluk, vurgu kopyaları görünmez
  gsap.set(bases, { opacity: PHILOSOPHY.dimOpacity });
  gsap.set(lits, { opacity: 0 });

  if (isDesktop) {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: PHILOSOPHY.pinLength,
        pin: true,
        scrub: SCRUB,
      },
    });

    // Arka plan tüm pin süresince 1 → 1.15 büyür (süre 3 birim)
    tl.fromTo(bg, { scale: 1 }, { scale: PHILOSOPHY.bgScale, duration: 3 }, 0);

    // Satırlar: 0.3, 1.2, 2.1 noktalarında sırayla aydınlanır
    lines.forEach((_, i) => {
      const at = 0.3 + i * 0.9;
      tl.to(lits[i], { opacity: 1, duration: 0.5 }, at);
      tl.to(bases[i], { opacity: 0, duration: 0.5 }, at);
    });
    return;
  }

  // Mobil: pin yok, satır başına ayrı tetikleyici
  lines.forEach((line, i) => {
    const st = { trigger: line, start: 'top 75%', end: 'top 45%', scrub: SCRUB };
    gsap.to(lits[i], { opacity: 1, ease: 'none', scrollTrigger: st });
    gsap.to(bases[i], { opacity: 0, ease: 'none', scrollTrigger: { ...st } });
  });
}
