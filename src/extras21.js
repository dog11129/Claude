// Inselleben 21 „Aufstieg“: Das Insel-Level bestimmt jetzt viel mehr.
//  · Level 21–30 (data.js) und der Levelweg im Handy: was jedes Level bringt, Geschenke an Meilensteinen
//  · Neue Gasse: die Bummelgasse wächst ab Level 5 nach Westen – sechs Läden, die mit dem Level öffnen und in fünf Stufen
//    wachsen (mehr Ware, schöner). Auch die drei alten Läden bekommen Stufen (nur fürs Auge).
//  · Schmiede Funkenflug: Meisterwerkzeuge (Axt, Schaufel, Kescher – UPGRADES tab 'smith') und der Metalldetektor;
//    jeden Tag liegen auf der Insel vergrabene Schätze
//  · Fundstücke (data.js FUNDE): je höher das Level, desto seltenere – aus Schätzen, Treibgut und Ausgrabungen
//  · Möbelhaus Hobelspan: Serie Kirschblüte, ab Stufe II das Stück der Woche; Kuriositäten Glitzerstein: Sammlerstücke
//    gegen Fundstücke, Elster Elli kauft Fundstücke teurer an
// Zustand: s.u21 = { gifts: { lvl: 1 }, tre: { day, list, got }, found: { id: 1 }, shop: { moebel, schmiede, kurios }, week, told, hello }
import { ITEMS, FUNDE, UPGRADES } from './data.js';
import { FURNITURE } from './furni-data.js';
import { STREET_SHOPS } from './newleaf.js';
import { MAP, onPier, onBridge, onPlaza } from './island.js';
import * as S from './state.js';
import { XROOMS, XGROW_LVL } from './features/home2.js'; // nach state.js: sonst liest extras5.js XROOMS, bevor home2.js fertig ist
import { note, fmt } from './features/util.js';
import { WILD_IDS, wildPos } from './features/wild.js';
import { treExtra, roll } from './extras27.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const need = s => { if (!s.u21?.found) migrate21(s); return s.u21; }; // Inseln, die nie geladen wurden (Tests)
const icon = B => B.who.split(' ')[0];

// ---------- 🛍️ Neue Gasse ----------
// Lokale Kacheln wie STREET_SHOPS (Bummelgasse: x = 0, z = -300), Läden auf z -6…-4.
export const WING = { x0: -51.3, lvl: 5 };
// Alle Läden auf der Nordseite (Front nach Süden): die Kamera schaut von Süden, Häuser im Süden würden die Gasse verdecken
export const SHOPS21 = {
  moebel:   { x0: -21, x1: -16, z0: -6, z1: -4, lvl: 5, use: 'moebel21', name: 'Möbelhaus Hobelspan', who: '🦫 Biber Bruno' },
  schmiede: { x0: -27, x1: -22, z0: -6, z1: -4, lvl: 7, use: 'schmiede21', name: 'Schmiede Funkenflug', who: '🦡 Dachs Fritz' },
  garten:   { x0: -33, x1: -28, z0: -6, z1: -4, lvl: 10, use: 'garten21', name: 'Gartenhof Rosenbogen', who: '🦢 Frau Schwan' },
  farben:   { x0: -39, x1: -34, z0: -6, z1: -4, lvl: 13, use: 'farben21', name: 'Farbenladen Pinselstrich', who: '🦚 Paolo Pfau' },
  kurios:   { x0: -45, x1: -40, z0: -6, z1: -4, lvl: 16, use: 'kurios21', name: 'Kuriositäten Glitzerstein', who: '🐦 Elster Elli' },
  reise:    { x0: -51, x1: -46, z0: -6, z1: -4, lvl: 18, use: 'reise21', name: 'Reisebüro Fernweh', who: '🐧 Pinguin Pit' },
};
// Die drei alten Läden wachsen auch mit (nur fürs Auge): ab diesem Level Stufe I
export const OLD_BASE = { tailor: 6, garden: 8, club: 10 };
export const TIER_STEP = 6;
export const TIER_MAX = 5; // Inselleben 23: Stufe IV und V (bis Level 50)
export const TIER_NAME = ['Baustelle', 'Stufe I', 'Stufe II', 'Stufe III', 'Stufe IV', 'Stufe V'];
export const shopLvl = id => SHOPS21[id]?.lvl ?? OLD_BASE[id] ?? 1;
export const tierLvl = (id, t) => shopLvl(id) + (t - 1) * TIER_STEP; // ab welchem Level Stufe t
export function tierOf(s, id) {
  const l = shopLvl(id), L = s.level | 0;
  return L < l ? 0 : Math.min(TIER_MAX, 1 + Math.floor((L - l) / TIER_STEP));
}
export const wingOpen = s => (s.level | 0) >= WING.lvl;
export const wingWalk = (s, lx, lz) => wingOpen(s) && lx >= WING.x0 && lx < -13 && Math.abs(lz) <= 3.3;
export function shopAt21(lx, lz) {
  for (const [id, b] of Object.entries(SHOPS21)) if (lx >= b.x0 && lx <= b.x1 && lz >= b.z0 && lz <= b.z1) return id;
  return null;
}
// Aus resolveStreet (state.js): Absperrung, Baustellen, Ladentüren
export function resolveStreet21(s, lx, lz, tiles) {
  if (lx <= -14 && !wingOpen(s) && Math.abs(lz) <= 6.5) return { label: `🚧 Neue Gasse: wird gebaut – ab Level ${WING.lvl} geht es hier weiter`, tiles };
  const id = shopAt21(lx, lz);
  if (!id) return null;
  const B = SHOPS21[id];
  if (B.soon) return { label: `🚧 ${B.name}: Eröffnung bald`, tiles };
  if ((s.level | 0) < B.lvl) return { label: `🚧 ${B.name}: Eröffnung ab Level ${B.lvl}`, tiles };
  return { ui: B.use, label: `${icon(B)} ${B.name} · ${TIER_NAME[tierOf(s, id)]}`, tiles };
}

