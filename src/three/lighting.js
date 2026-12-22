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
 * Sahnenin ışığı. setExplode, birleşik ve parçalı görünümün ışıkları arasında yumuşakça geçer.
 * grounded, dumbbell zemindeyken kullanılan ışıktır.
 * @returns {{ texture: Texture, grounded: Texture, setExplode(explode: number): void, dispose(): void }}
 */
export function createLighting(renderer) {
  const generator = new PMREMGenerator(renderer);
  const assembled = createEnvironment(generator, PANELS);
  const exploded = createEnvironment(generator, [...PANELS, ...FRONT_PANELS]);
  const mixed = createEnvironment(generator, PANELS);
  const grounded = createEnvironment(generator, FLOOR_PANELS);
  generator.dispose();

  const mixer = createMixer(renderer, assembled, exploded, mixed);
  let current = 0;

  return {
    texture: mixed.texture,
    grounded: grounded.texture,
    setExplode(explode) {
      if (explode === current) return;
      current = explode;
      mixer.mix(explode);
    },
    dispose() {
      for (const item of [assembled, exploded, mixed, grounded, mixer]) item.dispose();
    },
  };
}
