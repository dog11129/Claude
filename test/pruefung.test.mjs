// Fehlersuche Ende November: je ein Test pro behobenem Fehler (Haus, Möbelladen, Grill, Briefkasten, Markt, Gelände, Abgleich …)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), X = await import('../src/extras.js'), E7 = await import('../src/extras7.js'), E8 = await import('../src/extras8.js'), E9 = await import('../src/extras9.js'), E14 = await import('../src/extras14.js'), W4 = await import('../src/extras4.js'), U4 = await import('../src/ui-extra4.js');
const { CROPS } = await import('../src/data.js');
const src = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; return s; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const night = s => { s.dayTime = 1; S.tick(s, 0.01, true); };
const G = { me: 'p1', players: { p1: { key: 'host', name: 'Ola' } }, uiAt: { k: '15,15' } };
const T = (name, f) => test(name, f);
// freie Graskachel, auf der man Gelände formen darf
const spot = s => { for (let x = 12; x < 28; x++) for (let z = 8; z < 24; z++) if (E14.terraOk(s, x, z) && E14.terraOk(s, x, z + 1)) return [x, z]; throw new Error('kein freier Platz'); };

// ---------- Erweiterungen 6–10 ----------
T('1 Briefkasten: Geschenk-Briefe vom 1. Tag überleben 30 ungeleerte Tage', () => { const s = fresh(); for (let d = 0; d < 30; d++) { s.dayTime = 1; S.tick(s, 0.01, true); } assert.ok(s.mail.some(m => m.item === 'klippenbank'), 'Klippenbank-Brief ist weg'); assert.ok(s.mail.some(m => m.item === 'blumentisch'), 'Blumentisch-Brief ist weg'); });
T('2 Bauernmarkt: Wunsch Milch/Ei ohne NaN und auslegbar', () => { const s = fresh(); s.day = 14; at(s, 9); s.obj['15,15'] = { k: 'marktstand', r: 0 }; s.inv.milch = 3; assert.ok(E7.marketWishes(14).some(w => w[1] === 'milch')); assert.ok(!/NaN/.test(U4.PANELS_7.market(s, G)), '„NaN Taler“ im Fenster'); assert.ok(E7.marketOk('ei') && E7.marketOk('milch'), 'marketOk(ei/milch) ist false'); assert.ok(S.act(s, { t: 'market', op: 'open', x: 15, z: 15, items: [{ id: 'milch', n: 3 }] }).ok); assert.ok(E7.marketPrice(s, 'milch') > 0); });
T('3 Bauernmarkt: nicht abgeholt → Geld + Rest kommen am nächsten Morgen', () => { const s = fresh(); s.day = 7; at(s, 8.5); s.obj['15,15'] = { k: 'marktstand', r: 0 }; s.inv.apfel = 5; const price = E7.marketPrice(s, 'apfel'); assert.ok(S.act(s, { t: 'market', op: 'open', x: 15, z: 15, items: [{ id: 'apfel', n: 5 }] }).ok); const m0 = s.money; s.dayTime = 1; S.tick(s, 0.01, true); const back = s.mail.filter(m => m.item === 'apfel').reduce((a, m) => a + m.n, 0) + (s.inv.apfel || 0), gained = s.money - m0; assert.equal(gained + back * price, 5 * price, `Geld +${gained}, Äpfel zurück ${back} von 5`); });
T('4 Umzug: auch mit weniger als 5 Kartons gibt es die Belohnung', () => { const s = fresh(); at(s, 10); const hx = 20, hz = 20; s.obj[`${hx},${hz}`] = { k: 'nachbarhaus', r: 0, who: 'pingo' }; s.residents = { pingo: { day: s.day, home: `${hx},${hz}`, f: 30 } }; let left = 3; for (let x = hx - 4; x <= hx + 4; x++) for (let z = hz - 1; z <= hz + 5; z++) { if (Math.hypot(x - hx, z - hz) < 2 || !S.canPlace(s, x, z)) continue; if (left-- > 0) continue; s.obj[`${x},${z}`] = { k: 'zaun', r: 0 }; } E7.movingMorning(s); const n = s.moving.boxes.length; assert.ok(n >= 1 && n < 5, 'weniger als 5 Kartons (Unkraut kann weitere Plätze belegen)'); const m0 = s.money; for (let i = 0; i < n; i++) { assert.ok(S.act(s, { t: 'housing', op: 'pick', i }).ok); assert.ok(S.act(s, { t: 'housing', op: 'drop' }).ok); } assert.equal(s.moving, null, 'Umzug wird nie fertig'); assert.equal(s.money - m0, 2000); });
T('5 Kiefernwald: kein Fundstück im Sitz-Radius der Baumstämme', () => { let n = 0; for (let d = 1; d <= 200; d++) for (const f of E9.findsToday('wald', d)) if (E9.LOGS9.some(([x, z]) => Math.hypot(f.x - x, f.z - z) < 1.6)) n++; assert.equal(n, 0, `${n} Fundstücke in 200 Tagen neben einem Baumstamm`); });
T('6 Moor: im Winter kein „Frosch/Libelle fangen“-Knopf, im Sommer schon', () => { const scan = day => { const s = fresh(); s.moor.open = 1; s.day = day; at(s, 10); let n = 0; for (let x = -12; x <= 12; x += 0.5) for (let z = -909; z <= -891; z += 0.5) { if (S.blocked(s, x, z)) continue; for (let a = 0; a < 8; a++) if (S.resolve(s, { x, z, ry: a * Math.PI / 4 }, 'net')?.a?.op === 'catch') n++; } return n; }; assert.ok(scan(9) > 0, 'Sommer: nichts zu fangen'); assert.equal(scan(23), 0, 'Winter: Fang-Knopf, der immer scheitert'); });

