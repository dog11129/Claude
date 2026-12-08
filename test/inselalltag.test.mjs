// Inselleben 34 „Inselalltag“: Persönlichkeiten und Hobbys, sechs neue Nachbarn, Kunsthändlerin mit Fälschungen, Skelette,
// Kopfschmuck für Nachbarn, Fotos, nächtliche Gefahr, Medizin, Titel, gelernte Reaktionen, hohe Hügel und Bergseen
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { ITEMS, FISH, BUGS, SEA, FOSSILS, SHELLS, MUSEUM, MUSEUM_ALL, EMOTE_LIST, NPC_IDS, VISITOR_IDS, PLACE, weekday } = await import('../src/data.js');
const { FISH34, BUGS34, SEA34, FOSSILS34, HATS34, SKELETONS, skelParts } = await import('../src/items34.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { ART34, ART_REAL, PHOTO34 } = await import('../src/furni-data34.js');
const { ITEM_MODEL_IDS } = await import('../src/itemmodels.js');
const P = await import('../src/features/persona.js');
const E = await import('../src/extras34.js');
const X = await import('../src/extras.js');
const T = await import('../src/features/terra.js');
const { APPLY_TEXT } = await import('../src/features/housing.js');

// die erste gelungene Aktion bringt die Geschenke fürs gesetzte Level – vorab abholen, damit die Taler-Rechnungen stimmen
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = 20; S.act(s, { t: 'title34', k: 'neu' }, 'host'); s.money = 1e6; return s; };
const rnd = Math.random, fix = v => { Math.random = () => v; }, free = () => { Math.random = rnd; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const act = (s, a) => S.act(s, a, 'host');

test('Sammelumfang: 30 Fische, 26 Insekten, 20 Meerestiere, 32 Skelett-Teile – keine doppelten Namen, jedes mit Gegenstand und Modell', () => {
  assert.deepEqual([FISH34.length, BUGS34.length, SEA34.length, FOSSILS34.length], [30, 26, 20, 32]);
  const ids = [...FISH, ...BUGS, ...SEA, ...FOSSILS, ...(SHELLS || [])].map(r => r[0]);
  assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], 'kein Name doppelt');
  for (const id of [...FISH34, ...BUGS34, ...SEA34, ...FOSSILS34].map(r => r[0]).concat(Object.keys(HATS34), 'medizin', 'leiter', 'sprungstab')) {
    assert.ok(ITEMS[id]?.name, `${id} ist ein Gegenstand`);
    assert.ok(ITEM_MODEL_IDS.includes(id), `${id} hat ein Modell`);
  }
  for (const b of BUGS.filter(b => b[9] === 'danger')) assert.equal(b[6], 0, `${b[0]} kommt nicht aus dem gewöhnlichen Kescherfang`);
  assert.deepEqual(BUGS.filter(b => b[9] === 'danger').map(b => b[0]).sort(), ['skorpion', 'vogelspinne']);
});

test('Nachbarn mit Eigenleben: jeder hat Typ, Hobby und Floskel; die Floskel hängt sich an den Satz', () => {
  for (const id of [...NPC_IDS, ...VISITOR_IDS]) {
    if (!P.PERSONA[id]) continue; // reine Besucher ohne Eigenleben
    assert.ok(P.typeOf(id)?.[1]?.length >= 5, `${id}: Typ mit fünf Sätzen`);
    assert.ok(P.HOBBIES[P.hobbyOf(id)], `${id}: Hobby`);
    assert.ok(P.phraseOf(id), `${id}: Floskel`);
    const h = P.hobbyHour(id);
    assert.ok(h >= 10 && h <= 15 && P.hobbyTime(id, h) && P.hobbyTime(id, h + 1.9) && !P.hobbyTime(id, h + 2) && !P.hobbyTime(id, h - 0.1), `${id}: zwei Stunden Hobby am Tag`);
  }
  assert.equal(Object.keys(P.TYPES).length, 8);
  assert.equal(P.withPhrase('Schön hier!', 'bruno'), 'Schön hier, brumm!');
  assert.equal(P.withPhrase('Ohne Satzende', 'bruno'), 'Ohne Satzende');
  assert.equal(P.withPhrase('Hallo.', 'niemand'), 'Hallo.');
});