// ---------- ⭐ Levelweg ----------
// Geschenke an Meilensteinen: [Möbelstück, Taler]
export const GIFTS = { 5: ['lv_wolke', 1000], 10: ['lv_herzsessel', 2000], 15: ['lv_projektor', 3000], 20: ['lv_kristalllampe', 5000], 22: ['lv_schaukel', 6000],
  24: ['lv_aquarium', 7000], 26: ['lv_harfe', 8000], 28: ['lv_brunnen', 9000], 30: ['lv_thron', 30000],
  32: ['lv_wolkenbett', 12000], 34: ['lv_haengesessel', 14000], 36: ['lv_kristallbaum', 16000], 38: ['lv_mondlampe', 18000], 40: ['lv_karussell', 40000], // Inselleben 23
  42: ['lv_regenbogen', 22000], 44: ['lv_sternenbett', 25000], 46: ['lv_goldfluegel', 28000], 48: ['lv_sternenuhr', 32000], 50: ['lv_statue', 100000] };
export const giftsReady = s => Object.keys(GIFTS).map(Number).filter(l => (s.level | 0) >= l && !s.u21?.gifts?.[l]);
function lvl21(s, a, out) {
  if (a.all) { // alle wartenden Geschenke auf einmal
    const ls = giftsReady(s);
    if (!ls.length) return false;
    for (const l of ls) lvl21(s, { l }, {});
    out.msg = `⭐ ${ls.length} Levelgeschenke abgeholt: ${ls.length} Möbelstücke und ${fmt(ls.reduce((m, l) => m + GIFTS[l][1], 0))} Taler!`;
    out.snd = 'fanfare';
    return true;
  }
  const l = a.l | 0, G = GIFTS[l], U = need(s);
  if (!G || (s.level | 0) < l || U.gifts[l]) return false;
  U.gifts[l] = 1;
  S.addInvX(s, G[0], 1);
  s.money += G[1];
  out.msg = `⭐ Levelgeschenk für Level ${l}: ${FURNITURE[G[0]].name} und ${fmt(G[1])} Taler!`;
  out.snd = 'fanfare';
  return true;
}
// Was bringt Level l? (zusätzlich zu unlocksAt in state.js: Samen, Deko, Ausbau)
export function perks(l) {
  const out = [];
  if (l === WING.lvl) out.push('🛍️ Neue Gasse in der Bummelgasse');
  for (const [id, B] of Object.entries(SHOPS21)) {
    if (B.lvl === l) out.push(`${icon(B)} ${B.name} öffnet`);
    for (let t = 2; t <= TIER_MAX; t++) if (tierLvl(id, t) === l) out.push(`${icon(B)} ${B.name}: ${TIER_NAME[t]}`);
  }
  for (const id of Object.keys(OLD_BASE)) for (let t = 2; t <= TIER_MAX; t++) if (tierLvl(id, t) === l) out.push(`${STREET_SHOPS[id].who.split(' ')[0]} ${STREET_SHOPS[id].name}: ${TIER_NAME[t]}`);
  for (const f of FUNDE) if (f[4] === l && l > 1) out.push(`${f[2]} Neues Fundstück: ${f[1]}`);
  for (const R of Object.values(XROOMS)) if (R.need === l) out.push(`${R.icon} Neues Zimmer: ${R.name}`);
  if (XGROW_LVL.includes(l) && l > 1) out.push('🔨 Zimmer noch einmal vergrößern');
  if (GIFTS[l]) out.push(`🎁 Levelgeschenk: ${FURNITURE[GIFTS[l][0]].name}`);
  return out;
}

