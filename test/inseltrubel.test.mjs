// Inselleben 20 „Inseltrubel“: Tagesereignisse, Treffen der Nachbarn, Treibgut, Rübenbörse (Gerücht, Rekorde, Treuekarte)
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras20.js'), V = await import('../src/extras5.js');
const { ITEMS, NPC_IDS, weekday } = await import('../src/data.js');
const { sand } = await import('../src/island.js');

const GAST = 'u_gast000001';
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e6; return s; };
// Zufall aus, damit Taler-Vergleiche genau stimmen (manche Aktionen bringen sonst gelegentlich einen Glücksfund)
const act = (s, a, who = 'host') => { const r = Math.random; Math.random = () => 0.5; try { return S.act(s, a, who); } finally { Math.random = r; } };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const dayWith = (id, from = 2) => { for (let d = from; d < 5000; d++) if (E.eventOf(d)?.[0] === id) return d; throw new Error('kein Tag mit ' + id); };
const goto = (s, day) => { s.day = day; E.morning20(s); };

test('Laden: neue Felder kommen dazu, nichts wird verteilt; der Begrüßungsbrief kommt einmal', () => {
  const old = S.newFarm('Alt'); delete old.t20; old.money = 333;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(Object.keys(s.t20).sort(), ['loyal', 'rec']); assert.equal(s.money, 333);
  const once = JSON.stringify(s.t20), mails = s.mail.length;
  S.migrate(s);
  assert.equal(JSON.stringify(s.t20), once); assert.equal(s.mail.length, mails);
  s.t20 = { rec: { best: 'x', n: -4 }, loyal: 7, snap: 5, join: [], drift: { list: 'kaputt' } };
  S.migrate(s);
  assert.deepEqual(s.t20.rec, { best: 0, day: 0, n: 0 }); assert.equal(s.t20.snap, undefined); assert.equal(s.t20.drift, undefined);
  assert.equal(E.tick20(s), true);
  const n = s.mail.length;
  assert.equal(E.tick20(s), false); assert.equal(s.mail.length, n);
});

test('Tagesereignis: steht je Tag fest, an den meisten Tagen ist etwas los, jedes kommt dran – Festtage bleiben frei', () => {
  const seen = {}; let n = 0;
  for (let d = 1; d <= 400; d++) { const e = E.eventOf(d); assert.equal(E.eventOf(d), e); if (e) { n++; seen[e[0]] = 1; assert.equal(S.festOf(d), null, 'Tag ' + d); } }
  assert.equal(Object.keys(seen).length, E.EVENTS.length, 'jedes Ereignis kommt vor'); assert.ok(n > 220 && n < 320, n + ' von 400 Tagen');
  assert.equal(E.eventOf(1), null, 'der erste Tag bleibt ruhig');
  for (const e of E.EVENTS) { assert.ok(e[6] >= 500, e[0]); if (e[4]) assert.ok(e[5] > 0 && e[4].length); else assert.ok(e[7][0] < e[7][1] && e[7][0] >= 7 && e[7][1] <= 21, e[0] + ': tagsüber, wenn die Nachbarn wach sind'); }
});

test('Aufgabe des Tages: zählt, was heute dazukommt; die Belohnung gibt es genau einmal', () => {
  const s = fresh();
  s.stats.fish = 40;
  goto(s, dayWith('angel'));
  assert.deepEqual(E.progress(s), { n: 0, max: 8 }, 'was vorher gefangen wurde, zählt nicht');
  assert.equal(act(s, { t: 'event20', op: 'claim' }).ok, false, 'noch nicht geschafft');
  s.stats.fish += 5;
  assert.equal(E.progress(s).n, 5); assert.equal(E.eventDone(s), false);
  s.stats.fish += 9;
  assert.equal(E.progress(s).n, 8, 'mehr als das Ziel wird nicht angezeigt'); assert.equal(E.eventDone(s), true);
  const m = s.money;
  assert.equal(act(s, { t: 'event20', op: 'claim' }).ok, true);
  assert.ok(s.money >= m + 1500 && s.money < m + 1500 + 5000); assert.equal(E.eventPaid(s), true);
  assert.equal(act(s, { t: 'event20', op: 'claim' }).ok, false, 'nur einmal');
  // zwei Zähler zusammen (Erntetag: Feld und Bäume); am Tag ohne Ereignis gibt es nichts abzuholen
  goto(s, dayWith('ernte'));
  s.stats.harvested += 7; s.stats.fruit = (s.stats.fruit || 0) + 8;
  assert.equal(E.eventDone(s), true);
  let quiet = 2; while (E.eventOf(quiet)) quiet++;
  goto(s, quiet);
  assert.equal(E.progress(s), null); assert.equal(act(s, { t: 'event20', op: 'claim' }).ok, false);
  for (const a of [{ op: 'klauen' }, { op: null }, {}]) assert.equal(act(s, { t: 'event20', ...a }).ok, false);
});

