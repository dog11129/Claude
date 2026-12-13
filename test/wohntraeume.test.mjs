// Inselleben 25/26 „Wohnträume“: 550 Möbel in 22 Serien, 100 Deko-Sachen – Daten, Modelle, Laden, Kochen, Serien-Bonus
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FURN25, SERIES25, TYPES25, DEKO25 } from '../src/furni-data25.js';
import { FURN_SETS, setsIn } from '../src/furni-data2.js';
import { FURNITURE } from '../src/furni-data.js';
import { FURN_25 } from '../src/models-25.js';
import { merge } from '../src/models.js';
import { ITEMS, PLACE, CROPS } from '../src/data.js';
import { newFarm, migrate, act, resolve, HOME_X } from '../src/state.js';
import { homeScore } from '../src/newleaf.js';
import { MAKEUP_FURN } from '../src/extras10.js';
import { MOMENTE } from '../src/extras17.js';

test('550 Möbel in 22 Serien und 100 Deko-Sachen, nichts Altes überschrieben', () => {
  const ids = Object.keys(FURN25);
  assert.equal(SERIES25.length * TYPES25.length, 1575); // + 62 aus Inselleben 32 (Deckenlampe, Vorhang), + 180 aus Inselleben 43 (vier Serien)
  // // 250 aus Inselleben 25, 300 aus Inselleben 26, 287 aus Inselleben 29 (5 Serien, 6 Möbelarten), 496 aus Inselleben 31 (4 Serien, 12 Möbelarten)
  assert.equal(DEKO25.length, 100);
  assert.equal(ids.length, 1675);
  const old = JSON.parse(readFileSync(new URL('./fixtures/catalog-snapshot.json', import.meta.url), 'utf8')).F;
  const names = new Set(Object.entries(ITEMS).filter(([k]) => !FURN25[k]).map(([, v]) => v.name)); // auch kein Name, den es außerhalb schon gibt
  for (const id of ids) {
    const f = FURN25[id];
    assert.ok(!(id in old) && !PLACE[id] && !CROPS[id], `${id} gab es schon`);
    assert.equal(FURNITURE[id], f, id);
    assert.equal(ITEMS[id]?.furn, id, `${id} ist ein Möbel-Gegenstand`);
    assert.ok(f.buy > 0 && f.lvl >= 1 && f.lvl <= 37 && f.name && f.icon && !f.excl && !f.rare, id);
    assert.ok(['sitzen', 'tische', 'betten', 'licht', 'deko', 'pflanzen', 'teppiche', 'kueche', 'bad', 'wand'].includes(f.cat), id);
    assert.ok(!names.has(f.name), `Name doppelt: ${f.name}`); names.add(f.name);
  }
  for (const [k, ic, n] of SERIES25) {
    assert.deepEqual(FURN_SETS[k], [ic, n]);
    const mine = ids.filter(id => FURN25[id].set === k);
    assert.equal(mine.length, 45, k);
    for (const c of ['sitzen', 'tische', 'betten', 'licht', 'kueche', 'bad', 'teppiche', 'wand']) assert.ok(mine.some(id => FURN25[id].cat === c), `${k}: ${c}`);
  }
});

test('Jedes neue Stück hat ein Modell, das auf seine Grundfläche passt', () => {
  for (const [id, f] of Object.entries(FURN25)) {
    assert.ok(FURN_25[id], `Modell für ${id}`);
    const r = FURN_25[id](), [p, gl] = Array.isArray(r[0]) ? r : [r, []];
    assert.ok(p.length + gl.length > 3, `${id}: Teile`);
    for (const q of [...p, ...gl]) assert.ok(q && q.g?.attributes?.position && Number.isFinite(q.c), `${id}: Teil ohne Form oder Farbe`);
    if (f.glow) assert.ok(gl.length, `${id}: leuchtet`);
    const g = merge([...p, ...gl]);
    g.computeBoundingBox();
    const b = g.boundingBox, w = f.w / 2 + 0.12, d = f.d / 2 + 0.12;
    assert.ok(b.min.x > -w && b.max.x < w, `${id}: Breite ${b.min.x.toFixed(2)}…${b.max.x.toFixed(2)}`);
    assert.ok(b.min.z > -d && b.max.z < d, `${id}: Tiefe ${b.min.z.toFixed(2)}…${b.max.z.toFixed(2)}`);
    assert.ok(b.min.y > -0.06 && b.max.y < 2.35 && b.max.y > 0.01, `${id}: Höhe ${b.min.y.toFixed(2)}…${b.max.y.toFixed(2)}`);
    if (f.rug && !f.ceil) assert.ok(b.max.y < 0.12, `${id}: Teppich liegt flach`);
    if (f.wall) assert.ok(b.max.z < 0 && b.min.y > 0.6, `${id}: hängt an der Wand (${b.min.y.toFixed(2)}, ${b.max.z.toFixed(2)})`);
    g.dispose();
  }
});

test('Kaufen, aufstellen, am neuen Herd kochen, Serien-Bonus', () => {
  const s = migrate(newFarm('T'));
  s._who = 'host'; s.money = 200000; s.level = 20;
  assert.ok(act(s, { t: 'buy', id: 'honig_herd', n: 1 }).ok);
  assert.ok(act(s, { t: 'hplace', x: 0, z: 0, item: 'honig_herd', r: 0 }).ok);
  const r = resolve(s, { x: HOME_X, z: 1.4, ry: Math.PI }, 'hand');
  assert.equal(r?.ui, 'cook', 'der Honig-Herd kocht wie der alte Herd');
  const before = homeScore(s).pts, four = ['salbei_stuhl', 'salbei_hocker', 'salbei_couchtisch', 'salbei_kommode'];
  four.forEach((id, i) => { s.inv[id] = 1; assert.ok(act(s, { t: 'hplace', x: -2 + i, z: -1, item: id, r: 0 }).ok, id); });
  assert.ok(homeScore(s).sets.includes('salbei'));
  assert.ok(homeScore(s).pts > before);
  assert.deepEqual(setsIn(four.slice(0, 3), FURNITURE), []);
  s.level = 1; s.money = 99999;
  assert.ok(!act(s, { t: 'buy', id: 'smaragd_bett', n: 1 }).ok, 'Level-Sperre');
});

test('Neue Spiegel zum Schminken, neue Badewannen fürs Schaumbad', () => {
  for (const [set] of SERIES25) assert.ok(MAKEUP_FURN.includes(`${set}_spiegel`), set);
  assert.ok(MAKEUP_FURN.includes('ovalspiegel'));
  const bad = MOMENTE.find(m => m[0] === 'bad')[4];
  assert.ok(bad([{ k: 'koralle_wanne' }]) && bad([{ k: 'badewanne' }]) && !bad([{ k: 'koralle_waschtisch' }]));
});
