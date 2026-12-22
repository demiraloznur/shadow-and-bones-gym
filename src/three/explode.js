// Tam açılmış hâldeki kayma (metre) ve dönüş (derece). blender/render_previews.py ile aynı.
const OFFSETS = { plate_5: 0.154, plate_2_5: 0.2185, plate_1_25: 0.274, collar: 0.313 };
const FAN_DEG = 24;

/** 'plate_5_R' -> { offset: 0.154, side: 1 }. Hareketsiz parçalar için null. */
function movingPart(partName) {
  const [, base, side] = partName.match(/^(.+)_([LR])$/) ?? [];
  return base in OFFSETS ? { offset: OFFSETS[base], side: side === 'R' ? 1 : -1 } : null;
}

/** Parçanın sap boyunca yerinden ne kadar uzaklaştığı. explode: 0 birleşik, 1 tam açık. */
export function partOffsetX(partName, explode) {
  const part = movingPart(partName);
  return part ? part.side * part.offset * explode : 0;
}

/** Parçanın kendi merkezinde, dikey eksendeki dönüşü. */
export function partFanDeg(partName, explode) {
  const part = movingPart(partName);
  return part ? -part.side * FAN_DEG * explode : 0;
}
