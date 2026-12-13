// Fundstücke aus dem Probespiel (07.12.2026): Angeln am Teich, Einführung, Möbel ohne Funktion, Zubehör außerhalb der Hauptinsel
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { POND } = await import('../src/island.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { gymTime } = await import('../src/features/fests2.js');
const { BUGS } = await import('../src/data.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; return s; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };

test('Am Teich lässt sich auch tagsüber angeln – die Enten melden sich nur ganz nah oder wenn man Futter dabeihat', () => {
  const s = fresh(); at(s, 12);
  const shore = () => { let fish = 0, n = 0; for (let t = 0; t < 20; t++) { s.time = t * 13.7; for (let a = 0; a < 16; a++) { const g = a / 16 * Math.PI * 2, r = POND.r + 0.5, me = { x: POND.cx + Math.cos(g) * r, z: POND.cz + Math.sin(g) * r, ry: Math.atan2(-Math.cos(g), -Math.sin(g)) }; n++; if (S.resolve(s, me, 'hand')?.fish) fish++; } } return fish / n; };
  assert.ok(shore() > 0.8, `Angeln an ${Math.round(shore() * 100)} % der Uferstellen`);
  s.inv.weizen = 2; // mit Futter erreicht man die Enten weiter von weitem
  const feed = Array.from({ length: 16 }, (_, a) => { const g = a / 16 * Math.PI * 2, r = POND.r + 0.5; return S.resolve(s, { x: POND.cx + Math.cos(g) * r, z: POND.cz + Math.sin(g) * r, ry: Math.atan2(-Math.cos(g), -Math.sin(g)) }, 'hand'); }).filter(r => r?.a?.t === 'wild').length;
  assert.ok(feed >= 8, `Füttern an ${feed} von 16 Stellen`);
});

test('Einführung: keine Morgengymnastik am Startplatz, und schon aufgehobenes Obst zählt für den Obstkorb', () => {
  const s = fresh(); at(s, 7);
  assert.equal(gymTime(s), true); s.intro = { on: 1 }; assert.equal(gymTime(s), false);
  s.intro = null; s.quest = { i: 0, p: 3, done: true }; s.inv.apfel = 4; s.inv.kirsche = 1; s.inv.karotte = 9; // Gemüse ist kein Obst
  assert.ok(S.act(s, { t: 'claim', q: 'story' }, 'host').ok);
  assert.deepEqual([s.quest.i, s.quest.p, !!s.quest.done], [1, 5, false]);
  s.inv.apfel = 9; s.quest = { i: 0, p: 3, done: true };
  assert.ok(S.act(s, { t: 'claim', q: 'story' }, 'host').ok); assert.equal(s.quest.done, true, 'genug Obst in der Tasche: gleich geschafft');
});

test('Kein Möbel zeigt nur noch seinen Namen: Schrank öffnet die Outfits, der Rest hat einen kleinen Handgriff', () => {
  const s = fresh(); s.up.house = 4; const R = S.roomOf(s), plain = [];
  const res = k => { const f = FURNITURE[k]; s.home.items = { '0,0': { k, r: 0 } }; return S.resolve(s, { x: S.HOME_X + (f.w - 1) / 2, z: R.z0 + f.d - 1 + 0.9, ry: Math.PI }, 'hand'); };
  for (const [k, f] of Object.entries(FURNITURE)) { if (f.rug || f.wall || f.small) continue; const r = res(k); if (r && r.label === `${f.icon} ${f.name}` && !r.a && !r.ui && !r.go && !r.sit && !r.sleep && !r.little) plain.push(k); }
  assert.deepEqual(plain, []);
  assert.equal(res('kleiderschrank').makeup, true); assert.equal(res('kleiderschrank').label, '👗 Umziehen');
  assert.match(res('kommode').label, /Hineinschauen/); assert.match(res('schreibtisch').label, /kritzeln/); assert.match(res('esstisch').label, /abwischen/);
  assert.match(res('kuehlschrank').label, /Reinschauen/, 'genauere Zeilen greifen weiter zuerst');
});

test('Zubehör wirkt auch abseits der Hauptinsel: Tropeninsel mit Lockstoff gibt bei Glück zwei', () => {
  const s = fresh(), rnd = Math.random, tropic = BUGS.filter(b => b[5] === 'tropic').map(b => b[0]), n = () => tropic.reduce((t, id) => t + (s.inv[id] || 0), 0);
  try {
    Math.random = () => 0; assert.ok(S.act(s, { t: 'tbug' }, 'host').ok); assert.equal(n(), 1, 'ohne Lockstoff eins');
    s.up.lure = 3; const r = S.act(s, { t: 'tbug' }, 'host'); assert.ok(r.ok && /Lockstoff/.test(r.msg)); assert.equal(n(), 3);
  } finally { Math.random = rnd; }
});
