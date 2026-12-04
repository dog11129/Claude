// Laden nach Zimmern + Suche, Große Vorratstruhe, Betriebe bis Stufe 5 mit Lieferdienst, Futterautomat, Angel bis Stufe 5
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras19.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { ROOMS, roomOf, match } = await import('../src/furni-data2.js');
const { autoFeed } = await import('../src/features/farm.js');
const { UPGRADES, ITEMS } = await import('../src/data.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.money = 1e6; s.level = 30; return s; };
const night = s => { s.dayTime = 1; S.tick(s, 0.01, true); };

test('Laden: jedes Möbelstück steht in genau einem Zimmer, jedes Zimmer hat Möbel', () => {
  const keys = new Set(ROOMS.map(r => r[0])), n = {};
  for (const [id, f] of Object.entries(FURNITURE)) { const r = roomOf(id, f); assert.ok(keys.has(r), id); n[r] = (n[r] || 0) + 1; }
  for (const k of keys) assert.ok(n[k] > 0, k);
  assert.equal(roomOf('kiste', FURNITURE.kiste), 'deko');
  assert.equal(roomOf('grosskiste', FURNITURE.grosskiste), 'deko');
});

test('Suche: Groß/klein und Umlaute egal', () => {
  assert.ok(match('Kühlschrank', 'kuehl')); assert.ok(match('Große Vorratstruhe', 'GROSS')); assert.ok(match('Stehlampe', 'lampe'));
  assert.ok(!match('Sofa', 'lampe'));
});

test('Große Vorratstruhe: 250 Sorten, Kisten in allen Zimmern zählen', () => {
  const s = fresh();
  assert.equal(S.boxCap(s), 0);
  s.home.items['1,1'] = { k: 'kiste', r: 0 };
  assert.equal(S.boxCap(s), 40);
  s.home.items['3,1'] = { k: 'grosskiste', r: 0 };
  assert.equal(S.boxCap(s), 290);
  s.xrooms = { gast: { items: { '0,0': { k: 'kiste', r: 0 } } } };
  assert.equal(S.boxCap(s), 330);
  // 100 Sorten passen jetzt hinein (früher war bei 40 Schluss)
  const ids = Object.keys(ITEMS).filter(id => ITEMS[id].sell > 0).slice(0, 100);
  for (const id of ids) { s.inv[id] = 1; assert.equal(S.act(s, { t: 'stash', item: id, n: 1 }, 'host').ok, true, id); }
  assert.equal(Object.keys(s.box).length, 100);
});

test('Betriebe: Lieferdienst ab Stufe 3 bringt alles in die Lagerkiste oder verkauft es', () => {
  const s = fresh();
  for (const id of ['wald', 'wiese', 'hoehle']) s.areas[id] = { open: 1 };
  s.u19 ||= {}; s.u19.betr = { wald: { lv: 2, box: {} }, hoehle: { lv: 5, box: {} } };
  assert.equal(S.act(s, { t: 'betrieb19', id: 'wald', op: 'auto', v: 'box' }, 'host').ok, false, 'erst ab Stufe 3');
  assert.equal(S.act(s, { t: 'betrieb19', id: 'hoehle', op: 'auto', v: 'klauen' }, 'host').ok, false);
  assert.equal(S.act(s, { t: 'betrieb19', id: 'hoehle', op: 'auto', v: 'sell' }, 'host').ok, true);
  const m = s.money;
  night(s);
  const W = s.u19.betr.hoehle;
  assert.deepEqual(W.box, {}); assert.ok(s.money > m, 'verkauft'); assert.equal(W.last.day, s.day);
  // in die Kiste: ohne Kiste im Haus bleibt alles im Betrieb liegen
  S.act(s, { t: 'betrieb19', id: 'hoehle', op: 'auto', v: 'box' }, 'host');
  night(s);
  assert.deepEqual(W.box, E.BETRIEBE.hoehle.out[4], 'keine Kiste: bleibt liegen');
  s.home.items['1,1'] = { k: 'grosskiste', r: 0 };
  night(s);
  assert.deepEqual(W.box, {}); assert.equal(s.box.kristall, 2, 'Stufe 5 liefert Kristalle'); assert.ok(s.box.stein >= 44);
});

test('Futterautomat füttert die Tiere in der Nähe – erst aus der Kiste, dann aus den Taschen', () => {
  const s = fresh();
  s.obj['10,10'] = { k: 'huehnerstall', t: 0 }; s.obj['30,30'] = { k: 'kuhweide', t: 0 };
  s.box = { weizen: 1 }; s.inv.kartoffel = 5;
  assert.equal(autoFeed(s), 0, 'ohne Automat passiert nichts');
  s.obj['12,11'] = { k: 'futterautomat' };
  assert.equal(autoFeed(s), 1);
  assert.equal(s.obj['10,10'].fed, s.day); assert.equal(s.box.weizen, undefined, 'Weizen aus der Kiste'); assert.notEqual(s.obj['30,30'].fed, s.day, 'zu weit weg');
  s.day++;
  assert.equal(autoFeed(s), 1); assert.equal(s.inv.kartoffel, 4, 'dann aus der Tasche');
  assert.equal(autoFeed(s), 0, 'heute schon satt');
});

test('Angel bis Stufe 5: Doppelfang, die Fischtabellen brechen nicht', () => {
  assert.equal(UPGRADES.rod.cost.length, 4);
  const s = fresh(); s.up.rod = 5;
  const r = Math.random; Math.random = () => 0.1;
  try {
    let ok = 0;
    for (let x = -60; x <= 60 && !ok; x += 2) for (let z = -60; z <= 60 && !ok; z += 2) {
      const before = Object.values(s.inv).reduce((a, b) => a + (b | 0), 0), res = S.act(s, { t: 'fish', x, z }, 'host');
      if (res.ok) { ok = 1; assert.equal(Object.values(s.inv).reduce((a, b) => a + (b | 0), 0) - before, 2, 'zwei Fische'); }
    }
    assert.ok(ok, 'irgendwo Wasser gefunden');
  } finally { Math.random = r; }
});

test('Auf einem Weg wird kein „Pflanzen“ angeboten (vorher passierte beim Antippen nichts)', () => {
  const s = fresh(); s.inv.s_tulpe = 5;
  let spot = null;
  for (let x = -20; x <= 20 && !spot; x++) for (let z = -20; z <= 20 && !spot; z++) if (S.resolve(s, { x, z: z - 0.9, ry: 0 }, 's_tulpe', { x, z })?.a?.t === 'plant') spot = [x, z];
  assert.ok(spot);
  s.paths[spot.join(',')] = 'stein';
  const r = S.resolve(s, { x: spot[0], z: spot[1] - 0.9, ry: 0 }, 's_tulpe', { x: spot[0], z: spot[1] });
  assert.equal(r.a, undefined); assert.match(r.label, /Weg/);
});
