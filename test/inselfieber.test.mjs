// Inselleben 39 „Inselfieber“: Tagesware, Geschenkpapier, Tagesstempel, Wespen, Bescherung, Zierkugeln, Sammler mit Modellen,
// Otter, Raumklang, Nachbarhaus umsetzen, Fotofilter – und alte Spielstände bleiben heil
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { ITEMS, RECIPES, DIY_IDS, FISH, BUGS, SEA, ALBUM, NPC_IDS, weekday } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { FURN39 } = await import('../src/furni-data39.js');
const E = await import('../src/extras39.js');
const E35 = await import('../src/extras35.js');
const X = await import('../src/extras.js');
const T = await import('../src/talk39.js');
const { setClock15 } = await import('../src/features/advent.js');
const { filterPixels } = await import('../src/client/fun17.js').catch(() => ({})); // braucht audio.js – läuft auch ohne Browser

const fresh = day => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = 20; if (day) s.day = day; S.act(s, { t: 'title34', k: 'neu' }, 'host'); s.money = 1e5; s.weather = 'sun'; return s; };
const GAST = 'u_gast01';
const act = (s, a, w = 'host') => S.act(s, a, w);
const rnd = Math.random, fix = v => { Math.random = () => v; }, free = () => { Math.random = rnd; };
const dayOf = wd => { let d = 2; while (weekday(d) !== wd) d++; return d; };
const WINTER = 22, LICHTER = 26; // Winter = Tage 22–28, Lichterfest am 5. Wintertag

test('Tagesware: jeden Tag ein gebasteltes oder gekochtes Stück, das im Laden das Doppelte bringt – und nur dieses', () => {
  const s = fresh(), hot = E.hotOf(s);
  assert.ok(hot && ITEMS[hot].sell > 0 && Object.values(RECIPES).some(r => r.out === hot));
  s.day += 1; const other = E.hotOf(s); s.day -= 1;
  const p = S.price(s, hot); s.day += 400; // an einem Tag, an dem etwas anderes dran ist
  while (E.hotOf(s) === hot) s.day++;
  assert.equal(p, S.price(s, hot) * 2);
  assert.ok(other); assert.equal(E.hotFactor(s, 'apfel'), 1);
  assert.ok(new Set(Array.from({ length: 60 }, (_, i) => E.hotOf({ day: i + 1 }))).size > 8, 'wechselt wirklich');
});

test('Geschenkpapier: liegt ein Bogen in der Tasche, wird eingepackt – mehr Freundschaft, der Bogen ist weg', () => {
  const a = fresh(), b = fresh(), id = NPC_IDS[0];
  for (const s of [a, b]) s.pinv.host.holz = 2;
  b.pinv.host.geschenkpapier = 1;
  assert.ok(act(a, { t: 'gift', id, item: 'holz' }).ok); const r = act(b, { t: 'gift', id, item: 'holz' });
  assert.ok(r.ok && /eingepackt/.test(r.msg)); assert.ok(S.friend(b, id).f > S.friend(a, id).f); assert.ok(!b.pinv.host.geschenkpapier);
  assert.ok(ITEMS.geschenkpapier.buy > 0);
});

test('Tagesstempel: einmal am echten Tag, in Folge wächst der Bonus bis Tag 7, eine Lücke fängt neu an', () => {
  const s = fresh(), DAYMS = 864e5, t0 = Date.UTC(2026, 5, 10, 12);
  try {
    setClock15(() => new Date(t0));
    assert.ok(E.stampOf(s, 'host').open);
    let m = s.money; assert.ok(act(s, { t: 'stamp39' }).ok); assert.equal(s.money - m, E.stampPay(1)); assert.ok(!act(s, { t: 'stamp39' }).ok, 'nur einmal am Tag');
    assert.ok(act(s, { t: 'stamp39' }, GAST).ok, 'jede:r für sich');
    for (let d = 1; d < 7; d++) { setClock15(() => new Date(t0 + d * DAYMS)); m = s.money; const r = act(s, { t: 'stamp39' }); assert.ok(r.ok); assert.equal(s.money - m, E.stampPay(d + 1)); if (d === 6) assert.ok(r.learned || /Bauplan/.test(r.msg)); }
    assert.equal(E.stampOf(s, 'host').n, 7); assert.equal(E.stampPay(30), E.stampPay(7));
    setClock15(() => new Date(t0 + 9 * DAYMS)); assert.equal(E.stampOf(s, 'host').n, 0); assert.ok(act(s, { t: 'stamp39' }).ok); assert.equal(s.u39.stamp.host.n, 1);
  } finally { setClock15(null); }
});

