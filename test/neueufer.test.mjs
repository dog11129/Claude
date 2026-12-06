// Inselleben 19 „Neue Ufer“: Pension (Gästezimmer, Ferienhäuser), Betriebe, Sonnenbucht, Sonnenhang mit Hugos Ankauf
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras19.js'), V = await import('../src/extras5.js');
const { ITEMS, ACHIEVEMENTS } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { AREAS, NODES, pathX } = await import('../src/areas.js');
const { WORKS } = await import('../src/features/areas2.js');
const { areaTreesInside } = await import('../src/decotrees.js');
const { clampPos, zoneOf } = await import('../src/newleaf.js');

// die Erfolge fürs große Haus zahlen ihre Prämie bei der ersten Aktion – danach stimmen die Taler-Vergleiche
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e6; s.level = 20; s.up.house = 5; s.inv.stuhl = 1; S.act(s, { t: 'hplace', item: 'stuhl', x: 5, z: 3, r: 0 }, 'host'); S.act(s, { t: 'hpick', x: 5, z: 3 }, 'host'); return s; };
// Zufall aus: manche Aktionen bringen sonst gelegentlich ein paar Taler Glücksfund – die Taler-Vergleiche sollen genau stimmen
const act = (s, a, who = 'host') => { const r = Math.random; Math.random = () => 0.5; try { return S.act(s, a, who); } finally { Math.random = r; } };
const night = s => { s.dayTime = 1; S.tick(s, 0.01, true); };
const put = (store, list) => list.forEach(([k, x, z], i) => { const f = FURNITURE[k]; assert.ok(f, k); (f.wall ? store.walls : f.rug ? store.rugs : store.items)[`${x ?? i - 3},${z ?? 0}`] = { k, r: 0 }; });

test('Laden: neue Felder kommen dazu, nichts wird verteilt; der Begrüßungsbrief kommt einmal', () => {
  const old = S.newFarm('Alt'); delete old.u19; old.money = 444;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(Object.keys(s.u19).sort(), ['betr', 'hang', 'open', 'pension']); assert.deepEqual(s.u19.pension.up, {}); assert.equal(s.money, 444);
  const once = JSON.stringify(s.u19), mails = s.mail.length;
  S.migrate(s);
  assert.equal(JSON.stringify(s.u19), once); assert.equal(s.mail.length, mails);
  s.u19 = { open: 5, pension: { cash: -3, book: 'x' }, betr: { wald: { lv: 99, box: 7 }, toString: 1, mond: { lv: 1 } }, hang: [] };
  S.migrate(s);
  assert.equal(s.u19.pension.cash, 0); assert.deepEqual(s.u19.pension.book, []); assert.equal(s.u19.betr.wald.lv, 5); assert.deepEqual(Object.keys(s.u19.betr), ['wald']);
  assert.equal(E.tick19(s), true); assert.equal(E.tick19(s), false);
  S.migrate(s);
  assert.equal(E.tick19(s), false, 'auch nach dem Laden nicht noch einmal');
});

