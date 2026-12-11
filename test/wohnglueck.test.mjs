// Inselleben 18 „Wohnglück“: Deko auf Möbeln, Teppiche unter Möbeln, Tapete je Wand, Fenster/Vorhänge/Licht, Persönliches,
// vier weitere Zimmer, 48 neue Möbel
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras18.js'), E17 = await import('../src/extras17.js'), V = await import('../src/extras5.js');
const { ACHIEVEMENTS } = await import('../src/data.js');
const { FURNITURE, topAt, WINDOWS, CURTAINS, LIGHTS } = await import('../src/furni-data.js');
const { FURN_TOP, FURN_SMALL, FURN_CUT } = await import('../src/furni-tops.js');
const { FURN_18, PET_KINDS, PET_COLORS, petParts } = await import('../src/models-18.js');
const { homeScore } = await import('../src/newleaf.js');

// die Erfolge fürs große Haus zahlen ihre Prämie gleich bei der ersten Aktion – danach stimmen die Taler-Vergleiche
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e6; s.up.house = 5; s.inv.stuhl = 1; S.act(s, { t: 'hplace', item: 'stuhl', x: 5, z: 3, r: 0 }, 'host'); S.act(s, { t: 'hpick', x: 5, z: 3 }, 'host'); return s; };
const act = (s, a, who = 'host') => S.act(s, a, who);
const give = (s, ...ids) => ids.forEach(k => { s.inv[k] = (s.inv[k] || 0) + 1; });
const place = (s, item, x, z, extra = {}) => { give(s, item); return act(s, { t: 'hplace', item, x, z, r: 0, ...extra }); };

test('Maße: jedes Möbel ist eingeordnet – Abstellfläche, kleine Deko oder keins von beidem', () => {
  for (const k of [...Object.keys(FURN_TOP), ...FURN_SMALL, ...Object.keys(FURN_CUT)]) assert.ok(FURNITURE[k], k);
  assert.ok(Object.keys(FURN_TOP).length >= 40 && FURN_SMALL.length >= 100, `${Object.keys(FURN_TOP).length} Flächen, ${FURN_SMALL.length} kleine`);
  for (const [k, f] of Object.entries(FURNITURE)) {
    assert.ok(!(f.top && f.small), k + ' ist nicht beides');
    if (f.top) assert.ok(!f.sit && !f.wall && !f.rug && f.solid, k + ': Abstellfläche nur auf festen Möbeln, auf denen niemand sitzt');
    if (f.small) assert.ok(f.w === 1 && f.d === 1 && !f.wall && !f.rug && !f.sit && !f.bed, k + ': klein heißt ein Feld, nichts zum Sitzen');
    if (f.cut) assert.ok(f.small && f.cut > 0.2 && f.cut < 0.9, k);
    if (Array.isArray(f.top)) assert.equal(f.top.length, f.w * f.d, k);
  }
  for (const k of ['esstisch', 'kommode', 'nachttisch', 'kuehlschrank', 'bett', 'nord_sideboard', 'samt_konsole']) assert.ok(FURNITURE[k].top, k + ' hat eine Abstellfläche');
  for (const k of ['kerzen', 'teddy', 'obstschale', 'buecherstapel', 'topfpflanze', 'lieblingstier', 'tischlampe', 'blumenvase']) assert.ok(FURNITURE[k].small, k + ' ist klein');
  for (const k of ['sofa', 'stuhl', 'stehlampe', 'herd', 'klavier', 'badewanne']) assert.ok(!FURNITURE[k].top && !FURNITURE[k].small, k);
  assert.ok(FURNITURE.tischlampe.cut && FURNITURE.blumenvase.cut, 'Lampe und Vase stehen auf einem eigenen Tischchen');
  // Bett: Kissen und Decke sind verschieden hoch – die Höhe dreht sich mit dem Möbel
  const [head, foot] = FURNITURE.einzelbett.top;
  assert.equal(topAt('einzelbett', 0, 0, 0), head); assert.equal(topAt('einzelbett', 0, 0, 1), foot);
  assert.equal(topAt('einzelbett', 2, 0, 0), foot); assert.equal(topAt('einzelbett', 2, 0, 1), head);
  assert.deepEqual([topAt('einzelbett', 1, 0, 0), topAt('einzelbett', 1, 1, 0)].sort(), [head, foot].sort());
  assert.equal(topAt('sofa', 0, 0, 0), -1); assert.equal(topAt('esstisch', 0, 5, 5), FURNITURE.esstisch.top);
});

