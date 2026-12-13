// Inselleben 22 „Rund ums Haus“: die letzten drei Läden der Neuen Gasse öffnen.
//  · Gartenhof Rosenbogen: Gartenschmuck (data.js PLACE excl, je Ladenstufe mehr), Veranda, Hauslaternen und Vorgarten am
//    Haus (trade14.js EXT – je Ladenstufe mehr), Kirschblütenblätter gegen Gartenschmuck tauschen
//  · Farbenladen Pinselstrich: exklusive Tapeten, Böden und Lichtstimmungen – einmal kaufen, in jedem Zimmer nutzen
//  · Vier neue Zimmer ab einem Level, dritte Vergrößerung ab Level 22 (features/home2.js)
//  · Reisebüro Fernweh: die Blüteninsel in drei Ausbaustufen – jede macht die Insel größer und bringt Neues
//    (Kirschblütenhain mit Liebesbank, Teehaus und Wunschbrunnen, Lichtergarten mit goldenen Blüten und Sternenpavillon)
// Zustand: s.u22 = { own: { id: 1 }, isle, pick: { i: Tag }, gold: { i: Tag }, love: { day, who }, band: { day, who, done }, tea, wish, star, koi, hello }
import { ITEMS, PLACE } from './data.js';
import { styleDef, WALL_PATS, FLOOR_PATS, LIGHTS } from './furni-data.js';
import * as S from './state.js';
import * as E21 from './extras21.js';
import { addLove } from './features/love.js';
import { note, fmt, hour, who } from './features/util.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const need = s => { if (!s.u22?.own) migrate22(s); return s.u22; };
const own = (o, k) => (typeof k === 'string' && Object.hasOwn(o, k) ? o[k] : null);

// ---------- 🎨 Farbenladen Pinselstrich ----------
// [id (Muster bzw. Licht), Art, Name, Preis, ab Ladenstufe]
export const FARBEN = [
  ['sakura', 'wall', 'Kirschblüten-Tapete', 4000, 1], ['herring', 'floor', 'Fischgrät-Parkett', 4500, 1], ['polar', 'light', 'Polarlicht', 3000, 1],
  ['damask', 'wall', 'Rosé-Damast', 6500, 2], ['marble', 'floor', 'Weißer Marmor', 7000, 2], ['abendrot', 'light', 'Abendrot', 4500, 2],
  ['scallop', 'wall', 'Meerjungfrau-Schuppen', 9000, 3], ['sternzelt', 'light', 'Sternenzelt', 6000, 3],
  ['ivy', 'wall', 'Efeu-Ranken', 12000, 4], ['mosaic', 'floor', 'Mosaik', 12000, 4], ['traumlicht', 'light', 'Traumlicht', 9000, 4], // Inselleben 23
  ['gilded', 'wall', 'Goldstuck', 18000, 5], ['kerzenmeer', 'light', 'Kerzenmeer', 12000, 5],
];
export const owns = (s, id) => !!s.u22?.own?.[id];
// Darf diese Tapete / dieser Boden ins Zimmer? Muster aus dem Farbenladen erst nach dem Kauf
export function styleOk(s, kind, id) {
  const d = styleDef(kind, id), P = d && (kind === 'wall' ? WALL_PATS : FLOOR_PATS).find(p => p[0] === d[3]);
  return !!d && (!P?.[2] || owns(s, P[0]));
}
export const lightOk = (s, id) => { const L = LIGHTS.find(l => l[0] === id); return !!L && (!L[3] || owns(s, id)); };
function farben22(s, a, out) {
  const F = FARBEN.find(f => f[0] === a.id), U = need(s);
  if (a.op !== 'buy' || !F || U.own[F[0]]) return false;
  if (E21.tierOf(s, 'farben') < F[4]) { out.msg = `🦚 ${F[2]} gibt es ab ${E21.TIER_NAME[F[4]]}.`; return false; }
  if (s.money < F[3]) { out.msg = 'Nicht genug Taler.'; return false; }
  s.money -= F[3];
  U.own[F[0]] = 1;
  out.msg = `🦚 ${F[2]} gehört euch – im Handy unter Wohnen & Stil ➜ Traumhaus ➜ ${F[1] === 'light' ? 'Fenster ➜ Licht' : 'Tapete'} in jedem Zimmer zu haben.`;
  out.snd = 'coin';
  return true;
}