// ---------- Bedienung ----------
T('Möbelladen: Filterknopf überdeckt die Schildchen nicht mehr (kein „undefined“ auf den Karten)', () => {
  const ui = src('ui.js'), a = ui.indexOf('const cats = { sitzen:');
  assert.ok(a > 0 && !/\bchip = \(v, l\)/.test(ui.slice(a, a + 3000)));
});
T('Strandgrill: das Fenster erfährt, an welchem Grill man steht', () => assert.match(src('main.js'), /if \(r\.grill\) G\.grillK = r\.grill;/));
T('Riesengemüse: der Spielername reist bei der Ernte mit', () => assert.match(src('main.js'), /'surf', 'harvest', 'hunt'\]\.includes\(a\.t\)/));

// ---------- Haus & Zimmer ----------
const withFlocke = () => { const s = fresh(); s.obj['5,5'] = { k: 'nachbarhaus', r: 0, who: 'flocke' }; s.residents = { flocke: { day: 1, home: '5,5', f: 200 } }; return s; };
T('Zugezogene ziehen aus: eure Möbel aus ihrem Häuschen kommen zurück', () => {
  const s = withFlocke(); s.inv.herd = 1;
  assert.ok(S.act(s, { t: 'hplace', x: -3, z: -2, item: 'herd', r: 0, room: 'flocke' }).ok);
  s.residents.flocke.leave = s.day; night(s);
  assert.ok(!s.residents.flocke, 'ausgezogen');
  assert.equal(s.inv.herd, 1, 'Herd ist wieder in der Tasche');
});
T('Bett der Zugezogenen: freundliche Absage statt Absturz; eigenes Bett im Dachboden bleibt aufhebbar', () => {
  const s = withFlocke(), o = S.act(s, { t: 'hpick', x: -2, z: -1, room: 'flocke' });
  assert.equal(o.ok, false); assert.match(o.msg, /Flocke/);
  s.money = 1e6; s.up.house = 3; assert.ok(S.act(s, { t: 'xroom', op: 'build', id: 'attic' }).ok); s.inv.einzelbett = 1;
  assert.ok(S.act(s, { t: 'hplace', item: 'einzelbett', x: -2, z: -1, room: 'attic' }).ok);
  assert.ok(S.act(s, { t: 'hpick', x: -2, z: -1, room: 'attic' }).ok);
});
T('Baumhaus: Rückwand für Bilder, Platz vor der Tür bleibt frei', () => {
  const s = fresh(); s.obj['5,5'] = { k: 'baumhaus', r: 0 };
  const R = S.roomOf(s, 'tree'), [, d] = R.size;
  assert.equal(d % 2, 1, 'ungerade Tiefe wie alle Zimmer');
  assert.equal(S.wallRot(s, 0, -(d - 1) / 2, R), 0);
  assert.equal(S.canFurnish(s, 'kommode', 0, (d - 1) / 2, 0, R), false);
});
T('Musterrahmen im Dachboden zeigt ein Muster', () => {
  const s = fresh(); s.money = 1e6; s.up.house = 3; S.act(s, { t: 'xroom', op: 'build', id: 'attic' });
  assert.ok(S.act(s, { t: 'patsave', i: 0, px: '0123456789abcdef'.repeat(16), name: 'a' }).ok); s.inv.musterbild = 1;
  assert.ok(S.act(s, { t: 'hplace', item: 'musterbild', x: -3, z: -2, room: 'attic' }).ok);
  assert.ok(S.act(s, { t: 'hpat', x: -3, z: -2, room: 'attic' }).ok);
  assert.equal(s.xrooms.attic.walls['-3,-2'].p, 0);
});

