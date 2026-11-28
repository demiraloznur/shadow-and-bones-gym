// Lenis (yumuşak kaydırma) + ScrollTrigger senkronu.
// Lenis kendi requestAnimationFrame döngüsünü kullanmaz; GSAP'in ticker'ına bağlanır,
// böylece kaydırma ve animasyonlar aynı karede hesaplanır.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LENIS } from '../config.js';

// Aktif Lenis örneği (reduced-motion'da null kalır). Başa dön butonu kullanır.
let activeLenis = null;

// Sayfanın en üstüne kaydırır: Lenis varsa onun üzerinden (yumuşak),
// yoksa tarayıcının kendi kaydırmasıyla (reduced-motion'da anında).
export function scrollToTop() {
  if (activeLenis) activeLenis.scrollTo(0);
  else window.scrollTo({ top: 0 });
}

export function initSmoothScroll() {
  const lenis = new Lenis({ lerp: LENIS.lerp, anchors: true, autoRaf: false });
  activeLenis = lenis;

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
    activeLenis = null;
  };
}
