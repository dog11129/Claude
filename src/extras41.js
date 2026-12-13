// Inselleben 41 „Draußen daheim“ – Regeln (laufen beim Host; ohne Grafik):
//  · Verschenkkiste vor dem Rathaus (kiste41): Nachbarn und ihr legt etwas hinein, jeder darf herausnehmen
//  · Saisonmaterial (drift41): im Herbst Ahornblätter, im Winter Schneeflocken – mit dem Kescher aus der Luft
//  · Seetang (seaweed aus state.dive)
//  · Bachbecken der Blütenwiese (bach41): drei Bachfische, die es nur dort gibt
//  · Baumkronenpfad im Kiefernwald (krone41): drei Nester · Lorenfahrt in der Kristallhöhle (lore41)
// Zustand: s.u41 – alte Spielstände bekommen nur dieses Feld dazu. Die Gebiete selbst sind größer geworden (areas.js);
// das ändert keinen Spielstand, weil alte Sammelstellen ihre Nummer behalten.
import { ITEMS, FISH } from './data.js';
import * as S from './state.js';
import * as X from './extras.js';
import { who } from './features/util.js';
import { PERSONA } from './features/persona.js';
import * as E35 from './extras35.js';
import * as E16 from './extras16.js';
import { AREAS, CANOPY, BACH, LORE_AT } from './areas.js';
import { KISTE_MAX, KISTE_NPC_MAX, KISTE_KEEP, KISTE_GIFTS, KISTE_SAY, DRIFT, DRIFT_N, DRIFT_MAX, BACH_MAX, BACH_EXTRA, NEST_LOOT, LORE_N, LORE_PAY, LORE_GEMS, TANG_CHANCE } from './talk41.js';

