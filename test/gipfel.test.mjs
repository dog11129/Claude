// Inselleben 23 „Gipfelglück“: alles bis Level 50 – Läden Stufe IV/V, Serie Sternenglanz, Sammlerstücke, Diamantwerkzeuge,
// Detektor-Stufe 5, Gießkanne 7×7, schnellere Schuhe, drei neue Fundstücke, Heimkino und Ballsaal, Blüteninsel Stufe 4/5, Geschenke bis 50
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E21 = await import('../src/extras21.js'), E22 = await import('../src/extras22.js');
const { ITEMS, PLACE, UPGRADES, SPEED, ACHIEVEMENTS } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { XROOMS } = await import('../src/features/home2.js');

const fresh = (lvl = 50) => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e8; s.level = lvl; s.up.house = 5; S.checkAchievements(s, { fx: [] }); s.money = 1e8; return s; };
const act = (s, a, who = 'host', r = 0.5) => { const m = Math.random; Math.random = () => r; try { return S.act(s, a, who); } finally { Math.random = m; } };
const GAST = 'u_gast000001';

test('Läden: Stufe IV und V – Sternenglanz, Sammlerstücke, Gartenschmuck, Fassade, Farben', () => {
  const s = fresh(22);
  assert.equal(act(s, { t: 'buy', id: 'stern_sofa', n: 1 }).ok, false, 'Sternenglanz erst mit Stufe IV (Level 23)');
  s.level = 23; assert.equal(act(s, { t: 'buy', id: 'stern_sofa', n: 1 }).ok, true); assert.equal(act(s, { t: 'buy', id: 'stern_bett', n: 1 }).ok, false);
  s.level = 29; assert.equal(act(s, { t: 'buy', id: 'stern_bett', n: 1 }).ok, true);
  // Kuriositäten Stufe IV (34) und V (40)
  Object.assign(s.inv, { mondperle: 2, silbertaler: 2, phoenixfeder: 1, bernsteinherz: 3 });
  s.level = 33; assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'mondperlenlampe' }).ok, false, 'erst Stufe IV');
  s.level = 34; assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'mondperlenlampe' }).ok, true);
  assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'phoenixlampe' }).ok, false, 'erst Stufe V');
  s.level = 40; assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'phoenixlampe' }).ok, true);
  assert.ok(E21.elliPrice(s, 'bernsteinherz') > E21.elliPrice({ ...s, level: 16 }, 'bernsteinherz'), 'Elli zahlt auf Stufe V mehr');
  // Gartenhof Stufe IV (28) / V (34)
  s.level = 27; assert.equal(act(s, { t: 'buy', id: 'feuerschale', n: 1 }).ok, false); assert.equal(act(s, { t: 'ext14', k: 'lamp', v: 'mond' }).ok, false);
  s.level = 28; assert.equal(act(s, { t: 'buy', id: 'feuerschale', n: 1 }).ok, true); assert.equal(act(s, { t: 'ext14', k: 'lamp', v: 'mond' }).ok, true); assert.equal(act(s, { t: 'ext14', k: 'porch', v: 'glas' }).ok, false);
  s.level = 34; assert.equal(act(s, { t: 'ext14', k: 'porch', v: 'glas' }).ok, true); assert.equal(act(s, { t: 'buy', id: 'kristallbrunnen', n: 1 }).ok, true);
  for (const k of E22.GARTEN) assert.ok(E22.blattPrice(k) > 0, k);
  // Farbenladen Stufe IV (31) / V (37)
  s.level = 30; assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'ivy' }).ok, false);
  s.level = 31; assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'ivy' }).ok, true); assert.equal(act(s, { t: 'style17', kind: 'wall', id: 'efeu' }).ok, true);
  assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'gilded' }).ok, false); s.level = 37; assert.equal(act(s, { t: 'farben22', op: 'buy', id: 'gilded' }).ok, true);
  for (const k of ['stern_sofa', 'mondperlenlampe', 'sammlervitrine', 'lv_statue']) assert.ok(FURNITURE[k]?.excl, k);
  for (const k of ['feuerschale', 'regenbogenbogen']) assert.ok(PLACE[k]?.excl, k);
});