test('Pension: Gästezimmer mit Bett bringt jeden Morgen Miete – schöner eingerichtet, mehr Sterne, erfüllter Wunsch +50 %', () => {
  const s = fresh();
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'guest' }).ok, true);
  assert.equal(E.comfort(s, 'guest'), null, 'ohne Bett kein Gast');
  night(s);
  assert.equal(s.u19.pension.cash, 0);
  put(s.xrooms.guest, [['einzelbett', -2, -1]]);
  const plain = E.comfort(s, 'guest');
  assert.equal(E.stars(plain), 1);
  night(s);
  const first = s.u19.pension.cash;
  assert.equal(first, E.rentOf(plain, E.wishOk(s, 'guest'))); assert.ok(first >= 500 && first < 1000, String(first));
  assert.equal(s.u19.pension.book[0].id, 'guest'); assert.equal(s.u19.pension.nights, 1);
  // gemütlicher: mehr Punkte, mehr Sterne, mehr Miete
  put(s.xrooms.guest, [['bett', 1, -1], ['nachttisch', 0, 1], ['stehlampe', -3, 1], ['topfpflanze', 3, 1], ['kaktus', 3, 0], ['teppich_rund', -1, 0], ['bild', -3, -2], ['wanduhr', 0, -2], ['sessel', 2, 1], ['kommode', -3, -1], ['kerzen', -1, 1]]);
  s.xrooms.guest.tops = { '0,1': { k: 'wecker', r: 0 }, '-3,-1': { k: 'obstschale', r: 0 }, '1,-1': { k: 'teddy', r: 0 } };
  const nice = E.comfort(s, 'guest');
  assert.ok(nice > plain + 1500 && E.stars(nice) >= 3, `${plain} → ${nice}`);
  assert.ok(E.rentOf(nice, false) > E.rentOf(plain, false)); assert.equal(E.rentOf(nice, true), Math.round(E.rentOf(nice, false) * 1.5 / 10) * 10);
  // jeder Wunsch lässt sich erfüllen und ist anfangs offen
  const empty = S.roomOf(fresh(), null);
  for (const W of E.WISHES) assert.equal(W[4]([], empty), false, W[0]);
  assert.equal(E.WISHES.find(w => w[0] === 'deko')[4]([], S.roomOf(s, 'guest')), true);
  // Kasse leeren
  const m = s.money, cash = s.u19.pension.cash;
  assert.equal(act(s, { t: 'pension19', op: 'collect' }).ok, true);
  assert.ok(s.money >= m + cash && s.money < m + cash + 5000, 'die Miete liegt in der Inselkasse (dazu kommt gelegentlich eine kleine Erfolgsprämie)'); assert.equal(s.u19.pension.cash, 0);
  assert.equal(act(s, { t: 'pension19', op: 'collect' }).ok, false, 'leer');
  for (let i = 0; i < 15; i++) night(s);
  assert.equal(s.u19.pension.book.length, 12, 'das Gästebuch behält die letzten zwölf Einträge');
  assert.ok(s.stats.rent >= s.u19.pension.total && s.u19.pension.nights === 16);
});

