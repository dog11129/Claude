// Inselleben 41 „Draußen daheim“: größere Gebiete (alte Sammelstellen behalten Nummer und Platz), Baumkronenpfad, Bach mit
// Becken und drei Bachfischen, Lorenfahrt, Verschenkkiste, Saisonmaterial, Seetang, Sträucher, Schritte nach Untergrund,
// Fußspuren – und alte Spielstände bleiben heil
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const D = await import('../src/data.js');
const { ITEMS, FISH, ALBUM, PLACE, RECIPES } = D;
const { FURNITURE } = await import('../src/furni-data.js');
const A = await import('../src/areas.js');
const A2 = await import('../src/features/areas2.js');
const { cableStop } = await import('../src/features/cable.js');
const E = await import('../src/extras41.js');
const T = await import('../src/talk41.js');
const D41 = await import('../src/data41.js');
const { FURN41 } = await import('../src/furni-data41.js');
const L = await import('../src/lore35.js');
const M35 = await import('../src/features/museum35.js');
const { groundKind } = await import('../src/walk41.js');
const { itemModel } = await import('../src/itemmodels.js');
const P = await import('../src/plants.js');
const { makeFurniture } = await import('../src/furniture.js');

const fresh = day => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = 20; if (day) s.day = day; s.money = 1e5; s.weather = 'sun'; s.areas = { wald: { open: 1 }, wiese: { open: 1 }, hoehle: { open: 1 } }; return s; };
const act = (s, a, w = 'host') => S.act(s, a, w);
const AUTUMN = 15, WINTER = 22, SUMMER = 8; // Jahreszeit = sieben Tage
const OLD = JSON.parse(readFileSync(new URL('./fixtures/area-nodes-v40.json', import.meta.url), 'utf8'));

test('Gebiete gewachsen: jede alte Sammelstelle behält Nummer, Art und Platz (Spielstände merken sich die Nummer)', () => {
  assert.deepEqual([A.AREAS.wald.w, A.AREAS.wald.d, A.AREAS.wiese.w, A.AREAS.wiese.d, A.AREAS.hoehle.w, A.AREAS.hoehle.d], [26, 19, 26, 19, 23, 17]);
  for (const id of A.AREA_IDS) {
    const N = A.NODES[id], old = OLD[id];
    assert.ok(N.length > old.length, `${id}: neue Sammelstellen im Rand`);
    old.forEach(([kind, x, z], i) => assert.equal(JSON.stringify([N[i].kind, N[i].x, N[i].z, N[i].i]), JSON.stringify([kind, x, z, i]), `${id} Nr. ${i}`));
    const [mw, md] = A.sizeMid(id);
    for (const n of N.slice(old.length)) assert.ok(Math.abs(n.x) > mw || Math.abs(n.z) > md, `${id}: neue Stelle ${n.x},${n.z} liegt im neuen Rand`);
    assert.equal(new Set(N.map(n => n.x + ',' + n.z)).size, N.length);
  }
  // Seilbahn-Haltestelle und Betriebe bleiben, wo sie waren
  assert.deepEqual(A.AREA_IDS.map(id => cableStop(id)), [[-316, 13], [-318, 83], [-316, -59]]);
  assert.deepEqual(A2.WORKS, { wald: [8, 1], wiese: [-9, 8], hoehle: [4, -6] });
});

