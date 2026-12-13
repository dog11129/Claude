// node --test test/
import test from 'node:test';
import assert from 'node:assert/strict';
import { newFarm, act, tick, resolve, stage, key, migrate, canPlace, blocked, fruitReady } from '../src/state.js';
import { WET, DAY, CROPS, RES_SPOTS, TREE_FRUIT, BUILDINGS, ITEMS, STORY, DAILY, RECIPES, MUSEUM_ALL, ACHIEVEMENTS } from '../src/data.js';
import { walkable, grass, isWater, riverX, BRIDGES, POND, PIER, SPAWN } from '../src/island.js';

// freie Rasenkachel suchen
const freeTile = (s, from = [-6, 2]) => {
  for (let r = 0; r < 20; r++) for (let x = from[0] - r; x <= from[0] + r; x++) for (let z = from[1] - r; z <= from[1] + r; z++) if (canPlace(s, x, z)) return [x, z];
  throw new Error('kein Platz');
};
const pickAll = s => { for (const k of Object.keys(s.ground)) { const [x, z] = k.split(',').map(Number); if (s.ground[k].id !== 'bottle') act(s, { t: 'pick', x, z }); } };
const firstRes = kind => Object.keys(RES_SPOTS).find(k => RES_SPOTS[k] === kind).split(',').map(Number);

test('Insel: Wasser, Brücken, Steg, Startpunkt', () => {
  assert.ok(walkable(SPAWN.x, SPAWN.z), 'Startpunkt ist begehbar');
  assert.ok(isWater(riverX(3), 3) && !walkable(riverX(3), 3), 'Fluss ist Wasser');
  for (const b of BRIDGES) assert.ok(walkable(riverX(b), b), 'Brücke ist begehbar');
  assert.ok(isWater(POND.cx, POND.cz), 'Teich');
  assert.ok(walkable(PIER.x, PIER.z1 - 0.5) && isWater(PIER.x + 1.5, PIER.z1 - 0.5), 'Steg ragt ins Meer');
  assert.ok(isWater(0, 30) && !walkable(0, 30), 'Meer');
  for (const [k, kind] of Object.entries(RES_SPOTS)) {
    const [x, z] = k.split(',').map(Number);
    assert.ok(walkable(x, z), `${kind} ${k} steht an Land`);
    assert.ok(TREE_FRUIT[k] || kind === 'rock');
  }
  const s = newFarm();
  for (const B of Object.values(BUILDINGS)) assert.ok(blocked(s, B.cx, B.cz), 'Gebäude blockieren');
});

test('Blumen pflanzen, gießen, wachsen, pflücken, blühen nach', () => {
  const s = newFarm('Test');
  const [x, z] = freeTile(s);
  assert.ok(act(s, { t: 'plant', x, z, item: 's_tulpe' }).ok);
  assert.equal(s.inv.s_tulpe, 3);
  assert.equal(act(s, { t: 'plant', x, z, item: 's_tulpe' }).ok, false, 'Platz belegt');
  tick(s, 10, true);
  const dry = s.tiles[key(x, z)].c.g;
  assert.ok(dry > 0 && dry < 10, 'trocken wächst es langsam');
  const r = resolve(s, { x, z: z - 0.9, ry: 0 }, 'can');
  assert.equal(r.a.t, 'water');
  assert.ok(act(s, r.a).ok);
  assert.equal(s.tiles[key(x, z)].w, WET);
  for (let i = 0; i < CROPS.tulpe.grow; i++) tick(s, 1, true);
  assert.equal(stage(s.tiles[key(x, z)].c), 3);
  const h = resolve(s, { x, z: z - 0.9, ry: 0 }, 'hand');
  assert.equal(h.a.t, 'harvest');
  assert.ok(act(s, h.a).ok);
  assert.equal(s.inv.tulpe, 1);
  assert.ok(s.tiles[key(x, z)].c, 'Blume bleibt stehen und blüht nach');
  assert.ok(stage(s.tiles[key(x, z)].c) < 3);
});