test('Deko auf Möbeln: Kleines kommt auf die Abstellfläche, eins je Kachel; aufheben nimmt erst die Deko, der Tisch nimmt alles mit', () => {
  const s = fresh();
  assert.equal(place(s, 'esstisch', -3, 0).ok, true);
  assert.equal(place(s, 'obstschale', -3, 0).ok, true);
  assert.equal(s.home.tops['-3,0'].k, 'obstschale'); assert.equal(s.home.items['-3,0'].k, 'esstisch'); assert.equal(s.stats.tops, 1);
  assert.equal(S.topHeight(s, -3, 0), FURNITURE.esstisch.top);
  assert.equal(place(s, 'kerzenleuchter', -2, 0).ok, true, 'zweite Kachel des Tisches');
  assert.equal(place(s, 'teddy', -3, 0).ok, false, 'die Kachel ist schon belegt');
  assert.equal(place(s, 'stuhl', -3, 0).ok, false, 'ein Stuhl ist keine kleine Deko');
  assert.equal(place(s, 'sofa', 1, 0).ok, true);
  assert.equal(place(s, 'teddy', 1, 0).ok, false, 'aufs Sofa kommt nichts');
  assert.equal(place(s, 'teddy', 4, 2).ok, true, 'auf den Boden wie immer');
  assert.equal(s.home.items['4,2'].k, 'teddy');
  // Baumodus: Vorschau auf dem Tisch, Aufheben zuerst die Deko
  give(s, 'wecker');
  s.home.items['-3,3'] = { k: 'kommode', r: 0 };
  const rb = S.resolveBuild(s, { inside: true, mode: 'place', item: 'wecker', r: 0 }, -3, 3);
  assert.equal(rb.a.t, 'hplace'); assert.equal(rb.lift, FURNITURE.kommode.top); assert.match(rb.label, /auf Kommode stellen/);
  assert.match(S.resolveBuild(s, { inside: true, mode: 'remove' }, -3, 0).label, /Obstschale/);
  assert.match(S.resolveBuild(s, { inside: true, mode: 'place', item: 'wecker', r: 0 }, -3, 0).label, /Obstschale aufheben/, 'belegte Platte: antippen hebt die Deko auf');
  // lackieren trifft, was obenauf steht
  s.inv.farbpinsel = 1;
  assert.equal(act(s, { t: 'hpaint', x: -3, z: 0, c: 2 }).ok, true);
  assert.equal(s.home.tops['-3,0'].c, 2); assert.equal(s.home.items['-3,0'].c, undefined);
  // aufheben: erst die Schale (behält beim Umstellen ihre Farbe), dann der Tisch samt Kerzenleuchter
  const bowls = s.inv.obstschale || 0;
  assert.equal(act(s, { t: 'hpick', x: -3, z: 0 }).ok, true);
  assert.equal(s.home.tops['-3,0'], undefined); assert.equal(s.inv.obstschale, bowls + 1); assert.ok(s.home.items['-3,0']);
  assert.equal(act(s, { t: 'hplace', item: 'obstschale', x: -3, z: 3, r: 0 }).ok, true);
  assert.equal(s.home.tops['-3,3'].c, 2);
  const candles = s.inv.kerzenleuchter || 0;
  assert.equal(act(s, { t: 'hpick', x: -3, z: 0 }).ok, true);
  assert.equal(s.home.items['-3,0'], undefined); assert.equal(s.home.tops['-2,0'], undefined); assert.equal(s.inv.kerzenleuchter, candles + 1);
  // in einem eigenen Zimmer ja, bei den Nachbarn nein
  assert.equal(act(s, { t: 'xroom', op: 'build', id: 'bed' }).ok, true);
  assert.equal(place(s, 'nachttisch', 0, 0, { room: 'bed' }).ok, true);
  assert.equal(place(s, 'wecker', 0, 0, { room: 'bed' }).ok, true);
  assert.equal(s.xrooms.bed.tops['0,0'].k, 'wecker');
  s.nhome = { mira: { wall: 'vanille', floor: 'dielen', items: { '1,1': { k: 'esstisch', r: 0 } }, rugs: {}, walls: {} } };
  assert.equal(place(s, 'teddy', 1, 1, { room: 'mira' }).ok, false);
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'obenauf').test({ stats: { tops: 20 } }));
});

