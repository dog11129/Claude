// Inselleben 39 „Inselfieber“ – Regeln (laufen beim Host; ohne Grafik):
//  · Tagesware (hotOf): ein gebasteltes oder gekochtes Stück bringt heute im Laden das Doppelte
//  · Geschenkpapier (wrap): eingepackte Geschenke bringen mehr Freundschaft
//  · Tagesstempel (stamp39): Bonus für jeden echten Tag in Folge
//  · Wespen (waspStart aus state.shake, wasp39, heal39): Verfolgung, Stich, Medizin
//  · Bescherung am Lichterfest (wichtel39), Zierkugeln im Winter (kugel aus state.shake)
//  · Sammler zu Besuch (col39): kaufen zum 1,5-fachen, bauen aus drei gleichen Tieren ein Modell
//  · Otter (otterMaybe aus state.dive, otter39): tauscht eine Muschel gegen Perlmutt und einen Bauplan
//  · Geräuschkulisse je Zimmer (amb39), Nachbarhaus umsetzen (move39)
// Zustand: s.u39 – alte Spielstände bekommen nur dieses Feld dazu.
import { ITEMS, RECIPES, ALBUM, SEA, weekday } from './data.js';
import { FURNITURE } from './furni-data.js';
import { FURN39 } from './furni-data39.js';
import { PLAZA } from './island.js';
import * as S from './state.js';
import * as X from './extras.js';
import { who, note } from './features/util.js';
import { PERSONA } from './features/persona.js';
import { now15 } from './features/advent.js';
import * as E35 from './extras35.js';
import { COLLECT, COL_PAY, COL_MODEL_N, OTTER_SAY, WICHTEL_SAY, STING_SAY, AMB, MOVE_PRICE, STAMP_BASE, KUGEL_MAX } from './talk39.js';

const need = s => (s.u39 ||= { stamp: {}, wasp: {}, sting: {}, wichtel: null, kugel: null, col: null, orders: [], otter: null, amb: {} });
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n.toLocaleString('de-DE');
const today = (o, s) => (o && o.day === s.day ? o : null);
const isNpc = id => typeof id === 'string' && Object.hasOwn(PERSONA, id);
const key = (x, z) => `${x},${z}`;

// ---------- Tagesware ----------
const HOT = [...new Set(Object.values(RECIPES).filter(r => !r.gem && !r.star && !r.otter && (ITEMS[r.out]?.sell || 0) > 0 && !ITEMS[r.out].gear).map(r => r.out))]; // Gebasteltes und Gekochtes, das der Laden ankauft
export const hotOf = s => (HOT.length ? HOT[E35.hash('hot' + s.day) % HOT.length] : null);
export const hotFactor = (s, id) => (id === hotOf(s) ? 2 : 1);

// ---------- Geschenkpapier: liegt ein Bogen in der Tasche, wird das Geschenk eingepackt (state.gift, extras.vgift) ----------
export function wrap(s, id, r, out) {
  if (r === 'dislike' || !S.takeInvX(s, 'geschenkpapier', 1)) return;
  X.befriend(s, id, 20);
  out.msg = '🎁 Hübsch eingepackt – die Freude ist gleich viel größer!';
}

// ---------- Tagesstempel: jeden echten Tag einmal, in Folge wird es mehr ----------
const dayNo = () => { const t = +now15(); return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 864e5); };
export const stampOf = (s, w) => { const r = s.u39?.stamp?.[w], d = dayNo(); return { n: r && r.d >= d - 1 ? r.n : 0, open: !r || r.d !== d }; };
export const stampPay = n => STAMP_BASE * Math.min(Math.max(n, 1), 7);
function stamp39(s, a, out) {
  const u = need(s), w = who(s), d = dayNo(), r = u.stamp[w];
  if (r?.d === d) return false;
  const n = r && r.d === d - 1 ? r.n + 1 : 1, pay = stampPay(n);
  u.stamp[w] = { d, n };
  s.money += pay;
  if (n % 7 === 0) S.learn(s, out); // jede volle Woche: ein Bauplan obendrauf
  out.msg = `📅 Tag ${n} in Folge: ${fmt(pay)} Taler${n % 7 === 0 ? ' – und ein Bauplan für die volle Woche!' : n < 7 ? `. Morgen gibt es ${fmt(stampPay(n + 1))}.` : '.'}`;
  out.snd = 'coin';
  return true;
}

