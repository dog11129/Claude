// Inselleben 22 „Rund ums Haus“: Gartenhof (Gartenschmuck, Fassade, Blütenblätter-Tausch), Farbenladen (exklusive Tapeten,
// Böden, Lichtstimmungen), vier neue Zimmer ab Level, dritte Vergrößerung, Blüteninsel in drei Ausbaustufen
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras22.js'), E21 = await import('../src/extras21.js');
const { PLACE, ITEMS, ACHIEVEMENTS } = await import('../src/data.js');
const { XROOMS, XGROW } = await import('../src/features/home2.js');
const { WALLS, FLOORS, LIGHTS, mixId } = await import('../src/furni-data.js');

const fresh = (lvl = 30) => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e7; s.level = lvl; s.up.house = 5; S.checkAchievements(s, { fx: [] }); s.money = 1e7; return s; };
const act = (s, a, who = 'host', r = 0.5) => { const m = Math.random; Math.random = () => r; try { return S.act(s, a, who); } finally { Math.random = m; } };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };

test('Laden: neue Felder, nichts wird verteilt, Begrüßungsbrief einmal; kaputte Werte werden aufgeräumt', () => {
  const old = S.newFarm('Alt'); delete old.u22; old.money = 77;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(Object.keys(s.u22).sort(), ['gold', 'isle', 'own', 'pick']); assert.equal(s.u22.isle, 0); assert.equal(s.money, 77);
  const once = JSON.stringify(s.u22); S.migrate(s); assert.equal(JSON.stringify(s.u22), once);
  s.u22 = { own: { sakura: 1, kaputt: 1 }, isle: 9, pick: { 0: 3, x: 1, 2: 'a' }, love: 5, tea: 'x' };
  S.migrate(s);
  assert.deepEqual(s.u22.own, { sakura: 1 }); assert.equal(s.u22.isle, 5); assert.deepEqual(s.u22.pick, { 0: 3 }); assert.equal(s.u22.love, undefined); assert.equal(s.u22.tea, undefined);
  const n = s.mail.length; assert.equal(E.tick22(s), true); assert.equal(s.mail.length, n + 1); assert.equal(E.tick22(s), false);
});

test('Farbenladen: exklusive Tapeten, Böden und Lichter erst nach dem Kauf – dann in jedem Zimmer', () => {
  const s = fresh(13);
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'bed' }).ok, true);
  const tries = [{ t: 'style17', kind: 'wall', id: 'kirschbluete' }, { t: 'style17', kind: 'wall', id: mixId('sakura', 'ffffff', 'ff9fbf') }, { t: 'hstyle', kind: 'wall', id: 'kirschbluete' }];
  for (const a of tries) assert.equal(act(s, a).ok, false, 'noch nicht gekauft: ' + JSON.stringify(a));
  assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'damask' }).ok, false, 'Damast erst ab Stufe II');
  const m = s.money;
  assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'sakura' }).ok, true); assert.equal(s.money, m - 4000);
  assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'sakura' }).ok, false, 'nur einmal');
  assert.equal(act(s, tries[0]).ok, true); assert.equal(s.home.wall, 'kirschbluete');
  assert.equal(act(s, { ...tries[1], room: 'bed' }).ok, true, 'eigenes Muster mit Kirschblüten im Schlafzimmer');
  assert.equal(act(s, { t: 'look18', k: 'light', id: 'polar' }).ok, false, 'Polarlicht noch nicht gekauft');
  act(s, { t: 'farben22', op: 'buy', id: 'polar' });
  assert.equal(act(s, { t: 'look18', k: 'light', id: 'polar' }).ok, true);
  assert.ok(WALLS.some(w => w[3] === 'sakura') && FLOORS.some(f => f[3] === 'marble') && LIGHTS.some(l => l[0] === 'sternzelt'));
  for (const f of E.FARBEN) assert.ok(f[3] > 0 && f[4] >= 1 && f[4] <= 5, f[0]);
});

test('Gartenhof: Gartenschmuck je Stufe, gegen Taler oder Blütenblätter; Veranda, Laternen und Vorgarten je Stufe', () => {
  const s = fresh(10);
  assert.equal(E.GARTEN.length, 18);
  for (const k of E.GARTEN) { assert.ok([10, 16, 22, 28, 34].includes(PLACE[k].lvl), k); assert.ok(E.blattPrice(k) > 0, k); assert.ok(PLACE[k].buy > 0, k); }
  assert.equal(act(s, { t: 'buy', id: 'rosenpergola', n: 1 }).ok, true);
  assert.equal(act(s, { t: 'buy', id: 'gartenpavillon', n: 1 }).ok, false, 'Pavillon erst ab Level 16');
  assert.equal(act(s, { t: 'garten22', op: 'trade', id: 'hasenpaar' }).ok, false, 'keine Blätter');
  s.inv.bluetenblatt = 30;
  assert.equal(act(s, { t: 'garten22', op: 'trade', id: 'hasenpaar' }).ok, true); assert.equal(s.inv.hasenpaar, 1); assert.equal(s.inv.bluetenblatt, 5);
  assert.equal(act(s, { t: 'garten22', op: 'trade', id: 'bett' }).ok, false);
  // Fassade: Laternen ab Stufe I, Veranda ab Stufe II
  assert.equal(act(s, { t: 'ext14', k: 'lamp', v: 'messing' }).ok, true);
  assert.equal(act(s, { t: 'ext14', k: 'porch', v: 'holz' }).ok, false, 'Veranda erst ab Stufe II');
  s.level = 16; assert.equal(act(s, { t: 'ext14', k: 'porch', v: 'holz' }).ok, true); assert.equal(act(s, { t: 'ext14', k: 'beet', v: 'rosen' }).ok, true);
  assert.equal(act(s, { t: 'ext14', k: 'porch', v: 'rosen' }).ok, false, 'Rosenveranda erst ab Stufe III');
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'rundumshaus').test(s));
});

