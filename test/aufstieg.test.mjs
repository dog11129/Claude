// Inselleben 21 „Aufstieg“: Level bis 30, Levelweg, Neue Gasse mit Läden in Stufen, Schmiede (Meisterwerkzeuge, Metalldetektor,
// vergrabene Schätze), Fundstücke, Möbelhaus (Kirschblüte, Stück der Woche), Kuriositäten (Sammlerstücke, Ankauf)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras21.js');
const { ITEMS, FUNDE, UPGRADES, MAX_LEVEL, needXp, ACHIEVEMENTS } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { STREET } = await import('../src/newleaf.js');

// Erfolge vorab vergeben (sonst kommt die Belohnung mitten in einen Taler-Vergleich)
const fresh = (lvl = 30) => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.money = 1e6; s.level = lvl; S.checkAchievements(s, { fx: [] }); s.money = 1e6; return s; };
// Zufall fest, damit Mengen genau stimmen
const act = (s, a, who = 'host', r = 0.5) => { const m = Math.random; Math.random = () => r; try { return S.act(s, a, who); } finally { Math.random = m; } };
const ach = id => ACHIEVEMENTS.find(a => a.id === id);

test('Laden: neue Felder kommen dazu, nichts wird verteilt; Begrüßungsbrief einmal, danach ein Brief je neuem Level', () => {
  const old = S.newFarm('Alt'); delete old.u21; old.money = 333; old.level = 20;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(Object.keys(s.u21).sort(), ['found', 'gifts', 'shop']); assert.equal(s.money, 333);
  const once = JSON.stringify(s.u21), mails = s.mail.length;
  S.migrate(s);
  assert.equal(JSON.stringify(s.u21), once); assert.equal(s.mail.length, mails);
  s.u21 = { gifts: { 5: 1, 7: 1, x: 1 }, found: { perlmuttkamm: 1, gold: 1 }, shop: { moebel: 1, bank: 1 }, tre: { list: 'kaputt' }, week: 'x', told: 2.5 };
  S.migrate(s);
  assert.deepEqual(s.u21.gifts, { 5: 1 }); assert.deepEqual(s.u21.found, { perlmuttkamm: 1 }); assert.deepEqual(s.u21.shop, { moebel: 1 });
  assert.equal(s.u21.tre, undefined); assert.equal(s.u21.week, undefined); assert.equal(s.u21.told, undefined);
  assert.equal(E.tick21(s), true);
  const n = s.mail.length;
  assert.match(s.mail.at(-1).text, /Geschenk/, 'wer schon Level 20 hat, erfährt von den wartenden Geschenken');
  assert.equal(E.tick21(s), false); assert.equal(s.mail.length, n);
  s.level = 22;
  assert.equal(E.tick21(s), true); assert.equal(s.mail.length, n + 1); assert.match(s.mail.at(-1).text, /Level 21: .*Level 22:/s);
  assert.equal(E.tick21(s), false);
});

test('Level bis 50: ab Level 20 jede Stufe gleich lang, Level 20 von früher geht gleich weiter', () => {
  assert.equal(MAX_LEVEL, 50); assert.equal(needXp(10), 4000); assert.equal(needXp(20), 16000); assert.equal(needXp(49), 16000);
  const s = fresh(20);
  s.xp = 16000; // so stand es beim alten Höchstlevel
  act(s, { t: 'lvl21', l: 99 }); // nichts
  const out = { fx: [] }; S.addXpX(s, 5, out);
  assert.equal(s.level, 21); assert.equal(s.xp, 5); assert.equal(out.levelUp, 21);
  S.addXpX(s, 16000 * 40, { fx: [] });
  assert.equal(s.level, 50); assert.ok(s.xp <= needXp(50));
  assert.ok(S.unlocksAt(25).some(x => /Feenkrone/.test(x)), 'Level 25 bringt die Feenkrone'); assert.ok(S.unlocksAt(30).some(x => /Kuschelthron/.test(x)));
  for (let l = 21; l <= 50; l++) assert.ok(S.unlocksAt(l).length > 0, `Level ${l} bringt etwas Neues`);
  assert.ok(S.unlocksAt(50).some(x => /Statue/.test(x)));
});

