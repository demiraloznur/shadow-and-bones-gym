import { describe, expect, it } from 'vitest';
import { fallAt, lightAt, progressBetween, rollAngle, rollInAt, stepAt, swayAt } from '../src/motion/moves.js';

const steps = Array.from({ length: 101 }, (_, i) => i / 100);
const toRadians = (degrees) => (degrees * Math.PI) / 180;

describe('progressBetween', () => {
  it('başlangıçtan önce 0, bitişten sonra 1, arada orantılı', () => {
    expect(progressBetween(50, 100, 300)).toBe(0);
    expect(progressBetween(200, 100, 300)).toBe(0.5);
    expect(progressBetween(900, 100, 300)).toBe(1);
  });
});

describe('rollAngle', () => {
  it('bir çevre boyu yol, tam bir turdur', () => {
    expect(rollAngle(2 * Math.PI * 50, 50)).toBeCloseTo(360);
  });

  it('küçük plaka aynı yolda daha çok döner, geri gidince ters döner', () => {
    expect(rollAngle(100, 25)).toBeCloseTo(2 * rollAngle(100, 50));
    expect(rollAngle(-100, 50)).toBeCloseTo(-rollAngle(100, 50));
  });
});

describe('rollInAt', () => {
  it('sağdan başlar, dönmemiş hâlde yerinde biter', () => {
    expect(rollInAt(0, 800, 40).x).toBe(800);
    expect(rollInAt(1, 800, 40)).toEqual({ x: 0, angle: 0 });
  });

  it('hiç kaymaz: her adımda dönüş, alınan yolun yarıçapa bölümüdür', () => {
    for (let i = 1; i < steps.length; i += 1) {
      const before = rollInAt(steps[i - 1], 800, 40);
      const after = rollInAt(steps[i], 800, 40);
      expect(toRadians(after.angle - before.angle)).toBeCloseTo((after.x - before.x) / 40);
      expect(after.x).toBeLessThanOrEqual(before.x);
    }
  });
});

describe('fallAt', () => {
  it('yukarıda ve görünmez başlar, yerinde ve görünür biter', () => {
    expect(fallAt(0, 200)).toEqual({ height: 200, opacity: 0 });
    expect(fallAt(1, 200)).toEqual({ height: 0, opacity: 1 });
  });

  it('inerken hızlanır, sekmez, zeminin altına geçmez', () => {
    const heights = steps.map((t) => fallAt(t, 200).height);
    const drops = heights.slice(1).map((height, i) => heights[i] - height);
    for (let i = 1; i < drops.length; i += 1) expect(drops[i]).toBeGreaterThan(drops[i - 1]);
    expect(Math.min(...heights)).toBe(0);
  });
});

describe('swayAt', () => {
  it('ekranın altında bir yana, ortasında düz, üstünde öbür yana yatar', () => {
    expect(swayAt(0, 7)).toBe(7);
    expect(swayAt(0.5, 7)).toBe(0);
    expect(swayAt(1, 7)).toBe(-7);
  });
});

describe('stepAt', () => {
  it('kaydırmanın hangi adımda olduğunu verir, uçlarda durur', () => {
    const stops = [100, 300, 900];
    expect([0, 100, 200, 300, 600, 900, 2000].map((y) => stepAt(y, stops))).toEqual([0, 0, 0.5, 1, 1.5, 2, 2]);
  });
});

describe('lightAt', () => {
  it('ilk adımda plaka neredeyse karanlık, ikincide tamamen aydınlık, sonda yarı yarıyadır', () => {
    expect(lightAt(0).edge).toBeGreaterThan(80);
    expect(lightAt(0).edge).toBeLessThan(100);
    expect(lightAt(1).edge).toBeLessThan(0);
    expect(lightAt(2).edge).toBe(50);
  });

  it('plaka hep aynı yöne döner, ışık atlamadan ilerler', () => {
    for (let i = 1; i <= 200; i += 1) {
      const [before, after] = [lightAt((i - 1) / 100), lightAt(i / 100)];
      expect(after.angle).toBeGreaterThanOrEqual(before.angle);
      expect(Math.abs(after.edge - before.edge)).toBeLessThan(3);
    }
  });
});
