// Inselleben 17 „Traumhaus“: Anbauten, Zimmer vergrößern, Tapete & Boden je Zimmer mit Musterwerkstatt, Wohnideen, gemütliche Momente
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras17.js'), V = await import('../src/extras5.js');
const { ACHIEVEMENTS } = await import('../src/data.js');
const { FURNITURE, WALLS, WALL_PATS, FLOOR_PATS, MIX_COLORS, mixId, styleDef } = await import('../src/furni-data.js');
const { FURN_17 } = await import('../src/models-17.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e6; s.up.house = 5; return s; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const act = (s, a, who = 'host') => S.act(s, a, who);
const put = (store, list) => list.forEach(([k, x, z, c], i) => { const f = FURNITURE[k]; assert.ok(f, k); (f.wall ? store.walls : f.rug ? store.rugs : store.items)[`${x ?? i - 3},${z ?? 0}`] = { k, r: 0, ...(c ? { c } : {}) }; });
const build = (s, id) => { assert.equal(act(s, { t: 'xroom', op: 'build', id }).ok, true, id); return s.xrooms[id]; };

test('Alte Spielstände: neue Felder kommen dazu, Laden verteilt nichts, zweimal Laden ändert nichts', () => {
  const old = S.newFarm('Alt'); delete old.h17; old.money = 777; old.xrooms = { attic: { wall: 'holz', floor: 'dielen', items: {}, rugs: {}, walls: {} } };
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(Object.keys(s.h17).sort(), ['ideen', 'mom', 'ms', 'safe', 'seen']);
  assert.equal(s.xrooms.attic.lv, 0);
  assert.equal(s.money, 777);
  const once = JSON.stringify([s.h17, s.xrooms]), mails = s.mail.length;
  S.migrate(s);
  assert.equal(JSON.stringify([s.h17, s.xrooms]), once);
  assert.equal(s.mail.length, mails, 'Gäste migrieren bei jedem Abgleich – dabei darf keine Post entstehen');
  s.h17 = { ideen: 'kaputt', mom: 7, ms: [1] }; s.xrooms.attic.lv = 99;
  S.migrate(s);
  assert.deepEqual(s.h17.ideen, {}); assert.deepEqual(s.h17.mom.done, {}); assert.equal(s.xrooms.attic.lv, V.XGROW.length);
});

test('Ältere Spielfassung als Gastgeber: ein Anbau, den sie beim Laden wegräumt, kommt samt Einrichtung zurück', () => {
  const s = fresh(), h = build(s, 'bed');
  h.items['1,1'] = { k: 'sessel', r: 0 };
  assert.equal(s.h17.safe.bed, s.xrooms.bed, 'dasselbe Objekt – die Sicherung ist immer aktuell');
  const old = JSON.parse(JSON.stringify(s));
  delete old.xrooms.bed; // das macht eine Fassung, die das Schlafzimmer nicht kennt
  const t = S.migrate(old);
  assert.equal(t.xrooms.bed.items['1,1'].k, 'sessel');
  assert.equal(t.h17.safe.bed, t.xrooms.bed);
  // nach normalem Laden hängen beide wieder am selben Objekt; Dachboden und Keller brauchen das nicht
  const u = S.migrate(JSON.parse(JSON.stringify(s)));
  u.xrooms.bed.items['2,2'] = { k: 'stuhl', r: 0 };
  assert.equal(u.h17.safe.bed.items['2,2'].k, 'stuhl');
  build(u, 'attic');
  assert.deepEqual(Object.keys(u.h17.safe), ['bed']);
  u.h17.safe = { bed: 'kaputt', kitchen: { items: 5 }, toString: 1 };
  delete u.xrooms.bed;
  S.migrate(u);
  assert.equal(u.xrooms.bed, undefined); assert.equal(u.xrooms.kitchen, undefined);
});

test('Begrüßungsbrief mit Paravent kommt genau einmal (nur beim Gastgeber)', () => {
  const s = S.migrate(S.newFarm('T')), n = s.mail.length;
  assert.equal(E.tick17(s), true);
  assert.equal(s.mail.length, n + 1); assert.equal(s.mail.at(-1).item, 'paravent');
  assert.equal(E.tick17(s), false);
  assert.equal(s.mail.length, n + 1);
});

test('Anbauten: vier neue Zimmer mit eigener Tür, Haus-Stufe und Preis', () => {
  const s = fresh(); s.up.house = 1;
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'bed' }).ok, false, 'braucht Haus-Stufe 2');
  s.up.house = 2; s.money = 30000;
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'kitchen' }).ok, false, '35.000 Taler');
  build(s, 'bed');
  assert.equal(s.money, 5000); assert.equal(s.inv.tuer_schlafzimmer, 1);
  assert.equal(s.mail.at(-1).item, 'nachttisch', 'Einweihungsgeschenk von den Nachbarn');
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'bed' }).ok, false, 'nur einmal');
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'attic' }).ok, false, 'Dachboden bleibt bei Stufe 3');
  s.up.house = 5; s.money = 1e6;
  for (const id of ['kitchen', 'bath', 'garden', 'attic', 'cellar']) build(s, id);
  for (const R of Object.values(V.XROOMS)) if (R.gift) assert.ok(FURNITURE[R.gift[0]], R.gift[0]);
  for (const [id, R] of Object.entries(V.XROOMS)) if (R.item) { assert.ok(FURNITURE[R.item]?.rare === 'xroom', R.item); assert.deepEqual(V.FURN_GO5[R.item], ['xroom:' + id, R.go]); }
  assert.deepEqual(S.roomOf(s, 'garden').size, [9, 7]);
  // die Zimmer liegen weit genug auseinander und werden an ihrer Stelle wiedergefunden
  const z = Object.values(V.XROOMS).map(R => R.z0).sort((a, b) => a - b);
  for (let i = 1; i < z.length; i++) assert.ok(z[i] - z[i - 1] >= 40);
  for (const [id, R] of Object.entries(V.XROOMS)) { assert.equal(S.roomIdAt(R.z0 + 3), id); assert.equal(S.roomIdAt(R.z0 - 4), id); }
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'anbau4').test(s));
  // Tür im Haus: antippen führt ins Zimmer; verschenken oder verkaufen geht nicht
  s.home.items['2,0'] = { k: 'tuer_schlafzimmer', r: 0 };
  assert.equal(S.resolve(s, { x: S.HOME_X + 2, z: 0.9, ry: Math.PI }, 'hand').go, 'xroom:bed');
  s.inv.tuer_bad = 1;
  assert.equal(act(s, { t: 'gift', id: 'mira', item: 'tuer_bad' }).ok, false);
  // Türen gehen auch von Zimmer zu Zimmer (Bad am Schlafzimmer) – nur nicht ins eigene Zimmer
  const z0 = V.XROOMS.bed.z0;
  s.xrooms.bed.items['2,0'] = { k: 'tuer_bad', r: 0 }; s.xrooms.bed.items['-2,0'] = { k: 'tuer_schlafzimmer', r: 0 };
  assert.equal(S.resolve(s, { x: S.HOME_X + 2, z: z0 + 0.9, ry: Math.PI }, 'hand').go, 'xroom:bath');
  assert.equal(S.resolve(s, { x: S.HOME_X - 2, z: z0 + 0.9, ry: Math.PI }, 'hand').go, undefined);
});