test('Neue Gasse: bis Level 5 abgesperrt, dann begehbar; Läden öffnen mit dem Level und wachsen in drei Stufen', () => {
  const s = fresh(4), X = STREET.x, Z = STREET.z;
  assert.equal(S.blocked(s, X - 20, Z), true, 'abgesperrt');
  assert.match(S.resolve(s, { x: X - 13, z: Z, ry: -Math.PI / 2 }, 'hand').label, /ab Level 5/);
  s.level = 5;
  assert.equal(S.blocked(s, X - 20, Z), false); assert.equal(S.blocked(s, X - 51, Z + 3), false); assert.equal(S.blocked(s, X - 52, Z), true); assert.equal(S.blocked(s, X - 20, Z + 4), true, 'Läden selbst sind nicht begehbar');
  const front = (id, lvl) => { s.level = lvl; const B = E.SHOPS21[id], x = X + (B.x0 + B.x1) / 2, north = B.z0 < 0; return S.resolve(s, { x, z: Z + (north ? -3.2 : 3.2), ry: north ? Math.PI : 0 }, 'hand'); };
  assert.equal(front('moebel', 5).ui, 'moebel21'); assert.equal(front('schmiede', 6).ui, undefined); assert.match(front('schmiede', 6).label, /ab Level 7/);
  assert.equal(front('schmiede', 7).ui, 'schmiede21'); assert.equal(front('kurios', 16).ui, 'kurios21');
  assert.equal(front('garten', 30).ui, 'garten21'); assert.equal(front('reise', 17).ui, undefined); assert.equal(front('reise', 18).ui, 'reise21');
  assert.deepEqual([4, 5, 10, 11, 16, 17, 23, 29, 50].map(l => E.tierOf({ level: l }, 'moebel')), [0, 1, 1, 2, 2, 3, 4, 5, 5], 'fünf Stufen, dann ist Schluss');
  assert.deepEqual([5, 6, 12, 18, 24, 30].map(l => E.tierOf({ level: l }, 'tailor')), [0, 1, 2, 3, 4, 5], 'auch die alten Läden wachsen');
  assert.equal(E.tierLvl('kurios', 3), 28); assert.equal(E.tierLvl('reise', 5), 42);
  // die alte Gasse bleibt wie sie war
  assert.equal(S.blocked(s, X + 5, Z), false); assert.equal(S.resolve(s, { x: X, z: Z - 3.2, ry: Math.PI }, 'hand').ui, 'garden');
});

test('Levelweg: Geschenke gibt es an Meilensteinen, einmal und erst, wenn das Level erreicht ist', () => {
  const s = fresh(12);
  assert.deepEqual(E.giftsReady(s), [5, 10]);
  assert.equal(act(s, { t: 'lvl21', l: 15 }).ok, false, 'noch nicht erreicht');
  const m = s.money;
  assert.equal(act(s, { t: 'lvl21', l: 10 }).ok, true);
  assert.equal(s.inv.lv_herzsessel, 1); assert.ok(s.money >= m + 2000);
  assert.equal(act(s, { t: 'lvl21', l: 10 }).ok, false, 'nur einmal'); assert.deepEqual(E.giftsReady(s), [5]);
  for (const [l, [id]] of Object.entries(E.GIFTS)) { assert.ok(FURNITURE[id]?.excl, id); assert.ok(+l >= 5 && +l <= 50); }
  for (const a of [{}, { l: 'x' }, { l: -5 }]) assert.equal(act(s, { t: 'lvl21', ...a }).ok, false);
});