// ---------- 💎 Fundstücke ----------
const FIND_W = [30, 22, 16, 12, 9, 6, 4, 3, 2, 1.5];
// boost > 0 macht Seltenes wahrscheinlicher; es kommt nur, was das Level schon erlaubt
export function findPick(s, boost = 0) {
  const pool = FUNDE.map((f, i) => [f[0], FIND_W[i] * (1 + boost * i), f[4]]).filter(p => p[2] <= Math.max(1, s.level | 0));
  let r = Math.random() * pool.reduce((a, p) => a + p[1], 0);
  for (const p of pool) if ((r -= p[1]) < 0) return p[0];
  return pool[0][0];
}
export function giveFind(s, id) {
  S.addInvX(s, id, 1);
  need(s).found[id] = 1;
  s.stats.finds21 = (s.stats.finds21 || 0) + 1;
  return id;
}
const findTxt = id => `${ITEMS[id].icon} ${ITEMS[id].name}`;

// ---------- 🧲 Vergrabene Schätze (Metalldetektor) ----------
export const treN = s => 2 + Math.max(1, s.up?.detect | 0) + treExtra(s); // 3, 4, 5 je nach Detektor, +1/+2 ab Level 22/46
const key = (x, z) => `${x},${z}`;
// Wildtiere fangen das Antippen ab (Enten schwimmen bis 3,5 Felder weit vom Teich heran) – dort könnte man nicht graben
const nearWild = (s, x, z) => WILD_IDS.some(id => { const p = wildPos(s, id, s.time || 0); return p && Math.hypot(x - p.x, z - p.z) < (p.water ? 4.5 : 1.5); });
function treMorning(s, keep = false) { // keep: heutige Schätze behalten und nur auffüllen (nach einem Detektor-Ausbau)
  const U = need(s), n = treN(s), old = keep && U.tre?.day === s.day ? U.tre : null, list = old ? [...old.list] : [];
  for (let t = 0; list.length < n && t < 900; t++) {
    const x = Math.floor(Math.random() * (2 * MAP + 1)) - MAP, z = Math.floor(Math.random() * (2 * MAP + 1)) - MAP, k = key(x, z);
    if (S.blocked(s, x, z) || onPier(x, z) || onBridge(x, z) || onPlaza(x, z, 1) || s.obj?.[k] || s.tiles?.[k] || s.paths?.[k] || s.digs?.includes(k) || s.tmap?.spot === k || nearWild(s, x, z) || list.some(p => Math.hypot(p[0] - x, p[1] - z) < 7)) continue;
    // nur wo die Schaufel sonst nichts tut (kein Unkraut, kein Sand für Burgen, kein Treibgut …) – auf der Kachel selbst und
    // vom Platz davor aus (dort fangen sonst z. B. Stempelposten oder Leute in der Nähe das Antippen ab)
    const me = { x, z: z + 1, ry: Math.PI }, quiet = r => r && !r.a && !r.ui && !r.go && !r.fish;
    try { if (!quiet(S.resolve(s, me, 'shovel', { x, z })) || !quiet(S.resolve(s, me, 'shovel'))) continue; } catch { continue; } // der Tagesbeginn darf daran nie scheitern
    list.push([x, z]);
  }
  U.tre = { day: s.day, list, got: old ? old.got : {} };
}
export const treAt = (s, x, z) => { const T = s.u21?.tre; return T?.day === s.day ? T.list.findIndex((p, i) => !T.got[i] && p[0] === x && p[1] === z) : -1; };
export const treLeft = s => { const T = s.u21?.tre; return T?.day === s.day ? T.list.filter((_, i) => !T.got[i]).length : 0; };
// Abstand zum nächsten noch vergrabenen Schatz (und wo er liegt)
export function treNear(s, x, z) {
  const T = s.u21?.tre;
  let d = Infinity, at = null;
  if (T?.day === s.day) T.list.forEach((p, i) => { const e = Math.hypot(p[0] - x, p[1] - z); if (!T.got[i] && e < d) { d = e; at = p; } });
  return { d, at };
}
// Detektor in der Hand (Insel): piept je nach Abstand, auf dem richtigen Feld wird gegraben
export function resolveDetect(s, me, x, z, one) {
  if (treAt(s, x, z) >= 0) return { a: { t: 'dig', x, z }, label: '🧲 PIEP-PIEP-PIEP! Hier graben', tiles: one };
  const { d } = treNear(s, me.x, me.z);
  if (d === Infinity) return { label: '🧲 Stille … heute ist alles ausgegraben. Morgen früh wieder!', tiles: [] };
  return { label: d < 2.6 ? '🧲 Piep-piep-piep! Ganz nah – schau, wo es glitzert' : d < 6 ? '🧲 Piep … piep … piep (warm)' : d < 13 ? '🧲 Piep …… piep (lauwarm)' : '🧲 … piep (kalt) – lauf weiter herum', tiles: [] };
}
export function digTre(s, a, out) {
  const U = need(s), i = treAt(s, a.x, a.z);
  if (i < 0) return false;
  U.tre.got[i] = 1;
  const lv = Math.max(1, s.up?.detect | 0), L = s.level | 0;
  const m = Math.round((150 + 30 * L) * (0.8 + Math.random() * 0.8) * (1 + 0.25 * (lv - 1)) / 10) * 10;
  s.money += m;
  const f = giveFind(s, findPick(s, 0.15 * (lv - 1)));
  let extra = '';
  if (Math.random() < 0.1 * lv) extra = ` und ${findTxt(giveFind(s, findPick(s, 0.3 * lv)))}`;
  s.stats.treasure21 = (s.stats.treasure21 || 0) + 1;
  S.addXpX(s, 8 + Math.floor(L / 3), out);
  out.fx.push({ x: a.x, z: a.z, txt: `+${fmt(m)} 🪙`, k: 'coin' });
  out.msg = `🧲 Schatz ausgegraben! ${fmt(m)} Taler und ${findTxt(f)}${extra}.`;
  out.snd = 'coin';
  return true;
}