test('Sonnenbucht: Seekarte kaufen, Ferienhäuser bauen – eigene Zimmer, die Miete bringen', () => {
  const s = fresh();
  assert.equal(act(s, { t: 'pension19', op: 'build', id: 'cot1' }).ok, false, 'erst die Seekarte');
  s.level = 2;
  assert.equal(act(s, { t: 'ufer19', op: 'open', id: 'bucht' }).ok, false, 'erst ab Level 6');
  s.level = 20; s.money = 100;
  assert.equal(act(s, { t: 'ufer19', op: 'open', id: 'bucht' }).ok, false, 'kostet Taler');
  s.money = 1e6;
  assert.equal(act(s, { t: 'ufer19', op: 'open', id: 'bucht' }).ok, true);
  assert.ok(s.money >= 1e6 - E.PLACES.bucht.price && s.money < 1e6 - E.PLACES.bucht.price + 5000); assert.equal(E.open19(s, 'bucht'), true);
  assert.equal(act(s, { t: 'ufer19', op: 'open', id: 'bucht' }).ok, false, 'nur einmal');
  for (const id of ['mond', 'toString', null]) assert.equal(act(s, { t: 'ufer19', op: 'open', id }).ok, false);
  const m = s.money;
  assert.equal(act(s, { t: 'pension19', op: 'build', id: 'cot1' }).ok, true);
  assert.ok(s.money >= m - V.XROOMS.cot1.cot && s.money < m - V.XROOMS.cot1.cot + 5000); assert.ok(s.xrooms.cot1); assert.ok(s.inv.einzelbett >= 1, 'ein Bett liegt bei');
  assert.equal(act(s, { t: 'pension19', op: 'build', id: 'cot1' }).ok, false, 'steht schon');
  assert.equal(act(s, { t: 'pension19', op: 'build', id: 'guest' }).ok, false, 'das Gästezimmer baut man im Haus');
  assert.equal(s.h17.safe.cot1, s.xrooms.cot1, 'gleich gegen alte Spielfassungen gesichert');
  // wie jedes eigene Zimmer: einrichten, tapezieren, vergrößern; in der Zimmerliste des Hauses taucht es nicht auf
  assert.equal(act(s, { t: 'hplace', item: 'einzelbett', x: -2, z: -1, r: 0, room: 'cot1' }).ok, true);
  assert.equal(act(s, { t: 'style17', room: 'cot1', kind: 'wall', id: 'sterne' }).ok, true);
  assert.equal(act(s, { t: 'grow17', id: 'cot1' }).ok, true);
  assert.deepEqual(S.roomOf(s, 'cot1').size, [9, 7]);
  assert.equal(V.XROOMS.cot1.price, undefined); assert.equal(act(s, { t: 'xroom', op: 'build', id: 'cot2' }).ok, false);
  night(s);
  assert.ok(s.u19.pension.book.some(e => e.id === 'cot1'), 'das Ferienhaus hatte einen Gast');
  // in der Bucht: Rezeption, Tür ins Haus, Bauplatz, Steg; Häuser und Palmen versperren den Weg
  const P = E.PLACES.bucht, me = (x, z) => ({ x: P.x + x, z: P.z + z, ry: 0 }), c1 = E.COTS[0], c2 = E.COTS[1];
  assert.equal(S.resolve(s, me(c1.x, c1.z + E.COT_D + 0.6), 'hand', { x: P.x + c1.x, z: P.z + c1.z + E.COT_D + 0.3 }).go, 'xroom:cot1');
  assert.equal(S.resolve(s, me(c2.x, c2.z + E.COT_D + 0.6), 'hand', { x: P.x + c2.x, z: P.z + c2.z + E.COT_D + 0.3 }).ui, 'pension19');
  assert.equal(S.resolve(s, me(E.RECEPTION.x, E.RECEPTION.z + 1.6), 'hand', { x: P.x + E.RECEPTION.x, z: P.z + E.RECEPTION.z + 1.2 }).ui, 'pension19');
  assert.equal(S.resolve(s, me(0, P.d + 1.4), 'hand', { x: P.x, z: P.z + P.d + 1.6 }).go, 'pier');
  assert.equal(S.blocked(s, P.x + c1.x, P.z + c1.z), true, 'gebautes Haus'); assert.equal(S.blocked(s, P.x + c2.x, P.z + c2.z), false, 'Bauplatz ist frei');
  assert.equal(S.blocked(s, P.x, P.z + P.d + 1.5), false, 'Steg'); assert.equal(S.blocked(s, P.x + 5, P.z + P.d + 1.5), true, 'neben dem Steg ist Wasser');
  assert.equal(S.blocked(s, P.x, P.z + 1), false); assert.equal(S.blocked(s, P.x + E.PALMS[0][0], P.z + E.PALMS[0][1]), true);
  // jede Tür und der Steg sind erreichbar, nichts steht aufeinander
  for (const c of E.COTS) assert.equal(S.blocked(fresh(), P.x + c.x, P.z + c.z + E.COT_D + 0.7), false, c.id);
  assert.equal(zoneOf({ x: P.x, z: P.z }), 'bucht'); assert.deepEqual(clampPos(P.x + 3, P.z + P.d + 2, 30), [P.x + 3, P.z + P.d + 2]);
  for (const c of E.COTS) { const R = V.XROOMS[c.id]; assert.deepEqual(clampPos(S.HOME_X, R.z0 - 4, 30), [S.HOME_X, R.z0 - 4], c.id); assert.equal(S.roomIdAt(R.z0 + 2), c.id); }
});