test('Metalldetektor: jeden Morgen Schätze an freien Stellen, piept nach Abstand, graben bringt Taler und Fundstück – einmal', async () => {
  const s = fresh(20);
  E.morning21(s);
  const T = s.u21.tre;
  assert.equal(T.day, s.day); assert.equal(T.list.length, 3);
  for (const [x, z] of T.list) { assert.equal(S.blocked(s, x, z), false); assert.equal(s.obj[`${x},${z}`], undefined); }
  const [x, z] = T.list[0], me = { x, z: z + 1, ry: Math.PI };
  assert.deepEqual(S.resolve(s, me, 'detect').a, { t: 'dig', x, z });
  assert.deepEqual(S.resolve(s, me, 'shovel').a, { t: 'dig', x, z }, 'auch mit der Schaufel');
  assert.match(E.resolveDetect(s, { x: x + 9, z: z + 9 }, 99, 99, []).label, /piep/i); assert.equal(E.resolveDetect(s, { x: x + 9, z: z + 9 }, 99, 99, []).a, undefined);
  const m = s.money, finds = s.stats.finds21 || 0;
  assert.equal(act(s, { t: 'dig', x, z }).ok, true);
  assert.ok(s.money > m); assert.equal(s.stats.treasure21, 1); assert.ok(s.stats.finds21 > finds);
  assert.ok(Object.keys(s.u21.found).length >= 1);
  assert.equal(E.treAt(s, x, z), -1); assert.equal(act(s, { t: 'dig', x, z }).ok, false, 'nur einmal');
  const { POND } = await import('../src/island.js'), t = fresh(20); // nie am Ententeich und nie dort, wo etwas anderes das Antippen abfängt
  for (let d = 0; d < 40; d++) { t.day++; E.morning21(t); assert.equal(t.u21.tre.list.length, 3);
    for (const [i, j] of t.u21.tre.list) {
      assert.ok(Math.hypot(i - POND.cx, j - POND.cz) > 3.6, `Schatz am Teich ${i},${j}`);
      for (const tool of ['detect', 'shovel']) assert.deepEqual(S.resolve(t, { x: i, z: j + 1, ry: Math.PI }, tool).a, { t: 'dig', x: i, z: j }, `${tool} gräbt bei ${i},${j}`); // nichts fängt das Antippen ab (Stempel, Leute …)
    } }
  // besserer Detektor: mehr Schätze am nächsten Morgen
  s.up.detect = 4; s.day++; E.morning21(s);
  assert.equal(s.u21.tre.list.length, 6);
  for (const [i, j] of s.u21.tre.list) act(s, { t: 'dig', x: i, z: j });
  assert.match(E.resolveDetect(s, { x: 0, z: 0 }, 99, 99, []).label, /alles ausgegraben/);
  // nie mehr als das Level erlaubt
  const low = fresh(1);
  for (let i = 0; i < 300; i++) assert.equal(E.findPick(low, 2), 'bernsteinherz');
  const seen = new Set(); for (let i = 0; i < 4000; i++) seen.add(E.findPick(s, 1)); assert.equal(seen.size, FUNDE.filter(f => f[4] <= 20).length);
});

test('Schmiede: Meisterwerkzeuge nach Level, sie wirken (Axt, Schaufel, Kescher)', () => {
  const s = fresh(6);
  assert.equal(act(s, { t: 'upgrade', id: 'axe', lvl: 1 }).ok, false, 'Axt erst ab Level 7');
  s.level = 30;
  for (const id of ['axe', 'shovel', 'net']) { for (let l = 1; l < 4; l++) assert.equal(act(s, { t: 'upgrade', id, lvl: l }).ok, true, `${id} ${l}`); assert.equal(s.up[id], 4); }
  assert.equal(s.u21.shop.schmiede, 1);
  for (const id of ['axe', 'shovel', 'net', 'detect']) assert.equal(UPGRADES[id].tab, 'smith');
  const R = Math.random; let n = 0;
  try { Math.random = () => 0.2; n = E.chopN(s, false); } finally { Math.random = R; }
  assert.equal(n, 3, 'goldene Axt: oft dreifach');
  s.up.axe = 1; try { Math.random = () => 0.2; n = E.chopN(s, false); } finally { Math.random = R; }
  assert.equal(n, 2); try { Math.random = () => 0.9; n = E.chopN(s, false); } finally { Math.random = R; }
  assert.equal(n, 1, 'einfache Axt wie früher');
  assert.ok(E.netRare(s) > 2);
  const out = { fx: [] }; try { Math.random = () => 0.01; E.shovelFind(s, out); } finally { Math.random = R; }
  assert.match(out.msg, /Graben aufgetaucht/);
  // Detektor kaufen (ab Level 7) – kommt in die Leiste
  const t = fresh(6);
  assert.equal(act(t, { t: 'buy', id: 'detektor', n: 1 }).ok, false);
  t.level = 7; assert.equal(act(t, { t: 'buy', id: 'detektor', n: 1 }).ok, true); assert.equal(t.inv.detektor, 1);
});