// ---------- 🔨 Meisterwerkzeuge ----------
const up = (s, k) => Math.max(1, s.up?.[k] | 0);
// Axt: wie viel Holz ein Schlag bringt (die Kristallaxt hilft weiter wie bisher)
export function chopN(s, crystal) {
  const lv = up(s, 'axe'), p2 = Math.max(crystal ? 0.55 : 0.3, [0, 0.3, 0.45, 0.6, 0.75, 1][lv]), p3 = [0, 0, 0, 0.12, 0.3, 0.6][lv], r = Math.random();
  return (r < p3 ? 3 : r < p3 + p2 ? 2 : 1) + roll(s, 'wood'); // Level-Bonus: manchmal ein Stück mehr
}
// Schaufel: Ausgrabung bringt manchmal ein Fundstück mit
export function shovelFind(s, out) {
  if (Math.random() >= [0, 0, 0.12, 0.22, 0.35, 0.6][up(s, 'shovel')]) return;
  const f = giveFind(s, findPick(s, 0.1 * up(s, 'shovel')));
  out.msg = `🪏 Beim Graben aufgetaucht: ${findTxt(f)}!`;
}
export const shovelRock = s => up(s, 'shovel') >= 3 && Math.random() < 0.3;
// Kescher: seltene Insekten (ab 1.000 Taler) öfter, mit dem goldenen manchmal zwei
export const netRare = s => [1, 1, 1.5, 2.2, 2.6, 3][up(s, 'net')];
export const netDouble = s => Math.random() < [0, 0, 0, 0, 0.2, 0.4][up(s, 'net')];

