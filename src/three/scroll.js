import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { pointerTilt } from './timeline.js';

gsap.registerPlugin(ScrollTrigger);

const SMOOTH_SECONDS = 0.5;

/**
 * Sayfanın kaydırma konumunu yarım saniyelik yumuşatmayla izler. Sayfanın kendi kaydırmasına dokunmaz.
 * @param {() => number} getEnd İzlemenin bittiği kaydırma konumu (piksel)
 */
export function trackScroll(getEnd, onChange) {
  const follower = { progress: 0 };
  const tween = gsap.to(follower, {
    progress: 1,
    ease: 'none',
    onUpdate: onChange,
    scrollTrigger: { start: 0, end: getEnd, scrub: SMOOTH_SECONDS },
  });
  const trigger = tween.scrollTrigger;
  return {
    get y() {
      return follower.progress * trigger.end;
    },
    /** Ölçüler değişince: yeni sınırı alır ve beklemeden doğru yere gelir. */
    refresh() {
      trigger.refresh();
      trigger.getTween()?.progress(1);
    },
    kill() {
      trigger.kill();
      tween.kill();
    },
  };
}

/** Farenin yerine göre yumuşakça değişen eğim. Dokunmatik ekranda hep sıfırdır. */
export function trackPointer(onChange, signal) {
  const tilt = { rotX: 0, rotY: 0 };
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return tilt;

  const options = { duration: 0.8, ease: 'power3', onUpdate: onChange };
  const turnX = gsap.quickTo(tilt, 'rotX', options);
  const turnY = gsap.quickTo(tilt, 'rotY', options);
  const turnTo = ({ rotX, rotY }) => {
    turnX(rotX);
    turnY(rotY);
  };
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    turnTo(pointerTilt((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1));
  }, { passive: true, signal });
  document.documentElement.addEventListener('pointerleave', () => turnTo(pointerTilt(0, 0)), { signal });
  return tilt;
}