test('Teppiche passen unter Möbel – und Möbel samt Deko auf Teppiche', () => {
  const s = fresh();
  place(s, 'sofa', 0, 0);
  give(s, 'teppich');
  const rb = S.resolveBuild(s, { inside: true, mode: 'place', item: 'teppich', r: 0 }, 0, 0);
  assert.equal(rb.a?.t, 'hplace', 'Teppich aufs Sofa-Feld: hinlegen, nicht das Sofa aufheben'); assert.equal(rb.pick, undefined);
  assert.equal(act(s, rb.a).ok, true);
  assert.equal(s.home.rugs['0,0'].k, 'teppich'); assert.equal(s.home.items['0,0'].k, 'sofa');
  assert.equal(place(s, 'nachttisch', 1, 1).ok, true, 'Möbel auf den Teppich');
  assert.equal(place(s, 'duftkerze', 1, 1).ok, true, 'und Deko obendrauf');
  assert.deepEqual([s.home.rugs['0,0'].k, s.home.items['1,1'].k, s.home.tops['1,1'].k], ['teppich', 'nachttisch', 'duftkerze']);
});

test('Was auf Möbeln steht und was in den Extra-Zimmern steht, zählt mit (Wohnwert, Wohnideen)', () => {
  const s = fresh(), base = homeScore(s).pts ?? homeScore(s);
  place(s, 'esstisch', 0, 0); const one = homeScore(s).pts ?? homeScore(s);
  place(s, 'obstschale', 0, 0); const two = homeScore(s).pts ?? homeScore(s);
  act(s, { t: 'xroom', op: 'build', id: 'bed' }); place(s, 'sofa', 0, 0, { room: 'bed' }); const three = homeScore(s).pts ?? homeScore(s);
  assert.ok(base < one && one < two && two < three, [base, one, two, three].join(' < '));
  assert.equal(E17.stuff(S.roomOf(s)).some(o => o.k === 'obstschale'), true);
});

test('Tapete je Wand: Rückwand, links, rechts einzeln – „alle Wände“ räumt wieder auf', () => {
  const s = fresh(), m = s.money;
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'sterne', side: 'w' }).ok, true);
  assert.equal(s.home.wallW, 'sterne'); assert.equal(s.home.wall, 'vanille'); assert.equal(s.money, m - E17.STYLE17);
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'sterne', side: 'w' }).ok, false, 'hängt dort schon');
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'vanille', side: 'e' }).ok, false, 'rechts ist ohnehin Vanille');
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'rosa', side: 'n' }).ok, true);
  assert.deepEqual([s.home.wall, s.home.wallW, s.home.wallE], ['rosa', 'sterne', 'vanille'], 'die Seitenwände behalten, was sie hatten');
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'rosa', side: 'e' }).ok, true);
  assert.equal(s.home.wallE, undefined, 'gleich wie die Rückwand: kein eigener Eintrag nötig');
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'rosa' }).ok, true, 'alle Wände: auch die Sternenwand wird rosa');
  assert.deepEqual([s.home.wall, s.home.wallW, s.home.wallE], ['rosa', undefined, undefined]);
  assert.equal(act(s, { t: 'style17', room: null, kind: 'wall', id: 'rosa' }).ok, false);
  assert.equal(act(s, { t: 'style17', room: null, kind: 'floor', id: 'moos', side: 'w' }).ok, true, 'beim Boden zählt die Seite nicht');
  assert.equal(s.home.floor, 'moos'); assert.equal(s.home.wallW, undefined);
});

