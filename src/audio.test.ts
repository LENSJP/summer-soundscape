import { expect, test } from 'vite-plus/test';
import { toGain } from './audio';

test('maps the slider range linearly, from silence to the master gain', () => {
  expect(toGain(0)).toBe(0);
  expect(toGain(50)).toBeCloseTo(0.35);
  expect(toGain(100)).toBeCloseTo(0.7);
});