test('ungültige Netz-Eingaben werden abgelehnt', () => {
  const s = newFarm();
  for (const a of [null, 1, {}, { t: '__proto__' }, { t: 'plant', x: 'a', z: 0, item: 's_tulpe' }, { t: 'water', x: 0, z: 0, dx: 1, dz: 1 },
    { t: 'buy', id: 'toString', n: 1 }, { t: 'buy', id: 's_tulpe', n: -5 }, { t: 'sell', id: 'apfel', n: 1e9 },
    { t: 'place', x: 0, z: 0, item: 'constructor' }, { t: 'order', i: '0' }, { t: 'donate', id: 'apfel' }, { t: 'fish', x: 0, z: 2 }]) {
    assert.equal(act(s, a).ok, false, JSON.stringify(a));
  }
  assert.equal(s.money, 800);
});

test('kaufen, verkaufen, Upgrades, Level-Sperren', () => {
  const s = newFarm();
  assert.equal(act(s, { t: 'buy', id: 's_kuerbis', n: 1 }).ok, false, 'erst ab Level 6');
  assert.ok(act(s, { t: 'buy', id: 's_tulpe', n: 5 }).ok);
  assert.equal(s.money, 700);
  s.inv.apfel = 3;
  assert.ok(act(s, { t: 'sell', id: 'apfel', n: 3 }).ok);
  assert.equal(s.money, 700 + 300);
  s.money = 10000; s.level = 2;
  assert.ok(act(s, { t: 'upgrade', id: 'q_fruit' }).ok);
  s.inv.apfel = 1;
  act(s, { t: 'sellAll' });
  assert.equal(s.inv.apfel, undefined);
  assert.ok(act(s, { t: 'buy', id: 'mehl', n: 2 }).ok);
});

test('Bäume schütteln: Obst, wächst nach drei Tagen nach', () => {
  const s = newFarm();
  const [x, z] = firstRes('tree'), k = key(x, z), fruit = TREE_FRUIT[k];
  assert.ok(fruitReady(s, k));
  const r = resolve(s, { x, z: z - 0.9, ry: 0 }, 'hand');
  assert.equal(r.a.t, 'shake');
  assert.ok(act(s, r.a).ok);
  assert.equal(Object.values(s.ground).filter(g => g.id === fruit).length, 3, 'Obst fällt auf den Boden');
  pickAll(s);
  assert.equal(s.inv[fruit], 3);
  assert.equal(fruitReady(s, k), false);
  act(s, { t: 'shake', x, z }); // danach höchstens Äste & Co.
  pickAll(s);
  assert.equal(s.inv[fruit], 3);
  for (let i = 0; i < 3; i++) tick(s, DAY, true);
  assert.ok(fruitReady(s, k), 'nach 3 Tagen wieder Obst');
  const [px, pz] = firstRes('palm');
  act(s, { t: 'shake', x: px, z: pz });
  pickAll(s);
  assert.equal(s.inv.kokosnuss, 2);
});