test('Neuer Rand: Baumkronenpfad, Bach und Gleis liegen im Gebiet, nichts wächst darauf, alles Feste ist fest', () => {
  const s = fresh();
  for (const id of A.AREA_IDS) {
    for (const n of A.NODES[id]) assert.ok(!A.areaReserved(id, n.x, n.z), `${id}: Sammelstelle ${n.x},${n.z} im freien Streifen`);
    for (const [x, z] of A2.SPOTS9[id]) { assert.ok(!A.areaReserved(id, x, z), `${id}: Fundplatz im freien Streifen`); assert.ok(!A.propBlock(id, x, z), `${id}: Fundplatz an einer Laterne`); }
    for (const [bx, bz] of A.AREA_BLOCK[id]) assert.ok(S.blocked(s, A.AREAS[id].x + bx, A.AREAS[id].z + bz), `${id} ${bx},${bz} gesperrt`);
  }
  const W = A.AREAS.wald, at = (AR, x, z) => S.blocked(s, AR.x + x, AR.z + z);
  for (const [x, z] of [...A.CANOPY.trees, A.CANOPY.up, A.CANOPY.down]) assert.ok(Math.abs(x) < W.w && Math.abs(z) < W.d);
  for (const p of [A.CANOPY.up, A.CANOPY.down]) assert.ok(!at(W, ...p), 'am Fuß der Leitern steht man frei');
  for (const [x, z] of A.CANOPY.trees) assert.ok(Math.abs(z - A.BROOK_Z(x)) > 1.2, 'kein Stamm im Bach');
  const WI = A.AREAS.wiese;
  for (let z = A.BACH.z0 + 0.4; z < A.BACH.z1 - 0.2; z += 0.5) assert.ok(!at(WI, A.bachX(z), z), 'durch den Bach kann man waten');
  assert.ok(at(WI, A.BACH.pool[0], A.BACH.pool[1]) && at(WI, A.BACH.fall[0], A.BACH.fall[1]) && at(WI, A.BACH.fall[0] + 1.5, A.BACH.fall[1]));
  const H = A.AREAS.hoehle;
  assert.equal(A.LORE_SPOTS.length, T.LORE_N);
  for (const n of A.NODES.hoehle) assert.ok(A.trackDist(n.x, n.z) > 1.3, `Erzader ${n.x},${n.z} am Gleis`);
  for (const [x, z] of [A2.WORKS.hoehle, A.OBJ24.hoehle.stand, A.OBJ24.hoehle.work, A2.CREATURES.hoehle.at]) assert.ok(A.trackDist(x, z) > 2);
  for (const [x, z] of A.LORE_SPOTS) { assert.ok(Math.abs(x) < H.w && Math.abs(z) < H.d); assert.ok(!A.NODES.hoehle.some(n => Math.hypot(n.x - x, n.z - z) < 0.7)); }
  for (let d = 2.6; d < A.TRACK_LEN - 1.2; d += 0.5) { const p = A.trackAt(d); assert.ok(!at(H, p.x, p.z), `Gleis frei bei ${d}`); }
  // Laternen am Höhlenweg sind fest, der Weg selbst bleibt frei
  for (const [x, z] of A.areaProps('hoehle').posts) assert.ok(at(H, x, z));
});

test('Baumkronenpfad: Leitern führen hinauf, jedes der drei Nester gibt jedem einmal am Tag etwas', () => {
  const s = fresh(), W = A.AREAS.wald, up = S.resolve(s, { x: W.x + A.CANOPY.up[0], z: W.z + A.CANOPY.up[1] + 0.9, ry: Math.PI, key: 'host' }, 'hand', null);
  assert.equal(up.ride41, 'krone');
  assert.equal(S.resolve(s, { x: W.x + A.CANOPY.down[0], z: W.z + A.CANOPY.down[1] - 0.9, ry: 0, key: 'host' }, 'hand', null).back, 1);
  assert.equal(A.CANOPY_WAY.length, A.CANOPY.trees.length); assert.ok(A.canopyY(0.5) < A.CANOPY.h && A.canopyY(0) === A.CANOPY.h);
  for (const i of A.CANOPY.nests) { const r = act(s, { t: 'krone41', i }); assert.ok(r.ok && ITEMS[Object.keys(s.pinv.host).find(k => T.NEST_LOOT.some(q => q[0] === k))]); assert.ok(!act(s, { t: 'krone41', i }).ok, 'heute schon'); }
  assert.ok(act(s, { t: 'krone41', i: 1 }, 'u_gast01').ok, 'der Mitspieler hat sein eigenes Nestglück');
  for (const i of [0, 4, -1, 1.5, 'constructor', null]) assert.ok(!act(s, { t: 'krone41', i }).ok, String(i));
  s.day++; E.morning41(s); assert.ok(act(s, { t: 'krone41', i: 1 }).ok, 'am nächsten Tag wieder');
  s.areas = {}; s.day++; E.morning41(s); assert.ok(!act(s, { t: 'krone41', i: 1 }).ok, 'ohne Kiefernwald nicht');
});