test('Wespen: nach dem Schütteln jagen sie den Schüttler – fangen, ins Haus flüchten oder gestochen werden; Medizin heilt', () => {
  const s = fresh(); let k = null;
  for (let x = -20; x < 20 && !k; x++) for (let z = -20; z < 20 && !k; z++) if (S.resAt(s, `${x},${z}`) === 'tree') k = [x, z];
  s.fruit[k.join(',')] = s.day + 3; // ein Baum ohne reifes Obst: da kann ein Nest drin hängen
  try { fix(0.01); const r = act(s, { t: 'shake', x: k[0], z: k[1] }); assert.ok(r.ok && r.wasp); } finally { free(); }
  assert.ok(E.waspOf(s, 'host') > s.time); assert.ok(!E.waspOf(s, GAST));
  assert.ok(!act(s, { t: 'wasp39', op: 'catch' }, GAST).ok, 'nur wer gejagt wird');
  assert.ok(act(s, { t: 'wasp39', op: 'catch' }).ok); assert.equal(s.pinv.host.wespe, 1); assert.ok(!E.waspOf(s, 'host')); assert.ok(!E.stung(s, 'host'));
  s.u39.wasp.host = s.time + 5; assert.ok(act(s, { t: 'wasp39', op: 'flee' }).ok); assert.ok(!E.stung(s, 'host'));
  s.u39.wasp.host = s.time + 5; assert.ok(act(s, { t: 'wasp39', op: 'sting' }).ok); assert.ok(E.stung(s, 'host'));
  assert.match(E35.talkPlan(s, 'host', NPC_IDS[0]).text, /Wespen|Auge|erwischt/);
  assert.ok(!act(s, { t: 'heal39' }).ok, 'ohne Medizin nicht'); s.pinv.host.medizin = 1; assert.ok(act(s, { t: 'heal39' }).ok); assert.ok(!E.stung(s, 'host') && !s.pinv.host.medizin);
  // meldet sich der Spieler nicht mehr, sticht die Wespe von selbst; über Nacht ist alles gut
  s.u39.wasp[GAST] = s.time - 10; assert.ok(E.tick39(s)); assert.ok(E.stung(s, GAST)); E.morning39(s); s.day++; assert.ok(!E.stung(s, GAST));
});

test('Bescherung am Lichterfest: jede:n einmal beschenken, am Ende gibt es den Geschenkeberg', () => {
  const s = fresh(LICHTER); assert.equal(S.festOf(s.day), 'lichter');
  const all = E35.everyone(s); assert.equal(E.wichtelLeft(s).length, all.length);
  assert.match(E35.talkPlan(s, 'host', all[0]).choices[0][0], /Wichtelgeschenk/);
  const m = s.money;
  all.forEach((id, i) => { const r = act(s, { t: 'wichtel39', id }, i % 2 ? GAST : 'host'); assert.ok(r.ok && r.taleSay); assert.ok(!act(s, { t: 'wichtel39', id }).ok); });
  assert.equal(E.wichtelLeft(s).length, 0); assert.equal(s.money, m + 3000);
  assert.equal((s.pinv.host.wichtelberg || 0) + (s.pinv[GAST]?.wichtelberg || 0), 1);
  const t = fresh(LICHTER - 1); assert.ok(!act(t, { t: 'wichtel39', id: all[0] }).ok, 'nur am Fest'); assert.ok(!act(s, { t: 'wichtel39', id: 'constructor' }).ok);
});

test('Zierkugeln: nur im Winter, höchstens acht am Tag – und der Winterschmuck braucht keinen Bauplan', () => {
  const w = fresh(WINTER), su = fresh(10);
  try { fix(0.1); let n = 0; for (let i = 0; i < 30; i++) if (E.kugel(w)) n++; assert.equal(n, T.KUGEL_MAX); assert.ok(!E.kugel(su)); } finally { free(); }
  for (const id of ['kugelkranz', 'leuchtstern', 'kugelbaum', 'kugelgirlande']) { assert.ok(RECIPES['f_' + id].gem && RECIPES['f_' + id].in.zierkugel > 0); assert.ok(!DIY_IDS.includes('f_' + id)); }
});