test('Ferienhäuser ausbauen: vier Stufen, jede bringt deutlich mehr Miete; Terrasse und Pool stehen neben dem Haus', () => {
  const s = fresh(), P = E.PLACES.bucht, c1 = E.COTS[0];
  act(s, { t: 'ufer19', op: 'open', id: 'bucht' });
  assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, false, 'erst bauen');
  act(s, { t: 'pension19', op: 'build', id: 'cot1' });
  act(s, { t: 'hplace', item: 'einzelbett', x: -2, z: -1, r: 0, room: 'cot1' });
  const p = E.comfort(s, 'cot1'), base = E.rentOf(p, false);
  assert.equal(E.rentAt(s, 'cot1', p, false), base, 'ohne Ausbau wie bisher');
  for (const id of ['guest', 'cot9', 'toString', null]) assert.equal(act(s, { t: 'pension19', op: 'up', id }).ok, false, String(id));
  s.money = 1e6; s.level = 9;
  assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, true);
  assert.equal(s.money, 1e6 - E.COT_UP[0][2]); assert.equal(E.cotUp(s, 'cot1'), 1); assert.equal(E.rentAt(s, 'cot1', p, false), base * 2);
  assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, false, 'der Pool erst ab Level 10'); assert.equal(E.cotUp(s, 'cot1'), 1);
  s.level = 30; s.money = 100;
  assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, false, 'zu teuer'); assert.equal(s.money, 100);
  s.money = 1e6;
  assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, true); // hier zahlen auch die Erfolge fürs neue Level ihre Prämie
  const m2 = s.money;
  for (let i = 2; i < E.COT_UP.length; i++) assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, true);
  assert.equal(E.cotUp(s, 'cot1'), 4); assert.equal(act(s, { t: 'pension19', op: 'up', id: 'cot1' }).ok, false, 'mehr geht nicht');
  assert.equal(s.money, m2 - E.COT_UP[2][2] - E.COT_UP[3][2]);
  // die Miete am Morgen steigt wirklich
  const cash = s.u19.pension.cash; night(s);
  const e = s.u19.pension.book.find(b => b.id === 'cot1' && b.day === s.day);
  assert.equal(e.rent, E.rentAt(s, 'cot1', E.comfort(s, 'cot1'), !!e.wish)); assert.ok(e.rent >= base * 8, `${e.rent} statt ${base}`); assert.ok(s.u19.pension.cash >= cash + e.rent);
  // Terrasse (außen) und Pool (gegenüber) versperren den Weg, davor bleibt frei
  const tx = c1.x + E.cotSide('cot1') * E.COT_SIDE;
  assert.equal(S.blocked(s, P.x + tx, P.z + c1.z), true, 'Terrasse'); assert.equal(S.blocked(s, P.x + c1.x - E.cotSide('cot1') * E.COT_SIDE, P.z + c1.z), true, 'Pool');
  assert.equal(S.blocked(s, P.x + tx, P.z + c1.z + 1.6), false); assert.equal(S.blocked(s, P.x + c1.x, P.z + c1.z + E.COT_D + 0.7), false, 'Tür bleibt frei');
  const t = fresh(); act(t, { t: 'ufer19', op: 'open', id: 'bucht' }); act(t, { t: 'pension19', op: 'build', id: 'cot1' });
  assert.equal(S.blocked(t, P.x + tx, P.z + c1.z), false, 'ohne Ausbau ist dort Strand');
  // Laden: Stufen bleiben, Unsinn fliegt raus
  const m = S.migrate(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(m.u19.pension.up, { cot1: 4 });
  m.u19.pension.up = { cot1: 99, cot2: -3, guest: 2, toString: 1, cot3: 'x' };
  assert.deepEqual(S.migrate(m).u19.pension.up, { cot1: 4 });
});

