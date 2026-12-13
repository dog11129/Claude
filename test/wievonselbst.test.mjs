// Inselleben 40 „Wie von selbst“: an Ecken vorbeigleiten, weich anlaufen, durch Türen und Tore einfach hineinlaufen
import test from 'node:test';
import assert from 'node:assert/strict';
import { slideMove, ease, isDoor } from '../src/move40.js';
import * as S from '../src/state.js';
import { AREAS, AREA_IDS, areaProps } from '../src/areas.js';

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

test('Vor Türen gleitet man nicht vorbei (man geht mit E hinein)', () => {
  for (const r of [{ enter: true }, { visit: 'mira' }, { go: 'wald' }, { go: 'street' }, { go: 'xroom:museum' }]) assert.ok(isDoor(r), JSON.stringify(r));
  for (const r of [null, { ui: 'shop' }, { go: 'pier' }, { a: { t: 'chop' }, go: 'wald' }]) assert.ok(!isDoor(r), JSON.stringify(r));
  assert.deepEqual(slideMove(0.6, 0.8, 0, -0.1, free, false), [0.6, 0.8]);
});

// Tore auf der Insel: so fest, wie sie aussehen – und von vorn kommt man mit E hinein
const fresh = () => S.migrate({ name: 'T' });
const walkTo = (s, x, z, dz) => { for (let i = 0; i < 60; i++) { const nz = z + dz; if ([[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]].some(([a, b]) => S.blocked(s, x + a, nz + b))) break; z = nz; } return z; };
test('Tore: Felsbogen, Treppe und Torpfosten sind fest, nicht nur das Feld in der Mitte', () => {
  const s = fresh(), [hx, hz] = AREAS.hoehle.gate, [wx, wz] = AREAS.wald.gate, [bx, bz] = AREAS.wiese.gate;
  assert.ok(S.blocked(s, hx - 1.5, hz - 0.6) && S.blocked(s, hx + 1.5, hz - 0.6), 'Felsbogen seitlich');
  assert.ok(S.blocked(s, wx, wz - 1.5) && S.blocked(s, wx + 0.6, wz - 1), 'Treppe mit Geländer');
  assert.ok(S.blocked(s, bx + 0.85, bz) && S.blocked(s, bx - 0.85, bz), 'Torpfosten');
  assert.ok(!S.blocked(s, bx, bz + 0.5) && !S.blocked(s, bx, bz - 0.5), 'vor und hinter dem Blumentor ist frei');
});
test('Tore: von vorn laufen, stehen bleiben, E zeigt den Weg ins Gebiet', () => {
  const s = fresh();
  for (const id of AREA_IDS) {
    s.areas = { [id]: { open: 1 } };
    const [gx, gz] = AREAS[id].gate, z = walkTo(s, gx, gz + 1.1, -0.05); // (auf einer neuen Insel steht vor der Höhle ein Baum)
    assert.ok(z > gz && z < gz + 1, `${id}: steht dicht davor (${z - gz})`);
    const r = S.resolve(s, { x: gx, z, ry: Math.PI, key: 'host' }, 'hand', null);
    assert.equal(r?.go, id, `${id}: ${r?.label}`);
  }
});
test('Gebiete: Laternen, Tafel und Stempelpfosten am Eingang sind fest, der Weg hinaus bleibt frei', () => {
  const s = fresh();
  for (const id of AREA_IDS) {
    const A = AREAS[id], P = areaProps(id), at = (x, z) => S.blocked(s, A.x + x, A.z + z);
    for (const [x, z] of [...P.lamps, ...P.posts, P.board]) assert.ok(at(x, z), `${id} ${x},${z}`);
    for (let z = A.d - 3; z <= A.d + 0.6; z += 0.25) assert.ok(!at(0, z), `${id}: Ausgang frei bei ${z}`);
  }
});