test('Sechs neue Nachbarn können sich bewerben: Besucherdaten, Bewerbungstext, Persönlichkeit und Foto sind da', () => {
  for (const id of ['rasmus', 'ella', 'fiete', 'nele', 'momo', 'theo']) {
    assert.ok(VISITOR_IDS.includes(id) && X.VISITORS[id]?.name, `${id} ist Besucher`);
    assert.ok(APPLY_TEXT[id], `${id} hat einen Bewerbungstext`);
    assert.ok(P.PERSONA[id] && PHOTO34[id] && FURNITURE['foto_' + id], `${id}: Eigenleben und Foto`);
  }
  assert.deepEqual(VISITOR_IDS.slice(6, 12), ['rasmus', 'ella', 'fiete', 'nele', 'momo', 'theo'], 'hinten angehängt – alte Zimmer bleiben an ihrem Platz (seit Inselleben 37 folgen zwölf weitere)');
});

test('Kunsthändlerin: nur mittwochs und samstags, vier Werke mit mindestens einem echten und einer Fälschung, ein Kauf am Tag', () => {
  const s = fresh();
  for (let d = 1; d <= 70; d++) {
    s.day = d;
    assert.equal(E.artDay(s), [3, 6].includes(weekday(d)), `Tag ${d}`);
    const o = E.artOffer(s);
    assert.equal(new Set(o).size, 4);
    assert.ok(o.some(E.isFake) && !o.every(E.isFake), `Tag ${d}: gemischt`);
    for (const id of o) assert.ok(FURNITURE[id], id);
  }
  s.day = 1; while (!E.artDay(s)) s.day++;
  at(s, 8); assert.equal(act(s, { t: 'art34', i: 0 }).ok, false, 'vor neun ist sie noch nicht da');
  at(s, 12);
  const o = E.artOffer(s), m = s.money;
  assert.ok(act(s, { t: 'art34', i: 0 }).ok);
  assert.equal(s.money, m - E.ART_PRICE); assert.equal(s.inv[o[0]], 1);
  assert.equal(act(s, { t: 'art34', i: 1 }).ok, false, 'nur ein Werk am Tag');
  s.u34.art = 0; s.money = 10;
  assert.equal(act(s, { t: 'art34', i: 1 }).ok, false, 'zu teuer');
  assert.equal(act(s, { t: 'art34', i: 9 }).ok, false);
});

test('Museum: Fälschungen werden abgelehnt, echte Werke kommen in den Kunstflügel', () => {
  const s = fresh();
  assert.deepEqual(MUSEUM.art, ART_REAL); assert.equal(ART34.length, 14);
  for (const id of ART_REAL) assert.ok(MUSEUM_ALL.includes(id) && !MUSEUM_ALL.includes(id + '_f'));
  s.inv.kunst_mohnfeld_f = 1;
  const r = act(s, { t: 'donate', id: 'kunst_mohnfeld_f' });
  assert.equal(r.ok, false); assert.match(r.msg, /Fälschung/); assert.equal(s.inv.kunst_mohnfeld_f, 1, 'die Fälschung bleibt in der Tasche');
  s.inv.kunst_mohnfeld = 1;
  assert.ok(act(s, { t: 'donate', id: 'kunst_mohnfeld' }).ok); assert.ok(s.museum.kunst_mohnfeld);
});

test('Skelette: erst mit allen vier Teilen gibt es das Mini-Skelett und 3.000 Taler – genau einmal', () => {
  const s = fresh();
  assert.equal(Object.keys(SKELETONS).length, 8);
  const parts = skelParts('trex'), m = s.money;
  parts.forEach((p, i) => {
    s.inv[p] = 1; assert.ok(act(s, { t: 'donate', id: p }).ok, p);
    assert.equal(s.inv.skelett_trex || 0, i === 3 ? 1 : 0);
  });
  assert.ok(s.money >= m + 3000); assert.ok(s.u34.skel.trex);
  const before = s.inv.skelett_trex; E.onDonate(s, parts[0], {});
  assert.equal(s.inv.skelett_trex, before);
});

