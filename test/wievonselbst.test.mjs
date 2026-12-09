// Inselleben 40 „Wie von selbst“: an Ecken vorbeigleiten, weich anlaufen, durch Türen und Tore einfach hineinlaufen
import test from 'node:test';
import assert from 'node:assert/strict';
import { slideMove, ease, isDoor, doorFront } from '../src/move40.js';
import { BUILDINGS } from '../src/data.js';
import { buildingAt } from '../src/state.js';

// ein Feld (0,0) ist besetzt; die Figur hat Radius 0,25 → gesperrt ist |x|,|z| < 0,75
const free = (x, z) => !(Math.abs(x) < 0.75 && Math.abs(z) < 0.75);

test('Gleiten: knapp an der Kante vorbei läuft man drumherum statt hängenzubleiben', () => {
  const [x, z] = slideMove(0.6, 0.8, 0, -0.1, free); // nach Norden, Kante 0,15 neben der Mitte
  assert.ok(x > 0.6, 'seitlich zur freien Seite geschoben');
  assert.equal(z, 0.8);
  let p = [0.6, 0.8];
  for (let i = 0; i < 40; i++) p = slideMove(p[0], p[1], 0, -0.1, free);
  assert.ok(p[1] < -1, 'nach ein paar Schritten ist man vorbei');
});

test('Gleiten: frontal mitten aufs Hindernis bleibt man stehen, frei läuft man normal', () => {
  const near = ([a, b], [c, d]) => Math.abs(a - c) < 1e-9 && Math.abs(b - d) < 1e-9;
  assert.ok(near(slideMove(0, 0.8, 0, -0.1, free), [0, 0.8]));
  assert.ok(near(slideMove(3, 3, 0.1, -0.1, free), [3.1, 2.9]));
  assert.ok(near(slideMove(0.8, 0.2, -0.1, 0.02, free), [0.8, 0.22]), 'an der Wand entlang wie bisher');
});

test('Ruckelt das Bild (großer Schritt), läuft man trotzdem bis ans Hindernis heran', () => {
  const [x, z] = slideMove(0, 2, 0, -1.5, free);
  assert.equal(x, 0);
  assert.ok(z < 0.95 && z >= 0.75, `steht direkt davor (${z})`);
});

test('Anlaufen: weich, aber schnell auf vollem Tempo', () => {
  let v = 0;
  for (let i = 0; i < 10; i++) v = ease(v, 1, 1 / 60, 9);
  assert.ok(v > 0.7 && v < 1);
  assert.equal(ease(0.5, 1, 1, 9), 1);
});

test('Türen: nur Eingänge zählen, nicht Läden oder Werkzeug-Aktionen', () => {
  for (const r of [{ enter: true }, { visit: 'mira' }, { go: 'wald' }, { go: 'street' }, { go: 'xroom:museum' }]) assert.ok(isDoor(r), JSON.stringify(r));
  for (const r of [null, { ui: 'shop' }, { go: 'pier' }, { go: 'island' }, { a: { t: 'chop' }, go: 'wald' }]) assert.ok(!isDoor(r), JSON.stringify(r));
});

test('Türen: feste Gebäude nur vorn in der Mitte und nach Norden drückend, Tore aus jeder Richtung', () => {
  const H = BUILDINGS.house, r = { enter: true, tiles: [[H.cx, H.z1]] };
  assert.ok(doorFront(r, { x: H.cx, z: H.z1 + 0.8 }, [0, -1], buildingAt, BUILDINGS));
  assert.ok(!doorFront(r, { x: H.x0, z: H.z1 + 0.8 }, [0, -1], buildingAt, BUILDINGS), 'am Rand der Hauswand');
  assert.ok(!doorFront(r, { x: H.cx, z: H.z1 + 0.8 }, [1, -0.2], buildingAt, BUILDINGS), 'seitlich entlang');
  assert.ok(doorFront({ go: 'wald', tiles: [[-17, -15]] }, { x: -16, z: -15 }, [-1, 0], buildingAt, BUILDINGS));
});