test('Bachbecken: nur dort beißen die drei Bachfische, acht Mal am Tag – mit Spruch, Museumsplatz und Modell', () => {
  const ids = D41.FISH41.map(f => f[0]);
  assert.deepEqual(ids, ['bachschmerle', 'bachforelle', 'muehlkoppe']);
  for (const id of ids) { assert.ok(ALBUM.fish.includes(id) && ITEMS[id].sell > 0); assert.ok(L.quipOf(id).length >= 3 && L.factOf(id).length > 10); assert.ok(itemModel(id)); assert.ok(FURNITURE['modell_' + id]); assert.equal(FISH.find(f => f[0] === id)[6], 'bach'); }
  assert.deepEqual(M35.SLOTS.find(q => q.ids.includes('bachforelle')).ids, ids, 'eigenes Becken im Museum');
  assert.equal(M35.SLOTS.find(q => q.ids.includes('barsch')).ids.length, 5, 'die alten Becken bleiben wie sie waren');
  const s = fresh(SUMMER), WI = A.AREAS.wiese, me = { x: WI.x + A.BACH.pool[0] - 2.4, z: WI.z + A.BACH.pool[1], ry: Math.PI / 2, key: 'host' };
  const r = S.resolve(s, me, 'hand', null);
  assert.equal(r.a?.t, 'bach41');
  const got = new Set();
  for (let i = 0; i < T.BACH_MAX; i++) { const q = act(s, r.a); assert.ok(q.ok && q.caught); got.add(q.caught); }
  for (const id of got) assert.ok(ids.includes(id) || T.BACH_EXTRA.some(q => q[0] === id), id);
  assert.ok(!got.has('muehlkoppe'), 'die Mühlkoppe beißt im Sommer nicht');
  assert.equal(s.stats.fish, T.BACH_MAX);
  assert.ok(!act(s, r.a).ok, 'für heute Ruhe'); assert.ok(!S.resolve(s, me, 'hand', null).a);
  s.day++; E.morning41(s); assert.ok(act(s, { t: 'bach41' }).ok);
  // im Fluss, Teich und Meer der Insel beißen sie nie
  const isl = fresh(WINTER);
  for (let i = 0; i < 300; i++) { const q = act(isl, { t: 'fish', x: 0, z: 40 }); if (q.caught) assert.ok(!ids.includes(q.caught)); }
});

test('Lorenfahrt: einmal am Tag gibt es Taler, Kristalle und für die volle Lore einen Edelstein', () => {
  const s = fresh(), H = A.AREAS.hoehle, r = S.resolve(s, { x: H.x + A.LORE_AT[0], z: H.z + A.LORE_AT[1] + 1.2, ry: Math.PI, key: 'host' }, 'hand', null);
  assert.equal(r.ride41, 'lore');
  for (const n of [-1, 13, NaN, 'x', null]) assert.ok(!act(s, { t: 'lore41', n }).ok, String(n));
  const m0 = s.money, q = act(s, { t: 'lore41', n: 12 });
  assert.ok(q.ok); assert.ok(s.money >= m0 + 12 * T.LORE_PAY, 'Taler je Kristall (dazu vielleicht ein Levelaufstieg)'); assert.equal(s.pinv.host.kristall, 4); assert.ok(T.LORE_GEMS.some(g => s.pinv.host[g] === 1));
  assert.ok(!act(s, { t: 'lore41', n: 12 }).ok, 'heute schon belohnt'); assert.ok(E.loreDone(s, 'host') && !E.loreDone(s, 'u_gast01'));
  const g = act(s, { t: 'lore41', n: 4 }, 'u_gast01'); assert.ok(g.ok); assert.equal(s.pinv.u_gast01.kristall, 1);
  s.day++; assert.ok(act(s, { t: 'lore41', n: 0 }).ok, 'auch ohne Kristall zählt die Fahrt');
});