// ---------- Gelände ----------
T('Hügel & Teich: keine Grabstelle darauf, kein Teich über dem Schatzkreuz, vom Hügel kommt man herunter', () => {
  const s = fresh(); s.money = 1e6; const [x, z] = spot(s);
  s.tmap = { n: 4, spot: x + ',' + z };
  assert.equal(S.act(s, { t: 'terra14', x, z, k: 'w' }).ok, false, 'kein Teich über dem Schatzkreuz');
  s.tmap = { n: 0, spot: null };
  assert.ok(S.act(s, { t: 'terra14', x, z, k: 'h' }).ok);
  assert.equal(E14.terraPass(s, x, z + 1, x, z), false, 'hinauf nur über die Treppe');
  assert.equal(E14.terraPass(s, x, z, x, z + 1), true, 'hinunter geht immer');
  for (let d = 0; d < 30; d++) { night(s); assert.ok(!s.digs.includes(x + ',' + z), 'Grabstelle auf dem Hügel'); }
});
T('Eigener Teich: was hineinfällt, lässt sich vom Ufer aufheben; neu fällt nichts mehr hinein', () => {
  const s = fresh(); s.money = 1e6; const [x, z] = spot(s);
  assert.ok(S.act(s, { t: 'terra14', x, z, k: 'w' }).ok);
  s.ground[x + ',' + z] = { id: 'stein', n: 1 };
  assert.equal(S.resolve(s, { x, z: z + 1, ry: Math.PI, key: 'host' }, 'hand', null)?.a?.t, 'pick');
});

// ---------- Abgleich mit Gästen / Neuladen ----------
T('Würfelglück übersteht Abgleich und Neuladen', () => {
  const s = fresh();
  assert.ok(S.act(s, { t: 'game', op: 'start', k: 'dice', vs: 'npc:lio', name: 'Shawn' }).ok);
  assert.equal(S.migrate(JSON.parse(JSON.stringify(s))).game?.k, 'dice');
});
T('Laden/Abgleich verteilt keine Post, die es beim Gastgeber nicht gibt; das Surfbrett kommt am Morgen', () => {
  const s = fresh(); s.level = 2;
  assert.equal(S.migrate(JSON.parse(JSON.stringify(s))).mail.length, s.mail.length);
  E8.morning8(s);
  assert.ok(s.mail.some(m => m.item === 'surfbrett'));
});
T('Zweite Insel in derselben Sitzung bekommt ihre Tagespost', () => {
  const A = S.migrate(S.newFarm('A')), B = S.migrate(S.newFarm('B'));
  S.tick(A, 0.1, true); S.tick(B, 0.1, true);
  assert.ok(B.mail.some(m => m.item === 'erinnerungsbaum'));
});

