// Inselleben 43 „Werkstatt Blender“: rund 330 neue Modelle – vier Möbelserien, zwölf Inselprojekte, 37 Deko-Sachen für draußen,
// drei Zäune, zwei Tore, 48 Möbel und Deko fürs Haus. Daten, Modelle, Grundfläche, Laden, Rathaus – nichts Altes überschrieben.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROJECTS43, PLACE43, FURN43 } from '../src/data43.js';
import { PLACE_43, FURN_43 } from '../src/models-43.js';
import { FENCES, fenceParts, gateFrame, gateLeaf } from '../src/models-13.js';
import { SERIES25, FURN25 } from '../src/furni-data25.js';
import { FURNITURE } from '../src/furni-data.js';
import { ITEMS, PLACE, PROJECTS } from '../src/data.js';
import { merge } from '../src/models.js';
import { newFarm, act, tick, canPlace, siteFree, migrate } from '../src/state.js';

const NEW_SETS = ['pfirsich', 'boho', 'zirkus', 'lebkuchen'];
const old = JSON.parse(readFileSync(new URL('./fixtures/catalog-snapshot.json', import.meta.url), 'utf8'));
const parts = r => (Array.isArray(r[0]) ? r : [r, []]);
const box = list => { const g = merge(list); g.computeBoundingBox(); const b = g.boundingBox.clone(); g.dispose(); return b; };

test('Rund 330 neue Modelle, jedes mit Daten und Bauplan', () => {
  const series = Object.keys(FURN25).filter(id => NEW_SETS.includes(FURN25[id].set));
  const fences = Object.values(PLACE43).filter(p => p.fence).length, gates = Object.values(PLACE43).filter(p => p.gate).length;
  assert.equal(series.length, 180);
  assert.equal(PROJECTS43.length, 12);
  assert.equal(Object.keys(PLACE43).length, 42);
  assert.equal(Object.keys(FURN43).length, 48);
  assert.equal(fences, 3); assert.equal(gates, 2);
  // Serien + Projekte + Deko + Zaun- und Tor-Gegenstände + 15 Zaunstücke je Zaun + Rahmen und Flügel je Tor
  assert.equal(series.length + PROJECTS43.length + Object.keys(PLACE43).length + Object.keys(FURN43).length + fences * 15 + gates * 2, 331);
  const mine = [...PROJECTS43.map(p => p[0]), ...Object.keys(PLACE43).filter(k => !PLACE43[k].fence && !PLACE43[k].gate)];
  assert.deepEqual(Object.keys(PLACE_43).sort(), mine.sort());
  assert.deepEqual(Object.keys(FURN_43).sort(), Object.keys(FURN43).sort());
});

test('Nichts Altes überschrieben, jeder Name nur einmal', () => {
  const ids = [...PROJECTS43.map(p => p[0]), ...Object.keys(PLACE43), ...Object.keys(FURN43), ...Object.keys(FURN25).filter(id => NEW_SETS.includes(FURN25[id].set))];
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(!(id in old.F) && !(id in old.P) && !(id in old.I), `${id} gab es schon`);
  const names = new Map();
  for (const [k, v] of Object.entries(ITEMS)) { if (!v.name || k.startsWith('s_')) continue; const n = names.get(v.name) || []; n.push(k); names.set(v.name, n); }
  for (const id of ids) assert.equal(names.get(ITEMS[id].name).length, 1, `Name doppelt: ${ITEMS[id].name} (${names.get(ITEMS[id].name)})`);
  for (const [k] of SERIES25.filter(([k]) => NEW_SETS.includes(k))) assert.ok(!['pfirsich', 'boho', 'zirkus', 'lebkuchen'].some(s => PLACE[s]), k);
});