const need = s => (s.u41 ||= { kiste: [], lore: {}, nest: null, bach: null, drift: null, done: {} });
const DONE = ['kiste', 'drift', 'tang', 'bach', 'krone', 'lore']; // einmal erlebt (für den Spielführer)
const did = (s, k) => { (need(s).done ||= {})[k] = 1; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n.toLocaleString('de-DE');
const today = (o, s) => (o && o.day === s.day ? o : null);
const key = (x, z) => `${x},${z}`, xz = k => k.split(',').map(Number);
const draw = list => { let r = Math.random() * list.reduce((t, [, w]) => t + w, 0); for (const [id, w] of list) if ((r -= w) < 0) return id; return list[0][0]; };

// ---------- Verschenkkiste ----------
// Steht vor dem Rathaus. Der Platz wird einmal je Spielstand gewählt (migrate41: das erste Feld, auf dem noch nichts steht)
// und bleibt danach gesperrt – so steht die Kiste nie in etwas, das ihr schon aufgestellt habt.
const KISTE_SPOTS = ['3,-3', '3,-2', '4,-3', '-3,-3', '-4,-3', '-4,-2', '4,-2', '-1,-2'], KISTE_R = 0.42; // rechts neben dem Rathaus zuerst (hinter dem Dorfbaum sähe man sie nicht)
export const kisteAt = s => xz(KISTE_SPOTS.includes(s.u41?.at) ? s.u41.at : KISTE_SPOTS[0]);
export const busy41 = (s, k) => k === s.u41?.at;
export const blocked41 = (s, x, z) => { const [kx, kz] = kisteAt(s); return Math.hypot(x - kx, z - kz) < KISTE_R; };
export const kisteOf = s => s.u41?.kiste || [];
const GIFTS = KISTE_GIFTS.filter(([id]) => Object.hasOwn(ITEMS, id));
function kiste41(s, a, out) {
  const u = need(s), K = u.kiste;
  if (a.op === 'put') {
    const n = a.n;
    if (typeof a.item !== 'string' || !Object.hasOwn(ITEMS, a.item) || !Number.isInteger(n) || n < 1 || n > 99) return false;
    if (K.length >= KISTE_MAX) { out.msg = '🎁 Die Verschenkkiste ist voll – erst muss jemand etwas herausnehmen.'; return false; }
    if (!S.takeInvX(s, a.item, n)) return false;
    K.push({ id: a.item, n, from: String(a.name || 'Jemand').slice(0, 20), day: s.day }); did(s, 'kiste');
    out.msg = `🎁 ${n}× ${ITEMS[a.item].icon} ${ITEMS[a.item].name} liegt jetzt in der Verschenkkiste.`; out.snd = 'place';
    return true;
  }
  if (a.op === 'take') {
    const g = Number.isInteger(a.i) ? K[a.i] : null;
    if (!g || g.id !== a.id) return false; // a.id: schützt davor, dass zwei gleichzeitig dasselbe Fach leeren
    K.splice(a.i, 1);
    S.addInvX(s, g.id, g.n);
    out.msg = `🎁 ${g.n}× ${ITEMS[g.id].icon} ${ITEMS[g.id].name} – ${g.npc ? `von ${X.pname(g.npc)}` : `von ${g.from}`}. Danke!`; out.snd = 'found';
    return true;
  }
  return false;
}

// ---------- Saisonmaterial: tanzt über der Insel, mit dem Kescher zu fangen ----------
export const driftKind = s => DRIFT[S.seasonOf(s.day)] || null;
export const drifts = s => (driftKind(s) && today(s.u41?.drift, s)?.at) || {};
const newDrift = (s, D) => { for (let t = 0; t < 8; t++) { const k = E35.freeTile(s); if (k && !D.at[k] && !S.blocked(s, ...xz(k))) { D.at[k] = 1; return; } } }; // nicht im Felsbogen eines Tors
function drift41(s, a, out) {
  const kind = driftKind(s), D = today(s.u41?.drift, s), k = key(a.x, a.z);
  if (!kind || !D || !Object.hasOwn(D.at, k)) return false;
  delete D.at[k];
  if (++D.n < DRIFT_MAX) newDrift(s, D); // das nächste schwebt woanders herab
  S.addInvX(s, kind[0], 1); did(s, 'drift');
  S.addXpX(s, 1, out);
  out.fx.push({ x: a.x, z: a.z, txt: `+1 ${kind[1]}`, k: 'sparkle' });
  out.snd = 'found';
  if (D.n === 1) out.msg = `${kind[1]} ${kind[2]}! An der 🔨 Werkbank wird daraus ${kind[0] === 'ahornblatt' ? 'Herbstschmuck' : 'Frostschmuck'}.`;
  return true;
}

// ---------- Seetang (aus state.dive) ----------
export function seaweed(s, out, d) {
  if (Math.random() > TANG_CHANCE) return;
  S.addInvX(s, 'seetang', 1); did(s, 'tang');
  out.fx.push({ x: (d?.x || 0) + 0.5, z: (d?.z || 0) + 0.3, txt: `+1 ${ITEMS.seetang.icon}`, k: 'splash' });
}

// ---------- Bachbecken der Blütenwiese ----------
export const bachLeft = s => BACH_MAX - (today(s.u41?.bach, s)?.n || 0);
const atPool = (lx, lz, pad) => Math.hypot(lx - BACH.pool[0], lz - BACH.pool[1]) < BACH.pool[2] + pad;
function bach41(s, a, out) {
  const u = need(s), A = AREAS.wiese;
  if (!s.areas?.wiese || bachLeft(s) <= 0) return false;
  const B = today(u.bach, s) || (u.bach = { day: s.day, n: 0 });
  B.n++; did(s, 'bach');
  const l = Math.min(2, (s.up.rod || 1) - 1), sea = S.seasonOf(s.day);
  const id = draw([...FISH.filter(f => f[6] === 'bach' && (!f[5] || f[5].includes(sea))).map(f => [f[0], f[4][l]]), ...BACH_EXTRA.filter(([k]) => { const f = FISH.find(q => q[0] === k); return f && (!f[5] || f[5].includes(sea)); })]);
  S.addInvX(s, id, 1);
  S.collectX(s, id, out);
  s.stats.fish = (s.stats.fish || 0) + 1;
  S.questEventX(s, 'fish', 1, out);
  S.addXpX(s, ITEMS[id].xp || 1, out);
  out.fx.push({ x: A.x + BACH.pool[0], z: A.z + BACH.pool[1], txt: `+1 ${ITEMS[id].icon}`, k: 'water' });
  out.caught = id; out.snd = 'harvest';
  E16.record16(s, id, a.name, out);
  return true;
}

// ---------- Baumkronenpfad: drei Nester ----------
export const nestGot = (s, w, i) => !!today(s.u41?.nest, s)?.got?.[w + ':' + i];
function krone41(s, a, out) {
  const u = need(s), w = who(s);
  if (!s.areas?.wald || !CANOPY.nests.includes(a.i) || nestGot(s, w, a.i)) return false;
  const N = today(u.nest, s) || (u.nest = { day: s.day, got: {} });
  N.got[w + ':' + a.i] = 1; did(s, 'krone');
  const id = draw(NEST_LOOT.filter(([k]) => Object.hasOwn(ITEMS, k))), [tx, tz] = CANOPY.trees[a.i];
  S.addInvX(s, id, 1);
  S.addXpX(s, 2, out);
  out.fx.push({ x: AREAS.wald.x + tx, z: AREAS.wald.z + tz, txt: `+1 ${ITEMS[id].icon}`, k: 'leaf' });
  out.msg = `🪹 Im Nest liegt etwas: ${ITEMS[id].icon} ${ITEMS[id].name}!`; out.snd = 'found';
  return true;
}

// ---------- Lorenfahrt: einmal am Tag gibt es etwas für die eingesammelten Kristalle ----------
export const loreDone = (s, w) => s.u41?.lore?.[w] === s.day;
function lore41(s, a, out) {
  const u = need(s), w = who(s), n = a.n;
  if (!s.areas?.hoehle || !Number.isInteger(n) || n < 0 || n > LORE_N || loreDone(s, w)) return false;
  u.lore[w] = s.day; did(s, 'lore');
  const kr = Math.floor(n / 3), pay = n * LORE_PAY, gem = n === LORE_N ? pick(LORE_GEMS.filter(k => Object.hasOwn(ITEMS, k))) : null;
  if (kr) S.addInvX(s, 'kristall', kr);
  if (gem) { S.addInvX(s, gem, 1); S.collectX(s, gem, out); }
  s.money += pay; if (s.stats) s.stats.earned = (s.stats.earned || 0) + pay;
  S.addXpX(s, 2 + kr, out);
  out.msg = n ? `⛏️ ${n} von ${LORE_N} Kristallen erwischt: ${fmt(pay)} Taler${kr ? ` und ${kr}× ${ITEMS.kristall.icon} Kristall` : ''}${gem ? ` – und für die volle Lore ${ITEMS[gem].icon} ${ITEMS[gem].name}!` : '.'}` : '⛏️ Schöne Fahrt! Morgen greifst du nach den Kristallen am Gleis.';
  out.snd = n ? 'coin' : 'plopp';
  return true;
}

// ---------- Was liegt vor mir? ----------
// Auf der Insel: die Verschenkkiste, ein Blatt oder eine Flocke in der Luft
export function resolve41(s, me, sel, at) {
  if (S.zoneOf(me) !== 'island') return null;
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9;
  const [kx, kz] = kisteAt(s);
  if (Math.hypot(px - kx, pz - kz) < 0.95) return { ui: 'kiste41', label: `🎁 Verschenkkiste${kisteOf(s).length ? ` (${kisteOf(s).length})` : ''}`, tiles: [] };
  const kind = driftKind(s);
  if (kind) {
    const k = Object.keys(drifts(s)).find(q => { const [x, z] = xz(q); return Math.hypot(px - x, pz - z) < 1.2; });
    if (k) { const [x, z] = xz(k); return sel === 'net' ? { a: { t: 'drift41', x, z }, label: `${kind[1]} ${kind[2]} fangen`, tiles: [] } : { label: `${kind[1]} Zu flink für die Hand – nimm den Kescher!`, tiles: [] }; }
  }
  return null;
}
// In den Gebieten (lokale Koordinaten): Bachbecken, Leitern des Baumkronenpfads, die Lore
export function resolveArea41(s, id, lx, lz, me) {
  if (id === 'wiese' && atPool(lx, lz, 1.0)) return bachLeft(s) > 0 ? { a: { t: 'bach41' }, bach41: 1, label: '🎣 Im Bachbecken angeln', tiles: [] } : { label: '🎣 Im Becken ist für heute Ruhe – morgen wieder', tiles: [] };
  if (id === 'wald') {
    if (Math.hypot(lx - CANOPY.up[0], lz - CANOPY.up[1]) < 1.1) return { ride41: 'krone', label: '🪜 Auf den Baumkronenpfad', tiles: [] };
    if (Math.hypot(lx - CANOPY.down[0], lz - CANOPY.down[1]) < 1.1) return { ride41: 'krone', back: 1, label: '🪜 Auf den Baumkronenpfad', tiles: [] };
  }
  if (id === 'hoehle' && Math.hypot(lx - LORE_AT[0], lz - LORE_AT[1]) < 1.3) return { ride41: 'lore', label: loreDone(s, me?.key || 'host') ? '⛏️ Lorenfahrt (nur zum Spaß – heute schon belohnt)' : '⛏️ Lorenfahrt zum Kristallstollen', tiles: [] };
  return null;
}

// ---------- Jeden Morgen, alte Stände ----------
export function morning41(s) {
  const u = need(s);
  // Nachbarn räumen alte Fächer und legen etwas Neues hinein, solange Platz ist
  u.kiste = u.kiste.filter(g => !g.npc || s.day - g.day < KISTE_KEEP);
  const all = E35.everyone(s);
  if (all.length && GIFTS.length && u.kiste.filter(g => g.npc).length < KISTE_NPC_MAX && u.kiste.length < KISTE_MAX && !s.intro?.on) {
    const [id, n] = pick(GIFTS), npc = pick(all);
    u.kiste.push({ id, n: 1 + Math.floor(Math.random() * n), npc, say: pick(KISTE_SAY), day: s.day });
  }
  const kind = driftKind(s);
  u.drift = kind ? { day: s.day, at: {}, n: 0 } : null;
  if (kind) for (let i = 0; i < DRIFT_N; i++) newDrift(s, u.drift);
  u.bach = null; u.nest = null;
}
export function migrate41(s) {
  const o = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), fresh = !o(s.u41);
  if (fresh) delete s.u41;
  const u = need(s);
  if (fresh || !KISTE_SPOTS.includes(u.at)) { delete u.at; u.at = KISTE_SPOTS.find(k => S.canPlace(s, ...xz(k))) || KISTE_SPOTS[0]; }
  u.kiste = (Array.isArray(u.kiste) ? u.kiste : []).filter(g => o(g) && typeof g.id === 'string' && Object.hasOwn(ITEMS, g.id) && Number.isFinite(g.n) && g.n >= 1 && (g.npc == null || Object.hasOwn(PERSONA, g.npc))).slice(0, KISTE_MAX);
  for (const g of u.kiste) { g.n = Math.min(99, Math.floor(g.n)); g.from = String(g.from || '').slice(0, 20); if (!Number.isFinite(g.day)) g.day = s.day; }
  u.lore = o(u.lore) || {};
  u.done = Object.fromEntries(DONE.filter(k => o(u.done)?.[k]).map(k => [k, 1]));
  for (const [w, d] of Object.entries(u.lore)) if (!Number.isFinite(d)) delete u.lore[w];
  for (const k of ['nest', 'bach', 'drift']) u[k] = o(u[k]);
  if (u.nest && !o(u.nest.got)) u.nest = null;
  if (u.bach && !Number.isFinite(u.bach.n)) u.bach = null;
  if (u.drift && (!o(u.drift.at) || !Number.isFinite(u.drift.n))) u.drift = null;
  if (u.drift) for (const k of Object.keys(u.drift.at)) if (!/^-?\d+,-?\d+$/.test(k)) delete u.drift.at[k];
  if (driftKind(s) && !today(u.drift, s) && s.day > 0) { u.drift = { day: s.day, at: {}, n: 0 }; for (let i = 0; i < DRIFT_N; i++) newDrift(s, u.drift); } // mitten im Herbst/Winter aufgespielt: gleich etwas in der Luft
}
export const E41_ACTIONS = { kiste41, drift41, bach41, krone41, lore41 };