test('Möbelhaus: Kirschblüte je nach Ladenstufe, Stück der Woche ab Stufe II einmal pro Woche', () => {
  const s = fresh(5);
  assert.equal(act(s, { t: 'buy', id: 'sakura_stuhl', n: 1 }).ok, true); assert.equal(s.u21.shop.moebel, 1);
  assert.equal(act(s, { t: 'buy', id: 'sakura_sofa', n: 1 }).ok, false, 'Sofa erst ab Stufe II');
  assert.equal(act(s, { t: 'moebel21', op: 'weekly' }).ok, false, 'Stück der Woche erst ab Stufe II');
  s.level = 11;
  assert.equal(act(s, { t: 'buy', id: 'sakura_sofa', n: 1 }).ok, true);
  const id = E.weeklyPiece(s), m = s.money;
  assert.equal(FURNITURE[id].rare, 'h17');
  assert.equal(act(s, { t: 'moebel21', op: 'weekly' }).ok, true); assert.equal(s.inv[id], 1); assert.equal(s.money, m - E.WEEKLY_PRICE);
  assert.equal(act(s, { t: 'moebel21', op: 'weekly' }).ok, false, 'einmal pro Woche');
  s.day += 7; assert.notEqual(E.weeklyPiece(s), id, 'nächste Woche ein anderes Stück'); assert.equal(act(s, { t: 'moebel21', op: 'weekly' }).ok, true);
  const ser = Object.keys(FURNITURE).filter(k => FURNITURE[k].set === 'sakura');
  assert.equal(ser.length, 13); assert.deepEqual([...new Set(ser.map(k => FURNITURE[k].lvl))].sort((a, b) => a - b), [5, 11, 17]);
});

test('Kuriositäten: Sammlerstücke gegen Fundstücke, Elli kauft teurer an; exklusive Stücke kommen nicht aus Zufallsquellen', () => {
  const s = fresh(15);
  s.inv.bernsteinherz = 4;
  assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'bernsteinlampe' }).ok, false, 'Laden erst ab Level 16');
  s.level = 16;
  assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'goldglobus' }).ok, false, 'Globus erst ab Stufe II');
  const m = s.money;
  assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'bernsteinlampe' }).ok, true);
  assert.equal(s.inv.bernsteinlampe, 1); assert.equal(s.inv.bernsteinherz, 1); assert.equal(s.money, m - 1200); assert.equal(s.u21.shop.kurios, 1);
  assert.equal(act(s, { t: 'kurios21', op: 'buy', id: 'bernsteinlampe' }).ok, false, 'zu wenig Bernsteinherzen');
  const p = E.elliPrice(s, 'bernsteinherz'), m2 = s.money;
  assert.ok(p > S.price(s, 'bernsteinherz'));
  assert.equal(act(s, { t: 'kurios21', op: 'sell', id: 'bernsteinherz', n: 1 }).ok, true); assert.equal(s.money, m2 + p); assert.equal(s.inv.bernsteinherz, undefined);
  for (const a of [{ op: 'sell', id: 'holz', n: 1 }, { op: 'sell', id: 'silbertaler', n: 1 }, { op: 'buy', id: 'bett' }, { op: 'x' }]) assert.equal(act(s, { t: 'kurios21', ...a }).ok, false, JSON.stringify(a));
  for (const [id, need] of E.KURIOS) { assert.ok(FURNITURE[id]?.excl, id); for (const k of Object.keys(need)) assert.ok(ITEMS[k]?.find, k); }
  // Zufallsquellen (Bäume schütteln, Geschenkballons, Leuchtturm) lassen Exklusives aus; der Krämerladen zeigt nur, was nicht selten ist
  const src = readFileSync(new URL('../src/state.js', import.meta.url), 'utf8');
  assert.equal((src.match(/!FURNITURE\[id\]\.excl/g) || []).length, 2);
  assert.match(readFileSync(new URL('../src/features/sea2.js', import.meta.url), 'utf8'), /!FURNITURE\[k\]\.excl/);
  for (const [id, f] of Object.entries(FURNITURE)) if (f.excl) assert.ok(f.rare, id);
  assert.ok(ach('elster') && ach('neuegasse') && ach('inselstar'));
});
