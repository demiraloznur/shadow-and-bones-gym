import { describe, expect, it, test } from 'vitest';
import { partFanDeg, partOffsetX } from '../src/three/explode.js';
import { rectToWorld } from '../src/three/layout.js';
import { POSES, interpolateState, stateForRect } from '../src/three/states.js';

const a = { x: 0, y: 0, scale: 1, rotX: 0, rotY: 20, rotZ: -25, explode: 0, opacity: 1 };
const b = { x: 2, y: -1, scale: 3, rotX: 4, rotY: 0, rotZ: 0, explode: 1, opacity: 0 };
const viewport = { width: 1000, height: 500 };
const camera = { fovDeg: 90, distance: 1 };

describe('rectToWorld', () => {
  it('ekrandaki kutunun ortasını ve genişliğini 3D dünyaya çevirir', () => {
    expect(rectToWorld({ left: 0, top: 0, width: 500, height: 500 }, viewport, camera)).toEqual({
      x: expect.closeTo(-1),
      y: expect.closeTo(0),
      width: expect.closeTo(2),
    });
  });

  it('kutu aşağıdaysa y eksi olur (ekranda y aşağı, 3D dünyada yukarı büyür)', () => {
    expect(rectToWorld({ left: 250, top: 250, width: 500, height: 250 }, viewport, camera)).toEqual({
      x: expect.closeTo(0),
      y: expect.closeTo(-0.5),
      width: expect.closeTo(2),
    });
  });
});

describe('interpolateState', () => {
  it('başta ilk durumu, sonda ikinciyi verir', () => {
    expect(interpolateState(a, b, 0)).toEqual(a);
    expect(interpolateState(a, b, 1)).toEqual(b);
  });

  it('t değerini 0-1 arasına sıkıştırır', () => {
    expect(interpolateState(a, b, 1.5)).toEqual(b);
    expect(interpolateState(a, b, -1)).toEqual(a);
  });

  it('ortada her değerin yarısını verir', () => {
    expect(interpolateState(a, b, 0.5)).toEqual({
      x: 1, y: -0.5, scale: 2, rotX: 2, rotY: 10, rotZ: -12.5, explode: 0.5, opacity: 0.5,
    });
  });
});

describe('parçalı görünüm', () => {
  test('sap yerinde kalır', () => {
    expect(partOffsetX('handle', 1)).toBe(0);
    expect(partFanDeg('handle', 1)).toBe(0);
  });

  test('plakalar iki yana eşit açılır', () => {
    expect(partOffsetX('plate_5_R', 1)).toBeCloseTo(0.154);
    expect(partOffsetX('plate_5_L', 1)).toBeCloseTo(-0.154);
    expect(partOffsetX('plate_2_5_R', 1)).toBeCloseTo(0.2185);
    expect(partOffsetX('plate_1_25_L', 1)).toBeCloseTo(-0.274);
    expect(partOffsetX('collar_R', 1)).toBeCloseTo(0.313);
    expect(partOffsetX('collar_R', 0)).toBe(0);
  });

  test('iki yan birbirinin tersine döner, neon dış yüzler kameraya bakar', () => {
    expect(partFanDeg('plate_5_R', 1)).toBe(-partFanDeg('plate_5_L', 1));
    expect(partFanDeg('plate_5_R', 1)).toBe(-24);
    expect(partFanDeg('collar_L', 1)).toBe(24);
  });
});

describe('stateForRect', () => {
  it('dikey pozda boyu, kutunun yüksekliği belirler', () => {
    const state = stateForRect(POSES.explodedVertical, { left: 0, top: 0, width: 100, height: 500 }, viewport, camera);
    expect(state.scale).toBeCloseTo(2 / 0.975);
    expect(state).toMatchObject({ rotZ: -90, explode: 1 });
  });

  it('model, kutunun içindeki hazır görselle aynı yere ve boyuta gelir', () => {
    const pose = { ...POSES.hero, still: { width: 0.5, centerX: 0.1, centerY: -0.05 } };
    const state = stateForRect(pose, { left: 0, top: 0, width: 500, height: 500 }, viewport, camera);
    expect(state.scale).toBeCloseTo(4);
    expect(state.x).toBeCloseTo(-1.4);
    expect(state.y).toBeCloseTo(0.2);
    expect(state).toMatchObject({ rotX: 0, rotY: 20, rotZ: -25, explode: 0, opacity: 1 });
  });
});
