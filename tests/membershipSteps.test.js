import { expect, it } from 'vitest';
import { reachableStep } from '../src/ui/membershipSteps.js';

it('plan seçilmeden ilk adımdan ileri gidilmez', () => {
  expect(reachableStep(2, { hasPlan: false, isComplete: false })).toBe(1);
  expect(reachableStep(3, { hasPlan: false, isComplete: true })).toBe(1);
});

it('bilgiler tamamlanmadan onay ekranı açılmaz', () => {
  expect(reachableStep(3, { hasPlan: true, isComplete: false })).toBe(2);
  expect(reachableStep(3, { hasPlan: true, isComplete: true })).toBe(3);
});

it('geri her zaman gidilir', () => {
  expect(reachableStep(1, { hasPlan: true, isComplete: true })).toBe(1);
  expect(reachableStep(2, { hasPlan: true, isComplete: false })).toBe(2);
});
