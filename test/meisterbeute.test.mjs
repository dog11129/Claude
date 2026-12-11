// Inselleben 33 „Meisterbeute“: Zubehör für die Werkzeuge – mehr Beute, Seltenes öfter, Legenden nur mit Zubehör
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { UPGRADES, ITEMS, FISH, BUGS, SEA, ALBUM } = await import('../src/data.js');
const E = await import('../src/extras33.js');
const { POND } = await import('../src/island.js');

const KIT = ['bait', 'lure', 'pick', 'resin', 'basket', 'lamp'];
const LEGENDS = ['koenigslachs', 'kaiserkoi', 'quastenflosser', 'regenbogenfalter', 'mondspinner', 'riesenmuschel', 'schwarzeperle', 'diamant', 'goldharz', 'sonnenfrucht'];
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; return s; };
const rnd = Math.random, fix = (...v) => { let i = 0; Math.random = () => v[i++ % v.length]; }, free = () => { Math.random = rnd; }; // fix(a, b): Würfe der Reihe nach
const all = (s, l) => { for (const k of KIT) s.up[k] = l; };
test('Sechs Zubehörteile mit drei Stufen: kaufen kostet Taler und braucht das Level, die Lampe den Neoprenanzug', () => {
  const s = fresh();
  for (const k of KIT) { assert.equal(UPGRADES[k].tab, 'kit'); assert.equal(s.up[k], 0, k); assert.equal(UPGRADES[k].cost.length, 3); for (let l = 0; l <= 3; l++) assert.ok(UPGRADES[k].desc(l), `${k} Stufe ${l} hat einen Text`); }
  s.level = 1; s.money = 1e6;
  assert.equal(S.act(s, { t: 'upgrade', id: 'bait', lvl: 0 }, 'host').ok, false, 'Level reicht nicht');
  s.level = 20; s.money = 100;
  assert.equal(S.act(s, { t: 'upgrade', id: 'bait', lvl: 0 }, 'host').ok, false, 'zu wenig Taler');
  s.money = 1e6;
  assert.equal(S.act(s, { t: 'upgrade', id: 'lamp', lvl: 0 }, 'host').ok, false, 'Lampe ohne Neoprenanzug');
  s.inv.neopren = 1;
  for (const k of KIT) for (let l = 0; l < 3; l++) assert.ok(S.act(s, { t: 'upgrade', id: k, lvl: l }, 'host').ok, `${k} ${l}`);
  assert.equal(S.act(s, { t: 'upgrade', id: 'bait', lvl: 3 }, 'host').ok, false, 'mehr als Stufe 3 gibt es nicht');
  const total = KIT.reduce((n, k) => n + UPGRADES[k].cost.reduce((a, b) => a + b, 0), 0);
  assert.ok(s.money >= 1e6 - total && s.money < 1e6 - total + 20000, `bezahlt: ${1e6 - s.money} von ${total} (Level-Geschenke dürfen dazukommen)`);
});

test('Alte Spielstände: das Zubehör fehlt einfach und steht nach dem Laden auf Stufe 0', () => {
  const s = fresh(); for (const k of KIT) delete s.up[k];
  const t = S.migrate(JSON.parse(JSON.stringify(s)));
  for (const k of KIT) assert.equal(t.up[k], 0);
});

test('Legenden haben Gewicht 0, stehen aber im Sammelalbum – und alle neuen Stücke sind teuer', () => {
  for (const f of FISH.filter(f => f[9])) assert.deepEqual(f[4], [0, 0, 0]);
  for (const b of BUGS.filter(b => b[9])) assert.equal(b[6], 0);
  assert.equal(SEA.find(f => f[0] === 'riesenmuschel')[4], 0);
  for (const id of ['koenigslachs', 'kaiserkoi', 'quastenflosser']) assert.ok(ALBUM.fish.includes(id));
  for (const id of ['regenbogenfalter', 'mondspinner']) assert.ok(ALBUM.bug.includes(id));
  assert.ok(ALBUM.sea.includes('riesenmuschel') && ALBUM.gem.includes('diamant'));
  for (const id of LEGENDS) assert.ok(ITEMS[id].sell >= 2500, id);
});