// ---------- 🦢 Gartenhof Rosenbogen ----------
export const GARTEN = Object.keys(PLACE).filter(k => PLACE[k].excl && !PLACE[k].i24); // i24: Andenken & Belohnungen von den Insel-Erweiterungen
export const BLATT = [25, 45, 70, 100, 140]; // so viele Blütenblätter kostet ein Stück je nach seiner Stufe (statt Taler)
export const blattPrice = id => BLATT[[1, 2, 3, 4, 5].map(t => E21.tierLvl('garten', t)).indexOf(PLACE[id]?.lvl)] || 0;
function garten22(s, a, out) {
  if (a.op !== 'trade' || !GARTEN.includes(a.id)) return false;
  const P = PLACE[a.id], n = blattPrice(a.id);
  if ((s.level | 0) < P.lvl) { out.msg = `🦢 ${P.name} gibt es ab Level ${P.lvl}.`; return false; }
  if (!n || !S.takeInvX(s, 'bluetenblatt', n)) { out.msg = `🌸 Dafür braucht ihr ${n} Kirschblütenblätter von der Blüteninsel.`; return false; }
  S.addInvX(s, a.id, 1);
  out.msg = `🦢 „Wunderschöne Blätter! Hier, ${P.name} – viel Freude damit.“`;
  out.snd = 'coin';
  return true;
}

