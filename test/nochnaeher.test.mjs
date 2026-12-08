// Inselleben 36 „Noch näher dran“: Fossilien bestimmen, Heimatfrucht, Ausstellungsraum, Museumstag, Federfest, Erntefest,
// Irrgarten, bastelnde Nachbarn, Briefe, Besuch, Einladung, Wiedersehen, Floh und Kescher-Streich, wandernde Floskeln,
// Sternzeichen-Leuchten, Zauberstab, Glücksfarbe, Wasserflächen
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const D = await import('../src/data.js');
const { ITEMS, FRUITS, FOSSILS, RECIPES, DIY_IDS, FESTS, PAVE, PLACE } = D;
const { FURNITURE } = await import('../src/furni-data.js');
const E = await import('../src/extras36.js');
const E35 = await import('../src/extras35.js');
const X = await import('../src/extras.js');
const T = await import('../src/talk36.js');
const { setClock15 } = await import('../src/features/advent.js');
const { exhibitAt } = await import('../src/features/museum35.js');
const { isFake } = await import('../src/furni-data34.js');

// die erste gelungene Aktion bringt Geschenke fürs gesetzte Level und den Tag – vorab abholen, damit die Taler-Rechnungen stimmen
const fresh = day => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = 20; if (day) s.day = day; S.act(s, { t: 'title34', k: 'neu' }, 'host'); s.money = 1e5; s.weather = 'sun'; return s; };
const GAST = 'u_gast01';
const act = (s, a, w = 'host') => S.act(s, a, w);
const rnd = Math.random, fix = v => { Math.random = () => v; }, free = () => { Math.random = rnd; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const hearts = (s, id, n) => { S.friend(s, id).f = n * 100; };
const plan = (s, id) => E35.talkPlan(s, 'host', id);
const DAY = { federn: 2, irrgarten: 7, museumstag: 12, ernte: 17 };

test('Vier kleine Festtage: stehen im Kalender, stören aber weder Tagesereignis noch die großen Feste', () => {
  for (const [k, d] of Object.entries(DAY)) { assert.ok(FESTS[k].soft, k); assert.equal(S.softFestOf(d), k); assert.equal(S.festOf(d), null, 'festOf kennt sie nicht'); assert.equal(S.softFestOf(d + 28), k, 'jedes Jahr wieder'); }
  const big = Object.keys(FESTS).filter(k => !FESTS[k].soft);
  for (let d = 1; d <= 28; d++) if (S.festOf(d)) { assert.ok(big.includes(S.festOf(d))); assert.equal(S.softFestOf(d), null, 'kein Tag doppelt'); }
});

test('Fossilien: ausgegraben sind sie unbestimmt, erst der Professor sagt, was es ist', () => {
  const s = fresh(); s.digs = ['3,3', '4,4'];
  assert.equal(act(s, { t: 'identify' }).ok, false, 'nichts zu bestimmen');
  for (const [x, z] of [[3, 3], [4, 4]]) assert.equal(act(s, { t: 'dig', x, z }).caught, 'fossil_roh');
  assert.equal(s.inv.fossil_roh, 2); assert.ok(!FOSSILS.some(f => s.inv[f[0]]));
  const r = act(s, { t: 'identify' });
  assert.ok(r.ok && /Bestimmt/.test(r.msg) && r.newAlbum); assert.equal(s.inv.fossil_roh || 0, 0);
  assert.equal(FOSSILS.reduce((n, f) => n + (s.inv[f[0]] || 0), 0), 2, 'aus zwei Brocken werden zwei Fossilien');
  assert.ok(FOSSILS.some(f => s.album[f[0]]), 'jetzt stehen sie im Sammelbuch');
});

test('Heimatfrucht: fremdes Obst bringt das Anderthalbfache, am Heimatbaum hängt selten eine perfekte Frucht', () => {
  const s = fresh(), n = E.nativeOf(s), other = FRUITS.find(f => f !== n);
  assert.ok(FRUITS.includes(n)); assert.equal(S.migrate(JSON.parse(JSON.stringify(s))).u36.native, n, 'bleibt beim Laden dieselbe');
  assert.equal(E.fruitFactor(s, n), 1); assert.equal(E.fruitFactor(s, other), 1.5); assert.equal(E.fruitFactor(s, 'weizen'), 1);
  assert.equal(S.price(s, other) / S.price(s, n), (ITEMS[other].sell * 1.5) / ITEMS[n].sell);
  fix(0.01); try { assert.equal(E.perfect(s, n), 'perfektfrucht'); assert.equal(E.perfect(s, other), null); } finally { free(); }
  fix(0.5); try { assert.equal(E.perfect(s, n), null); } finally { free(); }
  assert.ok(ITEMS.perfektfrucht.sell >= 2000);
});

test('Ausstellungsraum: im Museum mieten, dann selbst einrichten', () => {
  const s = fresh(), R = S.roomOf(s, 'museum');
  assert.equal(exhibitAt(...E.GAL_AT), null, 'die Treppe steht auf einem freien Feld'); assert.ok(!R.items[E.GAL_AT.join(',')]);
  assert.equal(E.resolveRoom(s, R, E.GAL_AT[0], E.GAL_AT[1] + 0.8).a.t, 'gal36');
  s.inv.hocker = 2;
  assert.equal(act(s, { t: 'hplace', room: 'galerie', item: 'hocker', x: 0, z: 0, r: 0 }).ok, false, 'noch nicht gemietet');
  s.money = 100; assert.equal(act(s, { t: 'gal36' }).ok, false); s.money = 1e5;
  assert.ok(act(s, { t: 'gal36' }).ok); assert.equal(s.money, 1e5 - E.GAL_PRICE); assert.equal(act(s, { t: 'gal36' }).ok, false);
  assert.equal(E.resolveRoom(s, R, E.GAL_AT[0], E.GAL_AT[1] + 0.8).go, 'xroom:galerie');
  assert.ok(act(s, { t: 'hplace', room: 'galerie', item: 'hocker', x: 0, z: 0, r: 0 }).ok);
  const again = S.migrate(JSON.parse(JSON.stringify(s)));
  assert.equal(S.roomOf(again, 'galerie').items['0,0'].k, 'hocker', 'übersteht Speichern und Laden'); assert.ok(again.h17.safe.galerie, 'auch in der Sicherung der Anbauten');
});

test('Museumstag: drei Stempel in den Hallen, dann die Karte dem Professor zeigen', () => {
  const s = fresh(DAY.museumstag), R = S.roomOf(s, 'museum'), m = s.money;
  s.day--; assert.equal(act(s, { t: 'stamp36', i: 0 }).ok, false, 'nur am Museumstag'); s.day++;
  for (const p of E.STAMP_AT) assert.equal(exhibitAt(...p), null);
  assert.equal(act(s, { t: 'stamp36', op: 'prize' }).ok, false);
  E.STAMP_AT.forEach(([x, z], i) => { assert.equal(E.resolveRoom(s, R, x + 0.5, z).a.i, i); assert.ok(act(s, { t: 'stamp36', i }).ok); assert.equal(act(s, { t: 'stamp36', i }).ok, false); });
  for (const i of [3, -1, 'length', 0.5]) assert.equal(act(s, { t: 'stamp36', i }).ok, false);
  assert.equal(E.resolveRoom(s, R, 2, 14.5).a.op, 'prize');
  assert.ok(act(s, { t: 'stamp36', op: 'prize' }).ok); assert.equal(s.money, m + E.STAMP_GAIN); assert.equal(s.inv.mus_sockel, 1);
  assert.equal(act(s, { t: 'stamp36', op: 'prize' }).ok, false, 'einmal am Tag');
  assert.deepEqual(E.stampsOf(s, GAST), [], 'jede:r sammelt für sich');
});

test('Federfest: zwölf Federn schweben, gefangen wird mit dem Kescher, Rosalie tauscht', () => {
  const s = fresh(DAY.federn); E.morning36(s);
  const fe = E.feathers(s), ks = Object.keys(fe);
  assert.equal(ks.length, 12); assert.ok(ks.every(k => T.FEATHERS.includes(fe[k]) && S.canPlace(s, ...k.split(',').map(Number))));
  const [x, z] = ks[0].split(',').map(Number), id = fe[ks[0]], me = { x, z: z + 0.9, ry: Math.PI };
  assert.equal(S.resolve(s, me, 'net').a?.t, 'feather36'); assert.equal(S.resolve(s, me, 'hand').a, undefined, 'ohne Kescher tanzt sie davon');
  assert.equal(act(s, { t: 'feather36', x: x + 30, z }).ok, false);
  assert.ok(act(s, { t: 'feather36', x, z }).ok); assert.equal(s.inv[id], 1); assert.equal(Object.keys(E.feathers(s)).length, 12, 'eine neue schwebt herab');
  assert.equal(act(s, { t: 'feather36', x, z }).ok, false);
  s.inv.feder_rot = 3; s.inv.feder_gold = 1; s.inv.feder_blau = 2;
  assert.equal(S.resolve(s, { x: E.FEST_AT[0], z: E.FEST_AT[1] + 0.9, ry: Math.PI }, 'hand').ui, 'fest36');
  assert.ok(act(s, { t: 'fest36', id: 'feder_rot' }).ok); assert.equal(s.inv.federlampe, 1); assert.equal(s.inv.feder_rot || 0, 0);
  assert.ok(act(s, { t: 'fest36', id: 'feder_gold' }).ok); assert.equal(s.inv.festtrommel, 1);
  assert.equal(act(s, { t: 'fest36', id: 'feder_blau' }).ok, false, 'zwei reichen nicht'); assert.equal(act(s, { t: 'fest36', id: 'constructor' }).ok, false);
  for (const [f, [n, out]] of Object.entries(T.FEATHER_TRADE)) assert.ok(ITEMS[f] && n > 0 && FURNITURE[out]);
  s.day++; E.morning36(s); assert.deepEqual(E.feathers(s), {}); assert.equal(act(s, { t: 'fest36', id: 'feder_blau' }).ok, false, 'nur am Festtag');
});

test('Erntefest: vier Gerichte für Koch Bertram, dann gibt es die Festtafel', () => {
  const s = fresh(DAY.ernte), m = s.money;
  for (const [, , need] of T.DISHES) for (const id of Object.keys(need)) assert.ok(ITEMS[id], id);
  assert.match(act(s, { t: 'ernte36', i: 0 }).msg, /fehlt/);
  T.DISHES.forEach(([, , need], i) => { for (const [id, n] of Object.entries(need)) s.inv[id] = n; assert.ok(act(s, { t: 'ernte36', i }).ok); assert.equal(act(s, { t: 'ernte36', i }).ok, false); });
  assert.equal(s.money, m + 600 * T.DISHES.length); assert.equal(s.inv.festtafel, 1); assert.deepEqual(E.ernteDone(s), [0, 1, 2, 3]);
  for (const i of [4, 'length', -1]) assert.equal(act(s, { t: 'ernte36', i }).ok, false);
  s.day++; assert.equal(act(s, { t: 'ernte36', i: 0 }).ok, false);
});

test('Irrgarten: jeden Festtag neu, jede Zelle ist erreichbar, in der Mitte wartet die Truhe', () => {
  const s = fresh(DAY.irrgarten), R = S.roomOf(s, 'irrgarten'), wall = k => R.items[k]?.k === 'irr_hecke';
  assert.deepEqual([R.id, ...R.size], ['irrgarten', 15, 15]); assert.equal(S.roomOf(s, 'irrgarten').items, R.items, 'wird nicht in jedem Bild neu gebaut');
  assert.ok(!wall('0,7') && !wall('0,6') && R.items['0,0'].k === 'piratentruhe');
  const seen = new Set(['0,6']), todo = [[0, 6]];
  while (todo.length) { const [x, z] = todo.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${z + dz}`; if (Math.abs(x + dx) <= 7 && Math.abs(z + dz) <= 7 && !wall(k) && !seen.has(k)) { seen.add(k); todo.push([x + dx, z + dz]); } } }
  for (let x = -6; x <= 6; x += 2) for (let z = -6; z <= 6; z += 2) assert.ok(seen.has(`${x},${z}`), `Zelle ${x},${z} ist erreichbar`);
  for (let i = -7; i <= 7; i++) if (i) assert.ok(wall(`${i},7`) && wall(`7,${i}`) && wall(`-7,${i}`) && wall(`${i},-7`), 'rundherum dicht');
  const keys = Object.keys(R.items); s.day++; assert.deepEqual(Object.keys(S.roomOf(s, 'irrgarten').items), keys, 'bleibt über Mitternacht stehen'); s.day--;
  const other = fresh(DAY.irrgarten + 28); assert.notDeepEqual(Object.keys(S.roomOf(other, 'irrgarten').items), keys, 'nächstes Jahr anders');
  s.inv.hocker = 1; assert.equal(act(s, { t: 'hplace', room: 'irrgarten', item: 'hocker', x: 0, z: 6, r: 0 }).ok, false, 'hier räumt niemand um');
  assert.equal(S.resolve(s, { x: E.FEST_AT[0], z: E.FEST_AT[1] + 0.9, ry: Math.PI }, 'hand').go, 'xroom:irrgarten');
  assert.equal(E.resolveRoom(s, R, 0, 1.2).a.t, 'maze36'); assert.equal(E.resolveRoom(s, R, 4, 4).a, undefined);
  const m = s.money;
  assert.ok(act(s, { t: 'maze36' }).ok); assert.equal(s.money, m + E.MAZE_GAIN); assert.equal(s.inv.heckenfigur, 1);
  assert.equal(act(s, { t: 'maze36' }).ok, false, 'die Truhe ist leer'); s.day++; assert.equal(act(s, { t: 'maze36' }).ok, false, 'nur am Irrgartentag');
});

test('Bastelnde Nachbarn: jeden Tag werkelt jemand und verschenkt einen Bauplan', () => {
  const s = fresh(); E.morning36(s);
  const c = E.craftNow(s), n = Object.keys(s.recipes).length;
  assert.ok(c && D.NPC_IDS.includes(c.id)); s.u35.ask[c.id] = s.day;
  assert.ok(T.CRAFT_SAY.includes(plan(s, c.id).text));
  assert.equal(act(s, { t: 'craft36', id: 'niemand' }).ok, false);
  assert.ok(act(s, { t: 'craft36', id: c.id }).ok); assert.equal(Object.keys(s.recipes).length, n + 1, 'ein neuer Bauplan');
  assert.equal(act(s, { t: 'craft36', id: c.id }).ok, false, 'einmal am Tag'); assert.ok(!T.CRAFT_SAY.includes(plan(s, c.id)?.text));
  assert.ok(act(s, { t: 'craft36', id: c.id }, GAST).ok, 'auch der zweite Mensch bekommt einen');
});

test('Briefe an Nachbarn: mit Geschenk, die Antwort kommt am nächsten Morgen', () => {
  const s = fresh(); hearts(s, 'mira', 1);
  assert.equal(act(s, { t: 'letter36', id: 'mira', text: 'Hallo' }).ok, false, 'erst ab zwei Herzen'); hearts(s, 'mira', 3); hearts(s, 'lio', 3);
  assert.ok(plan(s, 'mira').extras.some(e => e[1].ui === 'letter36'));
  s.inv.apfel = 2;
  assert.equal(act(s, { t: 'letter36', id: 'mira', gift: 'gibtsnicht' }).ok, false); assert.equal(act(s, { t: 'letter36', id: 'mira', gift: 'kirsche' }).ok, false, 'nichts davon in der Tasche');
  const f = S.friend(s, 'mira').f;
  assert.ok(act(s, { t: 'letter36', id: 'mira', text: ' Liebe <b>Grüße</b> & bis bald! ', gift: 'apfel' }).ok); assert.equal(s.inv.apfel, 1); assert.equal(S.friend(s, 'mira').f, f + 25);
  assert.equal(s.u36.reply[0].text, 'Liebe bGrüßeb  bis bald!');
  assert.equal(act(s, { t: 'letter36', id: 'mira' }).ok, false, 'einer am Tag je Nachbar'); assert.ok(!plan(s, 'mira').extras.some(e => e[1].ui === 'letter36'));
  assert.ok(act(s, { t: 'letter36', id: 'lio' }).ok);
  const n = s.mail.length; s.day++; fix(0.9); try { E.morning36(s); } finally { free(); }
  const post = s.mail.slice(n);
  assert.equal(post.length, 2); assert.ok(post[0].from === 'mira' && E35.SOUVENIRS.includes(post[0].item) && /Grüße/.test(post[0].text)); assert.ok(post[1].from === 'lio' && !post[1].item);
  assert.deepEqual(s.u36.reply, []); assert.ok(act(s, { t: 'letter36', id: 'mira' }).ok, 'am neuen Tag wieder');
});

test('Besuch zu Hause und Einladung zum Tee', () => {
  const s = fresh(); at(s, 12);
  s.u36.visit = { id: 'bruno', day: s.day, done: {}, gift: 0 };
  const [x, z] = E.visitAt(s), R = S.roomOf(s);
  assert.ok(!R.items[`${x},${z}`] && Math.abs(x) <= (R.size[0] - 1) / 2);
  assert.equal(E.resolveRoom(s, R, x, z + 0.8).a.t, 'visit36'); assert.equal(E.resolveRoom(s, R, x + 3, z - 2), null);
  const f = S.friend(s, 'bruno').f, n = E.nativeOf(s), have = s.inv[n] || 0;
  assert.match(act(s, { t: 'visit36' }).msg, /Klopf/); assert.equal(S.friend(s, 'bruno').f, f + 20); assert.equal(s.inv[n], have + 3, 'er bringt Obst mit');
  assert.doesNotMatch(act(s, { t: 'visit36' }).msg, /Klopf/); assert.equal(s.inv[n], have + 3);
  at(s, 19); assert.equal(E.visitNow(s), null, 'abends ist er wieder weg'); assert.equal(act(s, { t: 'visit36' }).ok, false);
  // Einladung
  s.u36.inv = { id: 'pippa', day: s.day, done: {} }; s.u35.ask.pippa = s.day;
  assert.equal(plan(s, 'pippa').text, T.INVITE_SAY);
  assert.equal(act(s, { t: 'invite36', id: 'bruno' }).ok, false);
  const m = s.money; assert.ok(act(s, { t: 'invite36', id: 'pippa' }).ok); assert.equal(s.money, m + 300); assert.equal(act(s, { t: 'invite36', id: 'pippa' }).ok, false);
  assert.notEqual(plan(s, 'pippa')?.text, T.INVITE_SAY);
});

test('Wiedersehen: nach drei Tagen Pause freuen sich die Nachbarn (ohne Nachteil)', () => {
  const s = fresh(); let now = Date.UTC(2026, 5, 1); // Juni: kein Adventskalender, der Post schickt
  setClock15(() => new Date(now));
  try {
    assert.equal(E.tick36(s), false); assert.equal(s.u36.last, now, 'beim ersten Mal wird nur die Uhr gemerkt');
    now += 2 * 86400e3; assert.equal(E.tick36(s), false); assert.equal(E.backNow(s), null, 'zwei Tage sind noch keine Pause');
    now += 30e3; assert.equal(E.tick36(s), false);
    const n = s.mail.length; now += 4 * 86400e3;
    assert.equal(E.tick36(s), true); assert.equal(E.backNow(s).n, 4); assert.equal(s.mail.length, n + 1); assert.match(s.mail[n].title, /Willkommen zurück/);
    const s2 = fresh(); now -= 9 * 86400e3; E.tick36(s2); now += 9 * 86400e3; X.tickX(s2, 0.1, true); assert.equal(E.backNow(s2)?.n, 9, 'läuft im Takt des Gastgebers mit');
    s.u35.ask.kalle = s.day;
    assert.match(plan(s, 'kalle').text, /4 Tage/);
    assert.ok(act(s, { t: 'back36', id: 'kalle' }).ok); assert.equal(act(s, { t: 'back36', id: 'kalle' }).ok, false);
    assert.doesNotMatch(plan(s, 'kalle')?.text || '', /Tage/); assert.match(plan(s, 'mira').text, /4 Tage/, 'die anderen erzählen es auch noch');
    s.day++; assert.equal(E.backNow(s), null, 'nur am Tag der Rückkehr');
  } finally { setClock15(null); }
});

test('Kescher beim Nachbarn: Floh fangen – oder ein harmloser Streich', () => {
  const s = fresh();
  s.u36.flea = { id: 'lio', day: s.day }; s.u35.ask.lio = s.day;
  assert.equal(plan(s, 'lio').text, T.FLEA_SAY);
  const f = S.friend(s, 'lio').f;
  assert.match(act(s, { t: 'net36', id: 'lio' }).msg, /Floh|Rettung/); assert.equal(s.inv.floh, 1); assert.equal(E.fleaNow(s), null); assert.equal(S.friend(s, 'lio').f, f + 15);
  const lines = [0, 1, 2, 3].map(() => act(s, { t: 'net36', id: 'lio' }).msg);
  lines.forEach((l, i) => assert.ok(T.BONK[Math.min(2, i)].some(b => l.includes(b)), `Stufe ${i}: ${l}`));
  assert.equal(S.friend(s, 'lio').f, f + 15, 'der Streich kostet nichts');
  for (const id of ['niemand', 'constructor', 7]) assert.equal(act(s, { t: 'net36', id }).ok, false);
  s.day++; fix(0.9); try { E.morning36(s); } finally { free(); } // 0.9: heute hat niemand einen Floh
  const next = act(s, { t: 'net36', id: 'lio' }).msg; assert.ok(T.BONK[0].some(b => next.includes(b)), 'am nächsten Tag ist alles vergessen');
});

test('Floskeln und Spitznamen sprechen sich herum', () => {
  const s = fresh();
  s.u35.phrase.kalle = 'ahoi';
  const n = s.mail.length; fix(0.05); try { E.morning36(s); } finally { free(); }
  const got = Object.entries(s.u35.phrase).filter(([id, t]) => id !== 'kalle' && t === 'ahoi');
  assert.equal(got.length, 1, 'genau ein Nachbar schnappt sie auf'); assert.ok(s.mail.slice(n).some(m => m.from === got[0][0] && /ahoi/.test(m.title)));
  // Spitzname: wer schon einen hat, bekommt ihn von manchen anderen wieder angeboten
  s.u35.nick.host = { kalle: 'Sonnenschein' }; s.u36.craft = null; s.u36.flea = null; s.u36.inv = null;
  const offers = D.NPC_IDS.filter(id => id !== 'kalle').map(id => { hearts(s, id, 5); s.u35.ask[id] = s.day; return plan(s, id)?.text || ''; });
  assert.ok(offers.some(t => /„Sonnenschein“/.test(t)), 'jemand übernimmt den Spitznamen'); assert.ok(offers.some(t => /nennen/.test(t) && !/Sonnenschein/.test(t)), 'andere haben einen eigenen');
});

test('Sternzeichen: zwölf Zeichen im Jahr, Splitter und Bauplan nach einer Sternschnuppen-Nacht', () => {
  const seen = new Set(); for (let d = 1; d <= 28; d++) seen.add(E.zodiacOf(d)[0]);
  assert.equal(seen.size, 12); assert.equal(E.zodiacOf(1)[0], E.zodiacOf(29)[0]);
  for (const [id] of T.ZODIAC) { const r = RECIPES['f_zeichen_' + id]; assert.deepEqual(r.in, { zeichensplitter: 1, sternsplitter: 2 }); assert.ok(r.star && !DIY_IDS.includes('f_zeichen_' + id), 'kommt nicht aus der Flaschenpost'); assert.ok(FURNITURE['zeichen_' + id].glow); }
  const s = fresh(); s.wishes = 2; s.dayTime = 0.9999; const n = s.mail.length;
  S.tick(s, 1, true);
  const k = 'f_zeichen_' + E.zodiacOf(s.day)[0];
  assert.equal(s.inv.zeichensplitter, 1); assert.equal(s.recipes[k], s.day); assert.ok(s.mail.slice(n).some(m => /Sternbild/.test(m.title)));
  s.inv.sternsplitter = 2;
  assert.ok(act(s, { t: 'craft', id: k }).ok); assert.equal(s.inv['zeichen_' + E.zodiacOf(s.day)[0]], 1);
  s.dayTime = 0.9999; S.tick(s, 1, true); assert.equal(s.inv.zeichensplitter || 0, 0, 'ohne Sternschnuppen kein Splitter');
});

test('Zauberstab: aus drei Sternsplittern, ohne Bauplan', () => {
  const s = fresh(); s.inv.sternsplitter = 3;
  assert.ok(act(s, { t: 'craft', id: 'r_zauberstab' }).ok); assert.equal(s.inv.zauberstab, 1); assert.equal(s.inv.sternsplitter || 0, 0);
});

test('Glücksfarbe: Fenja nennt sie, wer sie trägt, bekommt einen Glücksgroschen', () => {
  assert.deepEqual(['#ff0000', '#ff8800', '#ffe000', '#33cc55', '#4a8fe8', '#ff8fab', '#ffffff', '#222222', 'quatsch'].map(T.hueClass), [0, 1, 2, 3, 4, 5, -1, -1, -1]);
  const s = fresh(); while (D.weekday(s.day) !== 5) s.day++;
  at(s, 14); assert.equal(E.luckyColor(s), -1);
  const r = act(s, { t: 'tell35', i: 0 }), c = E.luckyColor(s), m = s.money;
  assert.ok(r.ok && c >= 0 && c < 6 && r.msg.includes(T.LUCKY[c]));
  assert.equal(act(s, { t: 'lucky36', c: (c + 1) % 6 }).ok, false, 'falsche Farbe');
  assert.ok(act(s, { t: 'lucky36', c }).ok); assert.equal(s.money, m + 500); assert.equal(act(s, { t: 'lucky36', c }).ok, false, 'einmal am Tag');
  assert.ok(act(s, { t: 'lucky36', c }, GAST).ok, 'jede:r für sich');
  s.day++; assert.equal(E.luckyColor(s), -1);
});

test('Wasserfläche und Grashügel sind wieder weg: alte Stände werden aufgeräumt und erstattet; Spuk nur an Fälschungen', () => {
  const s = fresh();
  let spot = null; for (let x = -10; x < 10 && !spot; x++) for (let z = 4; z < 16 && !spot; z++) if (S.canPlace(s, x, z) && S.canPlace(s, x + 1, z)) spot = [x, z];
  assert.ok(!PAVE.wasser && !PLACE.grashuegel && !ITEMS.grashuegel);
  assert.ok(!act(s, { t: 'pave', x: spot[0], z: spot[1], k: 'wasser' }).ok);
  // ein Stand aus der Fassung davor: Wasserweg, Hügel aufgestellt, in der Tasche und in der Kiste
  const money = s.money, k = spot.join(','), k2 = (spot[0] + 1) + ',' + spot[1];
  s.paths[k] = 'wasser'; s.paths['0,9'] = 'stein'; s.obj[k2] = { k: 'grashuegel', r: 0 }; s.pinv.host.grashuegel = 2; s.box.grashuegel = 1; s.pinv.host.holz = 5;
  s.ground['3,9'] = { id: 'grashuegel', n: 1 }; s.mail.push({ kind: 'note', from: 'rosi', title: 'Für euch', text: 'Ein Hügel!', item: 'grashuegel', n: 1, day: s.day });
  const t = S.migrate(JSON.parse(JSON.stringify(s)));
  assert.ok(!t.paths[k] && t.paths['0,9'] === 'stein' && !t.obj[k2] && !t.pinv.host.grashuegel && !t.box.grashuegel);
  assert.equal(t.money, money + 6 * 400); assert.equal(t.pinv.host.holz, 5); assert.ok(!t.ground['3,9'] && t.mail.at(-1).item === null && t.mail.at(-1).text === 'Ein Hügel!');
  assert.equal(S.migrate(JSON.parse(JSON.stringify(t))).money, t.money); // zweimal laden erstattet nicht doppelt
  assert.ok(isFake('kunst_steinhase_f') && !isFake('kunst_steinhase'));
});

test('Alte Spielstände: nur das neue Feld, kaputte Werte werden geheilt', () => {
  const old = S.migrate(S.newFarm('T')); delete old.u36;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.ok(s.u36 && FRUITS.includes(s.u36.native) && Array.isArray(s.u36.reply));
  s.u36 = { native: 'quatsch', stamp: { host: 7, gast: { day: 1, got: [0] } }, reply: [{ id: 'niemand' }, { id: 'mira', to: 'host' }, 5], fe: { day: 1 }, ernte: { done: 'x' }, craft: 3, visit: { id: 'mira' }, inv: [], back: { told: null }, maze: 'x', last: null, bonk: null };
  E.migrate36(s);
  assert.ok(FRUITS.includes(s.u36.native)); assert.deepEqual(s.u36.stamp, { gast: { day: 1, got: [0] } }); assert.equal(s.u36.reply.length, 1);
  for (const k of ['fe', 'ernte', 'craft', 'visit', 'inv', 'back']) assert.equal(s.u36[k], null, k);
  assert.equal(s.u36.maze, 0); assert.equal(s.u36.last, 0); assert.deepEqual(s.u36.bonk, {});
  for (let i = 0; i < 60; i++) { s.day++; E.morning36(s); }
  assert.ok(s.u36.craft && s.u36.reply.length === 0);
});
