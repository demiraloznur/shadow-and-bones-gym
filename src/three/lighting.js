import {
  BackSide,
  BoxGeometry,
  Color,
  CubeCamera,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  NoBlending,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
} from 'three';

const COLD = [0.93, 0.97, 1];
const WARM = [1, 0.97, 0.93];

// Stüdyodaki ışık panelleri: yer, [en, boy], parlaklık, renk. Hepsi ortadaki dumbbell'a bakar.
const PANELS = [
  { position: [-0.55, 0.85, 0.7], size: [0.45, 0.45], power: 7, color: WARM }, // üst sol ana ışık
  { position: [0.75, 0.05, 0.95], size: [0.2, 0.9], power: 1.6, color: WARM }, // sağ dolgu
  { position: [0, 0.75, -0.55], size: [1.5, 0.18], power: 28, color: COLD }, // arkadan üst kenar
  { position: [0, -0.7, -0.55], size: [1.5, 0.18], power: 28, color: COLD }, // arkadan alt kenar
  { position: [-0.85, 0, -0.5], size: [0.18, 1.1], power: 8, color: COLD }, // arkadan sol kenar
  { position: [0.85, 0, -0.5], size: [0.18, 1.1], power: 8, color: COLD }, // arkadan sağ kenar
];

// Parçalı görünümde sapı ve plaka yüzlerini aydınlatan ek ön ışıklar.
const FRONT_PANELS = [-0.9, 0.9].map((x) => ({ position: [x, 0.5, 1.6], size: [0.5, 0.9], power: 15, color: WARM }));

// Zeminde dururken: zemin alttaki paneli ve yan panellerin alt yarısını kapatır (rest.webp'deki gibi).
const FLOOR_PANELS = [
  { position: [-0.55, 0.85, 0.7], size: [0.45, 0.45], power: 13, color: WARM },
  { position: [0.75, 0.25, 0.95], size: [0.2, 0.5], power: 1.5, color: WARM },
  { position: [0, 0.75, -0.55], size: [1.5, 0.18], power: 53, color: COLD },
  { position: [-0.85, 0.3, -0.5], size: [0.18, 0.5], power: 7, color: COLD },
  { position: [0.85, 0.3, -0.5], size: [0.18, 0.5], power: 7, color: COLD },
];

/** Işık panellerini bir ortam haritasına çevirir. Sahnenin bütün ışığı bu haritadan gelir. */
function createEnvironment(generator, panels) {
  const studio = new Scene();
  for (const { position, size, power, color } of panels) {
    const material = new MeshBasicMaterial({ color: new Color(...color).multiplyScalar(power), side: DoubleSide });
    const panel = new Mesh(new PlaneGeometry(...size), material);
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const target = generator.fromScene(studio, 0, 0.01, 10);
  for (const panel of studio.children) {
    panel.geometry.dispose();
    panel.material.dispose();
  }
  return target;
}

/**
 * İki ışık haritasını istenen oranda karıştırıp üçüncüsüne yazar.
 * Harita altı yüzlü bir küptür; her seviyesi daha pürüzlü bir yüzeyin gördüğü ışıktır, bu yüzden hepsi karıştırılır.
 */
function createMixer(renderer, from, to, target) {
  const material = new ShaderMaterial({
    uniforms: { from: { value: from.texture }, to: { value: to.texture }, amount: { value: 0 }, level: { value: 0 } },
    vertexShader: `
      varying vec3 direction;
      void main() { direction = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform samplerCube from, to;
      uniform float amount, level;
      varying vec3 direction;
      void main() { gl_FragColor = mix(textureLod(from, direction, level), textureLod(to, direction, level), amount); }`,
    side: BackSide,
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
  });
  const box = new Mesh(new BoxGeometry(5, 5, 5), material);
  const camera = new CubeCamera(1, 10, target);
  return {
    mix(amount) {
      material.uniforms.amount.value = amount;
      target.texture.mipmaps.forEach(({ width }, level) => {
        material.uniforms.level.value = level;
        camera.activeMipmapLevel = level;
        target.viewport.set(0, 0, width, width);
        camera.update(renderer, box);
      });
      target.viewport.set(0, 0, target.width, target.height);
    },
    dispose() {
      box.geometry.dispose();
      material.dispose();
    },
  };
}

/**
 * draw'un kullanacağı shader'ları arka planda derletir. draw bir kez prova edilir: çizim yerine yalnızca derleme başlar.
 * Prova olmazsa ilk gerçek çizim derlemenin bitmesini bekler ve sayfa o sırada donar.
 */
async function compileFor(renderer, draw) {
  const { render } = renderer;
  const compiling = new Map();
  renderer.render = (scene, camera) => {
    const key = scene.material ?? scene;
    if (!compiling.has(key)) compiling.set(key, renderer.compileAsync(scene, camera));
  };
  try {
    draw();
  } finally {
    renderer.render = render;
  }
  await Promise.all(compiling.values());
}

/** İlk istendiğinde üretir, sonra aynısını verir. */
function lazy(make) {
  let made;
  return () => (made ??= make());
}

/**
 * Sahnenin ışığı. Bir harita üretmek telefonda uzun sürer; açılışta yalnızca hero'nunki üretilir.
 * Kalanlar prepare ile boş zamanda ya da ilk istendiğinde hazırlanır.
 * @returns {Promise<{ textureFor(state): Texture, prepare: Array<() => void | Promise<void>>, dispose(): void }>}
 *   textureFor: birleşik ve parçalı görünümün ışıkları arasında yumuşakça geçer; grounded, zemindeki ışıktır.
 */
export async function createLighting(renderer) {
  const generator = new PMREMGenerator(renderer);
  const made = [generator];
  const keep = (item) => {
    made.push(item);
    return item;
  };

  await compileFor(renderer, () => createEnvironment(generator, PANELS).dispose());
  const assembled = keep(createEnvironment(generator, PANELS));
  const exploded = lazy(() => keep(createEnvironment(generator, [...PANELS, ...FRONT_PANELS])));
  const grounded = lazy(() => keep(createEnvironment(generator, FLOOR_PANELS)));
  const mixed = lazy(() => {
    const target = keep(assembled.clone());
    target.texture.isPMREMTexture = true; // clone bu işareti kopyalamaz
    return { texture: target.texture, amount: 0, mixer: keep(createMixer(renderer, assembled, exploded(), target)) };
  });

  function mix(amount) {
    const result = mixed();
    if (result.amount !== amount) result.mixer.mix(amount);
    result.amount = amount;
    return result.texture;
  }

  return {
    textureFor({ explode, grounded: isGrounded }) {
      if (isGrounded) return grounded().texture;
      return explode === 0 ? assembled.texture : mix(explode);
    },
    prepare: [exploded, () => compileFor(renderer, () => mixed().mixer.mix(0)), grounded],
    dispose() {
      for (const item of made) item.dispose();
    },
  };
}