test('Holz, Felsen, Muscheln, Unkraut, Ausgraben, Insekten, Kochen & Werkeln', () => {
  const s = newFarm();
  const tree = firstRes('tree');
  for (let i = 0; i < 3; i++) assert.ok(act(s, { t: 'chop', x: tree[0], z: tree[1] }).ok);
  assert.equal(act(s, { t: 'chop', x: tree[0], z: tree[1] }).ok, false, 'nur 3× pro Tag');
  pickAll(s);
  assert.ok(s.inv.holz >= 3);
  const rocks = Object.keys(RES_SPOTS).filter(k => RES_SPOTS[k] === 'rock');
  const normal = rocks.find(k => k !== s.rock).split(',').map(Number), lucky = s.rock.split(',').map(Number);
  assert.ok(act(s, { t: 'mine', x: normal[0], z: normal[1] }).ok);
  pickAll(s);
  assert.ok((s.inv.stein || 0) + (s.inv.lehm || 0) + (s.inv.eisen || 0) === 1);
  const m = s.money;
  assert.ok(act(s, { t: 'mine', x: lucky[0], z: lucky[1] }).ok);
  pickAll(s);
  assert.ok(s.money > m, 'Glücksfelsen gibt Taler');
  const [sx, sz] = Object.keys(s.shells)[0].split(',').map(Number), shell = s.shells[key(sx, sz)];
  assert.equal(resolve(s, { x: sx, z: sz - 0.9, ry: 0 }, 'net').a?.t, 'pick', 'Muschel mit jedem Werkzeug aufheben');
  assert.ok(act(s, { t: 'pick', x: sx, z: sz }).ok);
  assert.equal(s.inv[shell], 1);
  const [wx, wz] = Object.keys(s.weeds)[0].split(',').map(Number);
  assert.ok(act(s, { t: 'pick', x: wx, z: wz }).ok);
  assert.equal(s.inv.unkraut, 1);
  assert.equal(s.digs.length, 5, 'fünf Stern-Risse pro Tag');
  const [dx, dz] = s.digs[0].split(',').map(Number);
  const out = act(s, { t: 'dig', x: dx, z: dz });
  assert.ok(out.ok && out.caught === 'fossil_roh', 'erst einmal ein unbestimmtes Fossil (Inselleben 36)');
  assert.ok(act(s, { t: 'identify' }).newAlbum, 'nach dem Bestimmen landet der Fund im Sammelbuch');
  assert.equal(act(s, { t: 'dig', x: dx, z: dz }).ok, false);
  s.dayTime = 0.3;
  assert.ok(act(s, { t: 'bug', x: 0, z: 0 }).ok);
  s.inv.weizen = 3;
  assert.ok(act(s, { t: 'craft', id: 'brot' }).ok);
  assert.equal(s.inv.brot, 1);
  assert.equal(act(s, { t: 'craft', id: 'brot' }).ok, false, 'Zutaten fehlen');
  assert.equal(act(s, { t: 'craft', id: '__proto__' }).ok, false);
  s.inv.holz = 6; s.inv.ast = 2;
  assert.ok(act(s, { t: 'craft', id: 'r_bank' }).ok);
  assert.equal(s.inv.bank, 1);
  for (const r of Object.values(RECIPES)) for (const id of Object.keys(r.in)) assert.ok(ITEMS[id], 'Zutat existiert: ' + id);
  tick(s, DAY, true);
  assert.equal(s.res[tree.join(',')], 3, 'morgens wieder voll');
  assert.ok(Object.keys(s.shells).length >= 5, 'neue Muscheln am Strand');
});

test('Angeln: Fluss, Teich und Meer haben eigene Fische', () => {
  const s = newFarm();
  s.up.rod = 3;
  const caught = where => { const out = act(s, { t: 'fish', ...where }); assert.ok(out.ok); return out.caught; };
  const sea = new Set(), river = new Set();
  for (let i = 0; i < 60; i++) { sea.add(caught({ x: 0, z: 26 })); river.add(caught({ x: Math.round(riverX(3)), z: 3 })); }
  assert.ok(![...river].includes('hai') && [...river].some(f => ['barsch', 'forelle', 'krebs', 'hecht', 'lachs'].includes(f)));
  assert.ok([...sea].some(f => ['makrele', 'krabbe', 'tintenfisch', 'kugelfisch'].includes(f)));
  assert.equal(act(s, { t: 'fish', x: 0, z: 2 }).ok, false, 'auf dem Rasen kann man nicht angeln');
});

test('Museum: jedes Stück einmal ausstellen', () => {
  const s = newFarm();
  s.inv.barsch = 2; s.inv.ammonit = 1;
  assert.ok(act(s, { t: 'donate', id: 'barsch' }).ok);
  assert.equal(act(s, { t: 'donate', id: 'barsch' }).ok, false, 'nicht doppelt');
  assert.equal(s.inv.barsch, 1);
  assert.ok(act(s, { t: 'donate', id: 'ammonit' }).ok);
  assert.equal(Object.keys(s.museum).length, 2);
  assert.ok(MUSEUM_ALL.length > 30);
  const r = resolve(s, { x: BUILDINGS.museum.cx, z: BUILDINGS.museum.z1 + 1.2, ry: Math.PI }, 'hand');
  assert.equal(r.go, 'xroom:museum', 'das Museum betritt man (Inselleben 35) – gespendet wird drinnen oder im Handy');
});

test('Obstbaum aufstellen und pflücken', () => {
  const s = newFarm();
  s.money = 5000; s.level = 3;
  assert.ok(act(s, { t: 'buy', id: 'orangenbaum', n: 1 }).ok);
  const [x, z] = freeTile(s);
  assert.ok(act(s, { t: 'place', x, z, item: 'orangenbaum', r: 0 }).ok);
  assert.equal(act(s, { t: 'use', x, z }).ok, false, 'noch nicht reif');
  for (let i = 0; i < 2 * DAY; i++) tick(s, 1, true);
  assert.ok(act(s, { t: 'use', x, z }).ok);
  assert.equal(s.inv.orange, 3);
});