// ---------- Wespen ----------
export const WASP_SECS = 7;
export const waspOf = (s, w) => (s.u39?.wasp?.[w] > s.time ? s.u39.wasp[w] : 0);
export const stung = (s, w) => s.u39?.sting?.[w] === s.day;
export function waspStart(s, out) {
  need(s).wasp[who(s)] = s.time + WASP_SECS;
  out.msg = '🐝 Ein Wespennest! Kescher schwingen – oder schnell ins Haus!'; out.wasp = 1;
}
function sting(s, w) { const u = need(s); delete u.wasp[w]; u.sting[w] = s.day; }
function wasp39(s, a, out) {
  const u = need(s), w = who(s);
  if (!(u.wasp[w] > 0)) return false;
  if (a.op === 'catch') { delete u.wasp[w]; S.addInvX(s, 'wespe', 1); out.msg = '🥅 Erwischt! Der ganze Schwarm zappelt im Kescher.'; out.snd = 'found'; }
  else if (a.op === 'flee') { delete u.wasp[w]; out.msg = '🚪 Puh – im Haus bist du sicher.'; }
  else { sting(s, w); out.msg = '🐝 Autsch! Gestochen – das Auge schwillt zu. 💊 Medizin hilft (Krämerladen).'; out.snd = 'fail'; }
  return true;
}
function heal39(s, a, out) {
  const u = need(s), w = who(s);
  if (u.sting[w] !== s.day || !S.takeInvX(s, 'medizin', 1)) return false;
  delete u.sting[w];
  out.msg = '💊 Schon besser – die Schwellung ist weg.'; out.snd = 'love';
  return true;
}

// ---------- Bescherung am Lichterfest: ihr seid die Wichtel ----------
export const wichtelDay = s => S.festOf(s.day) === 'lichter';
export const wichtelGot = s => today(s.u39?.wichtel, s)?.got || {};
export const wichtelLeft = s => (wichtelDay(s) ? E35.everyone(s).filter(id => !wichtelGot(s)[id]) : []);
function wichtel39(s, a, out) {
  if (!wichtelDay(s) || !isNpc(a.id) || !E35.everyone(s).includes(a.id)) return false;
  const u = need(s), W = today(u.wichtel, s) || (u.wichtel = { day: s.day, got: {} });
  if (W.got[a.id]) return false;
  W.got[a.id] = who(s);
  X.befriend(s, a.id, 30);
  out.taleSay = pick(WICHTEL_SAY); out.snd = 'love';
  if (!wichtelLeft(s).length) { S.addInvX(s, 'wichtelberg', 1); s.money += 3000; out.msg = '🎄 Alle beschenkt! Zum Dank: ein 🎁 Geschenkeberg und 3.000 Taler aus der Wichtelkasse.'; out.snd = 'fanfare'; }
  return true;
}

// ---------- Zierkugeln: im Winter hängen sie in den Bäumen (state.shake fragt hier nach) ----------
export const winter = s => S.seasonOf(s.day) === 'winter';
export function kugel(s) {
  if (!winter(s)) return false;
  const u = need(s), k = today(u.kugel, s) || (u.kugel = { day: s.day, n: 0 });
  if (k.n >= KUGEL_MAX || Math.random() > 0.45) return false;
  k.n++;
  return true;
}

