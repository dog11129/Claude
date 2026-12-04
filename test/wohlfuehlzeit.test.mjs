// Inselleben 16 „Wohlfühlzeit“: Badefass, Eiswagen, Fang-Rekorde, Tombola, Sparschwein, Haustier-Tour, Rückblick
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras16.js');
const { ITEMS, PLACE, ICES, ACHIEVEMENTS, NPC_IDS, weekday } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');

const GAST = 'u_gast000001';
const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); return s; };
const at = (s, h) => { s.dayTime = (h - 6) / 18; };
const night = s => { s.dayTime = 1; S.tick(s, 0.01, true); };
const act = (s, a, who = 'host') => S.act(s, a, who);
const rnd = (v, f) => { const r = Math.random; Math.random = () => v; try { return f(); } finally { Math.random = r; } };

test('Alte Spielstände: neue Felder kommen dazu, Laden verteilt nichts, zweimal Laden ändert nichts', () => {
  const old = S.newFarm('Alt'); delete old.w16; old.money = 777;
  const s = S.migrate(JSON.parse(JSON.stringify(old)));
  assert.deepEqual(Object.keys(s.w16).sort(), ['bath', 'eis', 'rec', 'recap', 'spar', 'tomb', 'tour']);
  assert.equal(s.money, 777);
  const once = JSON.stringify(s.w16), mails = s.mail.length;
  S.migrate(s);
  assert.equal(JSON.stringify(s.w16), once);
  assert.equal(s.mail.length, mails, 'Gäste migrieren bei jedem Abgleich – dabei darf keine Post entstehen');
  s.w16 = { spar: { goal: 'toString', sum: 5, amt: -3 }, recap: { list: 'kaputt' }, bath: 7 };
  S.migrate(s);
  assert.equal(s.w16.spar, null); assert.deepEqual(s.w16.recap.list, []); assert.deepEqual(s.w16.bath.who, {});
});

test('Begrüßungspost: einmal, mit Eiswagen', () => {
  const s = fresh(), n = () => s.mail.filter(m => /Wohlfühlzeit/.test(m.title)).length;
  assert.equal(n(), 1);
  assert.equal(s.mail.find(m => /Wohlfühlzeit/.test(m.title)).item, 'eiswagen');
  S.tick(s, 0.01, true); night(s);
  assert.equal(n(), 1);
});

test('Namen sind eindeutig: das Badefass ist kein Möbel, der Eiswagen ist die vorhandene Deko', () => {
  assert.ok(PLACE.badefass && !FURNITURE.badefass && ITEMS.badefass.place === 'badefass');
  assert.ok(PLACE.eiswagen && FURNITURE.badezuber, 'Eiswagen (Deko) und Badezuber (Möbel) gab es schon');
  assert.equal((readFileSync(new URL('../src/data.js', import.meta.url), 'utf8').match(/^  eiswagen:/gm) || []).length, 1, 'nur ein Eintrag');
});

test('Badefass: einmal am Tag für jede:n, zu zweit gibt es Herzpunkte und einen Eintrag ins Fotobuch', () => {
  const s = fresh(); s.obj['15,15'] = { k: 'badefass', r: 0 }; at(s, 20);
  const me = { x: 15, z: 16, ry: Math.PI, key: 'host' };
  assert.equal(S.resolve(s, me, 'hand', null).a.t, 'bath16');
  assert.equal(act(s, { t: 'bath16', x: 14, z: 15 }).ok, false, 'nur am Fass');
  const a = act(s, { t: 'bath16', x: 15, z: 15 });
  assert.ok(a.ok); assert.match(a.msg, /Sterne/); assert.equal(a.fx[0].txt, '♨️');
  assert.equal(act(s, { t: 'bath16', x: 15, z: 15 }).ok, false, 'nur einmal am Tag');
  assert.equal(S.resolve(s, me, 'hand', null).a, undefined, 'danach wird kein Bad mehr angeboten');
  const pts = s.love10?.pts || 0, b = act(s, { t: 'bath16', x: 15, z: 15 }, GAST);
  assert.ok(b.ok); assert.match(b.msg, /Zu zweit/);
  assert.ok(s.book.some(p => p.k === 'bath16'));
  assert.equal(s.stats.baths, 2);
  night(s); at(s, 10);
  assert.ok(act(s, { t: 'bath16', x: 15, z: 15 }).ok, 'am nächsten Tag wieder');
  assert.ok(pts >= 0);
});

