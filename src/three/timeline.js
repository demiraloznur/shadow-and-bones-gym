// Sabit kısmın paylaşımı: ilk %60 parçalanma, sonra etiketler, son %20 bekleme.
const EXPLODE_END = 0.6;
const LABELS_END = 0.8;
const LABEL_COUNT = 3;
const MAX_TILT_DEG = 4;

const clamp = (value) => Math.min(Math.max(value, 0), 1);

/** Yumuşak kalkış ve duruş: 0-1 arasını 0-1 arasına götürür. */
export const ease = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

/**
 * Sayfa y piksel kaydırılmışken sahnede ne olduğunu söyler.
 * @param {{ pinStart: number, pinLength: number, fadeLength: number }} track
 *   Bölümün ekrana sabitlendiği yer, sabit kaldığı yol ve ardından sönme yolu (piksel)
 * @returns {{ travel: number, explode: number, labels: number[], opacity: number }} Hepsi 0-1 arası
 */
export function sceneAt(y, { pinStart, pinLength, fadeLength }) {
  const pinned = clamp((y - pinStart) / pinLength);
  const labelLength = (LABELS_END - EXPLODE_END) / LABEL_COUNT;
  return {
    travel: ease(y / pinStart),
    explode: clamp(pinned / EXPLODE_END),
    labels: Array.from({ length: LABEL_COUNT }, (_, i) => ease((pinned - EXPLODE_END) / labelLength - i)),
    opacity: 1 - clamp((y - pinStart - pinLength) / fadeLength),
  };
}

/** İmlecin yerine göre hero eğimi (derece). x ve y: ekranın ortasında 0, kenarlarında -1 ve 1. */
export function pointerTilt(x, y) {
  const reach = Math.max(Math.hypot(x, y), 1);
  return { rotX: (y / reach) * MAX_TILT_DEG, rotY: (x / reach) * MAX_TILT_DEG };
}
