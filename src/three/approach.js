// "Her parçanın bir işi var" bölümünün sayfadaki işleri: uzunluğu, ölçüleri ve etiketleri.
const section = document.querySelector('#yaklasim');
const pinned = section.querySelector('.approach__pinned');
const parts = section.querySelector('.parts');
const stageBox = section.querySelector('[data-stage="exploded"]');
const nextSection = section.nextElementSibling;
// CSS'teki dar ekran kuralıyla aynı: dumbbell dikey durur.
const narrow = window.matchMedia('(max-width: 559.98px), (max-width: 767.98px) and (orientation: portrait)');

const FADE_SHARE = 0.6; // bölümden çıkarken sönme yolu, ekran yüksekliğine oranla
const TEXT_GAP = 22; // dikey görünümde plaka ile yazı arası (piksel)

/**
 * Her etiketin gösterdiği parça (HTML'deki sırayla).
 * edge: dikey görünümde çizginin çıktığı kenar, 1 sağ ve -1 sol. clear: yazının yanından geçtiği en geniş parça.
 */
const LABELS = [
  { element: section.querySelector('.part--load'), part: 'plate_5_L', edge: 1, clear: 'plate_5_L' },
  { element: section.querySelector('.part--technique'), part: 'handle', edge: -1, clear: 'plate_5_L' },
  { element: section.querySelector('.part--safety'), part: 'collar_R', edge: 1, clear: 'plate_2_5_R' },
];

export const isVertical = () => narrow.matches;
export const still = stageBox.querySelector('img');

/** Bölümün boyu değişirken, okuyan kişinin önündeki içerik yerinden oynamaz. */
function keepPlace(change) {
  const hasPassed = section.getBoundingClientRect().top < parseFloat(getComputedStyle(pinned).top || 0);
  const before = nextSection.getBoundingClientRect().top;
  document.documentElement.style.overflowAnchor = 'none';
  change();
  const moved = nextSection.getBoundingClientRect().top - before;
  if (hasPassed && moved) window.scrollBy({ top: moved, behavior: 'instant' });
  document.documentElement.style.overflowAnchor = '';
}

/** Kaydırma animasyonuna yer açar. */
export function expand() {
  keepPlace(() => section.classList.add('is-tall'));
}

/** Bölümü normal yüksekliğine, hazır görseline ve hep görünen etiketlerine döndürür. */
export function collapse() {
  keepPlace(() => section.classList.remove('is-tall', 'is-live'));
  for (const { element } of LABELS) element.removeAttribute('style');
}

export function goLive() {
  section.classList.add('is-live');
}

/** Bölümün kaydırma yolu ve ekrana sabitlendiğindeki kutuları. O anki kaydırmadan bağımsızdır. */
export function measure() {
  const top = parseFloat(getComputedStyle(pinned).top);
  const origin = pinned.getBoundingClientRect();
  const whenPinned = (element) => {
    const { left, top: y, width, height } = element.getBoundingClientRect();
    return { left, top: y - origin.top + top, width, height };
  };
  return {
    track: {
      pinStart: section.getBoundingClientRect().top + window.scrollY - top,
      pinLength: section.clientHeight - pinned.offsetHeight,
      fadeLength: pinned.offsetHeight * FADE_SHARE,
    },
    stageRect: whenPinned(stageBox),
    partsRect: whenPinned(parts),
  };
}

/** Etiketleri gösterir; çizgilerin ucunu parçaların ekrandaki gerçek yerine bağlar. */
export function updateLabels(shown, partsRect, partEdge) {
  LABELS.forEach(({ element, part, edge, clear }, i) => {
    element.style.setProperty('--shown', shown[i]);
    if (!shown[i]) return;
    const point = partEdge(part, isVertical() ? edge : -1);
    element.style.setProperty('--part-x', `${point.x - partsRect.left}px`);
    element.style.setProperty('--part-y', `${point.y - partsRect.top}px`);
    element.style.setProperty('--text-x', `${partEdge(clear, edge).x - partsRect.left + edge * TEXT_GAP}px`);
  });
}