test('Sammler: dienstags Insekten, donnerstags Fische – 1,5-facher Preis, Modell aus drei gleichen Tieren kommt per Post', () => {
  const s = fresh(dayOf(2)); assert.equal(E.colOf(s), 'bug'); assert.equal(E.colOf(fresh(dayOf(4))), 'fish'); assert.equal(E.colOf(fresh(dayOf(1))), null);
  const [b1, b2] = ALBUM.bug, f1 = ALBUM.fish[0];
  Object.assign(s.pinv.host, { [b1]: 4, [b2]: 1, [f1]: 2 });
  assert.equal(E.colPay(s, b1), Math.max(10, Math.round(S.price(s, b1) * 1.5)));
  assert.ok(!act(s, { t: 'col39', op: 'model', id: f1 }).ok, 'der Insektenfreund nimmt keine Fische'); assert.ok(!act(s, { t: 'col39', op: 'model', id: b2 }).ok, 'drei gleiche');
  assert.ok(act(s, { t: 'col39', op: 'model', id: b1 }).ok); assert.equal(s.pinv.host[b1], 1); assert.ok(!act(s, { t: 'col39', op: 'model', id: b1 }).ok, 'eins je Besuch');
  const m = s.money, want = E.colTotal(s); assert.ok(want > 0);
  assert.ok(act(s, { t: 'col39', op: 'sell' }).ok); assert.equal(s.money, m + want); assert.ok(!s.pinv.host[b1] && !s.pinv.host[b2]); assert.equal(s.pinv.host[f1], 2, 'Fische bleiben');
  assert.ok(!act(s, { t: 'col39', op: 'sell' }).ok);
  const n = s.mail.length; E.morning39(s); assert.equal(s.mail.length, n + 1); assert.equal(s.mail.at(-1).item, 'modell_' + b1); assert.equal(s.u39.orders.length, 0);
  // jedes Tier hat sein Modell: Möbel zum Hinstellen, nicht im Laden
  for (const [id] of [...FISH, ...BUGS, ...SEA]) { const f = FURNITURE['modell_' + id]; assert.ok(f && f.model39 === id && f.excl && !f.buy && ITEMS['modell_' + id].furn); }
  assert.ok(E.resolve39(s, { x: E.COL_AT[0], z: E.COL_AT[1] - 0.8, ry: 0 })?.ui === 'col39'); assert.equal(E.resolve39(fresh(dayOf(1)), { x: E.COL_AT[0], z: E.COL_AT[1] - 0.8, ry: 0 }), null);
});

test('Otter: taucht bei einer Muschel auf, tauscht sie gegen Perlmutt und nacheinander alle Meerjungfrau-Baupläne', () => {
  const s = fresh(), shell = E.OTTER_WANTS[0]; assert.ok(shell && E.MEER_IDS.length === 8);
  for (const id of E.MEER_IDS) { assert.ok(RECIPES['f_' + id].otter && !DIY_IDS.includes('f_' + id), 'Bauplan nur vom Otter'); for (const k of Object.keys(FURN39[id].craft)) assert.ok(ITEMS[k], k); }
  const out = {};
  try { fix(0.1); E.otterMaybe(s, 'karpfen', out, { x: 1, z: 2 }); assert.ok(!out.otter); E.otterMaybe(s, shell, out, { x: 1, z: 2 }); } finally { free(); }
  assert.ok(out.otter && E.otterNow(s).x === 1);
  assert.ok(!act(s, { t: 'otter39', op: 'give', id: shell }).ok, 'ohne Muschel kein Tausch'); s.pinv.host[shell] = 9;
  assert.ok(!act(s, { t: 'otter39', op: 'give', id: 'holz' }).ok);
  const r = act(s, { t: 'otter39', op: 'give', id: shell }); assert.ok(r.ok && r.taleSay && r.learned === 'f_' + E.MEER_IDS[0]); assert.equal(s.pinv.host.perlmutt, 2); assert.equal(s.pinv.host[shell], 8);
  assert.equal(E.otterNow(s), null); assert.ok(!act(s, { t: 'otter39', op: 'give', id: shell }).ok, 'einmal am Tag');
  for (let i = 1; i < 9; i++) { s.day++; s.u39.otter = { day: s.day, who: 'host', id: shell, done: 0, x: 0, z: 0 }; assert.ok(act(s, { t: 'otter39', op: 'give', id: shell }).ok); }
  assert.ok(E.MEER_IDS.every(id => s.recipes['f_' + id])); assert.equal(s.pinv.host.perlmutt, 2 * 8 + 4, 'kennt ihr alles, gibt es mehr Perlmutt');
  s.day++; s.u39.otter = { day: s.day, who: 'host', id: shell, done: 0 }; assert.ok(act(s, { t: 'otter39', op: 'no' }).ok); assert.equal(E.otterNow(s), null);
});