test('Fenster, Vorhänge und Licht: je eigenes Zimmer, kostet Taler, Unsinn wird abgelehnt', () => {
  const s = fresh(), m = s.money;
  assert.equal(act(s, { t: 'look18', room: null, k: 'win', id: 'bogen' }).ok, true);
  assert.equal(act(s, { t: 'look18', room: null, k: 'cur', id: 'gruen' }).ok, true);
  assert.equal(act(s, { t: 'look18', room: null, k: 'light', id: 'rosa' }).ok, true);
  assert.deepEqual([s.home.win, s.home.cur, s.home.light], ['bogen', 'gruen', 'rosa']);
  assert.equal(s.money, m - E.LOOK_PRICE.win - E.LOOK_PRICE.cur - E.LOOK_PRICE.light);
  assert.equal(act(s, { t: 'look18', room: null, k: 'win', id: 'bogen' }).ok, false, 'schon eingebaut');
  assert.equal(act(s, { t: 'look18', room: null, k: 'win', id: '' }).ok, true, 'zurück zum Sprossenfenster');
  assert.equal('win' in s.home, false);
  assert.equal(act(s, { t: 'look18', room: null, k: 'win', id: '' }).ok, false);
  for (const a of [{ k: 'win', id: 'gibtsnicht' }, { k: 'toString', id: '' }, { k: 'win', id: 'bogen', room: 'bed' }, { k: 'win', id: 'bogen', room: 'mira' }, { k: 'light', id: null }, { k: null, id: 'rosa' }, { k: 'win', id: 'bogen', room: '__proto__' }])
    assert.equal(act(s, { t: 'look18', room: null, ...a }).ok, false, JSON.stringify(a));
  act(s, { t: 'xroom', op: 'build', id: 'guest' });
  assert.equal(act(s, { t: 'look18', room: 'guest', k: 'light', id: 'warm' }).ok, true);
  assert.equal(s.xrooms.guest.light, 'warm'); assert.equal(S.roomOf(s, 'guest').st.light, 'warm');
  s.money = 100;
  assert.equal(act(s, { t: 'look18', room: null, k: 'cur', id: 'blau' }).ok, false, 'kostet Taler');
  assert.ok(WINDOWS.length >= 6 && CURTAINS.length >= 9 && LIGHTS.length >= 7);
  for (const c of [...CURTAINS, ...LIGHTS]) assert.ok(c[2] === null || c[2] === 'bunt' || /^[0-9a-f]{6}$/.test(c[2]), c[0]);
});

