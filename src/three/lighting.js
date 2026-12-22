import { Color, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene } from 'three';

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

/** @returns {{ assembled: WebGLRenderTarget, exploded: WebGLRenderTarget }} */
export function createLighting(renderer) {
  const generator = new PMREMGenerator(renderer);
  const lighting = {
    assembled: createEnvironment(generator, PANELS),
    exploded: createEnvironment(generator, [...PANELS, ...FRONT_PANELS]),
  };
  generator.dispose();
  return lighting;
}
