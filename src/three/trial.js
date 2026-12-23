// Deneme formu bölümünün sayfadaki işleri: canlı dumbbell'ın ineceği yer, yol ve gölgeli zemin.
const section = document.querySelector('#ucretsiz-dene');
const stageBox = section.querySelector('[data-stage="rest"]');
const above = section.previousElementSibling.querySelector('.wrap');

const LANDS_AT = 0.6; // görselin ortası ekranın bu yüksekliğine gelince dumbbell yere değer
const FALL_LENGTH = 0.5; // düşüşün sürdüğü kaydırma yolu; ikisi de ekran yüksekliğine oranla
const MARGIN = 24;
const EMPTY_TOP = 0.24; // görselde dumbbell'ın üstünde kalan ışık payı, boyuna oranla

let floor;

export const still = stageBox.querySelector('img');

/** Zemini yalnızca canlı model varken ekler; yoksa rest.webp kendi zeminiyle durur. Görselin yerini alana kadar gizlidir. */
export function goLive() {
  floor = new Image(still.width, still.height);
  floor.src = `${import.meta.env.BASE_URL}renders/rest-floor.webp`;
  floor.alt = '';
  floor.className = 'trial__floor';
  floor.style.opacity = 0;
  floor.style.visibility = 'hidden';
  stageBox.prepend(floor);
}

/** Hazır görsel gizlenirken aynı anda çağrılır: zemin görselin üstüne binerse dumbbell saydam görünür. */
export function revealFloor() {
  floor.style.visibility = '';
}

export const floorReady = () => floor.decode().catch(() => {});

export function goStill() {
  floor?.remove();
}

/**
 * İnişin ölçüleri. Tuval bu bölümde sayfaya tutunur ve onunla kayar; alt kenarı zeminin hemen altındadır.
 * @returns {{ canvasTop: number, rect: object, height: number, start: number, end: number }}
 *   rect: görselin tuval içindeki kutusu, height: düşüş yüksekliği, start ve end: kaydırma konumları (piksel)
 */
export function measure(canvasHeight) {
  const { left, top: y, width, height: boxHeight } = stageBox.getBoundingClientRect();
  const top = y + window.scrollY;
  const dumbbellTop = top + boxHeight * EMPTY_TOP;
  const canvasTop = top + boxHeight + MARGIN - canvasHeight;
  const header = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  const anchor = section.getBoundingClientRect().top + window.scrollY - header;
  // Menüden forma atlayan kişi dumbbell'ı yerinde bulur.
  const end = Math.min(top + boxHeight / 2 - LANDS_AT * window.innerHeight, anchor);
  return {
    canvasTop,
    rect: { left, top: top - canvasTop, width, height: boxHeight },
    // Önceki bölümün yazılarına değmeden ve tuvalin üst kenarında kesilmeden inebileceği yükseklik.
    height: Math.min(dumbbellTop - (above.getBoundingClientRect().bottom + window.scrollY), dumbbellTop - canvasTop),
    start: end - FALL_LENGTH * window.innerHeight,
    end,
  };
}

/** Dumbbell yaklaştıkça zemin ve gölgesi belirir. */
export function showFloor(amount) {
  floor.style.opacity = amount;
}
