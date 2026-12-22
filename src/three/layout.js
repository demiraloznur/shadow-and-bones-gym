/**
 * Ekrandaki bir kutunun (piksel) 3D dünyadaki karşılığını bulur.
 * Kamera ekranın ortasına bakar; `distance` uzaklıktaki düzlem ölçü alınır.
 * @returns {{ x: number, y: number, width: number }} Kutunun merkezi ve genişliği
 */
export function rectToWorld(rect, viewport, { fovDeg, distance }) {
  const worldHeight = 2 * distance * Math.tan((fovDeg * Math.PI) / 360);
  const unitsPerPixel = worldHeight / viewport.height;
  return {
    x: (rect.left + rect.width / 2 - viewport.width / 2) * unitsPerPixel,
    y: (viewport.height / 2 - rect.top - rect.height / 2) * unitsPerPixel,
    width: rect.width * unitsPerPixel,
  };
}