test('alte Spielstände werden ergänzt', () => {
  const s = newFarm();
  delete s.stats.orders; delete s.up.rod; delete s.shells; s.money = null;
  migrate(s);
  assert.equal(s.up.rod, 1);
  assert.equal(s.stats.orders, 0);
  assert.ok(Object.keys(s.shells).length);
  assert.equal(s.money, 0);
});

test('Doppeltipp kauft/liefert nicht doppelt', () => {
  const s = newFarm();
  s.money = 99999; s.level = 9;
  assert.ok(act(s, { t: 'upgrade', id: 'can', lvl: 1 }).ok);
  assert.equal(act(s, { t: 'upgrade', id: 'can', lvl: 1 }).ok, false);
  assert.equal(s.up.can, 2);
  const [o0] = s.orders;
  s.inv[o0.item] = 99;
  assert.ok(act(s, { t: 'order', i: 0, item: o0.item, n: o0.n }).ok);
  assert.equal(act(s, { t: 'order', i: 0, item: o0.item, n: o0.n }).ok, s.orders[0].item === o0.item && s.orders[0].n === o0.n);
});

test('Erfolge werden einmal vergeben und belohnt', () => {
  const s = newFarm();
  const [x, z] = firstRes('tree');
  act(s, { t: 'shake', x, z });
  const k = Object.keys(s.ground).find(k => s.ground[k].id !== 'bottle'), [gx, gz] = k.split(',').map(Number);
  const money = s.money, out = act(s, { t: 'pick', x: gx, z: gz });
  assert.deepEqual(out.ach, ['obst1']);
  assert.equal(s.money, money + ACHIEVEMENTS.find(a => a.id === 'obst1').reward);
  for (const a of ACHIEVEMENTS) a.test(newFarm()); // keine Ausnahme bei leerer Insel
});

test('Nachbarn: Gespräche, Geschenke, Briefe, Wünsche', () => {
  const s = newFarm();
  assert.ok(act(s, { t: 'talk', id: 'mira' }).ok);
  act(s, { t: 'talk', id: 'mira' });
  assert.equal(s.npc.mira.f, 15, 'nur einmal pro Tag Freundschaft durchs Reden');
  s.inv.kirschtorte = 2;
  const out = act(s, { t: 'gift', id: 'mira', item: 'kirschtorte' });
  assert.equal(out.reaction, 'love');
  assert.equal(act(s, { t: 'gift', id: 'mira', item: 'kirschtorte' }).ok, false, 'ein Geschenk pro Tag');
  s.npc.mira.f = 250;
  tick(s, DAY, true);
  assert.equal(s.mail.filter(m => !m.kind).length, 1, 'Brief bei 2 Herzen');
  assert.ok(act(s, { t: 'mail', i: s.mail.findIndex(m => !m.kind) }).ok);
  assert.ok(s.inv.apfelkuchen >= 1, 'Geschenk aus dem Brief');
  assert.ok(s.orders.every(o => o.npc && ITEMS[o.item]), 'Wünsche kommen von Nachbarn');
});

test('Zuhause: Möbel stellen, Kollision, Schlafen', async () => {
  const S = await import('../src/state.js');
  const s = newFarm();
  s.inv.bett = 1; s.inv.stuhl = 1;
  assert.ok(act(s, { t: 'hplace', x: 1, z: -2, item: 'bett', r: 0 }).ok, 'Doppelbett 2×2');
  assert.equal(act(s, { t: 'hplace', x: 2, z: -1, item: 'stuhl', r: 0 }).ok, false, 'Bett belegt die Kachel');
  assert.ok(S.blocked(s, S.HOME_X + 1.5, -1.5), 'man läuft nicht durchs Bett');
  assert.ok(!S.blocked(s, S.HOME_X, 1), 'freier Boden');
  s.dayTime = 0.8;
  const d = s.day;
  assert.ok(S.sleepThrough(s));
  assert.equal(s.day, d + 1);
});

