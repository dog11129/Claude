// Inselleben 28 „Wohnzauber“: 🎨 Wohnstudio (ganzer Katalog ohne Besitz, Aufträge, Sterne, Designer-Kollektion, Nachkaufen)
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras28.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { FURN_28 } = await import('../src/models-28.js');
const { homeScore } = await import('../src/newleaf.js');
const { roomIds } = await import('../src/extras17.js');

const fresh = (lvl = 20) => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; s.level = lvl; s.money = 1e6; S.checkAchievements(s, { fx: [] }); s.money = 1e6; return s; };
const act = (s, a) => S.act(s, a, 'host').ok;
const place = (s, item, x, z, r = 0) => { const b = S.resolveBuild(s, { inside: true, room: 'studio', mode: 'place', item, r }, x, z); return b?.a ? act(s, b.a) : false; };
const invSum = s => Object.values(s.inv).reduce((t, n) => t + n, 0);

test('Laden: alte Spielstände bekommen ein leeres Studio, Müll fliegt raus, zweimal laden ändert nichts', () => {
  const old = S.newFarm('Alt'); delete old.u28;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(s.u28.room, E.blankStudio());
  const once = JSON.stringify(s.u28); S.migrate(s); assert.equal(JSON.stringify(s.u28), once);
  s.u28 = { cur: 'gibtsnicht', jobs: ['lese', 'x'], log: [{ th: 'x' }, { th: 'lese', stars: 2 }], pts: -4, room: { items: 'kaputt' } };
  S.migrate(s);
  assert.equal(s.u28.cur, null); assert.deepEqual(s.u28.jobs, ['lese']); assert.equal(s.u28.log.length, 1); assert.equal(s.u28.pts, 0);
  assert.deepEqual(s.u28.room.items, {}); assert.equal(s.u28.room.wall, 'vanille');
  assert.equal(s.xrooms?.studio, undefined, 'das Studio liegt nicht bei den eigenen Zimmern');
});

test('Katalog: nur Kaufbares bis zum Level, keine Türen, Treppen oder Belohnungen', () => {
  const s = fresh(5);
  assert.ok(E.inCatalog(s, 'sofa'));
  assert.ok(!E.inCatalog(s, 'ds_goldfeder') && !E.inCatalog(s, 'gibtsnicht') && !E.inCatalog(s, 'constructor'));
  for (const id of Object.keys(FURNITURE)) if (/^(tuer_|treppe_)/.test(id)) assert.ok(!E.inCatalog(fresh(99), id), id);
  const hi = Object.keys(FURNITURE).find(id => FURNITURE[id].buy > 0 && !FURNITURE[id].excl && (FURNITURE[id].lvl || 1) > 5);
  if (hi) assert.ok(!E.inCatalog(s, hi) && E.inCatalog(fresh(50), hi), hi);
  assert.ok(Object.keys(FURNITURE).filter(id => E.inCatalog(fresh(50), id)).length > 300);
});

test('Studio: erst ab Level 5; Aufträge kommen jeden Tag neu, immer drei verschiedene', () => {
  const s = fresh(4), out = {};
  assert.equal(act(s, { t: 'studio28', op: 'take', th: E.jobsFor(s.day)[0] }), false);
  for (let d = 1; d < 60; d++) { const j = E.jobsFor(d); assert.equal(new Set(j).size, 3); assert.ok(j.every(t => E.TH28[t])); assert.ok(E.clientOf(d, j[0])); }
  assert.ok(E.TH_IDS.every(t => E.TH28[t].req.every(r => E.reqLabel(r))));
  void out;
});

test('Einrichten: aus dem Katalog aufstellen, nichts kommt aus der Tasche, nichts geht hinein, Wohnwert bleibt gleich', () => {
  const s = fresh(), th = E.jobsFor(s.day)[0];
  E.morning28(s);
  assert.ok(act(s, { t: 'studio28', op: 'take', th }));
  assert.equal(s.u28.cur, th);
  const inv = invSum(s), score = homeScore(s), xr = JSON.stringify(s.xrooms || {});
  assert.ok(place(s, 'sofa', -3, -2));
  assert.ok(place(s, 'stehlampe', 3, -2));
  assert.ok(!place(s, 'ds_goldfeder', 0, 0), 'Belohnungen stehen nicht im Katalog');
  const R = E.studioRoom(s);
  assert.equal(Object.keys(R.items).length, 2);
  assert.equal(invSum(s), inv); assert.deepEqual(homeScore(s), score); assert.equal(JSON.stringify(s.xrooms || {}), xr);
  assert.ok(!roomIds(s).includes('studio'));
  const key = Object.keys(R.items).find(k => R.items[k].k === 'sofa'), [gx, gz] = key.split(',').map(Number);
  const b = S.resolveBuild(s, { inside: true, room: 'studio', mode: 'pick' }, gx, gz);
  assert.ok(b?.a && act(s, b.a));
  assert.equal(Object.keys(R.items).length, 1); assert.equal(invSum(s), inv, 'aufheben füllt die Tasche nicht');
});

