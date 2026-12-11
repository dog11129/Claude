// Inselleben 27 „Meisterweg“: dauerhafte Level-Boni bis 50, Titel, besondere Freischaltungen (Levelkiste, Morgentau,
// mehr Wünsche, Schatzspürnase, Glitzerspur, Lorbeerkranz, Sternenkrone)
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E21 = await import('../src/extras21.js'), M = await import('../src/extras27.js');
const { ITEMS, CROPS, MAX_LEVEL, FUNDE, WET } = await import('../src/data.js');
const A = await import('../src/avatar.js');

const fresh = (lvl = 1) => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.level = lvl; return s; };
const act = (s, a, r = 0.5) => { const m = Math.random; Math.random = () => r; try { return S.act(s, a, 'host'); } finally { Math.random = m; } };
const crop = Object.keys(CROPS).find(k => !CROPS[k].regrow && (CROPS[k].yield || 1) === 1 && CROPS[k].grow > 5);

test('Jedes Level 2–50 bringt etwas: einen Dauerbonus, alle 5 Level einen Titel, dazu besondere Freischaltungen', () => {
  for (let l = 2; l <= MAX_LEVEL; l++) {
    assert.ok(M.bonusAt(l), 'Bonus auf Level ' + l);
    assert.ok(S.unlocksAt(l).some(p => p.includes('Dauerhaft')), 'Level-Meldung nennt den Bonus ' + l);
  }
  for (const [k, B] of Object.entries(M.BONI)) assert.equal(M.lvBAt(MAX_LEVEL, k), 7 * B[2], k);
  assert.equal(M.lvB({ level: 1 }, 'xp'), 0);
  assert.deepEqual(M.titleOf(1).slice(1), ['🐣', 'Inselküken']);
  assert.deepEqual(M.titleOf(37)[2], 'Inselweise');
  assert.equal(M.titleOf(50)[2], 'Inselmajestäten');
  assert.ok(S.unlocksAt(8).includes('🎁 Tägliche Levelkiste'));
  assert.ok(S.unlocksAt(50).some(p => p.includes('Sternenkrone')) && S.unlocksAt(50).some(p => p.includes('Inselmajestäten')));
});

test('Boni wirken: Verkaufspreis, Erfahrung (auch Bruchteile), Wachstum, Extra-Ernte, Lohn und Zahl der Wünsche', () => {
  const s = fresh(1), id = Object.keys(ITEMS).find(k => ITEMS[k].sell >= 200 && ITEMS[k].cat === 'fish');
  const p1 = S.price(s, id); s.level = 50; assert.equal(S.price(s, id), Math.round(p1 * 1.14));
  // Erfahrung: +21 % auf Level 50, Reste werden gesammelt
  s.level = 49; s.xp = 0; S.addXpX(s, 100, {}); assert.equal(s.xp, 121);
  s.xp = 0; s.u27.xpf = 0; for (let i = 0; i < 100; i++) S.addXpX(s, 1, {}); assert.equal(s.xp, 121, '100 × 1 XP ergibt dasselbe');
  // Wachstum
  const grown = lvl => { const t = fresh(lvl); t.weather = 'sun'; t.tiles['3,3'] = { c: { k: crop, g: 0 }, w: WET }; S.tick(t, 1, true); return t.tiles['3,3'].c.g; };
  assert.ok(Math.abs(grown(50) / grown(1) - 1.28) < 1e-9, 'Level 50: 28 % schneller');
  // Extra-Ernte: Chance 28 % auf Level 50
  const harvest = (lvl, r) => { const t = fresh(lvl); t.tiles['3,3'] = { c: { k: crop, g: CROPS[crop].grow }, w: 0 }; const n0 = t.inv[crop] || 0; assert.equal(act(t, { t: 'harvest', x: 3, z: 3 }, r).ok, true); return (t.inv[crop] || 0) - n0; };
  assert.equal(harvest(1, 0), 1);
  assert.equal(harvest(50, 0.2), 2);
  assert.equal(harvest(50, 0.3), 1);
  // Wünsche: 4 ab Level 16, 5 ab Level 38, mehr Lohn
  const w = fresh(16); w.orders = []; w.dayTime = 0.9999; S.tick(w, 1, true); assert.equal(w.orders.length, 4);
  w.level = 38; w.dayTime = 0.9999; S.tick(w, 1, true); assert.equal(w.orders.length, 5);
  const o = w.orders[0], base = Math.round(ITEMS[o.item].sell * o.n * 1.5 / 10) * 10 + 50;
  assert.ok(o.reward >= base, 'Lohn mit Bonus');
  // Holz und Schätze
  assert.equal(E21.chopN({ level: 50, up: { axe: 1 } }, false) >= 1, true);
  const t = fresh(46); t.up.detect = 1; t.day++; E21.morning21(t); assert.equal(t.u21.tre.list.length, 3 + 2);
});

