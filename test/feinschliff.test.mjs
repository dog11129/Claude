// Feinschliff: ein Hase, der nur herumsitzt, versperrt keine Bühne; Erfahrung wird gemeldet („+N ⭐“)
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { PLAZA } = await import('../src/island.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; return s; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };

test('Der scheue Hase sitzt vor der Bühne: das Konzert geht vor, Füttern aber auch dort', () => {
  const s = fresh();
  s.inv.gitarre = 1;
  assert.ok(S.act(s, { t: 'band', op: 'practice', inst: 'gitarre', score: 80 }, 'host').ok);
  at(s, 20);
  const me = { x: PLAZA.x, z: PLAZA.z + 5.5, ry: Math.PI }, front = [me.x + Math.sin(me.ry) * 0.9, me.z + Math.cos(me.ry) * 0.9];
  for (const f of ['karotte', 'salat', 'erdbeere', 'apfel']) delete s.inv[f];
  s.pet14 = { ...(s.pet14 || {}), at: front, in: false, fed: 0, t: 0 };
  assert.equal(S.resolve(s, me, 'hand').a?.op, 'concert', 'ohne Futter versperrt der Hase nichts');
  s.inv.karotte = 1;
  assert.equal(S.resolve(s, me, 'hand').a?.t, 'pet14', 'mit Futter will man ihn füttern');
  // auf freier Wiese bleibt der Hinweis zum Hasen
  delete s.inv.karotte;
  const far = { x: PLAZA.x + 14, z: PLAZA.z + 14, ry: 0 };
  s.pet14.at = [far.x, far.z + 0.9];
  s.weeds = {}; // sonst wächst dort gelegentlich zufällig Unkraut (kam bei ~1 % der Läufe vor)
  const r = S.resolve(s, far, 'hand');
  assert.ok(r?.label?.startsWith('🐇'), JSON.stringify(r));
});

test('Erfahrung landet in out.xpGain (mit Level-Bonus)', () => {
  const s = fresh(); s.level = 50; s.xp = 0; s.u27.xpf = 0;
  const out = {}; S.addXpX(s, 100, out); S.addXpX(s, 10, out);
  assert.equal(out.xpGain, 121 + 12);
});

test('Nachbar mit zugestelltem Ziel sucht nicht in jedem Bild neu, sondern erst nach der Pause', async () => {
  const W = await import('../src/npc-walk.js'), { PLACE } = await import('../src/data.js');
  const s = fresh(), solid = Object.keys(PLACE).find(k => PLACE[k].solid);
  const ok = (x, z) => S.canPlace(s, x, z) && !S.blocked(s, x, z);
  let c = null;
  for (let x = -12; x <= 12 && !c; x++) for (let z = -10; z <= 12 && !c; z++) {
    const ring = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
    if (ok(x, z) && ring.every(([i, j]) => ok(x + i, z + j)) && ok(x - 4, z)) c = [x, z, ring];
  }
  assert.ok(c, 'freier Platz gefunden');
  const [cx, cz, ring] = c;
  for (const [i, j] of ring) s.obj[`${cx + i},${cz + j}`] = { k: solid, r: 0 }; // Ziel rundum zugestellt
  const e = { x: cx - 4, z: cz };
  W.npcStep(s, e, cx, cz, 0.016, 0.1, 10);
  const first = e.way;
  assert.deepEqual(first, [], 'kein Weg');
  W.npcStep(s, e, cx, cz, 0.016, 0.1, 10.5);
  assert.equal(e.way, first, 'innerhalb der Pause keine neue Suche');
  W.npcStep(s, e, cx, cz, 0.016, 0.1, 12.5);
  W.npcStep(s, e, cx, cz, 0.016, 0.1, 12.6);
  assert.notEqual(e.way, first, 'nach der Pause wird neu gesucht');
});