test('Verschenkkiste: fester Platz vor dem Rathaus, hineinlegen, herausnehmen, Nachbarn legen morgens etwas dazu', () => {
  const s = fresh(), [kx, kz] = E.kisteAt(s);
  assert.equal(s.u41.at, '3,-3'); assert.ok(S.blocked(s, kx, kz) && !S.canPlace(s, kx, kz), 'fest – und niemand kann etwas darauf stellen');
  assert.ok(!S.blocked(s, kx, kz + 0.8));
  assert.equal(S.resolve(s, { x: kx, z: kz + 0.9, ry: Math.PI, key: 'host' }, 'hand', null).ui, 'kiste41');
  const t = S.newFarm('Voll'); t.obj['3,-3'] = { k: 'laterne', r: 0 }; S.migrate(t); assert.equal(t.u41.at, '3,-2', 'steht dort schon etwas, rückt die Kiste ein Feld weiter');
  S.migrate(t); assert.equal(t.u41.at, '3,-2', 'und bleibt dann dort');
  s.pinv.host.apfel = 7;
  assert.ok(act(s, { t: 'kiste41', op: 'put', item: 'apfel', n: 5, name: 'Shawn' }).ok); assert.equal(s.pinv.host.apfel, 2);
  assert.deepEqual(s.u41.kiste.map(g => [g.id, g.n, g.from]), [['apfel', 5, 'Shawn']]);
  for (const a of [{ op: 'put', item: 'apfel', n: 3 }, { op: 'put', item: 'gibtsnicht', n: 1 }, { op: 'put', item: 'constructor', n: 1 }, { op: 'put', item: 'apfel', n: 0 }, { op: 'put', item: 'apfel', n: 1e9 }, { op: 'take', i: 5 }, { op: 'take', i: 0, id: 'birne' }, { op: 'take', i: '__proto__' }, { op: 'x' }]) assert.ok(!act(s, { t: 'kiste41', ...a }).ok, JSON.stringify(a));
  const r = act(s, { t: 'kiste41', op: 'take', i: 0, id: 'apfel' }, 'u_gast01'); assert.ok(r.ok && r.msg.includes('Shawn')); assert.equal(s.pinv.u_gast01.apfel, 5); assert.equal(s.u41.kiste.length, 0);
  // voll ist voll
  s.pinv.host.holz = 99; for (let i = 0; i < T.KISTE_MAX; i++) assert.ok(act(s, { t: 'kiste41', op: 'put', item: 'holz', n: 1 }).ok);
  assert.ok(!act(s, { t: 'kiste41', op: 'put', item: 'holz', n: 1 }).ok); assert.equal(s.pinv.host.holz, 99 - T.KISTE_MAX);
  // Nachbarn: höchstens vier Fächer, nach drei Tagen räumen sie wieder aus; was ihr hineinlegt, bleibt
  const u = fresh();
  for (let d = 0; d < 12; d++) { u.day++; E.morning41(u); assert.ok(u.u41.kiste.length <= T.KISTE_NPC_MAX); for (const g of u.u41.kiste) { assert.ok(ITEMS[g.id] && g.n >= 1 && g.npc && u.day - g.day < T.KISTE_KEEP); } }
  assert.ok(u.u41.kiste.length >= 1);
  u.pinv.host.stein = 1; act(u, { t: 'kiste41', op: 'put', item: 'stein', n: 1, name: 'Adriana' });
  for (let d = 0; d < 9; d++) { u.day++; E.morning41(u); }
  assert.ok(u.u41.kiste.some(g => g.id === 'stein' && g.from === 'Adriana'));
});