test('Quests: Geschichte und Tagesaufgaben mit Belohnung', () => {
  const s = newFarm();
  assert.equal(s.daily.length, 3);
  const trees = Object.keys(RES_SPOTS).filter(k => RES_SPOTS[k] === 'tree').slice(0, 3);
  for (const k of trees) { const [x, z] = k.split(',').map(Number); act(s, { t: 'shake', x, z }); }
  assert.ok(s.quest.done, 'erste Quest: 3 Bäume geschüttelt');
  const m = s.money, out = act(s, { t: 'claim', q: 'story' });
  assert.ok(out.ok);
  assert.equal(s.money, m + STORY[0].money);
  assert.equal(s.quest.i, 1);
  assert.equal(act(s, { t: 'claim', q: 'story' }).ok, false, 'nicht doppelt');
  assert.equal(act(s, { t: 'claim', q: 7 }).ok, false);
  for (const q of STORY) for (const id of Object.keys(q.items || {})) assert.ok(id in ITEMS, 'Belohnung existiert: ' + id);
  for (const d of DAILY) assert.equal(d.length, 4);
});

test('Insel-Designer: Wege legen und entfernen', async () => {
  const { pavable } = await import('../src/state.js');
  const s = newFarm();
  const [x, z] = freeTile(s, [-6, 4]);
  assert.ok(pavable(s, x, z));
  assert.equal(resolve(s, { x, z: z - 0.9, ry: 0 }, 'pave:stein').a.k, 'stein');
  assert.ok(act(s, { t: 'pave', x, z, k: 'stein' }).ok);
  assert.equal(s.paths[key(x, z)], 'stein');
  assert.equal(act(s, { t: 'plant', x, z, item: 's_tulpe' }).ok, false, 'auf Wegen wächst nichts');
  assert.equal(resolve(s, { x, z: z - 0.9, ry: 0 }, 'pave:stein').a.k, null, 'gleiche Wegart = entfernen');
  assert.ok(act(s, { t: 'pave', x, z, k: null }).ok);
  assert.equal(s.paths[key(x, z)], undefined);
  assert.equal(act(s, { t: 'pave', x, z, k: '__proto__' }).ok, false);
  const [tx, tz] = firstRes('tree');
  assert.equal(act(s, { t: 'pave', x: tx, z: tz, k: 'erde' }).ok, false, 'nicht unter Bäumen');
});

test('Geschenkballon: kommt tagsüber, mit der Schleuder abschießen', async () => {
  const { balloonPos } = await import('../src/state.js');
  const s = newFarm();
  s.weather = 'sun';
  for (let i = 0; i < 3000 && !s.balloon; i++) { s.dayTime = 0.4; tick(s, 1, true); } // mittags festhalten: sonst wird es in seltenen Fällen Abend, bevor der Ballon kommt
  assert.ok(s.balloon, 'Ballon taucht auf');
  const p = balloonPos(s.balloon, s.time);
  assert.ok(p.y > 2);
  const r = resolve(s, { x: p.x, z: p.z, ry: 0 }, 'sling');
  assert.equal(r.a?.t, 'pop');
  const ground = Object.keys(s.ground).length, out = act(s, r.a);
  assert.ok(out.ok);
  assert.ok(Object.keys(s.ground).length === ground + 1 || /Wasser/.test(out.msg), 'Geschenk fällt herunter (oder ins Wasser)');
  assert.equal(s.balloon, null);
  assert.equal(act(s, r.a).ok, false, 'nicht doppelt');
});

test('Sternschnuppen: Wünsche werden zu Sternsplittern', () => {
  const s = newFarm();
  s.starNight = true; s.dayTime = 0.5;
  assert.equal(act(s, { t: 'wish' }).ok, false, 'erst abends');
  s.dayTime = 0.8;
  for (let i = 0; i < 4; i++) assert.ok(act(s, { t: 'wish' }).ok);
  s.weather = 'sun';
  tick(s, DAY, true);
  assert.equal(Object.values(s.shells).filter(v => v === 'sternsplitter').length, 4);
  assert.equal(s.wishes, 0);
  s.inv.sternsplitter = 3; s.inv.eisen = 1;
  assert.equal(act(s, { t: 'craft', id: 'r_sternlampe' }).ok, false, 'Bauplan unbekannt');
  s.recipes.r_sternlampe = 1;
  assert.ok(act(s, { t: 'craft', id: 'r_sternlampe' }).ok);
});