// ---------- 🌸 Blüteninsel (Reisebüro Fernweh) ----------
export const ISLE = { x: 0, z: -2100 };
// Ausbaustufen: [Preis, ab Level, Halbmesser der Insel, Name, was dazukommt]
export const STAGES = [
  [50000, 18, 9, 'Kirschblütenhain', 'Sechs Kirschbäume (jeden Tag Blütenblätter pflücken), die Liebesbank und ein Bootssteg.'],
  [90000, 24, 13, 'Teehaus & Wunschbrunnen', 'Die Insel wird größer: ein Teehaus für eine Tasse zu zweit, ein Wunschbrunnen und vier Kirschbäume mehr.'],
  [150000, 30, 17, 'Lichtergarten', 'Noch größer: Laternen ringsum, ein Beet mit goldenen Blüten und der Sternenpavillon für Sternschnuppen.'],
  [220000, 36, 21, 'Koi-Teich', 'Die Insel wächst weiter: ein Teich mit roter Brücke und Koi zum Füttern, vier Kirschbäume mehr.'], // Inselleben 23
  [350000, 42, 25, 'Himmelsgarten', 'Am größten: der uralte Mutterbaum, an den ihr zu zweit Wunschbänder bindet, und ein zweiter Laternenring.'],
];
export const zone22 = z => (z < -1950 ? 'bluete' : null);
export const stage = s => Math.max(0, Math.min(STAGES.length, s.u22?.isle | 0));
export const isleR = s => STAGES[stage(s) - 1]?.[2] || 0;
const ring = (n, r, off = 0) => Array.from({ length: n }, (_, i) => { const a = off + i / n * Math.PI * 2; return [Math.round(Math.cos(a) * r * 10) / 10, Math.round(Math.sin(a) * r * 10) / 10]; });
// Bäume je Stufe: sechs im inneren Ring, dann vier weiter draußen
export const TREES22 = [...ring(6, 5.2), ...ring(4, 9.6, Math.PI / 4), ...ring(4, 18.5, Math.PI / 4)].map(([x, z], i) => ({ x, z, st: i < 6 ? 1 : i < 10 ? 2 : 4 })); // der Weg vom Steg (Süden) zur Mitte bleibt frei
export const BENCH = { x: 0, z: -2.2 }, TEA = { x: 9.4, z: -4.2, w: 1.6, d: 1.3 }, WELL = { x: -9.4, z: -3.6, r: 0.9 };
export const GOLD = [[-2.2, -13.2], [0, -13.8], [2.2, -13.2]], PAVILION = { x: 0, z: -11, r: 1.6 };
export const LAMPS22 = ring(10, 15, 0.3).filter(([x, z]) => !(z > 13 && Math.abs(x) < 3));
export const KOI = { x: 11, z: 5, r: 2.2 }, MOTHER = { x: 0, z: -20, r: 1.6 }; // Stufe 4 und 5 (Inselleben 23)
// Rote Brücke über den Koi-Teich (von West nach Ost): begehbar, Figuren laufen über den Bogen (wie bridgeY in island.js)
export const KOI_BRIDGE = { half: 2.6, w: 0.42 };
const onKoiBridge = (lx, lz) => Math.abs(lz - KOI.z) < KOI_BRIDGE.w && Math.abs(lx - KOI.x) <= KOI_BRIDGE.half + 0.1;
export function koiBridgeY(s, x, z) {
  const lx = x - ISLE.x, lz = z - ISLE.z;
  if (stage(s) < 4 || !onKoiBridge(lx, lz)) return 0;
  return 0.11 + Math.sin(Math.max(0, Math.min(1, (lx - KOI.x + KOI_BRIDGE.half) / (2 * KOI_BRIDGE.half))) * Math.PI) * 0.45;
}
export const LAMPS22B = ring(8, 22, Math.PI / 8).filter(([x, z]) => !(z > 20 && Math.abs(x) < 3));
const treeOn = (s, t) => t.st <= stage(s);
const local = (x, z) => [x - ISLE.x, z - ISLE.z];
const onDock = (R, lx, lz) => Math.abs(lx) <= 1.1 && lz > R - 0.6 && lz <= R + 2.4;
export function blocked22(s, x, z) {
  const R = isleR(s), [lx, lz] = local(x, z);
  if (!R) return true;
  if (onDock(R, lx, lz)) return false;
  if (Math.hypot(lx, lz) > R - 0.4) return true;
  if (TREES22.some(t => treeOn(s, t) && Math.hypot(lx - t.x, lz - t.z) < 0.55)) return true;
  if (Math.abs(lx - BENCH.x) < 0.9 && Math.abs(lz - BENCH.z) < 0.35) return true;
  if (stage(s) >= 2 && (Math.abs(lx - TEA.x) < TEA.w && Math.abs(lz - TEA.z) < TEA.d || Math.hypot(lx - WELL.x, lz - WELL.z) < WELL.r)) return true;
  if (stage(s) >= 3 && (Math.hypot(lx - PAVILION.x, lz - PAVILION.z) < PAVILION.r - 0.3 || LAMPS22.some(([px, pz]) => Math.hypot(lx - px, lz - pz) < 0.3))) return true;
  if (stage(s) >= 4 && Math.hypot(lx - KOI.x, lz - KOI.z) < KOI.r && !onKoiBridge(lx, lz)) return true; // über die Brücke darf man
  if (stage(s) >= 5 && (Math.hypot(lx - MOTHER.x, lz - MOTHER.z) < MOTHER.r || LAMPS22B.some(([px, pz]) => Math.hypot(lx - px, lz - pz) < 0.3))) return true;
  return false;
}
const night = s => hour(s) >= 20 || hour(s) < 4;
export function resolve22(s, me, sel, at) {
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, [lx, lz] = local(px, pz), R = isleR(s), U = need(s), st = stage(s);
  if (lz > R + 0.6 && Math.abs(lx) <= 1.4) return { go: 'pier', label: '⛵ Zurück zur Insel', tiles: [] };
  const i = TREES22.findIndex(t => treeOn(s, t) && Math.hypot(lx - t.x, lz - t.z) < 1.25);
  if (i >= 0) return U.pick[i] === s.day ? { label: '🌸 Für heute gepflückt – morgen blüht es wieder', tiles: [] } : { a: { t: 'isle22', op: 'pick', i }, label: '🌸 Blütenblätter sammeln', tiles: [] };
  if (Math.abs(lx - BENCH.x) < 1.4 && Math.abs(lz - BENCH.z) < 1.0) {
    const me2 = U.love?.day === s.day && U.love.who?.[me.key || who(s)];
    return me2 ? { label: U.love.done ? '💞 Heute schon zusammen gesessen' : '💞 Wartet auf euren Schatz …', tiles: [] } : { a: { t: 'isle22', op: 'love' }, label: '💞 Auf die Liebesbank', tiles: [] };
  }
  if (st >= 2 && Math.abs(lx - TEA.x) < TEA.w + 0.9 && Math.abs(lz - TEA.z) < TEA.d + 0.9) return U.tea === s.day ? { label: '🍵 Der Tee für heute ist getrunken', tiles: [] } : { a: { t: 'isle22', op: 'tea' }, label: '🍵 Kirschblütentee trinken', tiles: [] };
  if (st >= 2 && Math.hypot(lx - WELL.x, lz - WELL.z) < WELL.r + 0.9) return U.wish === s.day ? { label: '🪙 Heute schon gewünscht', tiles: [] } : { a: { t: 'isle22', op: 'wish' }, label: '🪙 Taler in den Wunschbrunnen (100)', tiles: [] };
  if (st >= 4 && Math.hypot(lx - KOI.x, lz - KOI.z) < KOI.r + 1.0) return U.koi === s.day ? { label: '🐟 Die Koi sind satt – morgen wieder', tiles: [] } : { a: { t: 'isle22', op: 'koi' }, label: '🐟 Koi füttern', tiles: [] };
  if (st >= 5 && Math.hypot(lx - MOTHER.x, lz - MOTHER.z) < MOTHER.r + 1.1) {
    const mine = U.band?.day === s.day && U.band.who?.[me.key || who(s)];
    return mine ? { label: U.band.done ? '🎐 Eure Wunschbänder wehen im Wind' : '🎐 Wartet auf euren Schatz …', tiles: [] } : { a: { t: 'isle22', op: 'band' }, label: '🎐 Wunschband an den Mutterbaum binden', tiles: [] };
  }
  if (st >= 3) {
    const g = GOLD.findIndex(([x, z]) => Math.hypot(lx - x, lz - z) < 0.9);
    if (g >= 0) return U.gold[g] === s.day ? { label: '🌼 Morgen blüht sie wieder', tiles: [] } : { a: { t: 'isle22', op: 'gold', i: g }, label: '🌼 Goldene Blüte pflücken', tiles: [] };
    if (Math.hypot(lx - PAVILION.x, lz - PAVILION.z) < PAVILION.r + 0.9) return U.star === s.day ? { label: '🌠 Heute schon Sternschnuppen gezählt', tiles: [] } : night(s) ? { a: { t: 'isle22', op: 'star' }, label: '🌠 Sternschnuppen schauen', tiles: [] } : { label: '🌠 Sternenpavillon – abends ab 20 Uhr', tiles: [] };
  }
  return null;
}
function isle22(s, a, out) {
  const U = need(s), st = stage(s), me = who(s);
  if (a.op === 'stage') { // Ausbau im Reisebüro
    const n = st, P = STAGES[n];
    if (!P) { out.msg = '🌸 Größer wird die Blüteninsel nicht.'; return false; }
    if ((s.level | 0) < P[1] || E21.tierOf(s, 'reise') < n + 1) { out.msg = `🐧 ${P[3]}: ab Insel-Level ${P[1]}.`; return false; }
    if (s.money < P[0]) { out.msg = `🐧 ${P[3]} kostet ${fmt(P[0])} Taler.`; return false; }
    s.money -= P[0];
    U.isle = n + 1;
    (s.diary ||= []).push({ day: s.day, icon: '🌸', text: n ? `Die Blüteninsel ist gewachsen: ${P[3]}!` : 'Die Blüteninsel entdeckt!' });
    out.msg = `🌸 ${P[3]}! ${n ? 'Die Blüteninsel ist gewachsen.' : 'Käpt\'n Flossi fährt euch ab jetzt hin.'}`;
    out.snd = 'fanfare';
    return true;
  }
  if (!st) return false;
  if (a.op === 'pick') {
    const t = TREES22[a.i];
    if (!Number.isInteger(a.i) || !t || !treeOn(s, t) || U.pick[a.i] === s.day) return false;
    U.pick[a.i] = s.day;
    const n = 2 + (st >= 3 ? 1 : 0);
    S.addInvX(s, 'bluetenblatt', n);
    s.stats.petals22 = (s.stats.petals22 || 0) + n;
    S.addXpX(s, 2, out);
    out.msg = `🌸 +${n} Kirschblütenblätter`;
    out.snd = 'harvest';
    return true;
  }
  if (a.op === 'love') {
    if (U.love?.day !== s.day) U.love = { day: s.day, who: {} };
    if (U.love.who[me]) return false;
    U.love.who[me] = 1;
    if (Object.keys(U.love.who).length >= 2 && !U.love.done) { U.love.done = 1; addLove(s, 25, out); S.addXpX(s, 10, out); out.msg = '💞 Zusammen auf der Liebesbank unter den Kirschblüten. +25 Herzpunkte'; out.snd = 'love'; }
    else out.msg = '💞 Ein schöner Platz – zu zweit ist es noch schöner.';
    return true;
  }
  if (a.op === 'tea' && st >= 2 && U.tea !== s.day) {
    U.tea = s.day; addLove(s, 10, out); S.addXpX(s, 20, out);
    out.msg = '🍵 Kirschblütentee im Teehaus – warm und süß. +10 Herzpunkte'; out.snd = 'love';
    return true;
  }
  if (a.op === 'wish' && st >= 2 && U.wish !== s.day) {
    if (s.money < 100) { out.msg = 'Dafür braucht ihr 100 Taler.'; return false; }
    s.money -= 100; U.wish = s.day;
    const r = Math.random();
    if (r < 0.35) { const m = 200 + Math.floor(Math.random() * 9) * 100; s.money += m; out.msg = `🪙 Der Brunnen glitzert: ${fmt(m)} Taler!`; }
    else if (r < 0.65) { S.addInvX(s, 'bluetenblatt', 6); out.msg = '🌸 Ein Windstoß: 6 Kirschblütenblätter!'; }
    else if (r < 0.95) { const f = E21.giveFind(s, E21.findPick(s, 0.5)); out.msg = `✨ Im Brunnen lag ${ITEMS[f].icon} ${ITEMS[f].name}!`; }
    else { S.addInvX(s, 'goldbluete', 1); out.msg = '🌼 Ein Wunder: eine Goldene Blüte!'; }
    out.snd = 'coin';
    return true;
  }
  if (a.op === 'gold' && st >= 3) {
    if (!Number.isInteger(a.i) || !GOLD[a.i] || U.gold[a.i] === s.day) return false;
    U.gold[a.i] = s.day; S.addInvX(s, 'goldbluete', 1); S.addXpX(s, 6, out);
    out.msg = '🌼 Eine Goldene Blüte!'; out.snd = 'harvest';
    return true;
  }
  if (a.op === 'koi' && st >= 4 && U.koi !== s.day) {
    U.koi = s.day; addLove(s, 8, out); S.addXpX(s, 40, out);
    let extra = '';
    if (Math.random() < 0.3) { const f = E21.giveFind(s, E21.findPick(s, 0.6)); extra = ` Ein Koi bringt euch ${ITEMS[f].icon} ${ITEMS[f].name}!`; }
    out.msg = `🐟 Die Koi drängeln sich um das Futter.${extra} +8 Herzpunkte`; out.snd = 'water';
    return true;
  }
  if (a.op === 'band' && st >= 5) { // Wunschband: erst wenn ihr beide eins gebunden habt, erfüllt der Mutterbaum die Wünsche
    if (U.band?.day !== s.day) U.band = { day: s.day, who: {} };
    if (U.band.who[me]) return false;
    U.band.who[me] = 1;
    if (Object.keys(U.band.who).length >= 2 && !U.band.done) { U.band.done = 1; addLove(s, 30, out); S.addInvX(s, 'goldbluete', 2); S.addXpX(s, 60, out); out.msg = '🎐 Zwei Wunschbänder flattern im Mutterbaum – und es regnet Blüten. +30 Herzpunkte, 2 Goldene Blüten'; out.snd = 'love'; }
    else out.msg = '🎐 Ein Wunschband allein ist schön – zwei sind schöner.';
    return true;
  }
  if (a.op === 'star' && st >= 3 && U.star !== s.day && night(s)) {
    U.star = s.day; addLove(s, 15, out); S.addXpX(s, 30, out);
    out.msg = '🌠 Ihr zählt Sternschnuppen im Pavillon und wünscht euch etwas. +15 Herzpunkte'; out.snd = 'love';
    return true;
  }
  return false;
}

