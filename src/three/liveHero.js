import { POSES, stateForRect } from './states.js';

const FADE_MS = 200;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function hasWebGL() {
  // Yazılımla (ekran kartsız) çizen tarayıcıda model takılır; orada da hazır görsel kalır.
  const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return Boolean(context);
}

/** Hazır görsel ekrana çizilip sayfa yüklenene kadar bekler; 3D ilk açılışı yavaşlatmaz. */
async function firstPaint(image) {
  await image.decode();
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
  }
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
}

/**
 * Hero'daki hazır görselin yerine canlı 3D modeli koyar.
 * Herhangi bir adım başarısız olursa görsel yerinde kalır.
 */
export async function initLiveHero() {
  if (reducedMotion.matches || !hasWebGL()) return;

  const box = document.querySelector('[data-stage="hero"]');
  const image = box.querySelector('img');
  const canvas = document.createElement('canvas');
  canvas.className = 'stage-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  let stage;
  let isVisible = true;
  let frame = 0;
  const listeners = new AbortController();

  function draw() {
    frame = 0;
    if (!stage || !isVisible || document.hidden) return;
    // Tuval sayfayla birlikte kayar ve her çizimde ekrana geri getirilir; dumbbell başlığa göre titremez.
    canvas.style.transform = `translateY(${window.scrollY}px)`;
    const viewport = { width: canvas.clientWidth, height: canvas.clientHeight };
    stage.setState(stateForRect(POSES.hero, box.getBoundingClientRect(), viewport));
  }

  function requestDraw() {
    frame ||= requestAnimationFrame(draw);
  }

  function showStill() {
    listeners.abort();
    sizes.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    image.style.opacity = '';
    canvas.remove();
    stage?.dispose();
    stage = null;
  }

  const sizes = new ResizeObserver((entries) => {
    if (entries.some(({ target }) => target === canvas)) stage?.resize();
    draw(); // aynı karede çiz, yoksa boyut değişirken dumbbell bir an kayar
  });
  const visibility = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    canvas.style.visibility = isVisible ? '' : 'hidden';
    requestDraw();
  });

  try {
    await firstPaint(image);
    const { createStage } = await import('./stage.js');
    document.body.append(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      console.warn('3D bağlantısı koptu, hazır görsele dönüldü.');
      showStill();
    }, { signal: listeners.signal });
    stage = await createStage(canvas);
  } catch (error) {
    console.warn('3D model yüklenemedi, hazır görsel gösteriliyor.', error);
    showStill();
    return;
  }
  if (listeners.signal.aborted || reducedMotion.matches) return showStill();

  const { signal } = listeners;
  window.addEventListener('scroll', requestDraw, { passive: true, signal });
  document.addEventListener('visibilitychange', requestDraw, { signal });
  reducedMotion.addEventListener('change', showStill, { signal });
  sizes.observe(canvas);
  sizes.observe(box);
  sizes.observe(document.body);
  visibility.observe(box.closest('section'));

  draw();
  // Tuval görselin üstünde belirir, görsel ancak o zaman gizlenir: arada karanlık bir an olmaz.
  await canvas.animate({ opacity: [0, 1] }, FADE_MS).finished;
  if (stage) image.style.opacity = 0; // opacity alternatif metni ekran okuyucudan saklamaz
}
