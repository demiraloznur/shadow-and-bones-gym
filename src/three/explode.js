import { ease } from './timeline.js';

// Tam açılmış hâldeki kayma (metre) ve dönüş (derece). blender/render_previews.py ile aynı.
const OFFSETS = { plate_5: 0.154, plate_2_5: 0.2185, plate_1_25: 0.274, collar: 0.313 };
const FAN_DEG = 24;

// Gerçek sökme sırası. Her parça yolun %40'ında hareket eder, bir sonraki %20 sonra yola çıkar.
const ORDER = ['collar', 'plate_1_25', 'plate_2_5', 'plate_5'];
const MOVE_LENGTH = 0.4;
const MOVE_DELAY = 0.2;
// Plaka önce vidalı uçtan kurtulur, ancak yolunun son %30'unda döner.
const FAN_START = 0.7;

/** 'plate_5_R' -> { base: 'plate_5', side: 1 }. Hareketsiz parçalar için null. */
function movingPart(partName) {
  const [, base, side] = partName.match(/^(.+)_([LR])$/) ?? [];
  return base in OFFSETS ? { base, side: side === 'R' ? 1 : -1 } : null;
}

/** Parçanın kendi yolunun ne kadarını aldığı (0-1). explode: 0 birleşik, 1 tam açık. */
export function partProgress(partName, explode) {
  const part = movingPart(partName);
  return part ? ease((explode - ORDER.indexOf(part.base) * MOVE_DELAY) / MOVE_LENGTH) : 0;
}

/** Parçanın sap boyunca yerinden ne kadar uzaklaştığı (metre). */
export function partOffsetX(partName, explode) {
  const part = movingPart(partName);
  return part ? part.side * OFFSETS[part.base] * partProgress(partName, explode) : 0;
}

/** Parçanın kendi merkezinde, dikey eksendeki dönüşü (derece). */
export function partFanDeg(partName, explode) {
  const turn = ease((partProgress(partName, explode) - FAN_START) / (1 - FAN_START));
  return turn === 0 ? 0 : -movingPart(partName).side * FAN_DEG * turn;
}
