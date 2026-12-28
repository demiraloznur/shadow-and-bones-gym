import { lightAt, stepAt } from './moves.js';
import { placeOf, runMoves } from './runMoves.js';

/** Hakkımızda: plaka ekranda sabit durur; hikâye ilerledikçe döner, gölgesi çekilir ve yarıya kadar geri gelir. */
function storyPlate() {
  const stage = document.querySelector('.story__stage');
  const plate = stage.querySelector('.story__plate');
  const headerHeight = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  // Dar ekranda yazılar plakanın altından, geniş ekranda yanından geçer.
  const isBeside = stage.offsetLeft > 0;
  const textTop = headerHeight + (isBeside ? 0 : stage.offsetHeight);
  const middle = (textTop + window.innerHeight) / 2;
  const stops = [...document.querySelectorAll('.story__step')].map((step) => {
    const { top, height } = placeOf(step);
    return Math.max(top + height / 2 - middle, 0);
  });
  const light = (y) => lightAt(stepAt(y, stops));
  return [
    { element: plate, styleAt: (y) => ({ '--shadow-edge': `${light(y).edge.toFixed(2)}%` }) },
    { element: plate.querySelector('img'), styleAt: (y) => ({ transform: `rotate(${light(y).angle.toFixed(2)}deg)` }) },
  ];
}

export function initStoryMotion() {
  return runMoves(storyPlate);
}