test('Türen zu den Anbauten hängen direkt an der Wand (Inselleben 29) – alte, frei stehende Türen bleiben, wo sie sind', () => {
  const s = fresh();
  s.xrooms.bed = { ...V.xroomBlank?.('bed'), items: {}, rugs: {}, walls: {}, w: 0 };
  const [w, d] = S.roomOf(s, null).size, back = -(d - 1) / 2, left = -(w - 1) / 2;
  for (const k of Object.keys(FURNITURE)) if (k.startsWith('tuer_')) assert.ok(FURNITURE[k].wall && FURNITURE[k].door && !FURNITURE[k].solid, k);
  assert.ok(!FURNITURE.treppe_hoch.wall, 'Treppen bleiben auf dem Boden');
  s.inv.tuer_schlafzimmer = 1; s.inv.tuer_bad = 1;
  assert.ok(!act(s, { t: 'hplace', x: 0, z: 0, item: 'tuer_schlafzimmer', r: 0 }).ok, 'mitten im Raum geht nicht mehr');
  assert.ok(act(s, { t: 'hplace', x: 1, z: back, item: 'tuer_schlafzimmer', r: 0 }).ok, 'an die Rückwand');
  assert.deepEqual(s.home.walls[`1,${back}`], { k: 'tuer_schlafzimmer', r: 0 });
  assert.ok(act(s, { t: 'hplace', x: left, z: 0, item: 'tuer_bad', r: 0 }).ok, 'an die linke Wand');
  assert.equal(s.home.walls[`${left},0`].r, 1);
  // benutzen: eine Kachel davor oder direkt an der Wand stehend, egal mit welchem Werkzeug
  assert.equal(S.resolve(s, { x: S.HOME_X + 1, z: back + 1, ry: Math.PI }, 'hand').go, 'xroom:bed');
  assert.equal(S.resolve(s, { x: S.HOME_X + 1, z: back, ry: Math.PI }, 'water').go, 'xroom:bed', 'direkt vor der Tür');
  assert.equal(S.resolve(s, { x: S.HOME_X + left, z: 0, ry: -Math.PI / 2 }, 'hand').go, 'xroom:bath', 'Tür an der Seitenwand');
  // ein Möbel darf davor stehen (dann hat es Vorrang), abnehmen geht wie bei jedem Wandschmuck
  assert.ok(act(s, { t: 'hpick', x: 1, z: back }).ok); assert.equal(s.inv.tuer_schlafzimmer, 1); assert.equal(s.home.walls[`1,${back}`], undefined);
  // alter Stand: Türen stehen frei im Haus und im Anbau – sie bleiben beim Laden, wo sie sind, und führen weiter ins Zimmer
  delete s.home.walls[`${left},0`]; delete s.inv.tuer_bad; delete s.inv.tuer_schlafzimmer;
  s.home.items['2,0'] = { k: 'tuer_schlafzimmer', r: 0 }; s.home.items['0,1'] = { k: 'tuer_kueche', r: 2 }; s.xrooms.bed.items['-2,0'] = { k: 'tuer_bad', r: 3 };
  const before = JSON.stringify([s.home.items, s.home.walls, s.xrooms.bed.items, s.xrooms.bed.walls]), m = S.migrate(JSON.parse(JSON.stringify(s)));
  assert.equal(JSON.stringify([m.home.items, m.home.walls, m.xrooms.bed.items, m.xrooms.bed.walls]), before, 'nichts verrückt, nichts in der Tasche');
  assert.equal(S.resolve(m, { x: S.HOME_X + 2, z: 0.9, ry: Math.PI }, 'hand').go, 'xroom:bed');
  // aufheben und neu hinstellen: jetzt an die Wand
  m._who = 'host'; assert.ok(act(m, { t: 'hpick', x: 2, z: 0 }).ok); assert.ok(act(m, { t: 'hplace', x: 2, z: back, item: 'tuer_schlafzimmer', r: 0 }).ok);
  assert.ok(m.home.walls[`2,${back}`] && !m.home.items['2,0']);
});