test('Betriebe: bauen, ausbauen, jeden Morgen Ertrag in der Kiste (höchstens drei Tage) – abholen oder verkaufen', () => {
  const s = fresh();
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, false, 'erst das Gebiet freischalten');
  for (const id of Object.keys(AREAS)) s.areas[id] = { open: 1 };
  s.inv.stuhl = 1; act(s, { t: 'hplace', item: 'stuhl', x: 5, z: 3, r: 0 }); act(s, { t: 'hpick', x: 5, z: 3 }); // der Erfolg „alle Gebiete“ zahlt hier seine Prämie
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, false, 'Material fehlt');
  Object.assign(s.inv, { holz: 500, stein: 500, eisen: 100 });
  const m = s.money;
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, true);
  assert.ok(s.money <= m - E.BETRIEB_COST[0] + 5000 && s.money >= m - E.BETRIEB_COST[0]); assert.equal(s.inv.holz, 480); assert.equal(E.betrLv(s, 'wald'), 1);
  assert.deepEqual(s.u19.betr.wald.box, E.BETRIEBE.wald.out[0], 'am ersten Tag liegt schon etwas bereit');
  for (let i = 0; i < 5; i++) night(s);
  assert.equal(s.u19.betr.wald.box.holz, E.BETRIEBE.wald.out[0].holz * E.BOX_DAYS, 'die Kiste fasst drei Tage');
  const wood = s.inv.holz;
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'take' }).ok, true);
  assert.equal(s.inv.holz, wood + E.BETRIEBE.wald.out[0].holz * 3); assert.deepEqual(s.u19.betr.wald.box, {});
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'take' }).ok, false, 'leer');
  night(s);
  const m2 = s.money, worth = Object.entries(s.u19.betr.wald.box).reduce((t, [id, n]) => t + S.price(s, id) * n, 0);
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'sell' }).ok, true);
  assert.ok(worth > 0 && s.money >= m2 + worth && s.money < m2 + worth + 5000, 'zum normalen Verkaufspreis');
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, true); assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, true);
  assert.equal(E.betrLv(s, 'wald'), 3);
  night(s);
  assert.deepEqual(s.u19.betr.wald.box, E.BETRIEBE.wald.out[2]);
  // Stufe 4 und 5 (Stufe 5 braucht auch Kristalle), danach ist Schluss
  Object.assign(s.inv, { holz: 500, stein: 500, eisen: 100 }); s.money += 400000;
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, true); assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, false, 'ohne Kristalle');
  s.inv.kristall = 2;
  assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, true);
  assert.equal(E.betrLv(s, 'wald'), 5); assert.equal(act(s, { t: 'betrieb19', id: 'wald', op: 'build' }).ok, false, 'größte Stufe');
  for (const a of [{ id: 'mond', op: 'build' }, { id: 'toString', op: 'take' }, { id: 'wiese', op: 'take' }, { id: 'wald', op: 'klauen' }, { id: null }]) assert.equal(act(s, { t: 'betrieb19', ...a }).ok, false, JSON.stringify(a));
  // alles, was die Betriebe liefern, gibt es und lässt sich verkaufen; die Ausbaustufen lohnen sich
  for (const [id, B] of Object.entries(E.BETRIEBE)) { assert.ok(AREAS[id], id); let last = 0; for (const o of B.out) { const v = Object.entries(o).reduce((t, [k, n]) => { assert.ok(ITEMS[k]?.sell > 0, k); return t + ITEMS[k].sell * n; }, 0); assert.ok(v > last, id); last = v; } }
  for (const mats of E.BETRIEB_MATS) for (const k of Object.keys(mats)) assert.ok(ITEMS[k], k);
});

test('Betriebe stehen auf freiem Grund: nichts wächst dort, kein Weg – und gebaut versperren sie nur ihren Platz', () => {
  for (const [id, [x, z]] of Object.entries(WORKS)) {
    const A = AREAS[id];
    assert.ok(Math.abs(x) <= A.w - 2 && Math.abs(z) <= A.d - 2, id + ' liegt im Gebiet');
    assert.ok(Math.abs(x - pathX(id, z)) > 2.5, id + ' nicht auf dem Weg');
    assert.ok(!NODES[id].some(n => Math.hypot(n.x - x, n.z - z) < 1.9), id + ': dort wächst nichts');
    assert.ok(!areaTreesInside(id).some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 2.5), id + ': kein Zierbaum auf dem Bauplatz');
    const s = fresh(); s.areas[id] = { open: 1 };
    assert.equal(S.blocked(s, A.x + x, A.z + z), false, 'Bauplatz ist begehbar');
    assert.equal(S.resolve(s, { x: A.x + x, z: A.z + z + 1.6, ry: Math.PI }, 'hand').ui, 'betrieb19');
    const [bx, bz] = E.boardAt(id), board = S.resolve(s, { x: A.x + bx, z: A.z + bz + 0.9, ry: Math.PI }, 'hand');
    assert.match(board.label, /Heute hier: .*\d/, id + ': die Tafel am Eingang zeigt, was heute wächst'); assert.equal(S.blocked(s, A.x + bx, A.z + bz + 0.9), false);
    s.u19.betr[id] = { lv: 1, box: {} };
    assert.equal(S.blocked(s, A.x + x, A.z + z), true, 'das Gebäude steht im Weg');
    assert.equal(S.blocked(s, A.x + x, A.z + z + 1.7), false, 'davor ist Platz');
  }
});