test('Treffen: zur Uhrzeit stehen die Nachbarn im Kreis; wer dazukommt, macht einmal mit – zu zweit mit Herzpunkten', () => {
  for (const id of ['musik', 'picknick']) {
    const s = fresh(), Ev = E.EVENTS.find(e => e[0] === id), [h0, h1, cx, cz] = Ev[7];
    goto(s, dayWith(id));
    at(s, h0 - 1);
    assert.equal(E.gatherSpot(s, 'mira'), null, 'vorher folgen sie ihrem Tagesplan'); assert.equal(E.gatherNow(s), null);
    assert.equal(act(s, { t: 'event20', op: 'join' }).ok, false, 'noch nicht');
    at(s, h0 + 0.5);
    const spots = NPC_IDS.map(n => E.gatherSpot(s, n));
    for (const p of spots) { assert.ok(Math.abs(Math.hypot(p.x - cx, p.z - cz) - 1.9) < 0.01); assert.equal(S.blocked(s, p.x, p.z), false, `${id}: Nachbar steht frei bei ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); }
    assert.equal(new Set(spots.map(p => p.x.toFixed(2) + p.z.toFixed(2))).size, NPC_IDS.length, 'niemand steht auf dem anderen');
    assert.equal(S.blocked(s, cx, cz + 2.4), false, 'man kommt zum Treffpunkt');
    s.weeds = {}; delete s.pet14; // zufälliges Unkraut oder der Hase genau davor kämen zuerst dran (dann zupft man eben erst)
    const r = S.resolve(s, { x: cx, z: cz + 2.4, ry: Math.PI }, 'hand');
    assert.deepEqual(r.a, { t: 'event20', op: 'join' }, r.label);
    const love = s.love?.pts || 0;
    assert.equal(act(s, r.a).ok, true); assert.equal(E.eventDone(s), true);
    assert.equal(act(s, r.a).ok, false, 'einmal am Tag');
    assert.equal((s.love?.pts || 0), love, 'allein gibt es noch keine Herzpunkte');
    assert.equal(act(s, r.a, GAST).ok, true);
    assert.ok((s.love?.pts || 0) > love, 'zu zweit schon');
    assert.match(S.resolve(s, { x: cx, z: cz + 2.4, ry: Math.PI }, 'hand').label, /schön, dass du da warst/);
    assert.equal(act(s, { t: 'event20', op: 'claim' }).ok, true);
    at(s, h1 + 0.2);
    assert.equal(E.gatherSpot(s, 'mira'), null, 'danach gehen alle wieder ihrer Wege');
  }
});

test('Treibgut: jeden Morgen Kisten am Strand (am Strandtag doppelt so viele) – öffnen bringt etwas, aber nur einmal', () => {
  const s = fresh();
  let quiet = 2; while (E.eventOf(quiet)?.[0] === 'strand') quiet++;
  goto(s, quiet);
  const D = s.t20.drift;
  assert.equal(D.list.length, E.DRIFT_N);
  for (const [x, z] of D.list) { assert.ok(sand(x, z), 'liegt im Sand'); assert.equal(S.blocked(s, x, z), false, 'ist erreichbar'); }
  const [x, z] = D.list[0];
  const r = S.resolve(s, { x, z: z + 1, ry: Math.PI }, 'hand', { x, z });
  assert.deepEqual(r.a, { t: 'drift20', i: 0 }, r.label);
  // liegt dort schon etwas anderes, geht das vor – die Kiste bleibt für danach
  s.shells[`${x},${z}`] = 'herzmuschel';
  assert.notEqual(S.resolve(s, { x, z: z + 1, ry: Math.PI }, 'hand', { x, z }).a?.t, 'drift20');
  delete s.shells[`${x},${z}`];
  const before = JSON.stringify([s.money, s.pinv.host]);
  assert.equal(act(s, r.a).ok, true);
  assert.notEqual(JSON.stringify([s.money, s.pinv.host]), before, 'es war etwas drin');
  assert.equal(act(s, r.a).ok, false, 'leer'); assert.equal(E.driftAt(s, x, z), -1);
  for (const i of [-1, 99, 1.5, 'x', null]) assert.equal(act(s, { t: 'drift20', i }).ok, false, String(i));
  goto(s, dayWith('strand'));
  assert.equal(s.t20.drift.list.length, E.DRIFT_N * 2); assert.deepEqual(s.t20.drift.got, {});
  // jede Art von Fund gibt es wirklich
  for (let k = 0; k < 400; k++) { const t = fresh(); goto(t, quiet); const o = S.act(t, { t: 'drift20', i: 0 }, 'host'); assert.equal(o.ok, true); for (const id of Object.keys(t.pinv.host || {})) assert.ok(ITEMS[id], id); }
});

test('Rübenbörse: Gerücht zum Kurs (vier von fünf stimmen), Rekord beim Verkauf, Treuekarte, faule Rüben in den Kompost', () => {
  const s = fresh();
  let mon = 2; while (weekday(mon) !== 1) mon++;
  s.day = mon - 1; at(s, 8); // Sonntag
  assert.equal(E.rumor(s), null, 'sonntags gibt es noch keinen Kurs');
  s.turnip = { day: s.day, buy: 100, p: [80, 76, 72, 68, 140, 420, 160, 60, 50, 45, 40, 38] };
  // Treuekarte: an vier Sonntagen kaufen – beim vierten legt Hoppel 20 Rüben obendrauf
  for (let w = 0; w < 4; w++) {
    s.day = mon - 1 + w * 7; at(s, 8); s.turnip.day = s.day;
    const have = s.inv.ruebe || 0;
    assert.equal(act(s, { t: 'buyTurnip', n: 10 }).ok, true, 'Woche ' + w);
    assert.equal((s.inv.ruebe || 0) - have, w === 3 ? 10 + E.LOYAL_GIFT : 10);
    assert.equal(act(s, { t: 'buyTurnip', n: 10 }).ok, true); // am selben Sonntag zählt es nur einmal
  }
  assert.equal(s.t20.loyal.n, 4);
  // Gerücht: der Kurs hebt am Mittwochnachmittag ab – an den meisten Tagen sagt das Gerücht genau das
  let truth = 0, lies = 0;
  for (let w = 0; w < 40; w++) { s.day = mon + w * 7; at(s, 8); const R = E.rumor(s); assert.ok(R.who && R.text); if (/Mittwochnachmittag richtig abhebt/.test(R.text)) truth++; else lies++; assert.equal(E.rumor(s).text, R.text, 'steht fest je Tag'); }
  assert.ok(truth > lies * 2 && lies > 0, `${truth} wahr, ${lies} falsch`);
  s.day = mon + 5; at(s, 15);
  assert.match(E.rumor(s).text, /Letzte Gelegenheit/);
  // Rekord: bester Preis je Rübe
  s.day = mon + 2; at(s, 15); // Mittwochnachmittag: 420
  assert.equal(S.turnipPrice(s), 420);
  const n = s.inv.ruebe;
  assert.equal(act(s, { t: 'sell', id: 'ruebe', n: 10 }).ok, true);
  assert.deepEqual([s.t20.rec.best, s.t20.rec.day, s.t20.rec.n], [420, s.day, 10]);
  s.day = mon + 3; at(s, 8); // Donnerstag: 160 – kein neuer Rekord
  act(s, { t: 'sell', id: 'ruebe', n: 5 });
  assert.deepEqual([s.t20.rec.best, s.t20.rec.n], [420, 15]); assert.equal(s.inv.ruebe, n - 15);
  // faule Rüben taugen als Kompost
  assert.equal(V.COMPOST_IN('faule_ruebe'), true); assert.ok(ITEMS.faule_ruebe);
});

test('Inselklatsch: die Nachbarn reden über das, was gerade los ist', () => {
  const s = fresh();
  goto(s, dayWith('musik'));
  const all = new Set();
  for (let i = 0; i < 200; i++) { const g = E.gossip(s); assert.equal(typeof g, 'string'); all.add(g); }
  assert.ok([...all].some(g => /Straßenmusik/.test(g)), [...all].join(' | '));
  assert.ok([...all].some(g => /angespült/.test(g)), 'Treibgut ist ein Thema');
  for (const [d, text] of Object.entries(E.WEEKLY)) { assert.ok(+d >= 0 && +d <= 6); assert.ok(text.length > 5); }
});