// ---------- Sammler zu Besuch ----------
export const COL_AT = [PLAZA.x + 3.1, PLAZA.z + 0.6];
export const colOf = s => (s.intro?.on ? null : Object.keys(COLLECT).find(k => COLLECT[k].wd === weekday(s.day)) || null);
export const colList = kind => (kind === 'bug' ? ALBUM.bug : kind === 'fish' ? [...ALBUM.fish, ...ALBUM.sea] : []);
export const colPay = (s, id) => Math.max(10, Math.round(S.price(s, id) * COL_PAY));
export const colTotal = s => colList(colOf(s)).reduce((n, id) => n + (s.inv[id] || 0) * colPay(s, id), 0);
export const colOrdered = (s, w) => today(s.u39?.col, s)?.ord?.[w] || null;
function col39(s, a, out) {
  const kind = colOf(s), u = need(s), w = who(s), list = colList(kind);
  if (!kind) return false;
  if (a.op === 'sell') {
    let pay = 0, n = 0;
    for (const id of list) { const have = s.inv[id] || 0; if (have > 0 && S.takeInvX(s, id, have)) { pay += have * colPay(s, id); n += have; } }
    if (!n) return false;
    s.money += pay;
    out.msg = `${COLLECT[kind].icon} ${COLLECT[kind].name} nimmt ${n} ${n === 1 ? 'Tier' : 'Tiere'} für ${fmt(pay)} Taler.`; out.snd = 'coin';
    return true;
  }
  if (a.op === 'model') {
    const C = today(u.col, s) || (u.col = { day: s.day, ord: {} });
    if (C.ord[w] || !list.includes(a.id) || !FURNITURE['modell_' + a.id] || !S.takeInvX(s, a.id, COL_MODEL_N)) return false;
    C.ord[w] = a.id; u.orders.push({ id: a.id, who: w });
    out.msg = `🛠️ ${COLLECT[kind].name} baut dir ein Modell: ${ITEMS[a.id].icon} ${ITEMS[a.id].name}. Morgen liegt es im Briefkasten.`; out.snd = 'found';
    return true;
  }
  return false;
}

// ---------- Otter ----------
export const OTTER_WANTS = SEA.map(f => f[0]).filter(id => /muschel|auster|schnecke/.test(id));
export const MEER_IDS = Object.keys(FURN39).filter(id => FURN39[id].otter);
export const otterNow = s => { const o = today(s.u39?.otter, s); return o && !o.done ? o : null; };
export function otterMaybe(s, id, out, at) { // aus state.dive: taucht ihr eine Muschel herauf, wird er neugierig – einmal am Tag
  const u = need(s);
  if (!OTTER_WANTS.includes(id) || today(u.otter, s) || Math.random() > 0.7) return;
  u.otter = { day: s.day, who: who(s), id, done: 0, x: +at?.x || 0, z: +at?.z || 0 };
  out.otter = 1;
}
function otter39(s, a, out) {
  const o = otterNow(s);
  if (!o) return false;
  if (a.op !== 'give') { o.done = 1; out.taleSay = 'Auch gut. Wer loslässt, hat beide Pfoten frei.'; return true; }
  const id = OTTER_WANTS.find(k => k === a.id && s.inv[k] > 0);
  if (!id || !S.takeInvX(s, id, 1)) return false;
  o.done = 1;
  const rid = MEER_IDS.map(k => 'f_' + k).find(k => RECIPES[k] && !s.recipes[k]);
  S.addInvX(s, 'perlmutt', rid ? 2 : 4);
  if (rid) { s.recipes[rid] = s.day; out.learned = rid; }
  out.taleSay = pick(OTTER_SAY);
  out.msg = rid ? `🦦 Zum Dank: 2× 🐚 Perlmutt und der Bauplan für ${ITEMS[RECIPES[rid].out].icon} ${ITEMS[RECIPES[rid].out].name}!` : '🦦 Zum Dank: 4× 🐚 Perlmutt.';
  out.snd = 'found';
  return true;
}

// ---------- Geräuschkulisse je Zimmer ----------
export const ambOf = (s, room) => s.u39?.amb?.[room || 'main'] || '';
function amb39(s, a, out) {
  const u = need(s), room = a.room == null ? 'main' : a.room;
  if (typeof room !== 'string' || room.length > 24 || !(a.k === '' || Object.hasOwn(AMB, a.k))) return false;
  if (a.k) { if (!Object.hasOwn(u.amb, room) && Object.keys(u.amb).length >= 40) return false; u.amb[room] = a.k; } else delete u.amb[room];
  out.msg = a.k ? `${AMB[a.k][0]} ${AMB[a.k][1]} – so klingt dieses Zimmer jetzt.` : '🔇 Dieses Zimmer ist wieder still.';
  return true;
}