test('Eiswagen: Zutaten werden zu Eis, Sorte des Tages gibt zwei Kugeln, Sortenbuch belohnt bei 6 und 12', () => {
  const s = fresh(); s.inv.milch = 99; s.inv.zucker = 99;
  assert.equal(act(s, { t: 'eis16', id: 'vanille' }).ok, false, 'ohne Eiswagen kein Eis');
  s.obj['15,15'] = { k: 'eiswagen', r: 0 };
  assert.equal(S.resolve(s, { x: 15, z: 16, ry: Math.PI, key: 'host' }, 'hand', null).ui, 'eis16');
  assert.equal(act(s, { t: 'eis16', id: 'erdbeer' }).ok, false, 'ohne Erdbeeren kein Erdbeereis');
  assert.equal(s.inv.milch, 99, 'nichts abgezogen');
  s.day = 2; const today = E.iceOfDay(2), other = ICES.find(i => i[0] !== today)[0];
  for (const I of ICES) for (const id of Object.keys(I[3])) s.inv[id] = 99;
  const m0 = s.money;
  assert.ok(act(s, { t: 'eis16', id: today }).ok); assert.equal(s.inv['eis_' + today], 2);
  assert.ok(act(s, { t: 'eis16', id: other }).ok); assert.equal(s.inv['eis_' + other], 1);
  for (const I of ICES) act(s, { t: 'eis16', id: I[0] });
  assert.equal(Object.keys(s.w16.eis).length, 12);
  assert.equal(s.money - m0, 12500 + ACHIEVEMENTS.find(a => a.id === 'eis12').reward, '2.500 bei sechs, 10.000 bei zwölf Sorten – je einmal (plus Prämie für den Erfolg)');
  assert.ok(s.book.some(p => p.k === 'eis16'));
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'eis12').test(s));
  for (const I of ICES) { assert.ok(ITEMS['eis_' + I[0]].sell > 0); for (const id of Object.keys(I[3])) assert.ok(ITEMS[id], id); }
  assert.equal(act(s, { t: 'eis16', id: 'toString' }).ok, false);
});

test('Eis verschenken: alle mögen es, jede:r hat eine Lieblingssorte', () => {
  const s = fresh(), fav = E.iceFav('mira'), other = ICES.find(i => i[0] !== fav)[0];
  assert.equal(new Set(NPC_IDS.map(E.iceFav)).size, NPC_IDS.length, 'sechs Nachbarn, sechs verschiedene Lieblingssorten');
  s.inv['eis_' + fav] = 1; s.inv['eis_' + other] = 1;
  assert.equal(act(s, { t: 'gift', id: 'mira', item: 'eis_' + fav }).reaction, 'love');
  assert.equal(act(s, { t: 'gift', id: 'bruno', item: 'eis_' + other }).reaction, E.iceFav('bruno') === other ? 'love' : 'like');
  assert.equal(E.iceTaste('mira', 'apfel'), null); assert.equal(E.iceTaste('mira', 'eis_gibtsnicht'), null);
});

test('Fang-Rekorde: jede Art merkt sich den längsten Fisch samt Namen', () => {
  const s = fresh(), o1 = {}, o2 = {}, o3 = {};
  rnd(0.2, () => E.record16(s, 'forelle', 'Shawn', o1));
  assert.ok(o1.cm16 > 0); assert.deepEqual(s.w16.rec.forelle, { cm: o1.cm16, by: 'Shawn', day: s.day }); assert.match(o1.msg, /Rekordbuch/);
  rnd(0.9, () => E.record16(s, 'forelle', 'Adriana', o2));
  assert.ok(o2.cm16 > o1.cm16); assert.equal(s.w16.rec.forelle.by, 'Adriana'); assert.match(o2.msg, /Neuer Inselrekord/);
  rnd(0.1, () => E.record16(s, 'forelle', 'Shawn', o3));
  assert.equal(o3.msg, undefined, 'kleinerer Fisch: kein Rekord'); assert.equal(s.w16.rec.forelle.by, 'Adriana');
  const o4 = {}; E.record16(s, 'schatz', 'Shawn', o4); E.record16(s, 'toString', 'x', o4);
  assert.deepEqual(Object.keys(s.w16.rec), ['forelle'], 'Schatzkiste hat keine Länge');
  rnd(0.5, () => assert.ok(E.record16(s, 'hai', 'S', {}) || s.w16.rec.hai.cm > s.w16.rec.forelle.cm, 'ein Hai ist länger als eine Forelle'));
});