test('Inselprojekte: im Rathaus, mit Bauplan, so breit wie ihr Modell, ein neues lässt sich bauen', () => {
  for (const [k, name, icon, cost, lvl, x = {}] of PROJECTS43) {
    assert.deepEqual(PROJECTS[k], { name, icon, cost, lvl, ...x }, k);
    assert.equal(PLACE[k].kind, 'project'); assert.ok(ITEMS[k]);
    const [p, gl] = parts(PLACE_43[k]());
    if (x.glow) assert.ok(gl.length, `${k}: leuchtet`);
    const b = box([...p, ...gl]);
    assert.ok(b.max.x - b.min.x < 3.6 && b.max.z - b.min.z < 3.4 && b.max.y < 4.4 && b.min.y > -0.05, `${k}: ${b.min.toArray().map(v => v.toFixed(2))} … ${b.max.toArray().map(v => v.toFixed(2))}`);
  }
  const s = newFarm(); s.money = 200000; s.level = 9;
  assert.ok(act(s, { t: 'plan', id: 'sternwarte' }).ok);
  let spot = null;
  for (let r = 0; r < 20 && !spot; r++) for (let x = -6 - r; x <= -6 + r && !spot; x++) for (let z = 2 - r; z <= 2 + r && !spot; z++) if (canPlace(s, x, z) && siteFree(s, x, z)) spot = [x, z];
  const [x, z] = spot;
  assert.ok(act(s, { t: 'place', x, z, item: 'baustelle', r: 0 }).ok);
  assert.ok(act(s, { t: 'fund', x, z, n: 'rest' }).ok);
  s.dayTime = 0.9999; tick(s, 1, true);
  assert.equal(s.obj[x + ',' + z].k, 'sternwarte', 'eingeweiht');
});

test('Deko für draußen: im Laden, fest, mit Modell; Zäune verbinden sich, Tore schwingen', () => {
  for (const [id, p] of Object.entries(PLACE43)) {
    assert.equal(PLACE[id], p, id); assert.equal(p.kind, 'deco'); assert.ok(ITEMS[id].buy > 0 && p.lvl >= 1 && p.lvl <= 8, id);
    if (p.fence || p.gate) continue;
    const [q, gl] = parts(PLACE_43[id]());
    if (p.glow) assert.ok(gl.length, `${id}: leuchtet`);
    const b = box([...q, ...gl]);
    assert.ok(b.max.x - b.min.x < 1.6 && b.max.z - b.min.z < 1.6 && b.max.y < 2.8 && b.min.y > -0.05, `${id}: ${b.min.toArray().map(v => v.toFixed(2))} … ${b.max.toArray().map(v => v.toFixed(2))}`);
  }
  for (const kind of ['flecht', 'ziegel', 'strand']) {
    assert.ok(FENCES[kind]);
    for (let m = 1; m < 16; m++) { const b = box(fenceParts(kind, m)); assert.ok(b.max.x < 0.56 && b.min.x > -0.56 && b.max.z < 0.56 && b.min.z > -0.56, `${kind} ${m}`); }
  }
  for (const kind of ['flecht', 'ziegel']) { assert.ok(gateFrame(kind).length && gateLeaf(kind).length); const b = box(gateLeaf(kind)); assert.ok(b.min.x > -0.02 && b.max.x < 0.9, kind); }
});

test('Möbel fürs Haus: Grundfläche, Wand, Licht, Laden', () => {
  for (const [id, f] of Object.entries(FURN43)) {
    assert.equal(FURNITURE[id], f, id); assert.equal(ITEMS[id]?.furn, id, id);
    assert.ok(f.buy > 0 && f.lvl >= 1 && f.lvl <= 12 && ['sitzen', 'tische', 'betten', 'licht', 'deko', 'pflanzen', 'kueche', 'bad', 'wand'].includes(f.cat), id);
    const [p, gl] = parts(FURN_43[id]()), b = box([...p, ...gl]), w = f.w / 2 + 0.12, d = f.d / 2 + 0.12;
    assert.ok(b.min.x > -w && b.max.x < w && b.min.z > -d && b.max.z < d && b.min.y > -0.06 && b.max.y < 2.35, `${id}: passt nicht auf ${f.w}×${f.d}`);
    if (f.wall) assert.ok(b.max.z < 0 && b.min.y > 0.6, `${id}: hängt an der Wand`);
    if (f.glow) assert.ok(gl.length, `${id}: leuchtet`);
  }
  const s = migrate(newFarm('T')); s._who = 'host'; s.money = 100000; s.level = 30;
  for (const id of ['chaiselongue', 'zirkus_sofa', 'lebkuchen_herd']) assert.ok(act(s, { t: 'buy', id, n: 1 }).ok, id);
  assert.ok(act(s, { t: 'buy', id: 'flechtzaun', n: 10 }).ok && act(s, { t: 'buy', id: 'riesenrad', n: 1 }).ok === false, 'Projekte gibt es nur im Rathaus');
});

test('Spielstand: Inselleben 43 legt nichts ab', () => {
  const s = migrate(newFarm('T')), keys = Object.keys(s).sort().join();
  assert.ok(!Object.keys(s).some(k => /43/.test(k)));
  assert.equal(Object.keys(migrate(JSON.parse(JSON.stringify(s)))).sort().join(), keys);
});