test('Tägliche Levelkiste: ab Level 8 einmal am Tag, ab Level 34 mit Fundstück', () => {
  const s = fresh(7);
  assert.equal(act(s, { t: 'lvbox27' }).ok, false, 'erst ab Level 8');
  s.level = 8; S.checkAchievements(s, { fx: [] }); assert.equal(M.boxReady(s), true);
  const m0 = s.money; assert.equal(act(s, { t: 'lvbox27' }).ok, true); assert.equal(s.money, m0 + 320);
  assert.equal(act(s, { t: 'lvbox27' }).ok, false, 'nur einmal am Tag');
  s.day++; s.level = 34; const f0 = FUNDE.reduce((a, f) => a + (s.inv[f[0]] || 0), 0);
  const r = act(s, { t: 'lvbox27' }); assert.equal(r.ok, true); assert.match(r.msg, /1\.360 Taler und/);
  assert.equal(FUNDE.reduce((a, f) => a + (s.inv[f[0]] || 0), 0), f0 + 1);
});

test('Morgentau gießt trockene Beete, Hüte kommen mit dem Level, Begrüßungsbrief einmal, kaputte Werte werden aufgeräumt', () => {
  const s = fresh(12);
  for (let i = 0; i < 20; i++) s.tiles[`${i - 10},6`] = { c: { k: crop, g: 0 }, w: 0 };
  M.morning27(s); assert.equal(Object.values(s.tiles).filter(t => t.c && t.w > 0).length, 8);
  s.level = 42; M.morning27(s); assert.equal(Object.values(s.tiles).filter(t => t.c && t.w > 0).length, 20);
  assert.equal(s.mail.filter(m => m.title === '⭐ Neu: Meisterweg').length, 1);
  // Lorbeerkranz beim Aufstieg auf 30, Sternenkrone für Inseln, die schon auf 50 sind
  const h = fresh(29); h.xp = 0; const out = {}; S.addXpX(h, 1e6, out);
  assert.equal(h.level, MAX_LEVEL); assert.ok(h.wardrobe.lorbeer && h.wardrobe.sternkrone);
  const old = S.newFarm('Alt'); old.level = 50; S.migrate(old); assert.ok(old.wardrobe.sternkrone && old.wardrobe.lorbeer);
  const low = fresh(29); assert.equal(low.wardrobe.lorbeer, undefined);
  for (const id of ['lorbeer', 'sternkrone']) { assert.ok(A.PREMIUM_HATS.includes(id) && A.HAT_FROM[id]); assert.ok(A.__parts.hatParts({ ...A.defaultLook(), hat: id }).length > 5, id); }
  const b = fresh(10); b.u27 = { box: 'x', xpf: 7, hello: 'ja' }; S.migrate(b); assert.deepEqual(b.u27, { xpf: 0 });
  assert.equal(M.trail({ level: 27 }), null); assert.equal(M.trail({ level: 28 }), 'sparkle'); assert.equal(M.trail({ level: 50 }), 'coin');
});

test('Nach Level 50: Meistersterne statt verfallender Erfahrung; alle Geschenke auf einmal; Level-Brief kommt sofort', () => {
  const s = fresh(50), m0 = s.money, f0 = FUNDE.reduce((a, f) => a + (s.inv[f[0]] || 0), 0);
  s.xp = 0; s.u27.xpf = 0;
  const out = {}; S.addXpX(s, 2 * M.MASTER_XP, out); // mit +21 % Bonus: zwei Sterne und ein Rest
  assert.equal(M.stars(s), 2); assert.equal(s.xp, Math.floor(2 * M.MASTER_XP * 1.21) - 2 * M.MASTER_XP);
  assert.equal(s.money, m0 + 2 * M.STAR_MONEY); assert.equal(FUNDE.reduce((a, f) => a + (s.inv[f[0]] || 0), 0), f0 + 2);
  assert.match(out.master, /Meisterstern Nr\. 2/);
  // alle Levelgeschenke mit einem Knopf
  const g = fresh(50), n = E21.giftsReady(g).length, g0 = g.money;
  assert.ok(n > 10);
  const r = act(g, { t: 'lvl21', all: 1 }); assert.equal(r.ok, true); assert.match(r.msg, new RegExp(`${n} Levelgeschenke`));
  assert.equal(E21.giftsReady(g).length, 0); assert.ok(g.money > g0 + 100000);
  assert.equal(act(g, { t: 'lvl21', all: 1 }).ok, false, 'nichts mehr da');
  // Brief zum neuen Level im nächsten Tick, nicht erst am nächsten echten Tag
  const b = fresh(9); S.tick(b, 0.01, true); const mails = b.mail.length;
  b.xp = 0; S.addXpX(b, 100000, {}); S.tick(b, 0.01, true);
  assert.ok(b.mail.length > mails && b.mail.at(-1).title.startsWith('⭐ Level'), 'Brief ist da');
});