test('Sonnenhang: jeder Baum trägt einmal am Tag, der Erntehelfer pflückt den Rest, Hugo zahlt für Gesuchtes 40 % mehr', () => {
  const s = fresh();
  assert.equal(act(s, { t: 'hang19', op: 'pick', i: 0 }).ok, false, 'erst die Seekarte');
  assert.equal(act(s, { t: 'ufer19', op: 'open', id: 'hang' }).ok, true);
  const T = E.TREES[0], n0 = s.inv[T.fruit] || 0;
  assert.equal(act(s, { t: 'hang19', op: 'pick', i: 0 }).ok, true);
  assert.equal(s.inv[T.fruit], n0 + E.PICK_N); assert.equal(act(s, { t: 'hang19', op: 'pick', i: 0 }).ok, false, 'heute schon');
  for (const i of [-1, 99, 1.5, 'x', null]) assert.equal(act(s, { t: 'hang19', op: 'pick', i }).ok, false, String(i));
  night(s);
  const crate = Object.values(s.u19.hang.crate).reduce((a, b) => a + b, 0);
  assert.equal(crate, E.TREES.length - 1, 'eine Frucht von jedem Baum, den niemand gepflückt hat');
  assert.equal(act(s, { t: 'hang19', op: 'pick', i: 0 }).ok, true, 'neuer Tag');
  assert.equal(act(s, { t: 'hang19', op: 'take' }).ok, true); assert.deepEqual(s.u19.hang.crate, {});
  for (let i = 0; i < 9; i++) night(s);
  assert.ok(Object.values(s.u19.hang.crate).reduce((a, b) => a + b, 0) <= E.CRATE_MAX);
  // Hugo: zwei Warengruppen am Tag, nur die; höchstens 60 Stück
  const W = E.wanted(s.day).map(w => w[0]);
  assert.equal(W.length, 2); assert.notEqual(W[0], W[1]);
  const all = new Set(); for (let d = 1; d < 60; d++) for (const w of E.wanted(d)) all.add(w[0]);
  assert.equal(all.size, 5, 'über die Wochen kommt jede Warengruppe dran');
  const id = Object.keys(ITEMS).find(k => ITEMS[k].cat === W[0] && ITEMS[k].sell > 0 && !ITEMS[k].turnip), other = Object.keys(ITEMS).find(k => !W.includes(ITEMS[k].cat) && ITEMS[k].sell > 0 && ['fruit', 'veg', 'fish', 'bug', 'dish'].includes(ITEMS[k].cat));
  s.inv[id] = 100; s.inv[other] = 5;
  const m = s.money;
  assert.equal(act(s, { t: 'hang19', op: 'sell', id, n: 3 }).ok, true);
  assert.equal(s.stats.hugo, E.hugoPrice(s, id) * 3); assert.ok(s.money >= m + s.stats.hugo, 'Taler in der Inselkasse (plus, falls fällig, eine Erfolgsprämie)'); assert.ok(E.hugoPrice(s, id) > S.price(s, id)); assert.equal(s.inv[id], 97);
  assert.equal(act(s, { t: 'hang19', op: 'sell', id: other, n: 1 }).ok, false, 'nicht gesucht');
  assert.equal(act(s, { t: 'hang19', op: 'sell', id, n: 'all' }).ok, true);
  assert.equal(E.hugoLeft(s), 0); assert.equal(s.inv[id], 100 - E.SELL_MAX);
  assert.equal(act(s, { t: 'hang19', op: 'sell', id, n: 1 }).ok, false, 'für heute genug');
  for (const a of [{ id, n: 0 }, { id, n: -5 }, { id, n: 1.5 }, { id: 'toString', n: 1 }, { id: null, n: 1 }, { id, n: 1e9 }]) assert.equal(act(s, { t: 'hang19', op: 'sell', ...a }).ok, false, JSON.stringify(a));
  night(s);
  assert.equal(E.hugoLeft(s), E.SELL_MAX, 'am nächsten Tag kauft er wieder');
  // am Hang: Baum pflücken, Schuppen, Wagen, Steg
  const P = E.PLACES.hang, t5 = E.TREES[5];
  const r = S.resolve(s, { x: P.x + t5.x, z: P.z + t5.z + 1, ry: Math.PI }, 'hand');
  assert.deepEqual(r.a, { t: 'hang19', op: 'pick', i: 5 });
  assert.equal(S.resolve(s, { x: P.x + E.CART.x, z: P.z + E.CART.z + 1.8, ry: Math.PI }, 'hand').ui, 'hang19');
  assert.equal(S.blocked(s, P.x + t5.x, P.z + t5.z), true); assert.equal(S.blocked(s, P.x, P.z), false); assert.equal(S.blocked(s, P.x, P.z + P.d + 1.5), false);
  assert.equal(zoneOf({ x: P.x, z: P.z }), 'hang');
  for (const T2 of E.TREES) assert.ok(ITEMS[T2.fruit]?.sell > 0, T2.fruit);
});