test('Rübenbörse: sonntags kaufen, unter der Woche verkaufen, nach einer Woche faul', async () => {
  const { turnipPrice, turnipSeller } = await import('../src/state.js');
  const s = newFarm();
  s.money = 100000;
  assert.ok(turnipSeller(s), 'Tag 1 ist Sonntag');
  assert.equal(act(s, { t: 'buyTurnip', n: 7 }).ok, false, 'nur in 10ern');
  assert.ok(act(s, { t: 'buyTurnip', n: 20 }).ok);
  assert.equal(s.inv.ruebe, 20);
  assert.equal(act(s, { t: 'sell', id: 'ruebe', n: 20 }).ok, false, 'sonntags kauft der Laden keine Rüben');
  tick(s, DAY, true);
  assert.ok(!turnipSeller(s) && turnipPrice(s) > 0);
  const m = s.money, p = turnipPrice(s);
  assert.ok(act(s, { t: 'sell', id: 'ruebe', n: 10 }).ok);
  assert.equal(s.money, m + p * 10);
  act(s, { t: 'sellAll' });
  assert.equal(s.inv.ruebe, 10, 'Alles verkaufen lässt Rüben in Ruhe');
  for (let i = 0; i < 6; i++) tick(s, DAY, true);
  assert.equal(s.inv.ruebe, undefined);
  assert.equal(s.inv.faule_ruebe, 10, 'nächster Sonntag: verfault');
  assert.equal(s.turnip.p.length, 12);
});

test('Nachbarn folgen einem Tagesablauf und nehmen die Brücke', async () => {
  const { npcPos } = await import('../src/state.js');
  const { NPC_IDS } = await import('../src/data.js');
  for (const id of NPC_IDS) for (let d = 0.02; d < 0.99; d += 0.004) {
    const p = npcPos(id, d * 999, d);
    assert.ok(!isWater(p.x, p.z), `${id} läuft nicht durchs Wasser (Zeit ${d.toFixed(3)}: ${p.x.toFixed(1)}, ${p.z.toFixed(1)})`);
  }
  assert.ok(Math.hypot(npcPos('bruno', 0, 0.05).x - npcPos('bruno', 0, 0.45).x, 0) > 8, 'Bruno ist morgens woanders als mittags');
});

test('Echte Uhrzeit: Uhr folgt dem Gerät, um Mitternacht beginnt ein neuer Tag', async () => {
  const { realClock, sleepThrough } = await import('../src/state.js');
  const s = newFarm();
  s.real = true;
  realClock(s, new Date(2026, 10, 24, 15, 0));
  assert.ok(Math.abs(6 + s.dayTime * 18 - 15) < 0.01);
  tick(s, 100, true);
  assert.ok(Math.abs(6 + s.dayTime * 18 - 15) < 0.01, 'tick stellt die Uhr nicht weiter');
  assert.equal(sleepThrough(s), false);
  const d = s.day;
  realClock(s, new Date(2026, 10, 25, 0, 30));
  assert.equal(s.day, d + 1);
});

test('Flaschenpost & Baupläne', async () => {
  const { DIY_IDS, STARTER_DIY } = await import('../src/data.js');
  const s = newFarm();
  assert.equal(Object.keys(s.recipes).length, STARTER_DIY.length);
  const bk = Object.keys(s.ground).find(k => s.ground[k].id === 'bottle');
  assert.ok(bk, 'Flaschenpost am Strand');
  const [x, z] = bk.split(',').map(Number);
  assert.match(resolve(s, { x, z: z - 0.9, ry: 0 }, 'axe').label, /Flaschenpost/);
  s.tmap = { n: 0, spot: '99,99' }; // keine Schatzkarten-Stücke in diesem Test
  const out = act(s, { t: 'pick', x, z });
  assert.ok(out.ok && out.learned && s.recipes[out.learned], 'Bauplan gelernt');
  assert.ok(DIY_IDS.includes(out.learned));
  const { RECIPES } = await import('../src/data.js');
  for (const id of Object.keys(RECIPES.f_kamin.in)) s.inv[id] = 99; // alle Zutaten da – es zählt nur, ob der Bauplan bekannt ist
  s.level = 20; // Kamin gibt es erst ab Level 6
  assert.equal(act(s, { t: 'craft', id: 'f_kamin' }).ok, !!s.recipes.f_kamin);
});