test('Raumklang und Haus-Umzug: nur gültige Klänge; das Nachbarhaus zieht samt Bewohner um, wenn Platz und Geld da sind', () => {
  const s = fresh();
  assert.ok(act(s, { t: 'amb39', room: 'main', k: 'meer' }).ok); assert.equal(E.ambOf(s, null), 'meer'); assert.ok(!act(s, { t: 'amb39', room: 'main', k: 'krach' }).ok); assert.ok(!act(s, { t: 'amb39', room: 'main', k: 'constructor' }).ok);
  assert.ok(act(s, { t: 'amb39', room: 'main', k: '' }).ok); assert.equal(E.ambOf(s, null), '');
  let a = null, b = null;
  for (let x = -12; x < 12 && !b; x++) for (let z = 4; z < 18 && !b; z++) if (S.canPlace(s, x, z)) { if (!a) a = [x, z]; else if (Math.abs(x - a[0]) > 2) b = [x, z]; }
  const id = X.VISITOR_KEYS[0], ka = a.join(','), kb = b.join(',');
  s.obj[ka] = { k: 'nachbarhaus', r: 1, who: id }; s.residents[id] = { day: 1, home: ka, f: 30 };
  assert.ok(!act(s, { t: 'move39', id, x: a[0], z: a[1] }).ok, 'derselbe Platz'); assert.ok(!act(s, { t: 'move39', id: 'niemand', x: b[0], z: b[1] }).ok); assert.ok(!act(s, { t: 'move39', id, x: 0.5, z: 1 }).ok);
  s.money = 100; assert.ok(!act(s, { t: 'move39', id, x: b[0], z: b[1] }).ok, 'kostet Geld'); assert.ok(s.obj[ka]);
  s.money = 9000; assert.ok(act(s, { t: 'move39', id, x: b[0], z: b[1] }).ok); assert.equal(s.money, 9000 - T.MOVE_PRICE);
  assert.ok(!s.obj[ka]); assert.deepEqual(s.obj[kb], { k: 'nachbarhaus', r: 1, who: id }); assert.equal(s.residents[id].home, kb);
  s.obj[ka] = { k: 'bank', r: 0 }; assert.ok(!act(s, { t: 'move39', id, x: a[0], z: a[1] }).ok, 'besetzt'); assert.equal(s.residents[id].home, kb);
});

test('Alte Spielstände: nur s.u39 kommt dazu, kaputte Werte werden aufgeräumt, nichts anderes ändert sich', () => {
  const old = S.migrate(S.newFarm('Alt')); old.money = 4321; old.pinv.host.holz = 7;
  const raw = JSON.parse(JSON.stringify(old)); delete raw.u39;
  const s = S.migrate(JSON.parse(JSON.stringify(raw)));
  assert.equal(s.money, 4321); assert.equal(s.pinv.host.holz, 7); assert.deepEqual(Object.keys(s.u39).sort(), ['amb', 'col', 'kugel', 'orders', 'otter', 'stamp', 'sting', 'wasp', 'wichtel']);
  const { u39: _a, ...restA } = s, { u39: _b, ...restB } = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(JSON.parse(JSON.stringify(restA)), JSON.parse(JSON.stringify(restB)));
  raw.u39 = { stamp: { host: 'x', a: { d: 1, n: 2 } }, wasp: { host: 'bald' }, sting: 5, amb: { main: 'krach', x: 'meer' }, wichtel: { day: 1 }, col: [], kugel: { day: 1 }, otter: { day: 1 }, orders: [{ id: 'gibtsnicht' }, { id: ALBUM.bug[0], who: 'host' }, 7] };
  const t = S.migrate(JSON.parse(JSON.stringify(raw)));
  assert.deepEqual(t.u39.stamp, { a: { d: 1, n: 2 } }); assert.deepEqual(t.u39.wasp, {}); assert.deepEqual(t.u39.sting, {}); assert.deepEqual(t.u39.amb, { x: 'meer' });
  assert.equal(t.u39.wichtel, null); assert.equal(t.u39.col, null); assert.equal(t.u39.kugel, null); assert.equal(t.u39.otter, null); assert.equal(t.u39.orders.length, 1);
});