test('Neue Zimmer: erst ab ihrem Level, dritte Vergrößerung ab Level 22', () => {
  const s = fresh(11);
  for (const id of ['atelier', 'musik', 'spa', 'sternwarte']) { assert.ok(XROOMS[id].need > 11, id); assert.equal(act(s, { t: 'xroom', op: 'build', id }).ok, false, id); }
  s.level = 30;
  for (const id of ['atelier', 'musik', 'spa', 'sternwarte']) { assert.equal(act(s, { t: 'xroom', op: 'build', id }).ok, true, id); assert.equal(s.inv[XROOMS[id].item], 1); }
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'zwoelfzimmer').test(s));
  s.level = 21;
  assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, true); assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, true);
  assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, false, 'drittes Mal erst ab Level 22');
  s.level = 22; assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, true); assert.equal(s.xrooms.atelier.lv, 3); assert.equal(XGROW.length, 4);
  assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, false, 'viertes Mal erst ab Level 43');
  s.level = 43; assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, true); assert.equal(act(s, { t: 'grow17', id: 'atelier' }).ok, false, 'größer geht es nicht');
  // die Räume liegen nicht übereinander und bleiben im erlaubten Bereich
  const z = Object.values(XROOMS).map(r => r.z0).sort((a, b) => a - b);
  for (let i = 1; i < z.length; i++) assert.ok(z[i] - z[i - 1] >= 40, `${z[i - 1]} / ${z[i]}`);
  assert.ok(z[0] - 17 > -1010, 'innerhalb von clampPos (bis -1010; das Museum ist 33 Kacheln tief, der Irrgarten liegt am weitesten nördlich)');
});

test('Blüteninsel: drei Ausbaustufen machen sie größer; pflücken, Liebesbank zu zweit, Teehaus, Brunnen, goldene Blüten, Sternschnuppen', () => {
  const s = fresh(17), X = E.ISLE.x, Z = E.ISLE.z;
  assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, false, 'Reisebüro erst ab Level 18');
  s.level = 18;
  assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, true); assert.equal(E.stage(s), 1); assert.equal(E.isleR(s), 9);
  assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, false, 'Stufe 2 erst ab Level 24');
  // begehbar: Mitte ja, außerhalb nein, der Steg ja; Bäume blockieren
  assert.equal(S.blocked(s, X, Z + 2), false); assert.equal(S.blocked(s, X + 11, Z), true); assert.equal(S.blocked(s, X, Z + 10), false, 'Steg');
  assert.equal(S.blocked(s, X + E.TREES22[0].x, Z + E.TREES22[0].z), true);
  assert.deepEqual(S.resolve(s, { x: X, z: Z + 11, ry: 0 }, 'hand').go, 'pier');
  // Baum pflücken
  const t0 = E.TREES22[0], r = S.resolve(s, { x: X + t0.x - 1, z: Z + t0.z, ry: Math.PI / 2 }, 'hand');
  assert.deepEqual(r.a, { t: 'isle22', op: 'pick', i: 0 });
  assert.equal(act(s, r.a).ok, true); assert.equal(s.inv.bluetenblatt, 2); assert.equal(act(s, r.a).ok, false, 'einmal am Tag');
  assert.equal(act(s, { t: 'isle22', op: 'pick', i: 7 }).ok, false, 'äußerer Baum erst ab Stufe 2');
  // Liebesbank: zu zweit gibt es Herzpunkte
  const before = JSON.stringify(s.love);
  assert.equal(act(s, { t: 'isle22', op: 'love' }).ok, true); assert.equal(JSON.stringify(s.love), before, 'allein noch nichts');
  assert.equal(act(s, { t: 'isle22', op: 'love' }).ok, false, 'nicht zweimal');
  assert.equal(act(s, { t: 'isle22', op: 'love' }, 'u_gast000001').ok, true); assert.equal(s.u22.love.done, 1);
  assert.equal(act(s, { t: 'isle22', op: 'tea' }).ok, false, 'Teehaus erst ab Stufe 2');
  s.level = 30; act(s, { t: 'isle22', op: 'stage' }); act(s, { t: 'isle22', op: 'stage' });
  assert.equal(E.stage(s), 3); assert.equal(E.isleR(s), 17);
  assert.equal(act(s, { t: 'isle22', op: 'tea' }).ok, true); assert.equal(act(s, { t: 'isle22', op: 'tea' }).ok, false);
  const m = s.money; assert.equal(act(s, { t: 'isle22', op: 'wish' }, 'host', 0.1).ok, true); assert.ok(s.money !== m);
  assert.equal(act(s, { t: 'isle22', op: 'wish' }).ok, false, 'einmal am Tag');
  assert.equal(act(s, { t: 'isle22', op: 'gold', i: 1 }).ok, true); assert.equal(s.inv.goldbluete >= 1, true);
  at(s, 14); assert.equal(act(s, { t: 'isle22', op: 'star' }).ok, false, 'Sternschnuppen nur abends');
  at(s, 21); assert.equal(act(s, { t: 'isle22', op: 'star' }).ok, true);
  assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, false, 'Stufe 4 erst ab Level 36');
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'bluetenzauber').test(s));
  for (const a of [{ op: 'pick', i: 99 }, { op: 'gold', i: -1 }, { op: 'x' }, {}]) assert.equal(act(s, { t: 'isle22', ...a }).ok, false, JSON.stringify(a));
  assert.ok(ITEMS.bluetenblatt.sell > 0 && ITEMS.goldbluete.sell > ITEMS.bluetenblatt.sell);
});