test('Mitspieler: die Position in jedem Zimmer bleibt erhalten (auch in den neuen Anbauten und bei den Zugezogenen)', async () => {
  const { clampPos } = await import('../src/newleaf.js');
  const s = fresh();
  for (const id of [...Object.keys(V.XROOMS), ...S.ROOM_IDS]) {
    const R = id in V.XROOMS ? { z0: V.XROOMS[id].z0, size: V.xsize(id, { lv: 2 }) } : S.roomOf(s, id), [w, d] = R.size;
    for (const [x, z] of [[S.HOME_X - w / 2 + 0.2, R.z0 - d / 2 + 0.2], [S.HOME_X + w / 2 - 0.2, R.z0 + d / 2 + 0.5]]) assert.deepEqual(clampPos(x, z, 30), [x, z], `${id}: ${x}, ${z}`);
  }
});

test('Zimmer vergrößern: zwei Stufen, Wandschmuck rückt mit, das Baumhaus bleibt klein', () => {
  const s = fresh(), h = build(s, 'bed');
  h.walls['0,-2'] = { k: 'bild', r: 0 }; h.walls['-3,0'] = { k: 'wanduhr', r: 1 }; h.items['1,1'] = { k: 'sessel', r: 0 };
  const m = s.money;
  assert.equal(act(s, { t: 'grow17', id: 'bed' }).ok, true);
  assert.equal(s.money, m - V.XGROW[0]);
  assert.deepEqual(S.roomOf(s, 'bed').size, [9, 7]);
  assert.equal(h.walls['0,-3']?.k, 'bild'); assert.equal(h.walls['-4,0']?.k, 'wanduhr'); assert.equal(h.items['1,1'].k, 'sessel');
  assert.equal(act(s, { t: 'grow17', id: 'bed' }).ok, true);
  assert.deepEqual(S.roomOf(s, 'bed').size, [11, 9]);
  assert.equal(h.walls['0,-4']?.k, 'bild');
  assert.equal(act(s, { t: 'grow17', id: 'bed' }).ok, false, 'größer geht es nicht');
  assert.equal(S.canFurnish(s, 'sofa', 4, 3, 0, S.roomOf(s, 'bed')), true, 'die neuen Ränder sind bebaubar');
  s.money = 10;
  build.call(null, Object.assign(s, { money: 1e6 }), 'bath'); s.money = 10;
  assert.equal(act(s, { t: 'grow17', id: 'bath' }).ok, false, 'kostet Taler');
  for (const id of ['tree', 'garden', 'toString', null]) assert.equal(act(s, { t: 'grow17', id }).ok, false, String(id));
  assert.deepEqual(V.xsize('tree', { lv: 2 }), [5, 5]);
});

