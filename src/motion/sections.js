import { fallAt, progressBetween, rollAngle, rollInAt, swayAt } from './moves.js';
import { placeOf, runMoves } from './runMoves.js';

// Ekran yüksekliğine oranla: hareketin bittiği yer (üstten) ve sürdüğü kaydırma yolu.
const ROLL = { endsAt: 0.55, length: 0.8, alwaysInPlace: true };
const FALL = { endsAt: 0.75, length: 0.3, stagger: 0.25 }; // stagger: ekranın sağ ucundaki bu kadar geç düşer
const SWAY = 10; // Üyelik dumbbell'larının en fazla yatması (derece)
const EMPTY_TOP = 0.08; // yük görsellerinin üstündeki boşluk, boyuna oranla

/**
 * Hareketin başladığı ve bittiği kaydırma konumu.
 * Menüden bölüme atlayınca ekranda görünen her şey yerine oturmuş olur.
 * alwaysInPlace: ekrana sığmayan içerik de bölüme varınca yerindedir.
 */
function windowOf(place, section, { endsAt, length, stagger = 0, alwaysInPlace = false }) {
  const screen = window.innerHeight;
  const anchor = placeOf(section).top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  let end = place.top + place.height / 2 - endsAt * screen;
  if (alwaysInPlace || place.top + place.height <= anchor + screen) end = Math.min(end, anchor - stagger * screen);
  end += (place.left / window.innerWidth) * stagger * screen;
  return { start: end - length * screen, end };
}

/** Programlar: üç plaka birlikte, ekranın sağından yuvarlanarak yerine gelir. */
function programPlates() {
  const section = document.querySelector('#programlar');
  const { start, end } = windowOf(placeOf(section.querySelector('.programs__list')), section, ROLL);
  return [...section.querySelectorAll('.plate')].map((plate) => {
    const place = placeOf(plate);
    const distance = document.documentElement.clientWidth - place.left;
    return {
      element: plate,
      styleAt(y) {
        const { x, angle } = rollInAt(progressBetween(y, start, end), distance, place.width / 2);
        return { transform: `translateX(${x.toFixed(2)}px) rotate(${angle.toFixed(2)}deg)` };
      },
    };
  });
}

/** Ders saatleri: büyük plaka, tablonun yanından aşağı yuvarlanır. Yalnızca dikey gider, tabloya yaklaşmaz. */
function schedulePlate() {
  const section = document.querySelector('#ders-saatleri');
  const plate = section.querySelector('.schedule__plate');
  const { top, height } = placeOf(section);
  const size = plate.offsetWidth;
  if (!size) return []; // dar ekranda gizli
  const travel = height - size;
  return [{
    element: plate,
    styleAt(y) {
      const down = (progressBetween(y, top - window.innerHeight, top + height) - 0.5) * travel;
      return { transform: `translateY(calc(-50% + ${down.toFixed(2)}px)) rotate(${rollAngle(down, size / 2).toFixed(2)}deg)` };
    },
  }];
}

/** Üyelik: dumbbell'lar soldan sağa sırayla yukarıdan iner, sayfa kaydıkça hafifçe yatar. Üstlerindeki yazıya değmeden, boşluğun içinde kalırlar. */
function planDumbbells() {
  const section = document.querySelector('#uyelik');
  const gap = parseFloat(getComputedStyle(section.querySelector('.plans')).marginTop);
  return [...section.querySelectorAll('.plan > img')].map((image) => {
    const place = placeOf(image);
    const { start, end } = windowOf(place, section, FALL);
    const from = gap + place.height * EMPTY_TOP;
    return {
      element: image,
      styleAt(y) {
        const { height, opacity } = fallAt(progressBetween(y, start, end), from);
        const middle = place.top + place.height / 2;
        const sway = swayAt(progressBetween(y, middle - window.innerHeight, middle), SWAY);
        return { transform: `translateY(${-height.toFixed(2)}px) rotate(${sway.toFixed(2)}deg)`, opacity: opacity.toFixed(3) };
      },
    };
  });
}

/** Programlar, Ders saatleri ve Üyelik görsellerini kaydırmaya bağlar. */
export function initSectionMotion() {
  return runMoves(() => [...programPlates(), ...schedulePlate(), ...planDumbbells()]);
}