test('Werkzeuge: Diamantstufe, Detektor mit 7 Schätzen, Gießkanne 7×7, schnellere Schuhe – alles erst ab seinem Level', () => {
  const s = fresh(32);
  for (const id of ['axe', 'shovel', 'net']) s.up[id] = 4;
  assert.equal(act(s, { t: 'upgrade', id: 'axe', lvl: 4 }).ok, false, 'Diamantaxt ab 33');
  s.level = 50;
  for (const id of ['axe', 'shovel', 'net']) { assert.equal(act(s, { t: 'upgrade', id, lvl: 4 }).ok, true, id); assert.equal(s.up[id], 5); assert.ok(UPGRADES[id].desc(5)); }
  const R = Math.random; let n;
  try { Math.random = () => 0.5; n = E21.chopN(s, false); } finally { Math.random = R; }
  assert.equal(n, 3, 'Diamantaxt: meistens dreifach');
  s.up.detect = 4; s.day++; E21.morning21(s); assert.equal(s.u21.tre.list.length, 8, '6 vom Detektor + 2 Schatzspürnase (Level 22 und 46)');
  const [tx, tz] = s.u21.tre.list[0]; assert.equal(act(s, { t: 'dig', x: tx, z: tz }).ok, true);
  assert.equal(S.act(s, { t: 'upgrade', id: 'detect', lvl: 4 }, 'host').ok, false, 'ohne eigenen Detektor kein Detektor-Ausbau');
  s.inv.detektor = 1;
  assert.equal(S.act(s, { t: 'upgrade', id: 'detect', lvl: 4 }, 'host').ok, true); // mit echtem Zufall: der neue Schatz sucht sich eine freie Stelle
  assert.equal(s.u21.tre.list.length, 9, '7 + 2 Schatzspürnase: nach dem Ausbau liegt der zusätzliche Schatz sofort da'); assert.equal(E21.treAt(s, tx, tz), -1, 'der schon gefundene bleibt gefunden');
  s.day++; E21.morning21(s); assert.equal(s.u21.tre.list.length, 9);
  s.up.can = 4; assert.equal(act(s, { t: 'upgrade', id: 'can', lvl: 4 }).ok, true); assert.equal(S.area(5, 0, 0, 0, 1).length, 49);
  assert.equal(S.area(4, 0, 0, 0, 1).length, 25, '5×5 wie bisher'); assert.equal(S.area(3, 0, 0, 0, 1).length, 9);
  s.up.boots = 4; assert.equal(act(s, { t: 'upgrade', id: 'boots', lvl: 4 }).ok, true); assert.ok(SPEED[s.up.boots] > SPEED[4]);
  assert.equal(UPGRADES.can.req.at(-1), 47); assert.equal(UPGRADES.boots.req.at(-1), 49);
});

test('Fundstücke 8–10 erst ab ihrem Level; neue Zimmer ab Level 33 und 41; Geschenke bis Level 50', () => {
  const low = fresh(32), seen = new Set();
  for (let i = 0; i < 3000; i++) seen.add(E21.findPick(low, 2));
  assert.ok(!seen.has('mondperle') && !seen.has('sternenherz'));
  const s = fresh(50), all = new Set();
  for (let i = 0; i < 20000; i++) all.add(E21.findPick(s, 2));
  assert.ok(all.has('mondperle') && all.has('phoenixfeder') && all.has('sternenherz'));
  for (const id of ['mondperle', 'phoenixfeder', 'sternenherz']) assert.ok(ITEMS[id].sell >= 5000 && ITEMS[id].find >= 33, id);
  const r = fresh(32);
  for (const id of ['kino', 'ballsaal']) assert.equal(act(r, { t: 'xroom', op: 'build', id }).ok, false, id);
  r.level = 33; assert.equal(act(r, { t: 'xroom', op: 'build', id: 'kino' }).ok, true); assert.equal(act(r, { t: 'xroom', op: 'build', id: 'ballsaal' }).ok, false);
  r.level = 41; assert.equal(act(r, { t: 'xroom', op: 'build', id: 'ballsaal' }).ok, true); assert.equal(r.inv[XROOMS.ballsaal.item], 1);
  assert.deepEqual(E21.giftsReady(s).filter(l => l > 30), [32, 34, 36, 38, 40, 42, 44, 46, 48, 50]);
  const m = s.money;
  assert.equal(act(s, { t: 'lvl21', l: 50 }).ok, true); assert.equal(s.inv.lv_statue, 1); assert.ok(s.money >= m + 100000);
  for (const id of ['level40', 'level50', 'bluetenparadies', 'elster10']) assert.ok(ACHIEVEMENTS.find(a => a.id === id), id);
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'level50').test(s));
});