test('Tapete & Boden: jedes eigene Zimmer, Katalog oder eigenes Muster', () => {
  const s = fresh(); build(s, 'kitchen');
  const m = s.money;
  assert.equal(act(s, { t: 'style17', room: 'kitchen', kind: 'wall', id: 'sterne' }).ok, true);
  assert.equal(s.xrooms.kitchen.wall, 'sterne'); assert.equal(s.money, m - E.STYLE17);
  assert.equal(act(s, { t: 'style17', room: 'kitchen', kind: 'wall', id: 'sterne' }).ok, false, 'hängt schon');
  const mix = mixId('dots', MIX_COLORS[0], MIX_COLORS[4]);
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: mix }).ok, true);
  assert.equal(s.home.wall, mix); assert.equal(s.stats.mixes, 1);
  assert.equal(act(s, { t: 'style17', room: 'kitchen', kind: 'floor', id: mixId('tiles', 'ffffff', '94bfe8') }).ok, true);
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'muster').test(s));
  for (const a of [{ room: 'bath', kind: 'wall', id: 'sterne' }, { room: 'mira', kind: 'wall', id: 'sterne' }, { room: null, kind: 'wall', id: '~dots~zzzzzz~ffffff' }, { room: null, kind: 'wall', id: '~planks~ffffff~ffffff' },
    { room: null, kind: 'floor', id: '~dots~ffffff~ffffff' }, { room: null, kind: 'items', id: 'sterne' }, { room: null, kind: 'wall', id: null }, { room: '__proto__', kind: 'wall', id: 'sterne' }])
    assert.equal(act(s, { t: 'style17', ...a }).ok, false, JSON.stringify(a));
  s.money = 100;
  assert.equal(act(s, { t: 'style17', room: null, kind: 'floor', id: 'moos' }).ok, false, 'kostet Taler');
  // styleDef: Katalog bleibt Katalog, eigene Muster bekommen Farben und Namen
  assert.equal(styleDef('wall', 'sterne'), WALLS.find(w => w[0] === 'sterne'));
  assert.deepEqual(styleDef('wall', mix).slice(2), ['#' + MIX_COLORS[0], 'dots', '#' + MIX_COLORS[4]]);
  assert.equal(styleDef('wall', 'gibtsnicht'), null);
  assert.ok(WALL_PATS.length >= 14 && FLOOR_PATS.length >= 7 && MIX_COLORS.every(c => /^[0-9a-f]{6}$/.test(c)));
});