// ---------- 🦫 Möbelhaus: Stück der Woche ----------
export const WEEKLY_PRICE = 7500;
export const weekOf = s => Math.floor(((s.day | 0) - 1) / 7);
export function weeklyPiece(s) {
  const L = Object.keys(FURNITURE).filter(k => FURNITURE[k].rare === 'h17');
  return L.length ? L[weekOf(s) % L.length] : null;
}
function moebel21(s, a, out) {
  const U = need(s), id = weeklyPiece(s);
  if (a.op !== 'weekly' || !id || tierOf(s, 'moebel') < 2 || U.week === weekOf(s)) return false;
  if (s.money < WEEKLY_PRICE) { out.msg = 'Nicht genug Taler.'; return false; }
  s.money -= WEEKLY_PRICE;
  U.week = weekOf(s);
  U.shop.moebel = 1;
  S.addInvX(s, id, 1);
  out.msg = `🦫 „${FURNITURE[id].name} – gute Wahl! Nächste Woche habe ich etwas anderes.“`;
  out.snd = 'coin';
  return true;
}
// Aus buy/upgrade (state.js): wer wo eingekauft hat (Erfolg „Stammkundschaft“)
export function bought(s, id) {
  const U = need(s);
  if (FURNITURE[id]?.rare === 'm21') U.shop.moebel = 1;
  if (id === 'detektor' || UPGRADES[id]?.tab === 'smith') U.shop.schmiede = 1;
  if (id === 'detect') treMorning(s, true); // besserer Detektor: die zusätzlichen Schätze liegen sofort da
}

// ---------- 🐦 Kuriositäten: Sammlerstücke gegen Fundstücke ----------
// [Möbelstück, Fundstücke, Taler, ab Ladenstufe]
export const KURIOS = [
  ['bernsteinlampe', { bernsteinherz: 3 }, 1200, 1], ['silberleuchter', { silbertaler: 3 }, 1600, 1], ['perlmuttuhr', { perlmuttkamm: 2, bernsteinherz: 1 }, 2000, 1],
  ['goldglobus', { goldring: 1, silbertaler: 2 }, 3000, 2], ['meteorvitrine', { meteorstein: 2 }, 4000, 2], ['sternenkugel', { sternsaphir: 1, perlmuttkamm: 1 }, 4500, 2],
  ['feenspiegel', { feenkrone: 1, goldring: 1 }, 6000, 3], ['elstertruhe', Object.fromEntries(FUNDE.slice(0, 7).map(f => [f[0], 1])), 8000, 3],
  ['mondperlenlampe', { mondperle: 2, silbertaler: 2 }, 12000, 4], ['kronenkissen', { feenkrone: 1, sternsaphir: 2 }, 15000, 4], // Inselleben 23
  ['phoenixlampe', { phoenixfeder: 1, bernsteinherz: 3 }, 20000, 5], ['sammlervitrine', Object.fromEntries(FUNDE.map(f => [f[0], 1])), 40000, 5],
];
export const ELLI = [0, 1.4, 1.6, 1.8, 2.0, 2.2]; // so viel mal den Ladenpreis zahlt Elli für Fundstücke (je Ladenstufe)
export const elliPrice = (s, id) => Math.round(ITEMS[id].sell * ELLI[tierOf(s, 'kurios')] / 10) * 10;
function kurios21(s, a, out) {
  const T = tierOf(s, 'kurios'), U = need(s);
  if (!T) return false;
  if (a.op === 'sell') {
    const n = a.n | 0;
    if (!FUNDE.some(f => f[0] === a.id) || !(n > 0 && n <= 999) || !S.takeInvX(s, a.id, n)) return false;
    const m = elliPrice(s, a.id) * n;
    s.money += m;
    s.stats.earned = (s.stats.earned || 0) + m;
    out.msg = `🐦 „Glitzer, glitzer!“ +${fmt(m)} Taler`;
    out.snd = 'coin';
    return true;
  }
  const K = KURIOS.find(k => k[0] === a.id);
  if (a.op !== 'buy' || !K || K[3] > T) return false;
  if (Object.entries(K[1]).some(([id, n]) => (s.inv[id] || 0) < n)) { out.msg = 'Dafür fehlen noch Fundstücke.'; return false; }
  if (s.money < K[2]) { out.msg = 'Nicht genug Taler.'; return false; }
  for (const [id, n] of Object.entries(K[1])) S.takeInvX(s, id, n);
  s.money -= K[2];
  S.addInvX(s, K[0], 1);
  U.shop.kurios = 1;
  out.msg = `🐦 ${FURNITURE[K[0]].name} gehört jetzt euch!`;
  out.snd = 'fanfare';
  return true;
}

