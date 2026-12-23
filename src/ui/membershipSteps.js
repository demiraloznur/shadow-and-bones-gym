/** İstenen adıma gidilemiyorsa gidilebilen en ileri adımı verir. Tarayıcının ileri düğmesi eksik bilgiyle onaya atlamasın. */
export function reachableStep(step, { hasPlan, isComplete }) {
  if (!hasPlan) return 1;
  return isComplete ? step : Math.min(step, 2);
}