test('Tombola: höchstens fünf Lose, Ziehung am Mittwochmorgen, jedes Los gewinnt', () => {
  const s = fresh(); s.money = 5000;
  for (let i = 0; i < 5; i++) assert.ok(act(s, { t: 'tombola16', op: 'buy' }).ok);
  assert.equal(act(s, { t: 'tombola16', op: 'buy' }).ok, false, 'sechstes Los gibt es nicht');
  assert.ok(act(s, { t: 'tombola16', op: 'buy' }, GAST).ok, 'die zweite Person hat eigene Lose');
  assert.equal(s.money, 5000 - 6 * E.LOS_PRICE);
  let guard = 0;
  while (weekday(s.day + 1) !== E.DRAW_DAY && guard++ < 8) { night(s); assert.equal(E.loseOf(s, 'host'), 5, 'vor Mittwoch bleibt alles im Topf'); }
  const m0 = s.money; night(s);
  assert.equal(weekday(s.day), E.DRAW_DAY);
  assert.deepEqual(s.w16.tomb.lose, {});
  assert.ok(s.money - m0 >= 6 * 60, 'jedes Los bringt mindestens den Trostpreis');
  assert.equal(s.w16.tomb.last.n, 6);
  assert.ok(s.mail.some(m => /Tombola/.test(m.title)));
  s.money = 100; assert.equal(act(s, { t: 'tombola16', op: 'buy' }).ok, false, 'ohne Taler kein Los');
});

test('Sparschwein: Ziel wählen, einzahlen, am Ziel kommt alles zurück – plus Zinsen', () => {
  const s = fresh(); s.money = 30000;
  assert.equal(act(s, { t: 'spar16', op: 'in', n: 100 }).ok, false, 'erst ein Ziel');
  assert.equal(act(s, { t: 'spar16', op: 'set', goal: 'toString', sum: 5000 }).ok, false);
  assert.equal(act(s, { t: 'spar16', op: 'set', goal: 'haus', sum: 1234 }).ok, false);
  assert.ok(act(s, { t: 'spar16', op: 'set', goal: 'haus', sum: 20000 }).ok);
  assert.equal(act(s, { t: 'spar16', op: 'set', goal: 'so', sum: 5000 }).ok, false, 'nur ein Ziel gleichzeitig');
  assert.ok(act(s, { t: 'spar16', op: 'in', n: 1000 }).ok); assert.equal(s.money, 29000); assert.equal(s.w16.spar.amt, 1000);
  for (const n of [-5, 0, 1.5, 'x', null]) assert.equal(act(s, { t: 'spar16', op: 'in', n }).ok, false, String(n));
  assert.ok(act(s, { t: 'spar16', op: 'break' }).ok); assert.equal(s.money, 30000, 'Leeren gibt alles zurück'); assert.equal(s.w16.spar, null);
  assert.ok(act(s, { t: 'spar16', op: 'set', goal: 'haus', sum: 20000 }).ok);
  const r = act(s, { t: 'spar16', op: 'in', n: 'all' }, GAST);
  assert.ok(r.ok); assert.match(r.msg, /Geschafft/);
  assert.equal(s.money, 30000 + E.sparBonus(20000) + ACHIEVEMENTS.find(a => a.id === 'sparziel').reward, 'nie mehr eingezahlt als nötig, Zinsen obendrauf (plus Prämie für den Erfolg)');
  assert.equal(s.w16.spar, null); assert.equal(s.w16.spared, 1);
  assert.ok(s.book.some(p => p.k === 'spar16:1'));
  assert.ok(ACHIEVEMENTS.find(a => a.id === 'sparziel').test(s));
});

