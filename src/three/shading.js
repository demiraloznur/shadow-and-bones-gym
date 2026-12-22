import { DataTexture, LinearFilter, RedFormat } from 'three';

const STEPS = 256;

/**
 * Parçaların birbirine düşürdüğü gölge. Modelin ikinci UV kanalı her köşenin ne kadar açıkta olduğunu söyler:
 * u birleşik dumbbell içinde, v parça tek başınayken (0 kapalı, 1 açık).
 * Doku soldan sağa siyahtan beyaza gider; matris, u ile v arasında parçalanma kadar geçer.
 */
export function createShade() {
  const texture = new DataTexture(Uint8Array.from({ length: STEPS }, (_, i) => i), STEPS, 1, RedFormat);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.channel = 1;
  texture.matrixAutoUpdate = false;
  texture.needsUpdate = true;
  return {
    texture,
    setExplode(explode) {
      texture.matrix.set(1 - explode, explode, 0, 0, 0, 0, 0, 0, 1);
    },
  };
}
