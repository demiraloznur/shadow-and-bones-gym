import { describe, expect, it } from 'vitest';
import { partFanDeg, partOffsetX, partProgress } from '../src/three/explode.js';
import { pointerTilt, sceneAt } from '../src/three/timeline.js';

// Sayfa: bölüm 900. pikselde ekrana sabitlenir, 1000 piksel sabit kalır, sonra 500 pikselde söner.
const track = { pinStart: 900, pinLength: 1000, fadeLength: 500 };
const at = (pinned) => sceneAt(900 + pinned * 1000, track);

describe('sceneAt', () => {
  it('sayfanın başında dumbbell hero pozunda, birleşik ve görünür', () => {
    expect(sceneAt(0, track)).toEqual({ travel: 0, explode: 0, labels: [0, 0, 0], opacity: 1 });
  });

  it('bölüm sabitlendiğinde yolculuk biter, parçalanma henüz başlamaz', () => {
    expect(sceneAt(450, track).travel).toBeCloseTo(0.5);
    expect(sceneAt(450, track).explode).toBe(0);
    expect(at(0)).toEqual({ travel: 1, explode: 0, labels: [0, 0, 0], opacity: 1 });
  });

  it('sabit kısmın ilk %60ında parçalanır, etiketler bekler', () => {
    expect(at(0.3).explode).toBeCloseTo(0.5);
    expect(at(0.6).explode).toBeCloseTo(1);
    expect(at(0.59).labels).toEqual([0, 0, 0]);
  });

  it('etiketler %60 ile %80 arasında sırayla gelir', () => {
    const [first, second, third] = at(0.68).labels;
    expect(first).toBe(1);
    expect(second).toBeGreaterThan(0);
    expect(second).toBeLessThan(1);
    expect(third).toBe(0);
  });

  it('son %20de hiçbir şey değişmez', () => {
    expect(at(0.8)).toEqual({ travel: 1, explode: 1, labels: [1, 1, 1], opacity: 1 });
    expect(at(1)).toEqual(at(0.8));
  });

  it('bölümden çıkarken yavaşça söner', () => {
    expect(sceneAt(2150, track).opacity).toBeCloseTo(0.5);
    expect(sceneAt(2400, track).opacity).toBe(0);
    expect(sceneAt(9000, track).opacity).toBe(0);
  });
});

describe('sökme sırası', () => {
  const ORDER = ['collar_R', 'plate_1_25_R', 'plate_2_5_R', 'plate_5_R'];

  it('önce kilit, sonra küçük, orta ve büyük plaka ayrılır', () => {
    const starts = ORDER.map((name) => {
      for (let e = 0; e <= 1; e += 0.01) if (partOffsetX(name, e) > 0.001) return e;
      return Infinity;
    });
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(new Set(starts).size).toBe(4);
    expect(partProgress('collar_R', 0.4)).toBeCloseTo(1);
    expect(partProgress('plate_5_R', 0.4)).toBe(0);
  });

  it('parçalar hiçbir anda birbirinin ya da sapın içinden geçmez', () => {
    // Üstten görünüş (mm): her parça, kendi merkezinde dönen bir dikdörtgendir.
    const SIZES = { collar_R: [160, 20, 55], plate_1_25_R: [140, 20, 140], plate_2_5_R: [117.5, 25, 175], plate_5_R: [90, 30, 210] };
    const box = (name, e) => {
      const [x, depth, diameter] = SIZES[name];
      const angle = (partFanDeg(name, e) * Math.PI) / 180;
      return { x: x + partOffsetX(name, e) * 1000, angle, half: [depth / 2, diameter / 2] };
    };
    const corners = ({ x, angle, half: [a, b] }) =>
      [[a, b], [a, -b], [-a, -b], [-a, b]].map(([u, v]) => [x + u * Math.cos(angle) + v * Math.sin(angle), v * Math.cos(angle) - u * Math.sin(angle)]);
    const overlap = (first, second) =>
      [first.angle, first.angle + Math.PI / 2, second.angle, second.angle + Math.PI / 2].every((angle) => {
        const spans = [first, second].map((b) => corners(b).map(([x, z]) => x * Math.cos(angle) - z * Math.sin(angle)));
        return Math.min(Math.max(...spans[0]), Math.max(...spans[1])) - Math.max(Math.min(...spans[0]), Math.min(...spans[1])) > 0.01;
      });
    for (let e = 0; e <= 1.0001; e += 0.01) {
      for (let i = 1; i < ORDER.length; i += 1) expect(overlap(box(ORDER[i - 1], e), box(ORDER[i], e)), `${ORDER[i]} ${e}`).toBe(false);
      // Vidalı uç 180 mm'de biter: parça, deliği uçtan kurtulmadan dönemez.
      for (const name of ORDER) if (partFanDeg(name, e) !== 0) expect(box(name, e).x - SIZES[name][1] / 2).toBeGreaterThan(180);
    }
  });
});

describe('pointerTilt', () => {
  it('imleç ortadayken eğim yok', () => {
    expect(pointerTilt(0, 0)).toEqual({ rotX: 0, rotY: 0 });
  });

  it('en uzak köşede bile toplam eğim 4 dereceyi geçmez', () => {
    const { rotX, rotY } = pointerTilt(1, 1);
    expect(Math.hypot(rotX, rotY)).toBeCloseTo(4);
    expect(pointerTilt(1, 0)).toEqual({ rotX: 0, rotY: 4 });
  });
});
