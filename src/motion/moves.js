import { ease } from '../three/timeline.js';

// Kaydırma animasyonlarının hesapları. Sayfayı bilmezler: sayı alır, sayı verirler.

/** value'nun start ile end arasında ne kadar ilerlediği, 0-1 arasında. */
export function progressBetween(value, start, end) {
  return Math.min(Math.max((value - start) / (end - start), 0), 1);
}

/** Kaymadan yuvarlanan tekerleğin, gittiği yola karşılık dönüşü (derece). Radyan olarak: yol / yarıçap. */
export function rollAngle(distance, radius) {
  return ((distance / radius) * 180) / Math.PI;
}

/** Sağdan yuvarlanan plaka: yavaş kalkar, yavaşlayarak yerine gelir. x: yerine kalan yol (piksel), angle: dönüş (derece). */
export function rollInAt(t, distance, radius) {
  const x = distance * (1 - ease(t));
  return { x, angle: rollAngle(x, radius) };
}

/** Ağır bir cismin düşüşü: hızlanarak iner, yerinde durur, sekmez. height: yere kalan yol. */
export function fallAt(t, from) {
  return { height: from * (1 - t * t), opacity: Math.min(t / 0.4, 1) };
}

/** Ekranda aşağıdan yukarı geçen cismin yavaşça yatması (derece). t: 0 ekranın altı, 1 üstü. */
export function swayAt(t, maxDegrees) {
  return maxDegrees * (1 - 2 * t);
}