// ---------- Erweiterungen 1–5, 11–15 ----------
T('Stempelrallye: alle 10 Stempelstellen sind antippbar', () => {
  const s = fresh(); s.areas = { wald: 1, wiese: 1 };
  Object.assign(s, { weeds: {}, digs: [], ground: {}, shells: {} }); // Zufälliges vor den Pfosten wegräumen
  for (const P of W4.STAMPS) {
    let hit = false;
    for (let a = 0; a < 16 && !hit; a++) for (const d of [0.6, 0.9, 1.2]) for (const to of [null, { x: P[3], z: P[4] }]) { const w = a / 16 * Math.PI * 2; if (S.resolve(s, { x: P[3] + Math.sin(w) * d, z: P[4] + Math.cos(w) * d, ry: w + Math.PI, key: 'host' }, 'hand', to)?.a?.t === 'stamp') hit = true; }
    assert.ok(hit, 'Stempel ' + P[0]);
  }
});
T('Mode-Pokal: ein perfektes Outfit bringt 15 Sterne', () => {
  const s = fresh(), Th = W4.themeOf(s);
  assert.ok(S.act(s, { t: 'fashion', op: 'walk', look: { top: Th.top[0], hat: Th.hat[0], glasses: Th.glasses[0], topColor: Th.col[0], bottomColor: Th.col[1], pat: 'x' } }).ok);
  assert.equal(s.inv.modepokal, 1);
});
T('Zeitung nennt den Camper beim Namen', () => {
  const s = fresh(); s.camper = { id: 'flocke', day: s.day, f: 0 };
  for (let i = 0; i < 20; i++) { s.paper = null; X.migrateX(s); assert.ok(!/undefined/.test(JSON.stringify(s.paper))); }
});
T('Gartenwettbewerb: Sonnenblumen zählen als Blumen', () => {
  const s = fresh(); s.tiles = { '10,10': { w: 0, c: { k: 'sonnenblume', g: CROPS.sonnenblume.grow } } };
  assert.equal(W4.gardenScore(s).flowers, 1);
});
T('Schwebetexte kommen an (Wunschbrunnen)', () => {
  const s = fresh(); s.money = 1000; const [x, z] = spot(s); s.obj[x + ',' + z] = { k: 'wunschbrunnen', r: 0 };
  assert.equal(S.act(s, { t: 'wish13', x, z }).fx[0].txt, '✨');
});
T('Eingaben wie „toString“ oder „constructor“ richten nichts an', () => {
  const s = fresh(); s.money = 1000; s.areas = { wald: 1 };
  for (const a of [{ t: 'claw11', op: 'play', win: 'toString' }, { t: 'wool', op: 'weave', what: 'constructor', color: 'rosa' }, { t: 'bind10', id: 'constructor' }, { t: 'area9', op: 'find', area: 'constructor', i: 0 }, { t: 'area9', op: 'trade', area: 'constructor', id: 'x' }])
    assert.equal(S.act(s, a).ok, false, JSON.stringify(a));
  assert.equal(s.money, 1000);
});
T('Laternenumzug: auch wer nicht gestartet hat, kann ihn zu Ende bringen', () => {
  assert.equal((src('features/fests2.js').match(/s\.parade\.by !== me/g) || []).length, 0);
});

