// Inselleben 35 „Wie im Original“: Museum zum Durchlaufen, Fangsprüche und Museumswissen, Gespräche mit Auswahl, Streit,
// Fundsachen, der Gestrandete, Müll an der Angel, Fallgruben, Geldbaum, Versteckspiel, Klangfiguren, Wahrsagerin
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { ITEMS, ALBUM, MUSEUM_ALL, RECIPES, NPC_IDS, weekday } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const X = await import('../src/extras.js');
const L = await import('../src/lore35.js');
const M = await import('../src/features/museum35.js');
const E = await import('../src/extras35.js');
const P = await import('../src/features/persona.js');
const { LUCKS } = await import('../src/features/pure15.js');
const { NICKS, TONE, QUESTIONS, TYPE_CHAT, FEUD_CHAT, TRASH_QUIP } = await import('../src/talk35.js');
const { chatLine } = await import('../src/npc.js');
const { sand } = await import('../src/island.js');
const { tidePoolAt } = await import('../src/features/nature2.js');

// die erste gelungene Aktion bringt die Geschenke fürs gesetzte Level – vorab abholen, damit die Taler-Rechnungen stimmen
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = 20; S.act(s, { t: 'title34', k: 'neu' }, 'host'); s.money = 1e5; s.weather = 'sun'; return s; };
const act = (s, a) => S.act(s, a, 'host');
const rnd = Math.random, fix = v => { Math.random = () => v; }, free = () => { Math.random = rnd; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const hearts = (s, id, n) => { S.friend(s, id).f = n * 100; };
const plan = (s, id) => E.talkPlan(s, 'host', id);
const freeTile = s => { for (let x = -20; x < 20; x++) for (let z = -20; z < 20; z++) if (S.canPlace(s, x, z)) return [x, z]; throw new Error('kein freier Fleck'); };

test('Sprüche und Wissen: jedes Tier hat einen Fangspruch, jedes Museumsstück einen Satz vom Professor', () => {
  for (const id of [...ALBUM.fish, ...ALBUM.sea, ...ALBUM.bug]) assert.ok(L.quipOf(id).length >= 3, `Fangspruch für ${id}`);
  for (const id of MUSEUM_ALL) assert.ok(L.factOf(id).length > 10, `Museumswissen für ${id}`);
  for (const id of Object.keys(L.LORE)) assert.ok(ITEMS[id], `${id} gibt es`);
  assert.equal(L.factOf('fx_trex_kopf'), L.FACTS.trex, 'Skelett-Teile erzählen von ihrem Tier');
  assert.equal(L.quipOf('gibtsnicht'), ''); assert.equal(L.factOf('gibtsnicht'), '');
});

test('Museum zum Durchlaufen: jedes Stück hat genau einen Platz, der Saal richtet sich aus den Spenden ein', () => {
  const s = fresh(), all = M.SLOTS.flatMap(q => q.ids);
  assert.deepEqual([...all].sort(), [...MUSEUM_ALL].sort(), 'alle Stücke, keins doppelt');
  const cells = M.SLOTS.map(q => `${q.x},${q.z}`);
  assert.equal(new Set(cells).size, cells.length, 'kein Platz doppelt belegt');
  for (const q of M.SLOTS) { assert.ok(FURNITURE[q.k], q.k); assert.ok(Math.abs(q.x) <= 7 && Math.abs(q.z) <= 16 && q.x !== 0, 'im Saal, die Mitte bleibt frei'); }
  let R = S.roomOf(s, 'museum');
  assert.deepEqual([R.id, R.z0, ...R.size], ['museum', -900, 15, 33]); assert.equal(S.roomIdAt(-900 + 15), 'museum'); assert.equal(S.roomIdAt(-850), 'studio');
  assert.deepEqual(R.items['-6,-11'], { k: 'aquarium', r: 0, mus: 1 }, 'leeres Becken zeigt, was fehlt');
  assert.equal(Object.keys(R.walls).length, 0);
  assert.equal(S.roomOf(s, 'museum').items, S.roomOf(s, 'museum').items, 'gleiche Spenden – gleicher Saal (wird nicht in jedem Bild neu gebaut)');
  s.inv.barsch = 1; const don = act(s, { t: 'donate', id: 'barsch' });
  assert.ok(don.ok && don.msg.includes(L.factOf('barsch')), 'der Professor erzählt zur Spende einen Satz');
  for (const p of ['kopf', 'rumpf', 'schwanz']) s.museum['fx_trex_' + p] = s.day;
  s.museum.kunst_abendhafen = s.day; s.museum.kunst_steinhase = s.day;
  R = S.roomOf(s, 'museum');
  assert.deepEqual(R.items['-6,-11'].a, ['barsch']);
  assert.deepEqual(R.items['-6,7'].a, ['fx_trex_kopf', 'fx_trex_rumpf', 'fx_trex_schwanz'], 'einzelne Knochen liegen auf dem Sockel');
  s.museum.fx_trex_bein = s.day;
  assert.deepEqual(S.roomOf(s, 'museum').items['-6,7'].a, ['skelett_trex'], 'mit allen vier Teilen steht das Skelett');
  assert.equal(S.roomOf(s, 'museum').walls['-6,-16'].k, 'kunst_abendhafen');
  assert.ok(Object.values(S.roomOf(s, 'museum').items).some(o => o.k === 'kunst_steinhase'));
  // nur schauen: niemand räumt im Museum um
  s.inv.hocker = 1;
  assert.equal(act(s, { t: 'hplace', room: 'museum', item: 'hocker', x: 0, z: 0, r: 0 }).ok, false);
  assert.equal(act(s, { t: 'hpick', room: 'museum', x: -6, z: -11 }).ok, false);
  assert.equal(act(s, { t: 'tank', op: 'take', room: 'museum', x: -6, z: -11, i: 0 }).ok, false);
  assert.equal(E.resolveMuseum(M.CURATOR[0], M.CURATOR[1] + 0.8).ui, 'museum', 'beim Professor wird gespendet');
  assert.deepEqual(E.resolveMuseum(-6, -11.2).uid, { x: -6, z: -11 }); assert.equal(E.resolveMuseum(0, 0), null, 'im Gang ist nichts');
});

test('Frage des Tages: drei Antworten, die passende gefällt besonders – einmal am Tag', () => {
  const s = fresh(); hearts(s, 'bruno', 1);
  while (!plan(s, 'bruno')?.ask) s.day++;
  const p = plan(s, 'bruno'), tone = TONE[P.PERSONA.bruno[0]], ans = E.qOf(s, 'bruno')[1], i = ans.findIndex(a => a[1] === tone), f = S.friend(s, 'bruno').f;
  assert.equal(p.choices.length, 3); assert.ok(QUESTIONS.some(q => q[0] === p.text));
  for (const j of [9, 'length', 'constructor']) assert.equal(act(s, { t: 'talk35', op: 'answer', id: 'bruno', i: j }).ok, false);
  assert.ok(act(s, { t: 'talk35', op: 'answer', id: 'bruno', i }).ok);
  assert.equal(S.friend(s, 'bruno').f, f + 12);
  assert.ok(!plan(s, 'bruno').ask, 'heute keine zweite Frage');
  assert.equal(act(s, { t: 'talk35', op: 'answer', id: 'bruno', i }).ok, false);
  const t = fresh(); hearts(t, 'bruno', 1); t.day = s.day;
  assert.ok(act(t, { t: 'talk35', op: 'answer', id: 'bruno', i: (i + 1) % 3 }).ok); assert.equal(S.friend(t, 'bruno').f, 104, 'andere Antworten zählen weniger');
  hearts(s, 'mira', 0); assert.equal(plan(s, 'mira').text, undefined, 'Fremde fragen nicht');
  assert.equal(act(s, { t: 'talk35', op: 'answer', id: 'niemand', i: 0 }).ok, false);
});

test('Spitzname ab fünf Herzen, eigene Floskel ab sieben', () => {
  const s = fresh(); hearts(s, 'kalle', 5);
  const p = plan(s, 'kalle'), names = NICKS[P.PERSONA.kalle[0]];
  assert.match(p.text, /nennen/); assert.equal(E.nickOf(s, 'host', 'kalle'), '');
  assert.ok(act(s, { t: 'talk35', op: 'nick', id: 'kalle', yes: true }).ok);
  assert.ok(names.includes(E.nickOf(s, 'host', 'kalle')));
  assert.equal(E.nickOf(s, 'gast', 'kalle'), '', 'der Spitzname gilt nur für den, der ihn bekommen hat');
  assert.doesNotMatch(plan(s, 'kalle').text || '', /nennen/, 'wird nicht noch einmal gefragt');
  hearts(s, 'lio', 5); assert.ok(act(s, { t: 'talk35', op: 'nick', id: 'lio', yes: false }).ok); assert.equal(E.nickOf(s, 'host', 'lio'), ''); assert.doesNotMatch(plan(s, 'lio').text || '', /nennen/);
  // Floskel
  assert.equal(act(s, { t: 'talk35', op: 'phrase', id: 'kalle', text: 'ahoi' }).ok, false, 'erst ab sieben Herzen');
  hearts(s, 'kalle', 7);
  assert.match(plan(s, 'kalle').text, /Floskel/);
  assert.ok(act(s, { t: 'talk35', op: 'phrase', id: 'kalle', text: '  ahoi<b>! und noch viel mehr Text ' }).ok);
  assert.equal(E.phraseNow(s, 'kalle'), 'ahoib! und noc', 'nur Buchstaben, Ziffern und ein paar Zeichen, höchstens 14');
  assert.equal(P.withPhrase('Hallo.', 'kalle', 'ahoi'), 'Hallo, ahoi.');
  assert.ok(plan(s, 'kalle').extras.some(e => e[1].ui === 'phrase35'), 'später noch änderbar');
  assert.ok(act(s, { t: 'talk35', op: 'phrase', id: 'kalle', text: '' }).ok); assert.equal(E.phraseNow(s, 'kalle'), P.phraseOf('kalle'), 'leer = wieder die alte');
});

test('Angebote im Gespräch: tauschen und abkaufen', () => {
  const s = fresh(); hearts(s, 'wanda', 1);
  s.u35.ask.wanda = s.day; // heute keine Frage – das Angebot kommt durch
  s.u35.req = { id: 'wanda', kind: 'trade', want: 'apfel', give: 'hocker', day: s.day };
  s.inv.apfel = 2;
  assert.equal(plan(s, 'wanda').choices[0][1], null); assert.equal(act(s, { t: 'talk35', op: 'req', id: 'wanda' }).ok, false, 'zwei Äpfel reichen nicht');
  s.inv.apfel = 3;
  assert.ok(act(s, { t: 'talk35', op: 'req', id: 'wanda' }).ok);
  assert.equal(s.inv.apfel || 0, 0); assert.equal(s.inv.hocker, 1); assert.equal(E.reqNow(s, 'wanda'), null);
  assert.equal(act(s, { t: 'talk35', op: 'req', id: 'wanda' }).ok, false);
  s.u35.req = { id: 'wanda', kind: 'buy', day: s.day };
  assert.equal(E.buyOffer(s), null); assert.deepEqual(plan(s, 'wanda').choices, []);
  s.inv.karpfen = 1; s.inv.barsch = 2;
  const o = E.buyOffer(s), m = s.money, best = ITEMS.karpfen.sell >= ITEMS.barsch.sell ? 'karpfen' : 'barsch';
  assert.equal(o.id, best); assert.equal(o.pay, Math.round(ITEMS[best].sell * 1.6 / 10) * 10);
  assert.ok(act(s, { t: 'talk35', op: 'req', id: 'wanda' }).ok); assert.equal(s.money, m + o.pay);
  s.u35.req = { id: 'wanda', kind: 'buy', day: s.day - 1 }; assert.equal(E.reqNow(s, 'wanda'), null, 'gilt nur an seinem Tag');
});

test('Streit und Versöhnung: erst dem einen zuhören, dann dem anderen Bescheid sagen', () => {
  const s = fresh(), m = s.money;
  s.u35.feud = { a: 'mira', b: 'lio', r: 1, day: s.day, told: null };
  assert.match(plan(s, 'mira').text, /gestritten/); assert.equal(plan(s, 'bruno').text, undefined);
  assert.ok(act(s, { t: 'talk35', op: 'feud', id: 'mira' }).ok); assert.equal(s.u35.feud.told, 'mira');
  assert.deepEqual(plan(s, 'mira').choices, []); assert.equal(act(s, { t: 'talk35', op: 'feud', id: 'mira' }).ok, false, 'nicht zweimal beim selben');
  const fm = S.friend(s, 'mira').f;
  assert.ok(act(s, { t: 'talk35', op: 'feud', id: 'lio' }).ok);
  assert.equal(E.feudNow(s), null); assert.equal(s.money, m + 800); assert.equal(S.friend(s, 'mira').f, fm + 20); assert.equal(s.stats.peace, 1);
  s.u35.feud = { a: 'mira', b: 'lio', r: 1, day: s.day - 3, told: null }; assert.equal(E.feudNow(s), null, 'nach drei Tagen vertragen sie sich von selbst');
  const grumble = chatLine('mira', 'lio', { feud: true });
  assert.ok(FEUD_CHAT.some(l => l.replace('{n}', 'Lio') === grumble), 'wer Streit hat, plaudert nicht');
  assert.ok(Object.keys(TYPE_CHAT).length === 8 && Object.values(TYPE_CHAT).every(l => l.length >= 2));
  fix(0.999); try { assert.ok(TYPE_CHAT[P.PERSONA.bruno[0]].some(l => chatLine('bruno', 'mira') === l.replace('{n}', 'Mira')), 'Plaudereien passen zur Persönlichkeit'); } finally { free(); }
});

test('Fundsache: aufheben, herumfragen (mit Hinweis), dem Besitzer zurückbringen', () => {
  const s = fresh(), [x, z] = freeTile(s), m = s.money;
  s.u35.lost = { k: `${x},${z}`, owner: 'pippa', what: 0, day: s.day, held: null };
  assert.equal(S.resolve(s, { x, z: z + 0.9, ry: Math.PI }, 'hand').a?.t, 'lost35');
  assert.equal(act(s, { t: 'lost35', op: 'ask', id: 'pippa' }).ok, false, 'erst aufheben');
  assert.ok(act(s, { t: 'lost35', op: 'take' }).ok); assert.equal(act(s, { t: 'lost35', op: 'take' }).ok, false);
  assert.ok(plan(s, 'kalle').extras.some(e => e[1].t === 'lost35'));
  const r = act(s, { t: 'lost35', op: 'ask', id: 'kalle' });
  assert.ok(r.ok && E.lostNow(s), 'der Falsche gibt nur einen Hinweis');
  assert.ok(act(s, { t: 'lost35', op: 'ask', id: 'pippa' }).ok);
  assert.equal(E.lostNow(s), null); assert.equal(s.money, m + 600); assert.equal(s.stats.found35, 1);
});

test('Der Gestrandete: dreimal wecken, fünf Funkteile suchen, am nächsten Morgen kommt Post', () => {
  const s = fresh();
  s.u35.cast = { day: s.day, k: '20,20', woke: 0, parts: ['21,20', '22,20', '23,20', '24,20', '25,20'], got: [] };
  assert.equal(act(s, { t: 'cast35', op: 'part', i: 0 }).ok, false, 'solange er schläft, weiß niemand von den Teilen');
  for (let i = 0; i < 3; i++) assert.ok(act(s, { t: 'cast35', op: 'talk' }).ok);
  assert.equal(s.u35.cast.woke, 3);
  for (const i of [3, 0, 4, 1, 2]) { assert.ok(act(s, { t: 'cast35', op: 'part', i }).ok); assert.equal(act(s, { t: 'cast35', op: 'part', i }).ok, false); } // in beliebiger Reihenfolge
  assert.deepEqual(JSON.parse(JSON.stringify(s.u35.cast.got)), s.u35.cast.got, 'übersteht Speichern und Laden');
  for (const i of [7, 'length', -1, 1.5]) assert.equal(act(s, { t: 'cast35', op: 'part', i }).ok, false);
  assert.ok(act(s, { t: 'cast35', op: 'talk' }).ok); assert.equal(s.u35.cast.done, s.day); assert.equal(s.stats.rescued, 1);
  const n = s.mail.length; s.day++; fix(0.5); try { E.morning35(s); } finally { free(); }
  assert.equal(s.u35.cast, null);
  const post = s.mail.slice(n).find(q => E.SOUVENIRS.includes(q.item));
  assert.ok(post && FURNITURE[post.item], 'ein Andenken mit der Post');
  // ohne Hilfe zieht er einfach weiter
  s.u35.cast = { day: s.day, k: '20,20', woke: 1, parts: ['21,20'], got: [] }; const n2 = s.mail.length; s.day++; fix(0.5); try { E.morning35(s); } finally { free(); }
  assert.equal(s.u35.cast, null); assert.equal(s.mail.length, n2);
});

test('Fallgrube: vergraben, hineinplumpsen – höchstens sechs', () => {
  const s = fresh(), [x, z] = freeTile(s);
  assert.equal(act(s, { t: 'pit35', op: 'set', x, z }).ok, false, 'ohne Fallgrube in der Tasche');
  s.inv.fallgrube = 9;
  assert.ok(act(s, { t: 'pit35', op: 'set', x, z }).ok); assert.equal(s.inv.fallgrube, 8); assert.equal(s.u35.pit[`${x},${z}`], 'host');
  assert.equal(act(s, { t: 'pit35', op: 'set', x, z }).ok, false, 'nicht zwei an derselben Stelle');
  assert.equal(act(s, { t: 'pit35', op: 'set', x: 0.5, z }).ok, false);
  assert.match(act(s, { t: 'pit35', op: 'fall', x, z }).msg, /eigene/); assert.equal(s.u35.pit[`${x},${z}`], undefined); assert.equal(s.stats.pit, 1);
  assert.equal(act(s, { t: 'pit35', op: 'fall', x, z }).ok, false);
  s.u35.pit[`${x},${z}`] = 'gast'; assert.match(act(s, { t: 'pit35', op: 'fall', x, z }).msg, /reingelegt/);
  for (let i = 0; i < E.PIT_MAX; i++) s.u35.pit[`90,${i}`] = 'host';
  assert.equal(act(s, { t: 'pit35', op: 'set', x, z }).ok, false);
});

test('Geldbaum: an der glitzernden Stelle 1.000 Taler vergraben, nach drei Tagen 3.000 ernten', () => {
  const s = fresh(), [x, z] = freeTile(s), k = `${x},${z}`, m = s.money;
  assert.equal(act(s, { t: 'tree35', op: 'plant' }).ok, false, 'ohne glitzernde Stelle');
  s.u35.glow = { k, day: s.day };
  assert.equal(S.resolve(s, { x, z: z + 0.9, ry: Math.PI }, 'hand').a?.op, 'plant');
  s.money = 500; assert.equal(act(s, { t: 'tree35', op: 'plant' }).ok, false); s.money = m;
  assert.ok(act(s, { t: 'tree35', op: 'plant' }).ok);
  assert.equal(s.money, m - E.TREE_COST); assert.equal(s.u35.glow, null); assert.equal(S.canPlace(s, x, z), false, 'auf dem Spross steht nichts anderes');
  assert.equal(act(s, { t: 'tree35', op: 'shake' }).ok, false, 'noch nicht reif');
  s.day += E.TREE_DAYS; assert.ok(E.treeRipe(s));
  assert.ok(act(s, { t: 'tree35', op: 'shake' }).ok);
  assert.equal(s.money, m - E.TREE_COST + E.TREE_GAIN); assert.equal(s.u35.tree, null); assert.ok(S.canPlace(s, x, z));
});

test('Versteckspiel: drei Nachbarn hinter Bäumen, alle finden bringt 1.500 Taler – einmal am Tag', () => {
  const s = fresh(), m = s.money;
  hearts(s, 'mira', 3); at(s, 10);
  assert.ok(E.hideOk(s, 'mira')); hearts(s, 'bruno', 2); assert.equal(E.hideOk(s, 'bruno'), false, 'erst ab drei Herzen');
  at(s, 20); assert.equal(E.hideOk(s, 'mira'), false, 'nicht abends'); at(s, 10);
  s.weather = 'rain'; assert.equal(E.hideOk(s, 'mira'), false, 'nicht im Regen'); s.weather = 'sun';
  assert.ok(act(s, { t: 'hide35', op: 'start', id: 'mira' }).ok);
  const h = E.hideNow(s), ids = Object.keys(h.spots);
  assert.equal(ids.length, 3); assert.ok(ids.includes('mira') && ids.every(id => NPC_IDS.includes(id)));
  assert.equal(new Set(Object.values(h.spots).map(String)).size, 3, 'jeder hinter einem anderen Baum');
  assert.equal(act(s, { t: 'hide35', op: 'start', id: 'mira' }).ok, false);
  for (const id of ['niemand', 'constructor', '__proto__']) assert.equal(act(s, { t: 'hide35', op: 'find', id }).ok, false);
  for (const id of ids) { assert.ok(act(s, { t: 'hide35', op: 'find', id }).ok); assert.equal(act(s, { t: 'hide35', op: 'find', id }).ok, false); }
  assert.equal(E.hideNow(s), null); assert.equal(s.money, m + E.HIDE_GAIN); assert.equal(E.hideOk(s, 'mira'), false, 'morgen wieder');
  // fünf Minuten echte Zeit, vom Gastgeber gezählt
  s.u35.hide = { day: s.day, left: E.HIDE_SECS, spots: { mira: [0, 0] }, found: [] };
  assert.equal(E.tick35(s, E.HIDE_SECS - 1), false); assert.ok(E.hideNow(s));
  X.tickX(s, 2, true); assert.equal(s.u35.hide, null, 'die Zeit ist um (läuft im Takt des Gastgebers mit)');
});

test('Müll an der Angel (nie bei großen Schatten) und Klangfiguren nach Regentagen', () => {
  const s = fresh();
  fix(0.99);
  try {
    const id = E.trash(s, 2);
    assert.ok(E.TRASH[id] && s.inv[id] === 1 && s.recipes[E.TRASH[id]], 'Müll – und der Bauplan dazu');
    assert.equal(E.trash(s, 5), null, 'eine Flosse ist immer ein Fisch');
    const junk = act(s, { t: 'fish', x: 0, z: 26, size: 2 }); // am Meer, kleiner Schatten
    assert.ok(junk.ok && E.TRASH[junk.caught], 'statt Fisch hängt Müll am Haken');
    assert.ok(!E.TRASH[act(s, { t: 'fish', x: 0, z: 26, size: 6 }).caught]);
    Math.random = () => 0.5; assert.equal(E.trash(s, 2), null);
  } finally { free(); }
  for (const [junk, r] of Object.entries(E.TRASH)) { assert.equal(ITEMS[junk].cat, 'trash'); assert.ok(TRASH_QUIP[junk], 'Spruch zum Müll'); assert.ok(RECIPES[r] && RECIPES[r].in[junk] > 0 && FURNITURE[RECIPES[r].out], r); }
  // Klangfigur: am Morgen nach Regen
  assert.equal(E.figDig(s), null);
  s.u35.wx = 'rain'; s.day++; E.morning35(s);
  assert.equal(s.u35.fig, s.day);
  s.digs = ['3,3', '4,4'];
  assert.match(act(s, { t: 'dig', x: 3, z: 3 }).msg, /Klangfigur/, 'die erste Grabestelle des Tages gibt sie her');
  const fig = E.KLANG.find(k => s.inv[k] === 1);
  assert.ok(fig && FURNITURE[fig].klang); assert.equal(E.figDig(s), null, 'eine am Tag');
  assert.doesNotMatch(act(s, { t: 'dig', x: 4, z: 4 }).msg || '', /Klangfigur/);
  s.u35.wx = 'sun'; s.day++; E.morning35(s); assert.notEqual(s.u35.fig, s.day);
  assert.equal(E.KLANG.length, 8); for (const k of E.KLANG) assert.ok(FURNITURE[k], k);
});

test('Wahrsagerin: freitags drei Karten, eine wird zum Tagesglück', () => {
  const s = fresh(), m = s.money;
  while (weekday(s.day) !== 5) s.day++;
  at(s, 10); assert.equal(E.tellOpen(s), false, 'erst ab zwölf'); at(s, 14); assert.ok(E.tellOpen(s));
  const cards = E.tellCards(s);
  assert.ok(cards.length >= 2 && new Set(cards).size === cards.length && cards.every(k => LUCKS[k]));
  assert.equal(S.resolve(s, { x: E.TELL_AT[0], z: E.TELL_AT[1] + 0.9, ry: Math.PI }, 'hand').ui, 'tell35');
  s.money = 100; assert.equal(act(s, { t: 'tell35', i: 0 }).ok, false); s.money = m;
  for (const i of ['length', 9, -1, null]) assert.equal(act(s, { t: 'tell35', i }).ok, false);
  assert.ok(act(s, { t: 'tell35', i: 1 }).ok);
  assert.deepEqual(s.luck, { day: s.day, k: cards[1] }); assert.equal(s.money, m - E.TELL_PRICE);
  assert.equal(act(s, { t: 'tell35', i: 0 }).ok, false, 'einmal am Tag');
  s.day++; assert.equal(E.tellOpen(s), false);
});

test('Morgen und alte Spielstände: nur das neue Feld, kaputte Werte werden geheilt', () => {
  const s = fresh(); let casts = 0;
  for (let i = 0; i < 300; i++) {
    s.day++; E.morning35(s);
    const c = s.u35.cast; if (!c || c.day !== s.day) continue;
    const all = [c.k, ...c.parts]; casts++;
    assert.equal(new Set(all).size, 1 + E.CAST_PARTS, 'Jonte und die fünf Teile liegen an sechs verschiedenen Stellen');
    for (const k of all) { const [x, z] = k.split(',').map(Number); assert.ok(sand(x, z) && tidePoolAt(x, z) < 0, `${k} ist begehbarer Strand – nicht das Meer, kein Felsbecken`); }
  }
  assert.ok(casts > 3, 'der Gestrandete kommt von selbst vor');
  const u = s.u35;
  assert.ok(u.glow === null || /^-?\d+,-?\d+$/.test(u.glow.k));
  if (u.req) assert.ok(P.PERSONA[u.req.id] && ['trade', 'buy'].includes(u.req.kind));
  if (u.lost) assert.ok(P.PERSONA[u.lost.owner] && S.canPlace(s, ...u.lost.k.split(',').map(Number)));
  const old = S.migrate(S.newFarm('T')); delete old.u35;
  const again = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.ok(again.u35 && again.u35.pit && again.u35.req === null);
  again.u35 = { pit: { quatsch: 1, '3,4': 'host' }, phrase: { bruno: 7 }, cast: { parts: 'x' }, nick: null, hide: { day: 1, spots: {} } };
  E.migrate35(again);
  assert.deepEqual(again.u35.pit, { '3,4': 'host' }); assert.deepEqual(again.u35.phrase, {}); assert.equal(again.u35.cast, null); assert.equal(again.u35.hide, null); assert.deepEqual(again.u35.nick, {});
});