test('Abgeben: Sterne nach Wunsch, Taler, Designpunkte, Kollektionsbrief; zweimal geht nicht', () => {
  const s = fresh(20);
  s.day = 3; E.morning28(s);
  const th = 'lese';
  s.u28.jobs = ['lese', 'kueche', 'bad']; // fester Auftrag für den Test
  assert.ok(act(s, { t: 'studio28', op: 'take', th }));
  assert.equal(act(s, { t: 'studio28', op: 'done' }), false, 'leeres Zimmer');
  const sit = Object.keys(FURNITURE).filter(id => E.inCatalog(s, id) && FURNITURE[id].sit && !FURNITURE[id].rug && !FURNITURE[id].wall && !FURNITURE[id].small && (FURNITURE[id].size || [1, 1]).join() === '1,1');
  const glow = Object.keys(FURNITURE).filter(id => E.inCatalog(s, id) && FURNITURE[id].glow && !FURNITURE[id].wall && !FURNITURE[id].rug && !FURNITURE[id].small && (FURNITURE[id].size || [1, 1]).join() === '1,1');
  let x = -4;
  for (const id of [sit[0], sit[1], glow[0], glow[1]]) assert.ok(place(s, id, x++, -3), id);
  const r = E.rate(s, th);
  assert.ok(r.reqs[0].ok && r.reqs[1].ok && !r.reqs[2].ok && !r.full);
  assert.equal(r.stars, 2);
  assert.ok(act(s, { t: 'studio28', op: 'style', kind: 'wall', id: 'rosa' }) || E.studioRoom(s).wall !== 'vanille');
  assert.equal(E.rate(s, th).stars, 3, 'eigene Tapete gibt den Stil-Stern');
  const money = s.money, mails = s.mail.length;
  s.u28.pts = 3;
  assert.ok(act(s, { t: 'studio28', op: 'done' }));
  assert.equal(s.money - money, 3 * (300 + 30 * 20) + 2000, 'Lohn + Erfolg „Erster Entwurf“');
  assert.equal(s.u28.pts, 6); assert.equal(s.u28.n, 1); assert.equal(s.u28.done[th], 3); assert.equal(s.u28.cur, null);
  assert.equal(s.mail.length - mails, 1, 'Brief mit der Blütenwand ab 5 Punkten');
  assert.ok(JSON.stringify(s.mail.at(-1)).includes('ds_bluetenwand'));
  assert.equal(act(s, { t: 'studio28', op: 'take', th }), false, 'heute schon erledigt');
  s.day++; E.morning28(s);
  assert.deepEqual(s.u28.done, {});
});

test('Nachkaufen: alles im Studio auf einmal, zum Ladenpreis, in die Tasche', () => {
  const s = fresh(20);
  E.morning28(s);
  assert.ok(act(s, { t: 'studio28', op: 'take', th: s.u28.jobs[0] }));
  assert.ok(place(s, 'sofa', -3, -2)); assert.ok(place(s, 'stehlampe', 3, -2));
  const n = s.inv.sofa | 0, money = s.money;
  s.money = 5; assert.equal(act(s, { t: 'studio28', op: 'buyall' }), false); s.money = money;
  assert.ok(act(s, { t: 'studio28', op: 'buyall' }));
  assert.equal(s.inv.sofa, n + 1); assert.ok(s.inv.stehlampe >= 1); assert.ok(s.money < money);
  assert.equal(Object.keys(E.studioRoom(s).items).length, 2, 'das Studio bleibt eingerichtet');
});

test('Designer-Kollektion: acht eigene Stücke mit Modell, nicht kaufbar, Schwellen aufsteigend', () => {
  const ids = E.REWARDS28.map(r => r[1]);
  assert.equal(new Set(ids).size, 8);
  assert.deepEqual(E.REWARDS28.map(r => r[0]), [...E.REWARDS28.map(r => r[0])].sort((a, b) => a - b));
  const names = new Set();
  for (const id of ids) {
    const f = FURNITURE[id];
    assert.ok(f && f.excl && !f.buy && f.sell > 0, id);
    assert.ok(typeof FURN_28[id] === 'function', `${id} ohne Modell`);
    assert.ok(!names.has(f.name)); names.add(f.name);
    assert.equal(Object.values(FURNITURE).filter(o => o.name === f.name).length, 1, `${f.name} doppelt`);
  }
});

test('Überraschung im Haus: verstecken mit Liebesbrief, die andere findet es drinnen, der Brief liegt sofort im Briefkasten', () => {
  const s = fresh(10), R = S.roomOf(s, null), x = S.HOME_X + 1, z = R.z0 + 1;
  s.inv.rose = 2; const mails = s.mail.length;
  assert.ok(S.act(s, { t: 'hunt', op: 'hide', x, z, item: 'rose', clue: 'Wo wir abends kuscheln', love: 'Ich hab dich lieb! ♥', home: 1, name: 'Shawn' }, 'host').ok);
  const h = s.hunts.at(-1);
  assert.equal(h.home, 1); assert.equal(h.love, 'Ich hab dich lieb! ♥'); assert.equal(s.inv.rose, 1);
  // wer versteckt hat, sieht es nicht; die Partnerin vor der Stelle schon
  assert.ok(!S.resolve(s, { x, z: z - 0.9, ry: 0, key: 'host' }, 'hand')?.a?.op);
  const r = S.resolve(s, { x, z: z - 0.9, ry: 0, key: 'u_schatz01' }, 'hand');
  assert.equal(r.a?.op, 'find'); assert.match(r.label, /Überraschung/);
  const out = S.act(s, { ...r.a, name: 'Schatz' }, 'u_schatz01');
  assert.ok(out.ok && out.loveNote); assert.match(out.msg, /Überraschung/);
  const L = s.mail.at(-1);
  assert.equal(s.mail.length, mails + 1);
  assert.deepEqual([L.kind, L.from, L.to, L.text, L.arrive], ['letter', 'Shawn', 'Schatz', 'Ich hab dich lieb! ♥', s.day]);
  assert.ok(!S.resolve(s, { x, z: z - 0.9, ry: 0, key: 'u_schatz01' }, 'hand')?.a?.op, 'nur einmal');
  // ohne Brief bleibt alles wie bisher
  assert.ok(S.act(s, { t: 'hunt', op: 'hide', x: 3, z: 3, item: 'rose', clue: 'am Strand', name: 'Shawn' }, 'host').ok);
  assert.equal(s.hunts.at(-1).love, undefined);
});
