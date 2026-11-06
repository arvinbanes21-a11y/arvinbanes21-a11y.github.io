import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded, band, centreOffset } from './intro.ts';

test('seeded repeats the same numbers for the same seed', () => {
  const a = seeded(7);
  const b = seeded(7);
  const run = (r: () => number) => Array.from({ length: 20 }, r);
  assert.deepEqual(run(a), run(b));
});

test('seeded stays within 0 to 1', () => {
  const r = seeded(3);
  assert.ok(Array.from({ length: 500 }, r).every((n) => n >= 0 && n < 1));
});

test('band always leaves a visible strip of the letter', () => {
  const r = seeded(11);
  for (let i = 0; i < 200; i++) {
    const [top, , bottom] = band(r).match(/[\d.]+/g)!.map(Number);
    assert.ok(top >= 0 && bottom >= 0 && top + bottom <= 85, band.name);
  }
});

test('centreOffset is zero for a box already centred', () => {
  assert.deepEqual(centreOffset({ left: 450, top: 350, width: 100, height: 100 }, 1000, 800), { x: 0, y: 0 });
});

test('centreOffset moves a top-left box to the middle', () => {
  assert.deepEqual(centreOffset({ left: 0, top: 0, width: 200, height: 100 }, 1000, 800), { x: 400, y: 350 });
});