test('Saisonmaterial: Ahornblätter im Herbst, Schneeflocken im Winter – nur mit dem Kescher, höchstens dreißig am Tag', () => {
  const s = fresh(AUTUMN); E.morning41(s);
  assert.equal(E.driftKind(s)[0], 'ahornblatt');
  const keys = Object.keys(E.drifts(s)); assert.equal(keys.length, T.DRIFT_N);
  for (const k of keys) { const [x, z] = k.split(',').map(Number); assert.ok(S.canPlace(s, x, z) && !S.blocked(s, x, z), 'schwebt über freiem Boden'); }
  const [x, z] = keys[0].split(',').map(Number), me = { x, z: z + 0.9, ry: Math.PI, key: 'host' };
  assert.ok(!S.resolve(s, me, 'hand', null).a, 'mit der Hand geht es nicht');
  const r = S.resolve(s, me, 'net', null); assert.equal(r.a?.t, 'drift41');
  assert.ok(act(s, r.a).ok); assert.equal(s.pinv.host.ahornblatt, 1); assert.ok(!act(s, r.a).ok, 'weg ist weg');
  assert.equal(Object.keys(E.drifts(s)).length, T.DRIFT_N, 'das nächste schwebt woanders herab');
  for (let i = 0; i < 60; i++) { const k = Object.keys(E.drifts(s))[0]; if (!k) break; const [a, b] = k.split(',').map(Number); act(s, { t: 'drift41', x: a, z: b }); }
  assert.ok(s.pinv.host.ahornblatt >= T.DRIFT_MAX && s.pinv.host.ahornblatt <= T.DRIFT_MAX + T.DRIFT_N - 1, `nach dreißig kommt nichts mehr nach (${s.pinv.host.ahornblatt})`); assert.deepEqual(E.drifts(s), {});
  for (const a of [{ x: 'constructor', z: 1 }, { x: NaN, z: 0 }, {}]) assert.ok(!act(s, { t: 'drift41', ...a }).ok);
  const w = fresh(WINTER); E.morning41(w); assert.equal(E.driftKind(w)[0], 'schneeflocke');
  const v = fresh(SUMMER); E.morning41(v); assert.equal(E.driftKind(v), null); assert.deepEqual(E.drifts(v), {});
  // daraus wird ohne Bauplan Schmuck
  for (const [id, f] of Object.entries(FURN41)) { assert.ok(FURNITURE[id] === f && RECIPES['f_' + id].gem === 1 && makeFurniture(id), id); for (const k of Object.keys(f.craft)) assert.ok(ITEMS[k], `${id}: ${k}`); }
  s.pinv.host.ahornblatt = 5; s.pinv.host.ast = 2;
  assert.ok(act(s, { t: 'craft', id: 'f_ahornkranz' }).ok); assert.equal(s.pinv.host.ahornkranz, 1);
});

test('Seetang: hängt beim Tauchen manchmal dran', () => {
  const s = fresh(); s.pinv.host.neopren = 1;
  let n = 0;
  for (let i = 0; i < 40 && s.dives.length; i++) { const r = act(s, { t: 'dive', id: s.dives[0].id }); assert.ok(r.ok); n++; }
  assert.ok(n >= 20); assert.ok(s.pinv.host.seetang >= 2 && s.pinv.host.seetang < n, `${s.pinv.host.seetang} von ${n}`);
});

test('Sträucher: vier Stück aus der Gärtnerei, jeder blüht in seiner Jahreszeit (eigenes Modell mit Blüten)', () => {
  const tri = m => { let n = 0; m.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return n; };
  assert.deepEqual(Object.values(D41.PLACE41).map(p => p.bloom).sort(), ['autumn', 'spring', 'summer', 'winter']);
  for (const [id, p] of Object.entries(D41.PLACE41)) { assert.ok(PLACE[id] === p && p.garden && p.buy > 0 && p.solid && ITEMS[id].place === id); assert.ok(tri(P.placeable(id, true)) > tri(P.placeable(id, false)) + 100, `${id}: in Blüte kommen die Blüten dazu`); }
});

test('Schritte klingen nach dem Untergrund', () => {
  const s = fresh();
  assert.equal(groundKind(s, { x: 300, z: 0 }, 'summer'), 'boden');
  assert.equal(groundKind(s, { x: 0, z: 1 }, 'summer'), 'stein', 'Dorfplatz');
  assert.equal(groundKind(s, { x: 8, z: 8 }, 'summer'), 'gras'); assert.equal(groundKind(s, { x: 8, z: 8 }, 'winter'), 'schnee');
  s.paths = { '8,8': 'kies' }; assert.equal(groundKind(s, { x: 8, z: 8 }, 'winter'), 'stein', 'gelegter Weg');
  assert.equal(groundKind(s, { x: 8, z: 22.4 }, 'summer'), 'sand');
  assert.equal(groundKind(s, { x: A.AREAS.hoehle.x, z: A.AREAS.hoehle.z }, 'summer'), 'stein');
  assert.equal(groundKind(s, { x: A.AREAS.wald.x, z: 0 }, 'summer'), 'gras'); assert.equal(groundKind(s, { x: A.AREAS.wald.x, z: 0, fh: 2.7 }, 'summer'), 'holz', 'oben auf dem Baumkronenpfad');
  assert.equal(groundKind(s, { x: 8, z: 8, sw: true }, 'summer'), null);
});

