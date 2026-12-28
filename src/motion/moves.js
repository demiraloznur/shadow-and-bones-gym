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

/** Kaydırmanın hangi adımda olduğu: stops[1]'de 1, iki durağın tam ortasında kesirli. */
export function stepAt(y, stops) {
  return stops.slice(1).reduce((step, stop, i) => step + progressBetween(y, stops[i], stop), 0);
}

const SHADOW_EDGES = [88, -8, 50]; // gölge plakanın yüzde kaçına uzanır: karanlık, aydınlık, yarı yarıya
const TURN = 150; // iki adım arasındaki dönüş (derece)

/** Hakkımızda'daki plakanın adıma göre gölgesi ve dönüşü. Her adımda biraz dinlenir. */
export function lightAt(step) {
  const from = Math.min(Math.floor(step), SHADOW_EDGES.length - 2);
  const t = ease(step - from);
  return { edge: SHADOW_EDGES[from] + (SHADOW_EDGES[from + 1] - SHADOW_EDGES[from]) * t, angle: (from + t) * TURN };
}