test('Fotofilter rechnen Bildpunkt für Bildpunkt und bleiben im gültigen Bereich', { skip: !filterPixels }, () => {
  for (const [k] of T.FILTERS.slice(1)) { const d = filterPixels(new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255, 200, 40, 90, 128]), k); assert.ok([...d].every(v => v >= 0 && v <= 255)); assert.equal(d[3], 255); assert.equal(d[11], 128, 'Deckkraft bleibt'); }
  const sw = filterPixels(new Uint8ClampedArray([200, 40, 90, 255]), 'sw'); assert.ok(sw[0] === sw[1] && sw[1] === sw[2]);
});

test('Tageslänge: der helle Tag (6–20 Uhr) dauert zehn Minuten, die Nacht so lang wie früher – Reifes bleibt reif, zweimal Laden ändert nichts', async () => {
  const { DAY, NIGHT_T, DAY_PART, NIGHT_PART, PLACE } = await import('../src/data.js');
  assert.equal(DAY_PART, 600); assert.ok(Math.abs(NIGHT_PART - 4 / 18 * 420) < 1e-9); assert.equal(DAY, DAY_PART + NIGHT_PART); assert.equal(PLACE.apfelbaum.every, 2 * DAY);
  const old = S.migrate(S.newFarm('Alt')); delete old.dayLen; const d0 = old.dayTime;
  const free = []; for (let x = -12; x < 12 && free.length < 4; x += 2) for (let z = 4; z < 18 && free.length < 4; z += 2) if (S.canPlace(old, x, z)) free.push(`${x},${z}`);
  const [k1, k2, k3, k4] = free;
  Object.assign(old.obj, { [k1]: { k: 'huehnerstall', r: 0, t: 420 }, [k2]: { k: 'apfelbaum', r: 0, t: 420 }, [k3]: { k: 'beerenstrauch', r: 0, t: 0 }, [k4]: { k: 'bank', r: 0 } });
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.ok(s.obj[k1].t >= PLACE.huehnerstall.every - 1e-6, 'die Eier liegen weiter bereit'); assert.ok(Math.abs(s.obj[k2].t - DAY) < 1e-6, 'halb gereift bleibt halb'); assert.equal(s.obj[k3].t, 0); assert.equal(s.obj[k4].t, undefined);
  assert.equal(s.dayLen, DAY); assert.equal(s.dayTime, d0, 'die Uhrzeit bleibt');
  const again = S.migrate(JSON.parse(JSON.stringify(s))); assert.equal(again.obj[k2].t, s.obj[k2].t); assert.equal(again.dayLen, DAY);
  // tags: fünf Minuten = halber heller Tag (6 ➜ 13 Uhr); nachts: 42 Sekunden = ein Zehntel Tag wie früher
  s.dayTime = 0; S.tick(s, 300, true); assert.ok(Math.abs(s.dayTime - NIGHT_T / 2) < 1e-9); assert.ok(Math.abs(6 + s.dayTime * 18 - 13) < 1e-6);
  s.dayTime = NIGHT_T + 0.01; S.tick(s, 42, true); assert.ok(Math.abs(s.dayTime - (NIGHT_T + 0.11)) < 1e-9);
  s.real = true; s.dayTime = 0.2; S.tick(s, 100, true); assert.equal(s.dayTime, 0.2, 'im Echtzeit-Modus stellt der Host die Uhr');
});