test('Wohnideen: die Möbel müssen im selben Zimmer stehen; Belohnung genau einmal', () => {
  const s = fresh(), bed = build(s, 'bed');
  put(s.home, [['sessel', -2, 0], ['stehlampe', -1, 0]]); put(bed, [['buecherregal', 0, 0]]);
  assert.equal(E.ideeOk(s, 'lese'), false, 'über zwei Zimmer verteilt zählt nicht');
  assert.equal(act(s, { t: 'idee17', id: 'lese' }).ok, false);
  put(s.home, [['buecherregal', 0, 0]]);
  const m = s.money;
  assert.equal(act(s, { t: 'idee17', id: 'lese' }).ok, true);
  assert.ok(s.money >= m + 1500); assert.equal(s.inv.buecherwand, 1); assert.equal(s.h17.ideen.lese, s.day);
  assert.equal(act(s, { t: 'idee17', id: 'lese' }).ok, false, 'nur einmal');
  assert.equal(s.inv.buecherwand, 1);
  for (const id of ['gibtsnicht', 'toString', null]) assert.equal(act(s, { t: 'idee17', id }).ok, false);
  // ganzes Haus: lackierte Möbel zählen über alle Zimmer, „Jedes Zimmer bewohnt“ braucht vier Zimmer mit je fünf Möbeln
  put(s.home, [['stuhl', 1, 1, 2], ['stuhl', 2, 1, 3]]); put(bed, [['stuhl', -2, 1, 1], ['stuhl', -1, 1, 4], ['stuhl', 1, 1, 5]]);
  assert.equal(E.ideeOk(s, 'bunt'), true);
  assert.equal(E.ideeOk(s, 'zimmer'), false);
  put(bed, [['kaktus', 2, 1]]);
  for (const id of ['kitchen', 'bath']) put(build(s, id), ['stuhl', 'stuhl', 'stuhl', 'kaktus', 'kaktus'].map(k => [k]));
  assert.equal(E.ideeOk(s, 'zimmer'), true);
  // jede Idee ist erfüllbar, jede Belohnung gibt es (und nur hier)
  for (const I of E.IDEEN) { assert.equal(typeof I[4], 'function'); if (I[6]) assert.equal(FURNITURE[I[6]]?.rare, 'h17', I[6]); }
  assert.equal(E.IDEEN.length, 12);
  const t = fresh();
  put(t.home, [['herd', -4, -2], ['kuehlschrank', -3, -2], ['kuechenzeile', -2, -2], ['spuelstein', -1, -2], ['esstisch', 0, 2], ['badewanne', 3, -2], ['waschtisch', 4, -2], ['toilette', 5, -2], ['dusche', 6, -2]]);
  assert.equal(E.ideeOk(t, 'kueche'), true); assert.equal(E.ideeOk(t, 'bad'), true); assert.equal(E.ideeOk(t, 'oase'), false);
});