test('Haustier-Tour: einmal am Tag, nach drei Stunden zurück mit einem Fundstück', () => {
  const s = fresh(); at(s, 9);
  assert.equal(act(s, { t: 'tour16', op: 'go', pet: 'none' }).ok, false, 'ohne Haustier keine Tour');
  assert.equal(act(s, { t: 'tour16', op: 'go', pet: 'toString' }).ok, false);
  assert.equal(act(s, { t: 'tour16', op: 'home' }).ok, false);
  assert.ok(act(s, { t: 'tour16', op: 'go', pet: 'pig' }).ok);
  assert.equal(act(s, { t: 'tour16', op: 'go', pet: 'pig' }).ok, false, 'ist schon unterwegs');
  at(s, 11); assert.equal(act(s, { t: 'tour16', op: 'home' }).ok, false, 'noch nicht zurück');
  at(s, 12.1); assert.ok(E.tourBack(s, E.tourOf(s, 'host')));
  const inv = JSON.stringify(s.inv), r = act(s, { t: 'tour16', op: 'home' });
  assert.ok(r.ok); assert.match(r.msg, /Schweinchen/); assert.ok(ITEMS[r.got]); assert.notEqual(JSON.stringify(s.inv), inv);
  assert.equal(act(s, { t: 'tour16', op: 'home' }).ok, false, 'nur einmal abholen');
  assert.equal(act(s, { t: 'tour16', op: 'go', pet: 'pig' }).ok, false, 'heute nicht noch einmal');
  assert.ok(act(s, { t: 'tour16', op: 'go', pet: 'cat' }, GAST).ok, 'die zweite Person schickt ihr eigenes Tier');
  night(s); at(s, 7);
  assert.ok(act(s, { t: 'tour16', op: 'home' }, GAST).ok, 'über Nacht unterwegs: am Morgen wartet es schon');
  assert.ok(act(s, { t: 'tour16', op: 'go', pet: 'pig' }).ok);
  at(s, 22); assert.equal(act(s, { t: 'tour16', op: 'go', pet: 'cat' }, GAST).ok, false, 'zu spät am Abend');
});

test('Rückblick: am ersten Morgen der neuen Jahreszeit kommt ein Brief mit den Zahlen der alten', () => {
  const s = fresh();
  assert.equal(s.w16.recap.sea, 'spring');
  s.stats.fish += 7; s.stats.earned += 12345;
  let guard = 0;
  while (S.seasonOf(s.day) === 'spring' && guard++ < 10) night(s);
  assert.equal(S.seasonOf(s.day), 'summer');
  const e = s.w16.recap.list.at(-1);
  assert.equal(e.sea, 'spring'); assert.equal(e.n.fish, 7); assert.ok(e.n.earned >= 12345);
  const m = s.mail.find(x => /Euer Frühling/.test(x.title));
  assert.ok(m && /7 Fische geangelt/.test(m.text));
  assert.equal(s.w16.recap.sea, 'summer');
  night(s);
  assert.equal(s.w16.recap.list.length, 1, 'nur einmal je Jahreszeit');
});

test('Unsinnige Angaben bringen den Gastgeber nicht aus dem Tritt', () => {
  const s = fresh(); s.money = 1000;
  for (const a of [{ t: 'bath16' }, { t: 'bath16', x: 'a', z: {} }, { t: 'eis16' }, { t: 'eis16', id: 5 }, { t: 'tombola16' }, { t: 'tombola16', op: 'constructor' },
    { t: 'spar16' }, { t: 'spar16', op: 'set' }, { t: 'spar16', op: 'in', n: 1e99 }, { t: 'tour16' }, { t: 'tour16', op: 'go' }, { t: 'tour16', op: 'go', pet: '__proto__' }])
    assert.equal(act(s, a).ok, false, JSON.stringify(a));
  assert.equal(s.money, 1000);
});
