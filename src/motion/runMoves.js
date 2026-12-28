const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Elemanın sayfadaki yeri. Animasyonun kendi kaydırmasını (transform) saymaz. */
export function placeOf(element) {
  let left = 0;
  let top = 0;
  for (let node = element; node; node = node.offsetParent) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight };
}

/**
 * Hareketleri kaydırmaya bağlar. WebGL gerektirmez.
 * CSS her şeyi son yerinde gösterir; bu modül çalışmazsa sayfa eksiksiz kalır.
 * @param {() => { element: HTMLElement, styleAt: (y: number) => Record<string, string> }[]} createMoves Ölçüler değiştikçe yeniden çağrılır
 */
export async function runMoves(createMoves) {
  if (reducedMotion.matches) return;

  let trackScroll;
  try {
    ({ trackScroll } = await import('../three/scroll.js'));
  } catch (error) {
    console.warn('Kaydırma animasyonları yüklenemedi, görseller yerinde duruyor.', error);
    return;
  }
  if (reducedMotion.matches) return;

  let moves = [];
  let frame = 0;

  function draw() {
    frame = 0;
    for (const move of moves) {
      const style = move.styleAt(scroll.y);
      const key = Object.values(style).join();
      if (key !== move.drawn) for (const [name, value] of Object.entries(style)) move.element.style.setProperty(name, value);
      move.drawn = key;
    }
  }

  function requestDraw() {
    frame ||= requestAnimationFrame(draw);
  }

  const scroll = trackScroll(() => document.documentElement.scrollHeight - window.innerHeight, requestDraw);
  const sizes = new ResizeObserver(() => {
    for (const { element } of moves) element.removeAttribute('style');
    moves = createMoves();
    scroll.refresh();
    draw();
  });
  sizes.observe(document.body);

  reducedMotion.addEventListener('change', () => {
    sizes.disconnect();
    scroll.kill();
    cancelAnimationFrame(frame);
    for (const { element } of moves) element.removeAttribute('style');
  }, { once: true });
}
