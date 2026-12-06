// Inselleben 31 „Teppichwelt“: Teppiche liegen frei im Zimmer (ohne Raster), auch übereinander – alte Spielstände bleiben, wie sie sind
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { FURN_SETS } = await import('../src/furni-data2.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.up.house = 5; return s; };
const give = (s, k, n = 1) => { s.inv[k] = (s.inv[k] || 0) + n; };
const act = (s, a) => S.act(s, a, 'host');

test('Teppiche liegen frei: krumme Stellen, 5-cm-Schritte, übereinander – Möbel bleiben im Raster', () => {
  const s = fresh();
  give(s, 'teppich', 3); give(s, 'herzteppich'); give(s, 'stuhl', 2);
  assert.equal(act(s, { t: 'hplace', x: 0.33, z: -0.71, item: 'teppich', r: 0 }).ok, true);
  assert.deepEqual(Object.keys(s.home.rugs), ['0.35,-0.7'], 'auf 5 cm gerundet');
  assert.equal(act(s, { t: 'hplace', x: 0.35, z: -0.7, item: 'teppich', r: 0 }).ok, false, 'genau dieselbe Stelle ist belegt');
  assert.equal(act(s, { t: 'hplace', x: 0.9, z: -0.2, item: 'teppich', r: 0 }).ok, true, 'halb übereinander geht');
  assert.equal(act(s, { t: 'hplace', x: 1.5, z: 0.5, item: 'herzteppich', r: 0 }).ok, true, 'ein kleiner obendrauf');
  for (const k of ['badvorleger', 'namensmatte', 'gymnastikmatte', 'fellteppich', 'salbei_teppich']) { // die alten Teppiche, Matten und Vorleger genauso
    give(s, k); assert.equal(act(s, { t: 'hplace', x: -2.35, z: 1.15, item: k, r: 0 }).ok, true, k); assert.equal(act(s, { t: 'hpick', x: -2, z: 1, fx: -2.3, fz: 1.2 }).ok, true, k);
  }
  assert.equal(act(s, { t: 'hplace', x: 99.5, z: 0, item: 'teppich', r: 0 }).ok, false, 'nicht durch die Wand');
  for (const bad of [null, '1', NaN, Infinity, [], undefined]) assert.equal(act(s, { t: 'hplace', x: 1.2, z: bad, item: 'teppich', r: 0 }).ok, false, `Unsinn als Stelle: ${bad}`);
  assert.equal(act(s, { t: 'hplace', x: 0.33, z: 0, item: 'stuhl', r: 0 }).ok, false, 'Möbel stehen im Raster oder einen halben Schritt daneben');
  assert.equal(act(s, { t: 'hplace', x: 1, z: 0, item: 'stuhl', r: 0 }).ok, true, 'und dürfen auf Teppichen stehen');
  assert.equal(s.inv.teppich, 1);
  const saved = JSON.stringify(s.home.rugs);
  assert.equal(JSON.stringify(S.migrate(JSON.parse(JSON.stringify(s))).home.rugs), saved, 'Speichern und Laden lässt frei liegende Teppiche in Ruhe (auch die Reihenfolge)');
  // Aufheben am genauen Punkt: der oberste (zuletzt gelegte) Teppich kommt zuerst
  assert.equal(S.rugAt(s, { x: 2, z: 1, fx: 1.9, fz: 0.9 }, S.roomOf(s)).o.k, 'herzteppich');
  act(s, { t: 'hpick', x: 0, z: 0, fx: 0.6, fz: -0.5 }); // hier liegen beide großen: der zweite liegt oben
  assert.deepEqual(Object.keys(s.home.rugs), ['0.35,-0.7', '1.5,0.5']);
  assert.equal(s.inv.teppich, 2);
});

test('Baumodus: der Teppich folgt dem Finger, bleibt im Zimmer und lässt sich am Punkt wieder aufheben', () => {
  const s = fresh(), R = S.roomOf(s), [w, d] = R.size, b = { inside: true, mode: 'place', item: 'teppich', r: 0 };
  give(s, 'teppich', 2);
  const mid = S.resolveBuild(s, b, 0, 0, [0.37, 0.12]);
  assert.deepEqual([mid.a.x, mid.a.z], [-0.15, -0.4], '2×2: Mitte unter dem Finger');
  assert.deepEqual(mid.at, [mid.a.x, mid.a.z]);
  const edge = S.resolveBuild(s, b, 0, 0, [w, -d]);
  assert.deepEqual([edge.a.x, edge.a.z], [(w - 1) / 2 - 1, -(d - 1) / 2], 'an der Wand angehalten statt „kein Platz“');
  assert.equal(act(s, edge.a).ok, true);
  assert.equal(S.resolveBuild(s, b, 0, 0, [w, -d]).bad, true, 'genau dort liegt jetzt einer');
  const grid = S.resolveBuild(s, b, 0, 0); // ohne Zeiger (Tastatur): wie bisher aufs Feld
  assert.deepEqual([grid.a.x, grid.a.z], [0, 0]);
  const rm = S.resolveBuild(s, { inside: true, mode: 'remove' }, 0, 0, [(w - 1) / 2 + 0.3, -(d - 1) / 2 - 0.3]);
  assert.equal(rm.a.t, 'hpick');
  assert.equal(act(s, rm.a).ok, true);
  assert.deepEqual(s.home.rugs, {});
});

test('Alte Spielstände: Teppiche im Raster bleiben liegen und lassen sich wie immer aufheben', () => {
  const s = fresh();
  s.home.rugs['0,0'] = { k: 'teppich', r: 0 }; s.home.rugs['-2,1'] = { k: 'herzteppich', r: 1, c: 2 };
  const before = JSON.stringify(s.home.rugs);
  S.migrate(s);
  assert.equal(JSON.stringify(s.home.rugs), before);
  assert.equal(S.homeAt(s, 1, 1, true).key, '0,0');
  assert.equal(S.homeAt(s, 2, 1, true), null);
  assert.equal(act(s, { t: 'hpick', x: 1, z: 1 }).ok, true, 'alte Clients schicken nur die Kachel');
  assert.deepEqual(Object.keys(s.home.rugs), ['-2,1']);
});

test('Jeder Stil hat mindestens zwei Teppiche', () => {
  for (const k of Object.keys(FURN_SETS)) {
    const n = Object.values(FURNITURE).filter(f => f.set === k && f.rug && !f.ceil).length;
    assert.ok(n >= 2, `${k}: ${n} Teppich(e)`);
  }
});

test('Neue Stücke: Daten, Modelle und Grundfläche passen – nichts Altes überschrieben', async () => {
  const { FURN31, PLACE31, RUGS31, MORE31 } = await import('../src/furni-data31.js');
  const { FURN_31, PLACE_31 } = await import('../src/models-31.js');
  const { merge } = await import('../src/models.js');
  const { ITEMS, PLACE } = await import('../src/data.js');
  const { readFileSync } = await import('node:fs');
  const old = JSON.parse(readFileSync(new URL('./fixtures/catalog-snapshot.json', import.meta.url), 'utf8')).F;
  assert.equal(RUGS31.length, 23); assert.equal(MORE31.length, 50); assert.equal(Object.keys(PLACE31).length, 18);
  assert.deepEqual(Object.keys(FURN_31).sort(), Object.keys(FURN31).sort());
  assert.deepEqual(Object.keys(PLACE_31).sort(), Object.keys(PLACE31).sort());
  for (const [id, f] of Object.entries(FURN31)) {
    assert.ok(!(id in old), `${id} gab es schon`);
    assert.equal(FURNITURE[id], f, id); assert.equal(ITEMS[id]?.furn, id, id);
    const r = FURN_31[id](), [p, gl] = Array.isArray(r[0]) ? r : [r, []], g = merge([...p, ...gl]);
    g.computeBoundingBox();
    const b = g.boundingBox, w = f.w / 2 + 0.12, d = f.d / 2 + 0.12;
    assert.ok(b.min.x > -w && b.max.x < w && b.min.z > -d && b.max.z < d && b.min.y > -0.06 && b.max.y < 2.35, `${id}: passt nicht auf ${f.w}×${f.d}`);
    if (f.rug) assert.ok(b.max.y < 0.12, `${id}: Teppich liegt flach`);
    if (f.wall) assert.ok(b.max.z < 0 && b.min.y > 0.6, `${id}: hängt an der Wand`);
    if (f.glow) assert.ok(gl.length, `${id}: leuchtet`);
  }
  for (const id of Object.keys(PLACE31)) { assert.equal(PLACE[id], PLACE31[id], id); assert.equal(PLACE[id].kind, 'deco'); assert.ok(ITEMS[id], id); }
});
