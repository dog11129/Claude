// Inselleben 37 „Volle Insel“: 38 Tiere mehr (80 Fische, 80 Insekten, 40 Meerestiere), zwölf neue Zuzügler, mehr Sätze je
// Persönlichkeit (Wetter, Tageszeit, Jahreszeit, eure Taten), neue Gesten
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const D = await import('../src/data.js');
const { ITEMS, ALBUM, FISH, BUGS, SEA, VISITOR_IDS, MUSEUM } = D;
const { FURNITURE, WALLS, FLOORS } = await import('../src/furni-data.js');
const X = await import('../src/extras.js');
const N = await import('../src/data37.js');
const T = await import('../src/talk37.js');
const E = await import('../src/extras37.js');
const L = await import('../src/lore35.js');
const M = await import('../src/features/museum35.js');
const P = await import('../src/features/persona.js');
const { NWISH } = await import('../src/features/nrooms.js');
const { APPLY_TEXT } = await import('../src/features/housing.js');
const { NTASTE } = await import('../src/features/nhomes.js');
const { PHOTO34 } = await import('../src/furni-data34.js');
const { NPCS, npcLine: talkLine, makeNpc } = await import('../src/npc.js');
const { clampPos } = await import('../src/newleaf.js');
const { itemModel } = await import('../src/itemmodels.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = 20; S.act(s, { t: 'title34', k: 'neu' }, 'host'); s.money = 1e5; s.weather = 'sun'; return s; };
const act = (s, a) => S.act(s, a, 'host');
const rnd = Math.random, fix = v => { Math.random = () => v; }, free = () => { Math.random = rnd; };

test('Tiere: 80 Fische, 80 Insekten, 40 Meerestiere – jedes neue mit Preis, Spruch, Museumswissen und Modell', () => {
  assert.deepEqual([ALBUM.fish.length, ALBUM.bug.length, ALBUM.sea.length], [83, 80, 40]); // seit Inselleben 41 drei Bachfische mehr
  assert.deepEqual([N.FISH37.length, N.BUGS37.length, N.SEA37.length], [22, 6, 10]);
  const ids = [...N.FISH37, ...N.BUGS37, ...N.SEA37].map(r => r[0]);
  assert.equal(new Set(ids).size, 38); assert.equal(new Set([...FISH, ...BUGS, ...SEA].map(r => r[0])).size, FISH.length + BUGS.length + SEA.length, 'kein Name doppelt');
  for (const id of ids) { assert.ok(ITEMS[id].sell > 0, id); assert.ok(L.quipOf(id).length >= 3 && L.factOf(id).length > 10, `Spruch und Wissen für ${id}`); assert.ok(itemModel(id), `Modell für ${id}`); }
  for (const [id, , , , w, sea, place, size] of N.FISH37) { assert.ok(w.length === 3 && w[2] > 0 && ['river', 'pond', 'sea'].includes(place) && size >= 1 && size <= 6, id); assert.ok(N.FISH_LOOK37[id], id); assert.ok(sea === null || sea.every(q => D.SEASONS[q]), id); }
  for (const [id, , , , sea, when, w] of N.BUGS37) assert.ok(sea.every(q => D.SEASONS[q]) && ['day', 'night', 'any'].includes(when) && w > 0, id);
  // Museum: alles hat genau einen Platz, die Becken reichen
  const placed = M.SLOTS.flatMap(q => q.ids);
  assert.deepEqual([...placed].sort(), [...D.MUSEUM_ALL].sort());
  assert.ok(M.SLOTS.filter(q => q.k === 'aquarium').every(q => q.ids.length <= 5) && M.SLOTS.filter(q => q.k === 'aquarium').length === 25); // 24 + das Bachbecken (Inselleben 41)
  assert.ok(MUSEUM.fish.includes('marlin') && MUSEUM.sea.includes('seelilie') && MUSEUM.bug.includes('florfliege'));
  const s = fresh(); s.inv.marlin = 1; assert.ok(act(s, { t: 'donate', id: 'marlin' }).msg.includes(L.factOf('marlin')));
});

test('Zwölf neue Zuzügler: vollständig eingetragen, alte Zimmer bleiben an ihrem Platz', () => {
  const neu = Object.keys(N.VIS37), cats = new Set(Object.values(FURNITURE).map(f => f.cat)), walls = WALLS.map(w => w[0]), floors = FLOORS.map(f => f[0]);
  assert.equal(neu.length, 12); assert.equal(VISITOR_IDS.length, 24); assert.deepEqual(VISITOR_IDS.slice(12), neu);
  assert.deepEqual(VISITOR_IDS.slice(0, 12), ['flocke', 'pingo', 'olli', 'kruemel', 'koko', 'pia', 'rasmus', 'ella', 'fiete', 'nele', 'momo', 'theo']);
  const s = fresh(), zs = new Set();
  for (const id of neu) {
    const v = N.VIS37[id];
    assert.ok(NPCS[id]?.visitor && NPCS[id].name === v.name && NPCS[id].bio.length > 30, id); assert.ok(X.VISITORS[id] && X.VISITOR_KEYS.includes(id), id);
    for (const it of [...v.likes, ...v.loves]) assert.ok(ITEMS[it], `${id} mag ${it}`);
    assert.ok(P.TYPES[P.PERSONA[id][0]] && P.HOBBIES[P.PERSONA[id][1]] && P.PERSONA[id][2], `${id}: Persönlichkeit`);
    assert.ok(PHOTO34[id]?.length === 5 && FURNITURE['foto_' + id], `${id}: Foto`); assert.ok(APPLY_TEXT[id].length > 20, id);
    assert.equal(NWISH[id].length, 3); for (const w of NWISH[id]) assert.ok(w.t && (w.total > 0 || (cats.has(w.cat) && w.n > 0)), `${id}: Wunsch ${w.cat}`);
    for (const f of NTASTE[id].furn) assert.ok(FURNITURE[f], `${id} stellt ${f} auf`);
    assert.ok(new Set(NTASTE[id].furn).size === 12 && NTASTE[id].walls.every(w => walls.includes(w)) && NTASTE[id].floors.every(f => floors.includes(f)), id);
    const R = S.roomOf(s, id); assert.ok(walls.includes(R.wall) && floors.includes(R.floor), `${id}: Zimmer`); zs.add(R.z0);
    assert.deepEqual(clampPos(S.HOME_X, R.z0 + 2.5, 30), [S.HOME_X, R.z0 + 2.5], `${id}: Zimmer liegt im begehbaren Bereich`); assert.equal(S.roomIdAt(R.z0), id);
    assert.ok(v.text.length === 3 && talkLine(id, { hour: 12, weather: 'sun', season: 'summer' }).length > 3);
    assert.ok(makeNpc(id).userData.update, `${id}: Figur`);
  }
  assert.equal(zs.size, 12); assert.equal(S.roomOf(s, 'theo').z0, S.NROOM_Z0 + 17 * S.NROOM_DZ, 'Theo wohnt, wo er immer gewohnt hat');
  assert.equal(new Set(Object.values(N.VIS37).map(v => v.icon)).size, 12);
});

test('Mehr Sätze: jede Persönlichkeit hat welche für Wetter, Tageszeit, Jahreszeit und acht Taten', () => {
  assert.deepEqual(Object.keys(T.TALK37).sort(), Object.keys(P.TYPES).sort());
  let n = 0;
  for (const [ty, Q] of Object.entries(T.TALK37)) {
    for (const k of ['sun', 'rain', 'snow', 'storm', 'morning', 'day', 'evening', 'night', 'spring', 'summer', 'autumn', 'winter', 'any']) { assert.ok(Array.isArray(Q[k]) && Q[k].length && Q[k].every(l => l.length > 8 && !l.includes('{x}')), `${ty}.${k}`); n += Q[k].length; }
    assert.deepEqual(Object.keys(Q.deed).sort(), [...new Set(Object.values(T.DEED37))].sort(), ty); n += Object.keys(Q.deed).length;
  }
  assert.ok(n >= 200, `${n} neue Sätze`);
  // der Satz zur Tat kommt, wenn es eine gibt – mit dem Namen des Fangs
  fix(0.0001);
  try {
    const core = l => l.slice(0, -1); // am Ende hängt manchmal die Floskel
    assert.ok(talkLine('bruno', { hour: 12, weather: 'sun', season: 'summer', deed: { k: 'fish', name: 'Karpfen' } }).startsWith(core(T.TALK37.gemuetlich.deed.fish.replace('{x}', 'Karpfen'))));
    assert.ok(talkLine('tilda', { hour: 12, weather: 'sun', season: 'summer', deed: { k: 'garden', name: '' } }).startsWith(core(T.TALK37.munter.deed.garden)));
    assert.ok(!talkLine('bruno', { hour: 12, weather: 'sun', season: 'summer', deed: { k: 'fish', name: '' } }).includes('{x}'), 'ohne Namen kein Satz mit Lücke');
  } finally { free(); }
  for (let i = 0; i < 300; i++) assert.ok(!/\{[a-z]\}/.test(talkLine('henri', { hour: 5 + (i % 19), weather: ['sun', 'rain', 'snow', 'storm', 'fog'][i % 5], season: ['spring', 'summer', 'autumn', 'winter'][i % 4], player: 'Shawn', deed: i % 2 ? { k: 'donate', name: 'Barsch' } : null })), 'keine offene Lücke');
});

test('Taten: die Nachbarn bekommen mit, was ihr gerade getan habt – drei Stunden lang', () => {
  const s = fresh(); s.dayTime = 0.3;
  assert.equal(E.deedOf(s, 'host'), null);
  s.inv.barsch = 2; assert.ok(act(s, { t: 'donate', id: 'barsch' }).ok);
  assert.deepEqual(E.deedOf(s, 'host'), { k: 'donate', name: 'Barsch' }); assert.equal(E.deedOf(s, 'u_gast01'), null, 'jede:r für sich');
  assert.ok(act(s, { t: 'sell', id: 'barsch', n: 1 }).ok); assert.equal(E.deedOf(s, 'host').k, 'sell');
  fix(0.5); try { const r = act(s, { t: 'fish', x: 0, z: 26, size: 2 }); assert.deepEqual(E.deedOf(s, 'host'), { k: 'fish', name: ITEMS[r.caught].name }); } finally { free(); }
  fix(0.99); try { const junk = act(s, { t: 'fish', x: 0, z: 26, size: 2 }); assert.equal(ITEMS[junk.caught].cat, 'trash'); assert.equal(E.deedOf(s, 'host').k, 'fish', 'Müll ist kein Gesprächsstoff – der Fisch von eben bleibt'); } finally { free(); }
  s.dayTime += 2.9 / 18; assert.ok(E.deedOf(s, 'host')); s.dayTime += 0.2 / 18; assert.equal(E.deedOf(s, 'host'), null, 'nach drei Stunden ist es alt');
  s.dayTime = 0.3; s.day++; assert.equal(E.deedOf(s, 'host'), null, 'am nächsten Tag sowieso');
  assert.ok(act(s, { t: 'title34', k: 'neu' }).ok); assert.equal(E.deedOf(s, 'host'), null, 'andere Aktionen zählen nicht');
  // alte und kaputte Spielstände
  const old = S.migrate(S.newFarm('T')); delete old.u37; assert.deepEqual(S.migrate(JSON.parse(JSON.stringify(old))).u37, { did: {} });
  old.u37 = { did: { host: 'x', gast: ['fish', 'barsch', 3, 0.2], weg: [1, 2, 3, 4] } }; E.migrate37(old); assert.deepEqual(old.u37, { did: { gast: ['fish', 'barsch', 3, 0.2] } });
  old.u37 = 5; E.migrate37(old); assert.deepEqual(old.u37, { did: {} });
});

test('Gesten: winken, sitzen, lachen, klatschen laufen bei jeder Figur ohne Fehler', () => {
  for (const id of ['mira', 'bruno', 'theo', 'tilda', 'greta', 'lotte']) {
    const m = makeNpc(id);
    const top = () => { let y = -9; m.updateWorldMatrix(true, true); m.traverse(o => { y = Math.max(y, o.matrixWorld.elements[13]); }); return y; };
    for (const mood of ['wave', 'sit', 'laugh', 'clap', 'surprised', 'happy', null]) for (let i = 0; i < 40; i++) m.userData.update(0.05, { speed: 0, mood, time: i * 0.05 });
    const stand = top();
    for (let i = 0; i < 40; i++) m.userData.update(0.05, { speed: 0, mood: 'sit', time: i });
    assert.ok(top() < stand - 0.08, `${id} sitzt tiefer als im Stehen`);
  }
});