test('Kopfschmuck: ein geschenkter Hut wird getragen; Unbekanntes räumt der Umzug weg', () => {
  const s = fresh();
  s.inv.strohhut = 1;
  const r = act(s, { t: 'gift', id: 'mira', item: 'strohhut' });
  assert.ok(r.ok); assert.equal(E.wearOf(s, 'mira'), 'strohhut');
  s.u34.wear.bruno = 'apfel'; s.u34.emo = ['🙇', '💩']; s.u34.photo = null;
  E.migrate34(s);
  assert.equal(s.u34.wear.bruno, undefined); assert.equal(E.wearOf(s, 'mira'), 'strohhut');
  assert.deepEqual(s.u34.emo, ['🙇']); assert.deepEqual(s.u34.photo, {});
});

test('Foto: bei zehn Herzen kommt es einmal mit der Post', () => {
  const s = fresh();
  S.friend(s, 'bruno').f = 1000;
  const n = s.mail.length;
  E.morning34(s); E.morning34(s);
  const got = s.mail.slice(n).filter(m => m.item === 'foto_bruno');
  assert.equal(got.length, 1);
});

test('Gefahr bei Nacht: Vogelspinne und Skorpion fängt man nur nachts, höchstens vier am Tag', () => {
  const s = fresh();
  at(s, 12); assert.equal(E.dangerNight(s), false);
  assert.equal(act(s, { t: 'danger34', op: 'catch', id: 'vogelspinne' }).ok, false, 'tagsüber nicht');
  at(s, 22); assert.ok(E.dangerNight(s));
  assert.equal(act(s, { t: 'danger34', op: 'catch', id: 'tagpfauenauge' }).ok, false, 'nur die gefährlichen');
  for (let i = 0; i < E.DANGER_MAX; i++) assert.ok(act(s, { t: 'danger34', op: 'catch', id: i % 2 ? 'skorpion' : 'vogelspinne' }).ok);
  assert.equal(E.dangerLeft(s), 0);
  assert.equal(act(s, { t: 'danger34', op: 'catch', id: 'skorpion' }).ok, false);
  assert.equal(s.inv.vogelspinne, 2); assert.ok(s.album.skorpion > 0);
  s.day++; assert.equal(E.dangerLeft(s), E.DANGER_MAX);
  assert.ok(act(s, { t: 'danger34', op: 'faint' }).ok); assert.equal(s.stats.faint, 1);
  for (const sea of ['spring', 'summer', 'autumn', 'winter']) assert.ok(E.dangerKinds(s, sea).length <= 2);
  // was Mitspieler über ihr Tier melden, wird geprüft, bevor es in der Welt landet
  assert.deepEqual(E.dangerSeen(['skorpion', 1.5, -2, 0.3]), ['skorpion', 1.5, -2, 0.3]);
  for (const bad of [0, null, 'skorpion', ['tagpfauenauge', 1, 1, 0], ['skorpion', 1, NaN, 0], ['skorpion', 1, 1], ['skorpion', '1', 1, 0]]) assert.equal(E.dangerSeen(bad), null, JSON.stringify(bad));
  assert.equal(E.dangerCount(s), 0, 'neuer Tag: noch nichts gefangen');
  assert.ok(E.dangerKinds(s, 'summer').length > 0);
});

test('Kranke Nachbarn: ohne Medizin ein Hinweis, mit Medizin gesund – Freundschaft und 500 Taler', () => {
  const s = fresh();
  s.u34.sick = { id: 'bruno', day: s.day };
  assert.equal(E.sickId(s), 'bruno');
  assert.match(act(s, { t: 'talk', id: 'bruno' }).msg, /Medizin/);
  assert.equal(E.sickId(s), 'bruno');
  s.inv.medizin = 1;
  const f = S.friend(s, 'bruno').f, m = s.money;
  assert.match(act(s, { t: 'talk', id: 'bruno' }).msg, /besser/);
  assert.equal(s.inv.medizin || 0, 0); assert.equal(E.sickId(s), null);
  assert.equal(S.friend(s, 'bruno').f, f + 60); assert.equal(s.money, m + 500); assert.equal(s.stats.healed, 1);
  s.day++; assert.equal(E.sickId(s), null, 'am nächsten Tag ist die Krankmeldung vorbei');
});