// ---------- Laden, Morgen, Briefe ----------
export function migrate21(s) {
  const U = s.u21 = obj(s.u21);
  U.gifts = Object.fromEntries(Object.keys(obj(U.gifts)).filter(l => GIFTS[l]).map(l => [l, 1]));
  U.found = Object.fromEntries(Object.keys(obj(U.found)).filter(id => FUNDE.some(f => f[0] === id)).map(id => [id, 1]));
  U.shop = Object.fromEntries(Object.keys(obj(U.shop)).filter(k => SHOPS21[k]).map(k => [k, 1]));
  const T = U.tre;
  if (T && (typeof T !== 'object' || !Array.isArray(T.list) || !T.got || typeof T.got !== 'object' || T.list.some(p => !Array.isArray(p) || !Number.isInteger(p[0]) || !Number.isInteger(p[1])))) delete U.tre;
  if (U.week !== undefined && !Number.isInteger(U.week)) delete U.week;
  if (U.told !== undefined && !Number.isInteger(U.told)) delete U.told;
}
export function morning21(s) { treMorning(s); }
// nur beim Gastgeber (tickX): Schätze für den Tag, Begrüßungsbrief, ein Brief je erreichtem Level mit allem Neuen
export function tick21(s) {
  const U = need(s);
  let changed = false;
  if (U.tre?.day !== s.day) { treMorning(s); changed = true; }
  if (!U.hello) {
    U.hello = 1; U.told = s.level | 0; changed = true;
    note(s, '⭐ Neu: Aufstieg', `Ihr Lieben,\neuer Insel-Level zählt jetzt viel mehr – und es geht bis Level 50!\n🛍️ Die Bummelgasse wächst: In der Neuen Gasse (ab Level ${WING.lvl}) öffnen nach und nach sechs Läden, und jeder Laden wächst mit eurem Level in fünf Stufen.\n🧲 In der Schmiede gibt es Meisterwerkzeuge und einen Metalldetektor – jeden Tag liegen Schätze auf der Insel vergraben.\n🎁 Im Handy unter ⭐ Levelweg seht ihr, was jedes Level bringt, und holt eure Levelgeschenke ab.${giftsReady(s).length ? `\n${giftsReady(s).length} Geschenk${giftsReady(s).length === 1 ? ' wartet' : 'e warten'} schon auf euch!` : ''}\nEure Rosi`);
  } else if ((s.level | 0) > (U.told | 0)) {
    const news = [];
    for (let l = (U.told | 0) + 1; l <= (s.level | 0); l++) { const p = [...S.unlocksAt(l)]; if (p.length) news.push(`Level ${l}: ${p.join(', ')}`); }
    U.told = s.level | 0; changed = true;
    if (news.length) note(s, `⭐ Level ${s.level}!`, `Herzlichen Glückwunsch!\n${news.join('\n')}${giftsReady(s).length ? '\n🎁 Im Handy unter ⭐ Levelweg wartet ein Geschenk.' : ''}\nEure Rosi`);
  }
  return changed;
}
export const E21_ACTIONS = { lvl21, moebel21, kurios21 };
