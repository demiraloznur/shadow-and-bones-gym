import { rectToWorld } from './layout.js';

/** Yerleşimin ölçü aldığı kamera. Ekran koordinatları bununla 3D dünyaya çevrilir. */
export const CAMERA = { fovDeg: 30, distance: 5 };

/**
 * Hazır görsellerin çekildiği pozlar (açılar derece).
 * lightZ: ışıkların dönüşü. Dikey pozda modelle birlikte döner, yoksa plaka yüzleri griye çalar.
 * grounded: dumbbell zeminde durur, zemin alttan gelen ışığı keser.
 * still: kırpılmış görselin kapladığı genişlik (dikey pozda yükseklik) ve merkezinin modelin merkezine uzaklığı (metre).
 */
export const POSES = {
  hero: {
    rotX: 0,
    rotY: 20,
    rotZ: -25,
    explode: 0,
    lightZ: 0,
    still: { width: 0.32759, centerX: -0.001175, centerY: 0.0015275 },
  },
  exploded: { rotX: 4, rotY: 0, rotZ: 0, explode: 1, lightZ: 0, still: { width: 0.975, centerX: 0, centerY: 0 } },
  // Dar ekran: sol uç yukarıda, böylece etiketler HTML'deki sırayla yukarıdan aşağı okunur.
  explodedVertical: {
    rotX: 4,
    rotY: 0,
    rotZ: -90,
    explode: 1,
    lightZ: -90,
    still: { height: 0.975, centerX: 0, centerY: 0 },
  },
  // rest.webp ile aynı duruş.
  rest: {
    rotX: 14,
    rotY: -32,
    rotZ: 0,
    explode: 0,
    lightZ: 0,
    grounded: true,
    still: { width: 0.51427, centerX: 0, centerY: -0.024733 },
  },
};

/** Modeli, ekrandaki kutuda duran hazır görselle aynı yere ve boyuta getiren durum. */
export function stateForRect({ still, ...pose }, rect, viewport, camera = CAMERA) {
  const box = rectToWorld(rect, viewport, camera);
  const scale = still.height ? (box.width * rect.height) / rect.width / still.height : box.width / still.width;
  return { x: box.x - still.centerX * scale, y: box.y - still.centerY * scale, scale, ...pose, opacity: 1 };
}

/** İki durumun arasını bulur. t: 0 başlangıç, 1 bitiş. */
export function interpolateState(from, to, t) {
  const amount = Math.min(Math.max(t, 0), 1);
  return Object.fromEntries(Object.keys(from).map((key) => [key, from[key] + (to[key] - from[key]) * amount]));
}