test('Gemütliche Momente: einmal am Tag, zur richtigen Zeit, mit den passenden Möbeln – zu zweit mit Herzpunkten', () => {
  const s = fresh();
  at(s, 8);
  assert.equal(act(s, { t: 'moment17', id: 'fruehstueck', room: null, names: ['Ada'] }).ok, false, 'ohne Tisch kein Frühstück');
  put(s.home, [['esstisch', -3, 0], ['stuhl', -1, 0], ['stuhl', 0, 0]]);
  assert.equal(E.momentFits(s, null, 'fruehstueck'), true);
  const r = act(s, { t: 'moment17', id: 'fruehstueck', room: null, names: ['Ada'], x: 300, z: 0 });
  assert.equal(r.ok, true); assert.equal(s.h17.n, 1); assert.equal(s.h17.duo || 0, 0); assert.equal(E.momentToday(s, 'fruehstueck'), true);
  assert.equal(act(s, { t: 'moment17', id: 'fruehstueck', room: null, names: ['Ada'] }).ok, false, 'heute schon');
  assert.equal(act(s, { t: 'moment17', id: 'tee', room: null, names: ['Ada'] }).ok, false, 'Teestunde erst ab 14 Uhr');
  at(s, 15);
  const love = s.love?.pts || 0;
  assert.equal(act(s, { t: 'moment17', id: 'tee', room: null, names: ['Ada', 'Bea'] }).ok, true);
  assert.equal(s.h17.duo, 1); assert.ok((s.love?.pts || 0) > love, 'Herzpunkte zu zweit');
  assert.ok(s.book.some(p => p.k === 'home17'), 'Seite im Fotobuch');
  // im falschen Zimmer, bei Nachbarn oder mit Unsinn geht nichts
  for (const a of [{ id: 'tee', room: 'bed' }, { id: 'tee', room: 'mira' }, { id: 'gibtsnicht', room: null }, { id: 'toString', room: null }, { id: null }]) assert.equal(act(s, { t: 'moment17', ...a }).ok, false, JSON.stringify(a));
  // neuer Tag: wieder möglich; beim fünften Moment schickt Rosi das Glas voller Momente
  s.day++; at(s, 8);
  assert.equal(E.momentToday(s, 'fruehstueck'), false);
  s.h17.n = 4;
  const mails = s.mail.length;
  assert.equal(act(s, { t: 'moment17', id: 'fruehstueck', room: null, names: ['Ada'] }).ok, true);
  assert.equal(s.mail.length, mails + 1); assert.equal(s.mail.at(-1).item, 'momenteglas');
  s.stats.homemoments = 30;
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'daheim30').test(s));
  assert.equal(E.MOMENTE.length, 10);
  for (const M of E.MOMENTE) assert.ok(M[5] >= 6 && M[6] <= 24 && M[5] < M[6], M[0]);
});

test('Neue Möbel: jedes hat Modell und Icon; Hängelampen stehen niemandem im Weg', () => {
  const ids = Object.keys(FURNITURE).filter(k => FURNITURE[k].rare === 'h17' || (k.startsWith('tuer_') && FURN_17[k]) || ['halbwand', 'saeule', 'paravent', 'raumteiler', 'rundbogen', 'haengelampe'].includes(k));
  assert.equal(ids.length, 23);
  for (const k of ids) { assert.equal(typeof FURN_17[k], 'function', k); assert.ok(existsSync(new URL(`../assets/icons/${k}.webp`, import.meta.url)), k); }
  for (const k of Object.keys(FURN_17)) assert.ok(FURNITURE[k], k);
  for (const k of ['haengelampe', 'kristallluester', 'rundbogen']) assert.equal(FURNITURE[k].solid, false, k);
  const s = fresh();
  s.home.items['2,1'] = { k: 'haengelampe', r: 0 };
  assert.equal(S.blocked(s, S.HOME_X + 2, 1), false, 'unter der Lampe läuft man durch');
});
