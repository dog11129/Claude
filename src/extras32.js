// Inselleben 32 „Lebendiges Zuhause“ – Spielregeln beim Host für:
//  · 🛁 zu zweit baden (einmal am Tag Herzpunkte), 🍽️ am Tisch essen, 🎯 Tischspiele (Dart, Billard, Kicker, Tischtennis:
//    jede:r spielt seine Runde, die Punkte werden verglichen), 📋 Zimmer-Vorlagen (Einrichtung merken und woanders
//    wieder aufbauen), 🏠 ein Nachbar kommt zu Besuch und sagt etwas zur Einrichtung.
// Zustand: s.u32 = { bath: Tag, meal: Tag, duel: Tag, games: { Spiel: { day, today: { wer: Punkte }, best: { wer: Punkte } } },
//                    tpl: [{ name, size, items, rugs, walls, tops }], visit: { day, id, done } | null }
import { ITEMS, NPC_DATA, NPC_IDS } from './data.js';
import { FURNITURE } from './furni-data.js';
import * as S from './state.js';
import * as X from './extras.js';
import { addLove } from './features/love.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const who = s => s._who || 'host';
export const need = s => (s.u32 ||= { bath: 0, meal: 0, duel: 0, games: {}, tpl: [], visit: null });

// ---------- Tischspiele ----------
// [Name, Symbol, Möbel, Würfe je Runde, Höchstpunkte je Wurf, Text]
export const GAMES32 = {
  dart:    ['Dart', '🎯', 'dartscheibe', 5, 10, 'Tippe, wenn der Pfeil über der Mitte ist.'],
  billard: ['Billard', '🎱', 'billardtisch', 5, 10, 'Tippe bei der richtigen Stoßkraft – dann fällt die Kugel.'],
  kicker:  ['Kicker', '⚽', 'tischkicker', 5, 10, 'Tippe, wenn die Lücke frei ist.'],
  tennis:  ['Tischtennis', '🏓', 'tischtennisplatte', 5, 10, 'Tippe genau, wenn der Ball bei dir ist.'],
};
export const gameOf = k => Object.keys(GAMES32).find(g => GAMES32[g][2] === k) || null;
function play32(s, a, out) {
  const G = GAMES32[a.g], n = a.n;
  if (!G || !Number.isInteger(n) || n < 0 || n > G[3] * G[4]) return false;
  const U = need(s), me = who(s), R = (U.games[a.g] = obj(U.games[a.g]));
  if (R.day !== s.day) { R.day = s.day; R.today = {}; }
  R.today = obj(R.today); R.best = obj(R.best);
  R.today[me] = Math.max(R.today[me] || 0, n);
  const rec = n > (R.best[me] || 0);
  if (rec) R.best[me] = n;
  const other = Object.entries(R.today).find(([k]) => k !== me);
  out.msg = other ? `${G[1]} ${n} Punkte – ${n > other[1] ? 'du führst!' : n === other[1] ? 'Gleichstand!' : `${other[1] - n} fehlen noch.`}` : `${G[1]} ${n} Punkte${rec ? ' – neuer Rekord!' : ''}`;
  if (other && U.duel !== s.day) { U.duel = s.day; addLove(s, 2, out); out.msg += ' 💕 Spieleabend zu zweit (+2 Herzpunkte)'; }
  out.snd = rec ? 'fanfare' : 'coin';
  return true;
}

// ---------- Zu zweit baden, am Tisch essen ----------
function bath32(s, a, out) {
  const U = need(s);
  if (U.bath === s.day) return false;
  U.bath = s.day;
  addLove(s, 3, out);
  out.msg = '🛁 Zusammen im warmen Wasser – herrlich! (+3 Herzpunkte)';
  out.snd = 'love';
  return true;
}
function eat32(s, a, out) {
  const it = Object.hasOwn(ITEMS, a.item) ? ITEMS[a.item] : null;
  if (!it || it.cat !== 'dish' || !(s.inv[a.item] > 0)) return false;
  S.takeInvX(s, a.item, 1);
  S.addXpX(s, it.xp || 1, out);
  out.msg = `😋 ${it.icon} ${it.name} – lecker!`;
  const U = need(s);
  if (a.two && U.meal !== s.day) { U.meal = s.day; addLove(s, 2, out); out.msg += ' Zu zweit schmeckt es am besten. (+2 Herzpunkte)'; }
  out.snd = 'plopp';
  return true;
}