test('Ohne Zubehör gibt es nie eine Legende, mit Stufe 3 schon', () => {
  const s = fresh();
  try {
    fix(0); // „Glück“: jede Chance über 0 trifft
    assert.equal(E.legendFish(s, 'sea'), null); assert.equal(E.legendBug(s, true), null); assert.equal(E.pickGem(s), null); assert.equal(E.resinDrop(s), null);
    assert.equal(E.sunFruit(s), false); assert.equal(E.extra(s, 'bait'), false); assert.equal(E.fruitMore(s), 0); assert.equal(E.cropMore(s), 0); assert.equal(E.rareX(s, 'lamp'), 1);
    assert.equal(E.diveFind(s), 'perle', 'Perlen gab es schon immer');
    all(s, 1);
    assert.equal(E.legendFish(s, 'sea'), null, 'Stufe 1: noch keine Legenden');
    assert.equal(E.pickGem(s), 'kristall'); assert.equal(E.resinDrop(s), 'harzperle'); assert.equal(E.fruitMore(s), 1);
    all(s, 3);
    assert.deepEqual(['river', 'pond', 'sea'].map(w => E.legendFish(s, w)), ['koenigslachs', 'kaiserkoi', 'quastenflosser']);
    assert.deepEqual([false, true].map(n => E.legendBug(s, n)), ['regenbogenfalter', 'mondspinner']);
    assert.equal(E.resinDrop(s), 'goldharz'); assert.equal(E.diveFind(s), 'schwarzeperle'); assert.equal(E.fruitMore(s), 2); assert.ok(E.sunFruit(s) && E.pickMore(s) && E.extra(s, 'lure'));
    fix(0.999); // „Pech“: nichts Besonderes
    assert.equal(E.legendFish(s, 'sea'), null); assert.equal(E.pickGem(s), null); assert.equal(E.resinDrop(s), null); assert.equal(E.diveFind(s), null); assert.equal(E.cropMore(s), 0);
    fix(0, 0.99); assert.equal(E.pickGem(s), 'diamant', 'der seltenste Stein ist der Diamant'); // erster Wurf: trifft, zweiter: ganz hinten in der Liste
    all(s, 2); fix(0, 0.99); assert.equal(E.pickGem(s), 'saphir', 'Stufe 2 kennt noch keinen Diamanten');
  } finally { free(); }
});

test('Im Spiel: Angel, Kescher, Felsen und Tauchen geben mit Zubehör mehr – ohne bleibt alles wie zuvor', () => {
  const s = fresh(); s.dayTime = (12 - 6) / 18;
  try {
    // Felsen: mit Diamantspitze immer ein Stück mehr und (bei Glück) ein Edelstein
    const rock = Object.keys(s.res).find(k => S.resAt(s, k) === 'rock' && k !== s.rock), [rx, rz] = rock.split(',').map(Number);
    fix(0.5); const a = structuredClone(s.ground || {}); assert.ok(S.act(s, { t: 'mine', x: rx, z: rz }, 'host').ok);
    const plain = Object.keys(s.ground).length - Object.keys(a).length;
    all(s, 3); const b = Object.keys(s.ground).length; assert.ok(S.act(s, { t: 'mine', x: rx, z: rz }, 'host').ok);
    assert.equal(Object.keys(s.ground).length - b + (s.inv.stein | 0) + (s.inv.lehm | 0) + (s.inv.eisen | 0), plain + 1, 'ein Stück mehr');
    fix(0.01); const r = S.act(s, { t: 'mine', x: rx, z: rz }, 'host'); assert.ok(r.ok && /Spitzhacke/.test(r.msg || ''), r.msg);
    // Angeln: Legende beißt nur mit Köderdose
    free(); const t = fresh(); t.dayTime = (12 - 6) / 18; const w = [POND.cx, POND.cz]; // mitten im Teich (neue Insel nur mit echtem Zufall bauen)
    fix(0); assert.ok(S.act(t, { t: 'fish', x: w[0], z: w[1] }, 'host').ok);
    assert.ok(!LEGENDS.some(id => t.inv[id] > 0), 'ohne Köderdose keine Legende');
    all(t, 3); const r2 = S.act(t, { t: 'fish', x: w[0], z: w[1] }, 'host');
    assert.ok(r2.ok && /Legendär/.test(r2.msg) && ['koenigslachs', 'kaiserkoi', 'quastenflosser'].some(id => t.inv[id] === 1 && t.album[id] === 1), r2.msg);
    // Kescher
    const r3 = S.act(t, { t: 'bug', x: 0, z: 0 }, 'host');
    assert.ok(r3.ok && t.inv.regenbogenfalter === 1 && /Lockstoff/.test(r3.msg), r3.msg);
    all(t, 0); fix(0); assert.ok(S.act(t, { t: 'bug', x: 0, z: 0 }, 'host').ok); assert.equal(t.inv.regenbogenfalter, 1, 'ohne Lockstoff keine zweite');
    // Tauchen: Riesenmuschel nur mit Lampe
    all(t, 3); fix(0.03); // Perlen-Wurf trifft (0,03 < 0,08) und sie ist schwarz (0,03 < 0,2)
    assert.ok(S.act(t, { t: 'dive', id: t.dives[0].id }, 'host').ok && t.inv.schwarzeperle === 1);
    all(t, 0); assert.ok(S.act(t, { t: 'dive', id: t.dives[0].id }, 'host').ok && t.inv.perle === 1 && t.inv.schwarzeperle === 1, 'ohne Lampe nur die weiße Perle');
    all(t, 3); fix(0.5, 0.01); // keine Perle, aber die Riesenmuschel
    const r4 = S.act(t, { t: 'dive', id: t.dives[0].id }, 'host'); assert.ok(r4.ok && t.inv.riesenmuschel === 1 && t.album.riesenmuschel === 1, r4.msg);
  } finally { free(); }
});
