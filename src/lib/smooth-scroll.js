// Lenis (yumuşak kaydırma) + ScrollTrigger senkronu.
// Lenis kendi requestAnimationFrame döngüsünü kullanmaz; GSAP'in ticker'ına bağlanır,
// böylece kaydırma ve animasyonlar aynı karede hesaplanır.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LENIS } from '../config.js';

export function initSmoothScroll() {
  const lenis = new Lenis({ lerp: LENIS.lerp, anchors: true, autoRaf: false });

  // Lenis her kaydırdığında ScrollTrigger konumları güncellesin
  lenis.on('scroll', ScrollTrigger.update);

  // gsap.ticker saniye verir, Lenis milisaniye bekler
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  // Sekme arkaplandan dönünce animasyonların "zıplamasını" önler
  gsap.ticker.lagSmoothing(0);

  // Temizleme: matchMedia bağlamı değişince (ör. reduced-motion açılınca) çağrılır
  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}
