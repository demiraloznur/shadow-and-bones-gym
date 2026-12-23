import { fallAt, progressBetween } from '../motion/moves.js';
import * as approach from './approach.js';
import { POSES, interpolateState, stateForRect } from './states.js';
import { sceneAt } from './timeline.js';
import * as trial from './trial.js';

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

/** Tarayıcının boş kaldığı ilk ana kadar bekler (Safari'de kısa bir süre). */
const idle = () => new Promise((resolve) => (window.requestIdleCallback ?? ((run) => setTimeout(run, 200)))(resolve));

/**
 * Hero, "Her parçanın bir işi var" ve deneme formu bölümlerindeki hazır görsellerin yerine tek bir canlı model koyar.
 * Herhangi bir adım başarısız olursa görseller ve normal bölüm yüksekliği geri gelir.
 */
export async function initLive() {
  if (reducedMotion.matches) return;
  // Kaydırma yolunu index.html en başta ayırdı; model gelmeyecekse geri alınır.
  if (!hasWebGL()) return approach.collapse();

  const heroBox = document.querySelector('[data-stage="hero"]');
  const stills = [heroBox.querySelector('img'), approach.still, trial.still];
  const canvas = document.createElement('canvas');
  canvas.className = 'stage-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const listeners = new AbortController();
  const { signal } = listeners;
  let stage;
  let scroll;
  let tilt;
  let layout;
  let drawn;
  let frame = 0;

  function measure() {
    const { left, top, width, height } = heroBox.getBoundingClientRect();
    const { track, stageRect, partsRect } = approach.measure();
    const viewport = { width: canvas.clientWidth, height: canvas.clientHeight };
    const explodedPose = approach.isVertical() ? POSES.explodedVertical : POSES.exploded;
    layout = {
      track,
      partsRect,
      hero: stateForRect(POSES.hero, { left, top: top + window.scrollY, width, height }, viewport),
      exploded: stateForRect(explodedPose, stageRect, viewport),
      viewport,
      landing: trial.measure(viewport.height),
    };
    drawn = null;
  }

  /** Tuvali yerleştirir ve durumu çizer. pageTop: tuvalin sayfadaki yeri; null ise ekrana sabittir. */
  function show(state, pageTop) {
    const isPinned = pageTop === null;
    canvas.style.position = isPinned ? '' : 'absolute';
    canvas.style.top = isPinned ? '' : `${pageTop}px`;
    const isVisible = state.opacity > 0 && (isPinned || Math.abs(window.scrollY - pageTop) < canvas.clientHeight);
    canvas.style.visibility = isVisible ? '' : 'hidden';
    if (!isVisible) return false;
    const key = Object.values(state).join();
    if (key !== drawn) stage.setState(state);
    drawn = key;
    return true;
  }

  /** Hero'dan parçalı görünümün sonuna kadar. */
  function drawApproach() {
    const { track, partsRect, hero, exploded } = layout;
    const { travel, explode, labels, opacity } = sceneAt(scroll.y, track);

    const state = { ...interpolateState(hero, exploded, travel), explode, opacity };
    state.rotX += tilt.rotX * (1 - travel);
    state.rotY += tilt.rotY * (1 - travel);
    // Bölüm bitince tuval sayfaya tutunur ve onunla birlikte yukarı kayar.
    const pinEnd = track.pinStart + track.pinLength;
    if (show(state, window.scrollY > pinEnd ? pinEnd : null)) approach.updateLabels(labels, partsRect, stage.partEdge);
  }

  /** Deneme formu: dumbbell birleşik hâlde yukarıdan iner ve gölgeli zemine oturur. */
  function drawTrial() {
    const { landing, viewport } = layout;
    const progress = progressBetween(scroll.y, landing.start, landing.end);
    const { height, opacity } = fallAt(progress, landing.height);
    const rect = { ...landing.rect, top: landing.rect.top - height };
    trial.showFloor(progress ** 2);
    show({ ...stateForRect(POSES.rest, rect, viewport), opacity }, landing.canvasTop);
  }

  function draw() {
    frame = 0;
    if (!stage || document.hidden) return;
    if (scroll.y < layout.landing.start) {
      trial.showFloor(0);
      drawApproach();
    } else {
      drawTrial();
    }
  }

  function requestDraw() {
    frame ||= requestAnimationFrame(draw);
  }

  const sizes = new ResizeObserver(() => {
    if (!stage) return;
    stage.resize();
    measure();
    scroll.refresh();
    draw(); // aynı karede çiz, yoksa boyut değişirken dumbbell bir an kayar
  });

  function showStills() {
    listeners.abort();
    sizes.disconnect();
    scroll?.kill();
    cancelAnimationFrame(frame);
    for (const image of stills) image.style.opacity = '';
    canvas.remove();
    approach.collapse();
    trial.goStill();
    stage?.dispose();
    stage = null;
  }

  try {
    await firstPaint(stills[0]);
    const [{ createStage }, { trackScroll, trackPointer }] = await Promise.all([import('./stage.js'), import('./scroll.js')]);
    document.body.append(canvas);
    canvas.addEventListener('webglcontextlost', () => {
      console.warn('3D bağlantısı koptu, hazır görsele dönüldü.');
      showStills();
    }, { signal });
    stage = await createStage(canvas);
    if (signal.aborted || reducedMotion.matches) return showStills();

    approach.goLive();
    trial.goLive();
    measure();
    scroll = trackScroll(() => layout.landing.end, requestDraw);
    tilt = trackPointer(requestDraw, signal);
    scroll.refresh();
  } catch (error) {
    console.warn('3D model yüklenemedi, hazır görsel gösteriliyor.', error);
    return showStills();
  }

  window.addEventListener('scroll', requestDraw, { passive: true, signal });
  document.addEventListener('visibilitychange', requestDraw, { signal });
  reducedMotion.addEventListener('change', showStills, { signal });
  for (const element of [canvas, heroBox, document.body]) sizes.observe(element);

  draw();
  // Tuval görselin üstünde belirir, görsel ancak o zaman gizlenir: arada karanlık bir an olmaz.
  await canvas.animate({ opacity: [0, canvas.style.opacity] }, FADE_MS).finished;
  await trial.floorReady();
  if (!stage) return;
  for (const image of stills) image.style.opacity = 0; // opacity alternatif metni ekran okuyucudan saklamaz
  trial.revealFloor();

  // Aşağıdaki bölümlerin ışıkları, kişi oraya varmadan boş zamanda birer birer hazırlanır.
  for (const prepare of stage.prepare) {
    await idle();
    if (!stage) return;
    await prepare();
  }
}