test('Schwimmen & Tauchen mit Neoprenanzug', async () => {
  const { swimmable } = await import('../src/state.js');
  const s = newFarm();
  assert.equal(s.dives.length, 8);
  const d = s.dives[0];
  assert.ok(swimmable(d.x, d.z));
  assert.ok(blocked(s, d.x, d.z), 'ohne Anzug kein Schwimmen');
  assert.ok(!blocked(s, d.x, d.z, true), 'mit Anzug im Meer');
  assert.ok(blocked(s, riverX(3), 3, true), 'Fluss bleibt gesperrt');
  const r = resolve(s, { x: d.x, z: d.z, ry: 0, sw: true }, 'hand');
  assert.equal(r.a.t, 'dive');
  const out = act(s, r.a);
  assert.ok(out.ok && ITEMS[out.caught]);
  assert.equal(s.dives.length, 8, 'neue Luftblasen tauchen auf');
  assert.equal(act(s, r.a).ok, false);
});

test('Angeln: Schattengröße bestimmt den Fisch', () => {
  const s = newFarm();
  s.up.rod = 3; s.day = 8; // Sommer
  for (let i = 0; i < 30; i++) assert.equal(act(s, { t: 'fish', x: 0, z: 26, size: 6 }).caught, 'hai', 'Flosse = Hai (im Sommer)');
  s.day = 1; // Frühling: keine Haie – dann irgendein Meeresfisch
  assert.ok(act(s, { t: 'fish', x: 0, z: 26, size: 6 }).ok);
});

test('Feste: Eiersuche, Kürbisfest, Turnier, Geburtstag', async () => {
  const S = await import('../src/state.js');
  const { FESTS, NPC_IDS, CONTEST_SECS } = await import('../src/data.js');
  assert.equal(S.festOf(4), 'eier');
  assert.equal(S.birthdayOf(2), 'mira');
  const s = newFarm();
  while (s.day < 4) tick(s, DAY, true);
  assert.equal(s.fest?.k, 'eier');
  const eggs = Object.keys(s.eggs);
  assert.equal(eggs.length, 10, '10 Eier versteckt');
  for (const k of eggs) { const [x, z] = k.split(',').map(Number); assert.ok(act(s, { t: 'pick', x, z }).ok); }
  assert.equal(s.inv.eiernest, 1, 'Eiernest für alle Eier');
  // Kürbisfest (Herbst, Tag 5)
  while (S.festOf(s.day) !== 'kuerbis') tick(s, DAY, true);
  for (const id of NPC_IDS) act(s, { t: 'talk', id });
  assert.equal(s.inv.bonbon, NPC_IDS.length * 2);
  assert.equal(s.inv.kuerbislaterne, 1);
  // Turnier
  while (!S.contestDay(s)) tick(s, DAY, true);
  s.dayTime = 0.3;
  assert.ok(act(s, { t: 'contest', by: 'h', name: 'Shawn' }).ok);
  const kind = S.contestDay(s);
  for (let i = 0; i < 9; i++) kind === 'fish' ? act(s, { t: 'fish', x: 0, z: 0, by: 'h' }) : act(s, { t: 'bug', x: 0, z: 0, by: 'h' });
  const before = s.money;
  tick(s, CONTEST_SECS + 1, true);
  assert.ok(s.contest.res.length === 1 && s.money > before, 'Runde ausgewertet');
});

test('Blumen-Kreuzung: verschiedene Blumen nebeneinander', async () => {
  const { CROPS } = await import('../src/data.js');
  let ok = false;
  for (let i = 0; i < 40 && !ok; i++) {
    const s = newFarm();
    const spots = Object.keys(s.tiles).length ? [] : null;
    // zwei blühende, gegossene Blumen auf freien Rasenfeldern
    let a = null;
    for (let x = -10; x <= 10 && !a; x++) for (let z = -6; z <= 10 && !a; z++) {
      const S = [[x, z], [x + 1, z], [x - 1, z], [x + 2, z], [x, z - 1], [x, z + 1]];
      if (S.every(([i, j]) => canPlace(s, i, j))) a = [x, z];
    }
    s.tiles[a[0] + ',' + a[1]] = { w: 100, c: { k: 'tulpe', g: CROPS.tulpe.grow } };
    s.tiles[(a[0] + 1) + ',' + a[1]] = { w: 100, c: { k: 'rose', g: CROPS.rose.grow } };
    tick(s, DAY, true);
    ok = Object.values(s.tiles).some(t => t.c?.k === 'mohn');
  }
  assert.ok(ok, 'irgendwann keimt ein Mohn');
});