// ---------- Nachbarhaus umsetzen ----------
function move39(s, a, out) {
  const r = s.residents?.[a.id], x = a.x, z = a.z;
  if (!r?.home || !Object.hasOwn(s.residents, a.id) || !Number.isInteger(x) || !Number.isInteger(z)) return false;
  const o = s.obj[r.home], nk = key(x, z);
  if (o?.k !== 'nachbarhaus' || o.who !== a.id || nk === r.home) return false;
  if (s.moving?.id === a.id) { out.msg = '📦 Heute ist Umzugstag – erst die Kartons, dann das Haus.'; return false; }
  if (!S.canPlace(s, x, z) || s.paths?.[nk]) { out.msg = '🏠 Dort ist kein Platz für ein Haus – stell dich vor ein freies Feld.'; return false; }
  if (s.money < MOVE_PRICE) { out.msg = `🪙 Das Umsetzen kostet ${fmt(MOVE_PRICE)} Taler.`; return false; }
  s.money -= MOVE_PRICE;
  delete s.obj[r.home]; s.obj[nk] = o; r.home = nk;
  out.msg = `🏠 ${X.pname(a.id)} wohnt jetzt hier. Die Umzugshelfer waren schnell!`; out.snd = 'build';
  return true;
}

// ---------- Was der Nachbar im Gespräch sagt (E35.PLAN_MORE): Bescherung und Mitleid nach dem Wespenstich ----------
E35.PLAN_MORE.push((s, w, id, P) => {
  if (wichtelDay(s) && !wichtelGot(s)[id] && E35.everyone(s).includes(id)) return { ...P, text: 'Frohes Lichterfest! Der Baum auf dem Dorfplatz strahlt – und du siehst aus, als hättest du etwas für mich?', choices: [['🎁 Wichtelgeschenk überreichen', { t: 'wichtel39', id }], ['Später', null]] };
  if (stung(s, w)) return { ...P, text: STING_SAY[E35.hash(id + s.day) % STING_SAY.length].replace('{p}', 'du Arme:r'), choices: [...(s.inv.medizin > 0 ? [['💊 Medizin nehmen', { t: 'heal39' }]] : []), ['Geht schon', null]] };
  return null;
});

// ---------- Was liegt vor mir? ----------
export function resolve39(s, me, at) {
  if (!colOf(s) || S.zoneOf(me) !== 'island') return null;
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, C = COLLECT[colOf(s)];
  return Math.hypot(px - COL_AT[0], pz - COL_AT[1]) < 1.4 ? { ui: 'col39', label: `${C.icon} ${C.name}`, tiles: [] } : null;
}

// ---------- Jeden Morgen, jede Sekunde, alte Stände ----------
export function morning39(s) {
  const u = need(s);
  u.wasp = {}; u.sting = {}; u.otter = null;
  for (const o of u.orders.splice(0)) if (FURNITURE['modell_' + o.id]) note(s, '🛠️ Dein Modell ist fertig', `Hallo,\ndrei Stück, viel Geduld und ein bisschen Leim: Hier ist dein Modell – ${ITEMS[o.id].name}. Stell es an einen schönen Platz!\n\nDein Sammler`, 'modell_' + o.id, 1);
}
export function tick39(s) { // Sicherheitsnetz: meldet sich der Spieler nicht (Verbindung weg), sticht die Wespe trotzdem
  const u = s.u39; let ch = false;
  if (!u) return false;
  for (const w of Object.keys(u.wasp)) if (s.time > u.wasp[w] + 4) { sting(s, w); ch = true; }
  return ch;
}
export function migrate39(s) {
  const o = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), u = need(s);
  for (const k of ['stamp', 'wasp', 'sting', 'amb']) u[k] = o(u[k]) || {};
  for (const [w, r] of Object.entries(u.stamp)) if (!o(r) || !Number.isFinite(r.d) || !Number.isFinite(r.n)) delete u.stamp[w];
  for (const [w, t] of Object.entries(u.wasp)) if (!Number.isFinite(t)) delete u.wasp[w];
  for (const [r, k] of Object.entries(u.amb)) if (!Object.hasOwn(AMB, k)) delete u.amb[r];
  for (const k of ['wichtel', 'kugel', 'col', 'otter']) u[k] = o(u[k]);
  if (u.wichtel && !o(u.wichtel.got)) u.wichtel = null;
  if (u.col && !o(u.col.ord)) u.col = null;
  if (u.kugel && !Number.isFinite(u.kugel.n)) u.kugel = null;
  if (u.otter && typeof u.otter.id !== 'string') u.otter = null;
  u.orders = (Array.isArray(u.orders) ? u.orders : []).filter(q => o(q) && typeof q.id === 'string' && Object.hasOwn(ITEMS, q.id)).slice(0, 20);
}
export const E39_ACTIONS = { stamp39, wasp39, heal39, wichtel39, col39, otter39, amb39, move39 };