test('Persönliches: Namen und Lieblingstier eintragen, Stücke bestellen – Eingaben werden gesäubert', () => {
  const s = fresh();
  assert.equal(act(s, { t: 'pers18', op: 'order', item: 'namensmatte' }).ok, false, 'erst Namen eintragen');
  assert.equal(act(s, { t: 'pers18', op: 'set', names: '  Mia <b>&</b> Shawn\n mit einem viel zu langen Namen ', pet: { kind: 'katze', col: 4, name: 'Minka' } }).ok, true);
  assert.equal(s.pers.names.length <= 24, true); assert.equal(/[<>\n]/.test(s.pers.names), false);
  assert.deepEqual(s.pers.pet, { kind: 'katze', col: 4, name: 'Minka' });
  act(s, { t: 'pers18', op: 'set', pet: { kind: 'drache', col: 99, name: 7 } });
  assert.deepEqual([s.pers.pet.kind, s.pers.pet.col, s.pers.pet.name], ['katze', 4, '7'], 'Unbekanntes ändert nichts');
  const m = s.money;
  assert.equal(act(s, { t: 'pers18', op: 'order', item: 'namensmatte' }).ok, true);
  assert.equal(s.inv.namensmatte, 1); assert.equal(s.stats.pers, 1); assert.ok(s.money <= m + 1000 - E.PERS_ITEMS.namensmatte, 'kostet Taler (der Erfolg „Nur für uns“ zahlt 1.000 zurück)');
  assert.equal(act(s, { t: 'pers18', op: 'order', item: 'jahrestagskalender' }).ok, false, 'erst euren Tag eintragen');
  s.couple = { since: '2023-05-14', done: '', party: '' };
  assert.equal(act(s, { t: 'pers18', op: 'order', item: 'jahrestagskalender' }).ok, true);
  assert.equal(act(s, { t: 'pers18', op: 'order', item: 'lieblingstier' }).ok, true);
  for (const item of ['sofa', 'toString', null]) assert.equal(act(s, { t: 'pers18', op: 'order', item }).ok, false);
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'nurwir').test(s));
  for (const k of Object.keys(E.PERS_ITEMS)) assert.equal(FURNITURE[k].rare, 'pers', k);
  for (const [k] of PET_KINDS) for (const c of PET_COLORS) assert.ok(petParts(k, c).length > 5, k);
  assert.deepEqual(PET_KINDS.map(k => k[0]), E.PET_IDS); assert.equal(PET_COLORS.length, E.PET_COLS);
});

test('Laden: neue Felder kommen dazu, nichts wird verteilt; der Begrüßungsbrief kommt einmal', () => {
  const old = S.newFarm('Alt'); delete old.pers; delete old.home.tops; old.money = 555;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(s.pers, { names: '', pet: { kind: 'hund', col: 0, name: '' } }); assert.deepEqual(s.home.tops, {}); assert.equal(s.money, 555);
  const once = JSON.stringify([s.pers, s.home.tops]), mails = s.mail.length;
  S.migrate(s);
  assert.equal(JSON.stringify([s.pers, s.home.tops]), once); assert.equal(s.mail.length, mails);
  s.pers = { names: 5, pet: 'kaputt' }; s.home.tops = [1];
  S.migrate(s);
  assert.equal(s.pers.names, ''); assert.deepEqual(s.home.tops, {});
  assert.equal(E.tick18(s), true); assert.equal(s.mail.at(-1).item, 'kristallvase');
  assert.equal(E.tick18(s), false);
  S.migrate(s);
  assert.equal(E.tick18(s), false, 'auch nach dem Laden nicht noch einmal');
});

test('Vier weitere Zimmer und 48 neue Möbel: Tür, Geschenk, Modell und Icon', () => {
  const s = fresh();
  for (const id of ['library', 'dress', 'play', 'guest']) {
    const R = V.XROOMS[id];
    assert.equal(act(s, { t: 'xroom', op: 'build', id }).ok, true, id);
    assert.equal(s.inv[R.item], 1); assert.ok(FURNITURE[R.gift[0]], R.gift[0]); assert.equal(s.h17.safe[id], s.xrooms[id], 'gegen alte Spielfassungen gesichert');
  }
  for (const id of ['bed', 'kitchen', 'bath', 'garden']) act(s, { t: 'xroom', op: 'build', id });
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'anbau8').test(s));
  const ids = Object.keys(FURN_18);
  assert.equal(ids.length, 48);
  for (const k of ids) { assert.ok(FURNITURE[k], k); assert.ok(existsSync(new URL(`../assets/icons/${k}.webp`, import.meta.url)), k + ' hat ein Icon'); }
  for (const set of ['nord', 'samt']) assert.equal(Object.values(FURNITURE).filter(f => f.set === set).length, 13, set); // 13.: der Läufer aus Inselleben 31
  assert.ok(Object.values(FURNITURE).filter(f => f.buy > 0 && !f.rare && Object.keys(FURN_18).some(k => FURNITURE[k] === f)).length >= 30, 'mindestens 30 neue Möbel im Laden');
});