test('Blüteninsel Stufe 4 und 5: größer, Koi füttern, Wunschbänder am Mutterbaum zu zweit', () => {
  const s = fresh(35), X = E22.ISLE.x, Z = E22.ISLE.z;
  for (let i = 0; i < 3; i++) assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, true);
  assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, false, 'Koi-Teich erst ab Level 36');
  s.level = 36; assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, true); assert.equal(E22.isleR(s), 21);
  assert.equal(S.blocked(s, X, Z + 19), false, 'die Insel ist größer geworden'); assert.equal(S.blocked(s, X + E22.KOI.x, Z + E22.KOI.z + 1.3), true, 'im Teich steht man nicht');
  // über die rote Brücke: von Ufer zu Ufer begehbar, in der Mitte oben auf dem Bogen
  for (let dx = -2.9; dx <= 2.9; dx += 0.25) assert.equal(S.blocked(s, X + E22.KOI.x + dx, Z + E22.KOI.z), false, `Brücke bei dx=${dx.toFixed(2)}`);
  assert.ok(E22.koiBridgeY(s, X + E22.KOI.x, Z + E22.KOI.z) > 0.5, 'oben auf dem Bogen'); assert.equal(E22.koiBridgeY(s, X + E22.KOI.x, Z + E22.KOI.z + 1.3), 0);
  assert.equal(E22.koiBridgeY({ u22: { isle: 3 } }, X + E22.KOI.x, Z + E22.KOI.z), 0, 'vor Stufe 4 gibt es keine Brücke');
  const r = S.resolve(s, { x: X + E22.KOI.x - 3, z: Z + E22.KOI.z, ry: Math.PI / 2 }, 'hand');
  assert.deepEqual(r.a, { t: 'isle22', op: 'koi' });
  assert.equal(act(s, r.a, 'host', 0.9).ok, true); assert.equal(act(s, r.a).ok, false, 'einmal am Tag');
  assert.equal(act(s, { t: 'isle22', op: 'pick', i: 11 }).ok, true, 'die äußeren Bäume tragen jetzt auch');
  assert.equal(act(s, { t: 'isle22', op: 'band' }).ok, false, 'Mutterbaum erst auf Stufe 5');
  s.level = 42; assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, true); assert.equal(E22.isleR(s), 25); assert.equal(E22.stage(s), 5);
  assert.equal(act(s, { t: 'isle22', op: 'stage' }).ok, false, 'größer geht es nicht');
  assert.equal(S.blocked(s, X + E22.MOTHER.x, Z + E22.MOTHER.z), true);
  assert.deepEqual(S.resolve(s, { x: X, z: Z + E22.MOTHER.z + 2.2, ry: Math.PI }, 'hand').a, { t: 'isle22', op: 'band' });
  const gold = s.inv.goldbluete || 0;
  assert.equal(act(s, { t: 'isle22', op: 'band' }).ok, true); assert.equal(s.u22.band.done, undefined, 'allein noch nicht');
  assert.equal(act(s, { t: 'isle22', op: 'band' }).ok, false, 'nicht zweimal');
  assert.equal(act(s, { t: 'isle22', op: 'band' }, GAST).ok, true); assert.equal(s.u22.band.done, 1);
  assert.equal((s.inv.goldbluete || 0) + (Object.values(s.pinv || {}).reduce((n, b) => n + (b?.goldbluete || 0), 0)), gold + 2, 'zwei Goldene Blüten (in die Tasche dessen, der als Zweites bindet)');
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'bluetenparadies').test(s));
  // nichts Neues blockiert den Weg vom Steg zur Liebesbank
  for (let z = E22.isleR(s) - 0.8; z > -1.4; z -= 0.5) assert.equal(S.blocked(s, X, Z + z), false, `Weg bei z=${z}`);
});

test('Prüfung: Exklusives nicht aus dem Katalog nachbestellen; Schätze nie auf Steg, Brücke oder Dorfplatz', async () => {
  const { onPier, onBridge, onPlaza } = await import('../src/island.js');
  const s = fresh(50);
  assert.equal(act(s, { t: 'lvl21', l: 50 }).ok, true);
  assert.equal(s.catalog?.lv_statue, undefined, 'Levelgeschenk landet nicht im Katalog');
  (s.catalog ||= {}).lv_statue = 1; s.catalog.sammlervitrine = 1; s.catalog.sakura_stuhl = 1; // so stand es bei älteren Spielständen schon drin
  for (const id of ['lv_statue', 'sammlervitrine', 'sakura_stuhl', 'feenschloss']) assert.equal(act(s, { t: 'catbuy', id }).ok, false, id);
  s.catalog.bett = 1; assert.equal(act(s, { t: 'catbuy', id: 'bett' }).ok, true, 'normale Möbel weiter nachbestellbar');
  let bad = 0;
  for (let d = 0; d < 150; d++) { s.day++; E21.morning21(s); for (const [x, z] of s.u21.tre.list) if (onPier(x, z) || onBridge(x, z) || onPlaza(x, z)) bad++; }
  assert.equal(bad, 0);
});

test('jede Tapete und jeder Boden ohne NO_TEX hat eine Blender-Textur, auch die aus dem Farbenladen', async () => {
  const { existsSync } = await import('node:fs');
  const { WALLS, FLOORS, NO_TEX } = await import('../src/furni-data.js');
  for (const [id] of WALLS) if (!NO_TEX.has(id)) assert.ok(existsSync(new URL(`../assets/tex/wall_${id}.webp`, import.meta.url)), 'wall_' + id);
  for (const [id] of FLOORS) if (!NO_TEX.has(id)) assert.ok(existsSync(new URL(`../assets/tex/floor_${id}.webp`, import.meta.url)), 'floor_' + id);
  for (const id of ['kirschbluete', 'goldstuck', 'fischgraet', 'mosaik']) assert.ok(!NO_TEX.has(id), id);
});
