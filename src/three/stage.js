import { Box3, MathUtils, NeutralToneMapping, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { partFanDeg, partOffsetX } from './explode.js';
import { createLighting } from './lighting.js';
import { createShade } from './shading.js';
import { CAMERA } from './states.js';

const MODEL_URL = `${import.meta.env.BASE_URL}models/dumbbell.glb`;
// Hazır görsellerin çekildiği kamera uzaklığı, model ölçeği 1 iken (metre).
const EYE_DISTANCE = { assembled: 1.8, exploded: 3 };
const { degToRad, lerp } = MathUtils;

const pixelRatio = () => Math.min(window.devicePixelRatio, window.innerWidth < 768 ? 1.5 : 2);

/** Araya girip tarayıcıya dokunma ve kaydırmaya yanıt verme fırsatı tanır. */
const pause = () => new Promise((resolve) => setTimeout(resolve));

/** Three.js sahnesini kurar. Ağır adımların arasında durur ki sayfa donmasın. Yalnızca setState çağrıldığında çizer; resize'dan sonra setState gerekir. */
export async function createStage(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = NeutralToneMapping; // Blender render'larıyla aynı renkler

  let model;
  try {
    model = (await new GLTFLoader().loadAsync(MODEL_URL)).scene;
  } catch (error) {
    renderer.dispose();
    throw error;
  }

  await pause();
  const lighting = await createLighting(renderer);
  await pause();
  const shade = createShade();
  const scene = new Scene();
  scene.environment = lighting.textureFor({ explode: 0 });
  scene.add(model);
  model.rotation.order = 'ZXY'; // Blender'daki poz sırası: önce Y, sonra X, en son Z

  const parts = [];
  const textures = new Set([shade.texture]);
  model.traverse((object) => {
    if (/^(handle|.+_[LR])$/.test(object.name)) {
      const { min, max } = new Box3().setFromObject(object);
      parts.push({ object, restX: object.position.x, radius: (max.y - min.y) / 2 });
    }
    if (object.material) object.material.aoMap = shade.texture;
    for (const map of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) {
      const texture = object.material?.[map];
      if (!texture) continue;
      texture.anisotropy = 8;
      textures.add(texture);
    }
  });

  const camera = new PerspectiveCamera();

  /**
   * Göz her zaman modelin tam karşısında durur, görüntü ekranda kaydırılır (fotoğraftaki lens kaydırma gibi).
   * Böylece dumbbell ekranın neresinde olursa olsun perspektifi hazır görselle aynı kalır.
   */
  function aimCamera({ x, y, scale, explode }) {
    const eye = lerp(EYE_DISTANCE.assembled, EYE_DISTANCE.exploded, explode) * scale;
    const near = eye * 0.5;
    const halfHeight = CAMERA.distance * Math.tan(degToRad(CAMERA.fovDeg) / 2);
    const halfWidth = (halfHeight * canvas.clientWidth) / canvas.clientHeight;
    const k = near / eye;
    camera.position.set(x, y, eye);
    camera.projectionMatrix.makePerspective(
      (-halfWidth - x) * k, (halfWidth - x) * k, (halfHeight - y) * k, (-halfHeight - y) * k, near, eye * 1.5,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  function setState(state) {
    const { x, y, scale, rotX, rotY, rotZ, lightZ, explode, opacity, grounded } = state;
    model.position.set(x, y, 0);
    model.scale.setScalar(scale);
    model.rotation.set(degToRad(rotX), degToRad(rotY), degToRad(rotZ));
    for (const { object, restX } of parts) {
      object.position.x = restX + partOffsetX(object.name, explode);
      object.rotation.y = degToRad(partFanDeg(object.name, explode));
    }
    scene.environment = lighting.textureFor({ explode, grounded });
    scene.environmentRotation.z = degToRad(lightZ);
    shade.setExplode(explode);
    canvas.style.opacity = opacity;
    aimCamera(state);
    renderer.render(scene, camera);
  }

  function resize() {
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  }

  /** Son çizimde parçanın üst (side 1) ya da alt (side -1) kenarının tuvaldeki yeri (piksel). */
  function partEdge(name, side) {
    const { object, radius } = parts.find((part) => part.object.name === name);
    const point = object.localToWorld(new Vector3(0, side * radius, 0)).project(camera);
    return { x: ((point.x + 1) / 2) * canvas.clientWidth, y: ((1 - point.y) / 2) * canvas.clientHeight };
  }

  resize();
  for (const texture of textures) {
    renderer.initTexture(texture);
    await pause();
  }
  await renderer.compileAsync(scene, camera);

  return {
    setState,
    resize,
    partEdge,
    prepare: lighting.prepare,
    dispose() {
      model.traverse(({ geometry, material }) => {
        geometry?.dispose();
        material?.dispose();
      });
      for (const texture of textures) texture.dispose();
      lighting.dispose();
      renderer.dispose();
    },
  };
}