test('Alte Spielstände: nur s.u41 kommt dazu, kaputte Werte werden aufgeräumt, nichts anderes ändert sich', () => {
  { // (Frühling: migrate41 streut nichts aus)
    const old = S.migrate(S.newFarm('Alt')); old.money = 4321; old.pinv.host.holz = 7; old.anode = { 'wald:3': { d: 1, u: 2 }, 'hoehle:40': { d: 1, u: 1 } };
    const raw = JSON.parse(JSON.stringify(old)); delete raw.u41;
    const s = S.migrate(JSON.parse(JSON.stringify(raw)));
    assert.equal(s.money, 4321); assert.equal(s.pinv.host.holz, 7); assert.deepEqual(s.anode, old.anode);
    assert.deepEqual(Object.keys(s.u41).sort(), ['at', 'bach', 'done', 'drift', 'kiste', 'lore', 'nest']);
    const { u41: _a, ...restA } = s, { u41: _b, ...restB } = S.migrate(JSON.parse(JSON.stringify(old)));
    assert.deepEqual(JSON.parse(JSON.stringify(restA)), JSON.parse(JSON.stringify(restB)));
    raw.u41 = { at: 'toString', kiste: [{ id: 'gibtsnicht', n: 1 }, { id: 'apfel', n: 'x' }, { id: 'apfel', n: 500.7, from: 5 }, { id: 'holz', n: 2, npc: 'constructor' }, 7, null], lore: { host: 'bald', a: 3 }, done: { lore: 'ja', constructor: 1, x: 1 }, nest: { day: 1 }, bach: { day: 1, n: 'x' }, drift: { day: 1, at: [], n: 1 } };
    const t = S.migrate(JSON.parse(JSON.stringify(raw)));
    assert.equal(t.u41.at, '3,-3'); assert.deepEqual(t.u41.kiste.map(g => [g.id, g.n, g.from]), [['apfel', 99, '5']]); assert.deepEqual(t.u41.lore, { a: 3 }); assert.deepEqual(t.u41.done, { lore: 1 });
    assert.equal(t.u41.nest, null); assert.equal(t.u41.bach, null); assert.equal(t.u41.drift, null);
    raw.u41 = 'kaputt'; assert.deepEqual(S.migrate(JSON.parse(JSON.stringify(raw))).u41.kiste, []);
  }
});

test('Zufallseingaben bringen keine der neuen Aktionen zum Absturz und verändern nie etwas Fremdes', () => {
  const s = fresh(AUTUMN); E.morning41(s);
  const junk = ['constructor', 'toString', '__proto__', NaN, Infinity, -1, 1e12, null, undefined, {}, [], '', 'apfel', 0, 1, 2, 3, 0.5, true];
  const pick = () => junk[Math.floor(Math.random() * junk.length)];
  for (let i = 0; i < 3000; i++) {
    const t = ['kiste41', 'drift41', 'bach41', 'krone41', 'lore41'][i % 5];
    assert.doesNotThrow(() => act(s, { t, op: ['put', 'take', pick()][i % 3], item: pick(), id: pick(), n: pick(), i: pick(), x: pick(), z: pick(), name: pick() }, i % 7 ? 'host' : 'u_gast01'));
  }
  assert.ok(Object.keys(s.u41.lore).length <= 2 && Object.keys(s.u41.nest?.got || {}).length <= 6 && (s.u41.bach?.n || 0) <= T.BACH_MAX, 'jede Belohnung höchstens einmal je Spieler und Tag');
  assert.ok(s.u41.kiste.length <= T.KISTE_MAX);
  assert.doesNotThrow(() => S.migrate(JSON.parse(JSON.stringify(s))));
});