// ---------- Zimmer-Vorlagen ----------
export const TPL_MAX = 6;
const LAYERS = ['items', 'rugs', 'walls', 'tops'];
// Türen zu den Extra-Zimmern, Stücke mit Bewohnern (Aquarium) und alles Unbekannte bleiben, wo sie sind
const movable = o => !!FURNITURE[o?.k] && FURNITURE[o.k].rare !== 'xroom' && !o.a && !o.npc;
const ownRoom = (s, id) => (id == null ? S.roomOf(s) : Object.hasOwn(obj(s.xrooms), id) ? S.roomOf(s, id) : null);
function tpl32(s, a, out) {
  const U = need(s);
  if (a.op === 'del') { if (!U.tpl[a.i]) return false; U.tpl.splice(a.i, 1); return true; }
  const R = ownRoom(s, a.room);
  if (!R || R.id === 'studio') return false;
  if (a.op === 'save') {
    if (U.tpl.length >= TPL_MAX) { out.msg = `Mehr als ${TPL_MAX} Vorlagen passen nicht ins Heft – lösch erst eine.`; return false; }
    const T = { name: String(a.name || '').replace(/[<>&"]/g, '').trim().slice(0, 24) || `Vorlage ${U.tpl.length + 1}`, size: [...R.size] };
    let n = 0;
    for (const L of LAYERS) { T[L] = {}; for (const [k, o] of Object.entries(R[L] || {})) if (movable(o) && n < 400) { T[L][k] = { k: o.k, r: o.r || 0, ...(o.ox === 0.5 ? { ox: 0.5 } : {}), ...(o.oz === 0.5 ? { oz: 0.5 } : {}) }; n++; } }
    if (!n) { out.msg = 'Hier steht noch nichts, was sich merken ließe.'; return false; }
    U.tpl.push(T);
    out.msg = `📋 „${T.name}“ gemerkt: ${n} Stücke.`; out.snd = 'place';
    return true;
  }
  if (a.op !== 'load') return false;
  const T = U.tpl[a.i];
  if (!T) return false;
  // 1. Abräumen: alles Bewegliche zurück in die Tasche
  for (const L of LAYERS) for (const [k, o] of Object.entries(R[L] || {})) if (movable(o)) { delete R[L][k]; S.addInvX(s, o.k, 1); }
  // 2. Aufbauen: was in der Tasche ist und hier hinpasst – erst Möbel, dann Teppiche, Wandschmuck, zuletzt die Deko obendrauf
  let put = 0, miss = 0, nofit = 0;
  for (const L of LAYERS) for (const [k, o] of Object.entries(obj(T[L]))) {
    const f = FURNITURE[o?.k], [x, z] = k.split(',').map(Number);
    if (!f || !Number.isFinite(x) || !Number.isFinite(z)) continue;
    if (!(s.inv[o.k] > 0)) { miss++; continue; }
    const px = x + (o.ox || 0), pz = z + (o.oz || 0), r = f.wall ? S.wallRot(s, x, z, R) : S.okRot(f, o.r) ? o.r : 0;
    const ok = L === 'tops' ? !!S.topSpot(s, o.k, x, z, R) : (L === 'walls') === !!f.wall && (L === 'rugs') === !!f.rug && r >= 0 && S.canFurnish(s, o.k, px, pz, r, R);
    if (!ok || R[L][k]) { nofit++; continue; }
    S.takeInvX(s, o.k, 1);
    R[L][k] = { k: o.k, r, ...(L === 'items' && o.ox === 0.5 ? { ox: 0.5 } : {}), ...(L === 'items' && o.oz === 0.5 ? { oz: 0.5 } : {}) };
    put++;
  }
  out.msg = `📋 „${T.name}“ aufgebaut: ${put} von ${put + miss + nofit} Stücken${miss ? ` · ${miss} fehlen in der Tasche` : ''}${nofit ? ` · ${nofit} passen hier nicht` : ''}.`;
  out.snd = 'place';
  return true;
}

// ---------- Besuch ----------
// Jeden Morgen entscheidet sich, ob heute ein Nachbar vorbeischaut (zwischen 10 und 18 Uhr steht er dann in eurem Haus).
export const visitor = s => { const V = s.u32?.visit, h = 6 + s.dayTime * 18; return V && V.day === s.day && NPC_DATA[V.id] && h >= 10 && h < 18 ? V.id : null; };
// Wo der Besuch steht: der erste freie Platz in der Zimmermitte (Welt und Spielregeln fragen dieselbe Funktion)
export function visitSpot(s) {
  const R = S.roomOf(s), [, d] = R.size;
  return [[1, 0], [-1, 0], [0, -1], [2, 0], [-2, 0], [1, 1], [-1, 1], [2, -1], [-2, -1], [0, 1]].find(([x, z]) => !S.homeAt(s, x, z, false, R) && !(x === 0 && z === (d - 1) / 2)) || [0, 0];
}
const count = (s, fn) => [s.home.items, s.home.rugs, s.home.walls, s.home.tops].reduce((n, m) => n + Object.values(m || {}).filter(o => FURNITURE[o?.k] && fn(FURNITURE[o.k], o)).length, 0);
export function visitLine(s) {
  const rugs = count(s, f => f.rug && !f.ceil), plants = count(s, f => f.cat === 'pflanzen'), lamps = count(s, f => f.cat === 'licht'), seats = count(s, f => f.sit), all = count(s, () => true);
  const sets = {};
  for (const m of [s.home.items, s.home.rugs, s.home.walls]) for (const o of Object.values(m || {})) { const st = FURNITURE[o?.k]?.set; if (st) sets[st] = (sets[st] || 0) + 1; }
  const top = Object.entries(sets).sort((a, b) => b[1] - a[1])[0];
  const lines = [];
  if (all < 6) lines.push('Noch ein bisschen kahl hier – aber das wird!');
  if (rugs >= 3) lines.push(`${rugs} Teppiche! Hier läuft man wie auf Wolken.`); else if (!rugs) lines.push('Ein Teppich würde es noch gemütlicher machen.');
  if (plants >= 4) lines.push('So viele Pflanzen – wie im Wintergarten!');
  if (lamps >= 4) lines.push('Abends muss das herrlich leuchten bei euch.');
  if (!seats) lines.push('Ähm … wo setzt man sich hier eigentlich hin?');
  if (top && top[1] >= 4) lines.push('Alles aus einem Guss – diese Serie steht euch!');
  if (all >= 25) lines.push('Bei euch gibt es in jeder Ecke etwas zu entdecken.');
  lines.push('Schön habt ihr es hier. Ich komme gern wieder!');
  return lines[(s.day * 7 + all) % lines.length];
}
function visit32(s, a, out) {
  const U = need(s), id = visitor(s);
  if (!id) return false;
  out.msg = `${NPC_DATA[id].icon} ${NPC_DATA[id].name}: „${visitLine(s)}“`;
  if (!U.visit.done) { U.visit.done = 1; X.befriend(s, id, 15); out.snd = 'love'; }
  return true;
}
export function resolveVisit32(s, lx, lz) {
  const id = visitor(s);
  if (!id) return null;
  const [x, z] = visitSpot(s);
  return Math.hypot(lx - x, lz - z) < 0.75 ? { a: { t: 'visit32' }, label: `💬 Mit ${NPC_DATA[id].name} plaudern`, tiles: [] } : null;
}

export function morning32(s) {
  const U = need(s), ids = NPC_IDS.filter(id => NPC_DATA[id]);
  U.visit = ids.length && (s.day * 13 + 5) % 5 < 3 ? { day: s.day, id: ids[(s.day * 7 + 3) % ids.length], done: 0 } : null; // an drei von fünf Tagen
}
export function migrate32(s) {
  const U = need(s);
  for (const k of ['bath', 'meal', 'duel']) if (!Number.isInteger(U[k])) U[k] = 0;
  U.games = obj(U.games);
  for (const g of Object.keys(U.games)) if (!GAMES32[g]) delete U.games[g];
  U.tpl = (Array.isArray(U.tpl) ? U.tpl : []).filter(T => T && typeof T === 'object' && typeof T.name === 'string').slice(0, TPL_MAX);
  if (U.visit && (typeof U.visit !== 'object' || !NPC_DATA[U.visit.id])) U.visit = null;
  for (const o of Object.values(s.obj || {})) for (const q of ['ox', 'oz']) if (o && q in o && !(Number.isFinite(o[q]) && Math.abs(o[q]) <= 0.5)) delete o[q]; // frei gestellte Deko: nur gültige Abstände
}
export const E32_ACTIONS = { play32, bath32, eat32, tpl32, visit32 };