test('Reaktionen lernen: erst ab drei Herzen, eine nach der anderen; ungelernte fehlen in der Auswahl', () => {
  const s = fresh();
  for (const e of E.LEARN34) { assert.ok(EMOTE_LIST.some(x => x[0] === e), e); assert.equal(E.knowsEmote(s, e), false); }
  assert.ok(E.knowsEmote(s, '👋'));
  fix(0.01);
  try {
    E.onTalk(s, 'mira', {}); assert.deepEqual(s.u34.emo, [], 'zu wenig Freundschaft');
    S.friend(s, 'mira').f = 300;
    for (let i = 0; i < 6; i++) E.onTalk(s, 'mira', {});
    assert.deepEqual(s.u34.emo, E.LEARN34);
    fix(0.9); s.u34.emo = []; E.onTalk(s, 'mira', {}); assert.deepEqual(s.u34.emo, [], 'nicht bei jedem Gespräch');
  } finally { free(); }
});

test('Pass: Titel gibt es erst, wenn sie verdient sind', () => {
  const s = fresh();
  assert.ok(act(s, { t: 'title34', k: 'neu' }).ok); assert.equal(E.titleOf(s, 'host'), 'Inselneuling');
  assert.equal(act(s, { t: 'title34', k: 'legende' }).ok, false);
  assert.equal(act(s, { t: 'title34', k: 'gibtsnicht' }).ok, false);
  s.level = 50; assert.ok(act(s, { t: 'title34', k: 'legende' }).ok); assert.equal(E.titleOf(s, 'host'), 'Legende der Kuschelinsel');
  for (const t of E.TITLES34) assert.equal(typeof t[2](s), 'boolean', t[0]);
});

test('Insel formen: hoher Hügel und Bergsee – Stufe für Stufe über Treppen, mit Leiter überall, Wasser versperrt', () => {
  const s = fresh();
  let x = 0, z = 0;
  out: for (x = -30; x < 30; x++) for (z = -30; z < 30; z++) if ([0, 1, 2, 3].every(i => T.terraOk(s, x + i, z))) break out;
  assert.ok(T.terraOk(s, x, z), 'freie Reihe gefunden');
  const m = s.money;
  for (const [i, k] of [[1, 'h'], [2, 'H'], [3, 'q']]) assert.ok(act(s, { t: 'terra14', x: x + i, z, k }).ok, k);
  assert.equal(s.money, m - T.TERRA_COST.h - T.TERRA_COST.H - T.TERRA_COST.q);
  assert.deepEqual([0, 1, 2, 3].map(i => T.terraY(s, x + i, z)), [0, T.HILL_H, 2 * T.HILL_H, T.HILL_H]);
  assert.equal(T.terraPass(s, x, z, x + 1, z), false, 'vom Boden nicht direkt auf den Hügel');
  assert.equal(T.terraPass(s, x + 1, z, x + 2, z), false, 'vom Hügel nicht direkt auf den hohen Hügel');
  assert.ok(T.terraPass(s, x + 2, z, x + 1, z) && T.terraPass(s, x + 1, z, x, z), 'hinunter geht immer');
  assert.ok(T.terraPass(s, x, z, x + 1, z, true) && T.terraPass(s, x + 1, z, x + 2, z, true), 'mit der Leiter überall');
  assert.ok(T.placeOk14(s, 'holztreppe', x + 1, z), 'Treppe auf dem Hügel');
  assert.equal(T.placeOk14(s, 'holztreppe', x + 2, z), false, 'keine Treppe auf dem hohen Hügel');
  assert.equal(T.placeOk14(s, 'holztreppe', x + 3, z), false, 'nichts in den Bergsee');
  s.obj[`${x + 1},${z}`] = { k: 'holztreppe', r: 1 };
  assert.ok(PLACE.holztreppe.ramp && T.terraPass(s, x + 1, z, x + 2, z), 'über die Treppe hinauf');
  assert.ok(T.terraY(s, x + 1.4, z) > T.HILL_H && T.terraY(s, x + 1.4, z) <= 2 * T.HILL_H);
  delete s.obj[`${x + 1},${z}`];
  assert.ok(T.waterBlocked(s, x + 3, z) && S.blocked(s, x + 3, z), 'der Bergsee versperrt den Weg');
  assert.equal(S.canPlace(s, x + 3, z), false);
  s.terra['99,99'] = 'x'; T.migrateTerra(s);
  assert.equal(s.terra['99,99'], undefined); assert.equal(s.terra[`${x + 2},${z}`], 'H'); assert.equal(s.terra[`${x + 3},${z}`], 'q');
  assert.ok(act(s, { t: 'terra14', x: x + 2, z, k: null }).ok, 'einebnen');
});