// ---------- Laden, Begrüßung ----------
const days = o => Object.fromEntries(Object.entries(obj(o)).filter(([k, v]) => /^\d+$/.test(k) && Number.isInteger(v)));
export function migrate22(s) {
  const U = s.u22 = obj(s.u22);
  U.own = Object.fromEntries(Object.keys(obj(U.own)).filter(id => FARBEN.some(f => f[0] === id)).map(id => [id, 1]));
  U.isle = Math.max(0, Math.min(STAGES.length, Number.isInteger(U.isle) ? U.isle : 0));
  U.pick = days(U.pick); U.gold = days(U.gold);
  for (const k of ['love', 'band']) if (U[k] && (typeof U[k] !== 'object' || !U[k].who || typeof U[k].who !== 'object')) delete U[k];
  for (const k of ['tea', 'wish', 'star', 'koi']) if (U[k] !== undefined && !Number.isInteger(U[k])) delete U[k];
}
// nur beim Gastgeber (tickX): einmal der Begrüßungsbrief
export function tick22(s) {
  const U = need(s);
  if (U.hello) return false;
  U.hello = 1;
  note(s, '🏡 Neu: Rund ums Haus', 'Ihr Lieben,\nin der Neuen Gasse haben die letzten drei Läden aufgemacht:\n🦢 Gartenhof Rosenbogen (ab Level 10) – Gartenschmuck, dazu Veranda, Hauslaternen und Vorgarten für euer Haus.\n🦚 Farbenladen Pinselstrich (ab Level 13) – Tapeten, Böden und Lichtstimmungen, die es nirgends sonst gibt.\n🐧 Reisebüro Fernweh (ab Level 18) – die Blüteninsel, die mit euch wächst.\nUnd im Traumhaus warten vier neue Zimmer: Atelier, Musikzimmer, Wellness-Oase und Sternwarte.\nEure Rosi');
  return true;
}
export const E22_ACTIONS = { farben22, garten22, isle22 };