// ---------- Kern ----------
const { STORY, MUSEUM_ALL, RES_SPOTS } = await import('../src/data.js');
const questAt = ev => STORY.findIndex(q => q.ev === ev);
T('Insel-Geschichte: schon Erreichtes zählt, sobald die Quest drankommt (kein Hängenbleiben), auch bei alten Ständen', () => {
  const s = fresh(); s.areas = { wald: 1, wiese: 1, hoehle: 1 };
  s.quest = { i: questAt('expand') - 1, p: 0, done: true };
  assert.ok(S.act(s, { t: 'claim', q: 'story' }).ok);
  assert.ok(s.quest.done, '„Neues Land“ ist sofort geschafft');
  s.quest = { i: questAt('expand_all'), p: 0 };
  assert.ok(S.migrate(JSON.parse(JSON.stringify(s))).quest.done, 'festhängender Stand löst sich beim Laden');
});
T('„Museumsfreunde“ zählt den Gesamtstand, nicht die Summe der Zwischenstände', () => {
  const s = fresh(), give = id => { s.inv[id] = 1; assert.ok(S.act(s, { t: 'donate', id }).ok); };
  MUSEUM_ALL.slice(0, 3).forEach(give); s.quest = { i: questAt('museum'), p: 3 }; MUSEUM_ALL.slice(3, 6).forEach(give);
  assert.ok(!s.quest.done, '6 Stücke reichen nicht für 15');
  MUSEUM_ALL.slice(6, 15).forEach(give);
  assert.ok(s.quest.done); assert.equal(s.quest.p, 15);
});
T('„Gute Nacht“ zählt auch mit echter Uhrzeit – einmal am Tag', () => {
  const s = fresh(); s.quest = { i: questAt('sleep'), p: 0 }; s.real = true; s.dayTime = 0.95;
  assert.equal(S.sleepThrough(s), false); S.sleepThrough(s);
  assert.ok(s.quest.done); assert.equal(s.quest.p, 1); assert.equal(s.day, 1);
});
const moved = () => { // Insel mit umgezogenem Haus
  const s = fresh(); s.money = 1e6; Object.assign(s, { weeds: {}, digs: [], tiles: {}, ground: {}, shells: {} });
  s.trees = { rm: Object.fromEntries(Object.keys(RES_SPOTS).filter(k => RES_SPOTS[k] !== 'rock').map(k => [k, 1])), add: {} };
  let to; for (let x = 8; x <= 22 && !to; x++) for (let z = -10; z <= 10 && !to; z++) if (S.houseFit(s, x, z).ok) to = [x, z];
  return [s, to];
};
T('Hausumzug: Deko am alten Hausplatz übersteht das Neuladen; kein Umzug auf eigenes Wasser', () => {
  const [s, to] = moved(), f = S.houseFit(s, ...to);
  s.terra = {}; for (const [i, j] of f.tiles) s.terra[i + ',' + j] = 'w';
  assert.equal(S.houseFit(s, ...to).ok, false, 'nicht aufs eigene Wasser');
  s.terra = {};
  assert.ok(S.act(s, { t: 'movehouse', x: to[0], z: to[1] }).ok); s.inv.zwerg = 1;
  assert.ok(S.act(s, { t: 'place', x: -9, z: -10, item: 'zwerg' }).ok);
  const raw = JSON.parse(JSON.stringify(s)); S.applyHouse({}); // wie nach einem Neustart: Haus-Tabelle steht am Anfangsplatz
  assert.equal(S.migrate(raw).obj['-9,-10']?.k, 'zwerg');
  S.applyHouse({});
});
T('Nachbarzimmer: eigener Teppich unter dem Bett bleibt aufhebbar, das Bett bleibt', () => {
  const s = fresh(); S.friend(s, 'mira').f = 300; s.inv.herzteppich = 1;
  assert.ok(S.act(s, { t: 'hplace', x: -2, z: -1, item: 'herzteppich', room: 'mira' }).ok);
  assert.ok(S.act(s, { t: 'hpick', x: -2, z: -1, room: 'mira' }).ok); assert.equal(s.inv.herzteppich, 1);
  assert.equal(S.act(s, { t: 'hpick', x: -2, z: -1, room: 'mira' }).ok, false);
});
T('Die Treppe zum Dachboden lässt sich nicht verschenken oder am Tauschstand verlieren', () => {
  const s = fresh(); s.money = 1e6; s.up.house = 3; assert.ok(S.act(s, { t: 'xroom', op: 'build', id: 'attic' }).ok);
  assert.equal(S.act(s, { t: 'gift', id: 'mira', item: 'treppe_hoch' }).ok, false);
  assert.equal(S.act(s, { t: 'stalladd', id: 'treppe_hoch', n: 1, price: 10 }).ok, false);
  assert.equal(s.inv.treppe_hoch, 1);
});
T('Rückkehr aus den Gebieten: an jedem Tor gibt es eine freie Ankunftsstelle', async () => {
  const { AREAS } = await import('../src/areas.js'), s = fresh(), P = [[0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25], [0, 0]];
  for (const A of Object.values(AREAS)) assert.ok([[0, 1.3], [1, 1.3], [-1, 1.3], [0, 2.3]].some(([a, b]) => !P.some(([c, d]) => S.blocked(s, A.gate[0] + a + c, A.gate[1] + b + d))));
  assert.match(src('main.js'), /find\(\(\[a, b\]\) => freeAt\(B\.gate\[0\] \+ a, B\.gate\[1\] \+ b\)\)/);
});
T('Aufgestelltes neben einer Stempelstelle: wer darauf zeigt, bekommt das Aufgestellte – die Stempelstelle bleibt daneben erreichbar', async () => {
  const { STAMPS } = await import('../src/features/stamps.js'), s = fresh(), P = STAMPS.find(p => p[0] === 'dorf'), x = Math.round(P[3]), z = Math.round(P[4]);
  assert.match(S.resolve(s, { x, z: z + 1, ry: Math.PI }, 'hand', { x: P[3], z: P[4] }).label, /Stempel/);
  s.obj[`${x},${z}`] = { k: 'huehnerstall', r: 0, t: 0 }; s.inv.weizen = 2;
  assert.equal(S.resolve(s, { x, z: z + 1, ry: Math.PI }, 'hand', { x, z }).a?.op, 'feed', 'der Stall, nicht der Stempel');
  const side = [[x - 1, z], [x + 1, z], [x, z - 1], [x, z + 1]].find(([a, b]) => Math.hypot(a - P[3], b - P[4]) < 1.2);
  assert.match(S.resolve(s, { x: side[0], z: side[1] + 1, ry: Math.PI }, 'hand', { x: side[0], z: side[1] }).label, /Stempel/, 'vom Nachbarfeld aus geht der Stempel weiter');
});
