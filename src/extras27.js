// Inselleben 27 „Meisterweg“: Jedes Level bis 50 lohnt sich.
//  · Dauerhafte Boni: jedes Level ab 2 legt reihum einen Bonus obendrauf (Erfahrung, Verkaufspreis, Wachstum, Extra-Ernte,
//    Lohn für Wünsche, Extra-Holz, Laufen) – sie bleiben für immer und wachsen bis Level 50
//  · Titel alle 5 Level und besondere Freischaltungen: tägliche Levelkiste, Morgentau, mehr Wünsche, Schatzspürnase,
//    Glitzerspur, Glückskiste, Lorbeerkranz (30) und Sternenkrone (50)
//  · Meistersterne: nach Level 50 bringt jede volle Erfahrungsleiste einen Stern mit Talern und einem Fundstück
// Zustand: s.u27 = { box: Tag der letzten Levelkiste, xpf: Rest der Bonus-Erfahrung (0–1), hello: Brief verschickt, stars }
import { MAX_LEVEL, WET, CROPS, ITEMS, needXp } from './data.js';
import * as E21 from './extras21.js';
import { fmt, note } from './features/util.js';

const lv = s => Math.max(0, Math.min(MAX_LEVEL, s?.level | 0));

// ---------- 💪 Dauerhafte Boni ----------
export const BONI = { // [Symbol, Text, Schritt in %]
  xp: ['⭐', 'mehr Erfahrung', 3],
  sell: ['💰', 'höhere Verkaufspreise', 2],
  grow: ['🌱', 'schneller wachsende Pflanzen', 4],
  crop: ['🧺', 'Chance auf eine Extra-Ernte', 4],
  order: ['💌', 'mehr Lohn für Wünsche', 4],
  wood: ['🪵', 'Chance auf Extra-Holz', 5],
  walk: ['👟', 'schneller laufen', 2],
};
const CYCLE = Object.keys(BONI);
export const bonusAt = l => (l >= 2 && l <= MAX_LEVEL ? CYCLE[(l - 2) % CYCLE.length] : null);
const CUM = []; // CUM[l][k]: alle Boni bis einschließlich Level l
for (let l = 0, acc = {}; l <= MAX_LEVEL; l++) { const k = bonusAt(l); if (k) acc = { ...acc, [k]: (acc[k] || 0) + BONI[k][2] }; CUM[l] = acc; }
export const lvB = (s, k) => CUM[lv(s)][k] || 0;
export const lvBAt = (l, k) => CUM[Math.max(0, Math.min(MAX_LEVEL, l))][k] || 0;
export const roll = (s, k) => Math.random() * 100 < lvB(s, k); // Chance-Boni (Extra-Ernte, Extra-Holz)

// Bonus-Erfahrung: Bruchteile werden gesammelt, damit auch 1-XP-Aktionen zählen
export function xpBoost(s, n) {
  const b = lvB(s, 'xp');
  if (!(n > 0) || !b) return n;
  const U = need(s), f = n * b / 100 + U.xpf, add = Math.floor(f + 1e-9); // 1e-9: Rundungsfehler beim Aufsummieren
  U.xpf = Math.max(0, f - add);
  return n + add;
}

// ---------- 🏷️ Titel ----------
export const TITLES = [[1, '🐣', 'Inselküken'], [5, '🌱', 'Setzlinge'], [10, '🌻', 'Gartenherzen'], [15, '🧭', 'Entdeckerherzen'], [20, '⭐', 'Inselsterne'],
  [25, '🏅', 'Inselprofis'], [30, '🦁', 'Inselhelden'], [35, '🔮', 'Inselweise'], [40, '🌈', 'Regenbogenherzen'], [45, '💫', 'Sternenfänger'], [50, '👑', 'Inselmajestäten']];
export const titleOf = l => TITLES.filter(t => t[0] <= Math.max(1, l | 0)).pop();

// ---------- 🌟 Besondere Freischaltungen ----------
export const SPECIAL = [
  [8, '🎁', 'Tägliche Levelkiste', 'Jeden Tag im ⭐ Levelweg eine Kiste mit Talern – je höher das Level, desto voller'],
  [12, '💧', 'Morgentau', 'Jeden Morgen gießt der Tau 8 trockene Beete'],
  [16, '💌', 'Vierter Wunsch', 'Eure Nachbarn haben 4 Wünsche gleichzeitig'],
  [22, '🧲', 'Schatzspürnase', 'Jeden Tag ist ein Schatz mehr vergraben'],
  [26, '💧', 'Morgentau II', 'Der Tau gießt jeden Morgen 16 Beete'],
  [28, '✨', 'Glitzerspur', 'Wo ihr lauft, glitzert es'],
  [30, '🌿', 'Lorbeerkranz', 'Neuer Hut für euch beide im Charakter-Editor'],
  [34, '🍀', 'Glückskiste', 'In der Levelkiste liegt jetzt auch ein Fundstück'],
  [38, '💌', 'Fünfter Wunsch', 'Eure Nachbarn haben 5 Wünsche gleichzeitig'],
  [42, '💧', 'Morgentau III', 'Der Tau gießt jeden Morgen alle Beete'],
  [46, '🧲', 'Schatzspürnase II', 'Jeden Tag sind zwei Schätze mehr vergraben'],
  [50, '👑', 'Sternenkrone', 'Neuer Hut im Charakter-Editor und eine goldene Glitzerspur'],
];
export const dewN = s => (lv(s) >= 42 ? Infinity : lv(s) >= 26 ? 16 : lv(s) >= 12 ? 8 : 0);
export const orderSlots = s => 3 + (lv(s) >= 16) + (lv(s) >= 38);
export const treExtra = s => (lv(s) >= 22) + (lv(s) >= 46);
export const trail = s => (lv(s) >= 50 ? 'coin' : lv(s) >= 28 ? 'sparkle' : null);
export const HATS27 = [[30, 'lorbeer'], [50, 'sternkrone']];

// Was bringt Level l? (für unlocksAt: Level-Meldung, Brief, Levelweg)
export function perks27(l) {
  const out = [], k = bonusAt(l), T = TITLES.find(t => t[0] === l && l > 1);
  if (k) out.push(`${BONI[k][0]} Dauerhaft +${BONI[k][2]} % ${BONI[k][1]}`);
  for (const [n, ic, name] of SPECIAL) if (n === l) out.push(`${ic} ${name}`);
  if (T) out.push(`${T[1]} Titel „${T[2]}“`);
  return out;
}

// ---------- 🎁 Tägliche Levelkiste ----------
export const BOX_LVL = 8, LUCK_LVL = 34;
export const boxMoney = s => 40 * lv(s);
export const boxReady = s => lv(s) >= BOX_LVL && need(s).box !== s.day;
function lvbox27(s, a, out) {
  if (!boxReady(s)) return false;
  need(s).box = s.day;
  const m = boxMoney(s);
  s.money += m;
  s.stats.earned = (s.stats.earned || 0) + m;
  let txt = `${fmt(m)} Taler`;
  if (lv(s) >= LUCK_LVL) { const id = E21.giveFind(s, E21.findPick(s, 0.3)); txt += ` und ${ITEMS[id].icon} ${ITEMS[id].name}`; }
  out.msg = `🎁 Levelkiste: ${txt}!`;
  out.snd = 'coin';
  return true;
}

// ---------- 🌟 Meistersterne: nach Level 50 verfällt keine Erfahrung ----------
export const STAR_MONEY = 3000;
export const stars = s => s.u27?.stars | 0;
export function masterStar(s, out) { // je needXp(MAX_LEVEL) Erfahrung nach Level 50
  const U = need(s);
  U.stars = (U.stars | 0) + 1;
  s.money += STAR_MONEY;
  s.stats.earned = (s.stats.earned || 0) + STAR_MONEY;
  const id = E21.giveFind(s, E21.findPick(s, 0.5));
  out.master = `🌟 Meisterstern Nr. ${U.stars}: ${fmt(STAR_MONEY)} Taler und ${ITEMS[id].icon} ${ITEMS[id].name}!`;
}
export const MASTER_XP = needXp(MAX_LEVEL);

// ---------- Hüte, Morgentau, Zustand ----------
function hats27(s) {
  s.wardrobe ||= {};
  for (const [l, id] of HATS27) if (lv(s) >= l && !s.wardrobe[id]) s.wardrobe[id] = s.day || 1;
}
export const levelUp27 = s => hats27(s);
export function morning27(s) {
  const U = need(s);
  if (!U.hello) {
    U.hello = 1;
    const T = titleOf(s.level);
    note(s, '⭐ Neu: Meisterweg', `Ihr Lieben,\nab jetzt lohnt sich jedes Level bis 50: Jedes Level legt einen dauerhaften Bonus obendrauf – mehr Erfahrung, bessere Preise, schnelleres Wachstum, Extra-Ernte, mehr Lohn für Wünsche, Extra-Holz und flinkere Füße.\nDazu gibt es Titel (ihr seid gerade ${T[1]} ${T[2]}) und besondere Freischaltungen: die tägliche Levelkiste (ab Level ${BOX_LVL}), Morgentau, mehr Wünsche, Schatzspürnase, Glitzerspur, Lorbeerkranz und Sternenkrone.\nAlles steht im Handy unter ⭐ Levelweg.\nEure Rosi`);
  }
  let n = dewN(s);
  for (const t of Object.values(s.tiles || {})) {
    if (n <= 0) break;
    if (t?.c && CROPS[t.c.k] && t.c.g < CROPS[t.c.k].grow && !(t.w > 0)) { t.w = WET; n--; }
  }
}
export function migrate27(s) {
  const U = (s.u27 = s.u27 && typeof s.u27 === 'object' && !Array.isArray(s.u27) ? s.u27 : {});
  if (U.box !== undefined && !Number.isInteger(U.box)) delete U.box;
  if (!(U.xpf >= 0 && U.xpf < 1)) U.xpf = 0;
  if (U.hello !== undefined && U.hello !== 1) delete U.hello;
  if (U.stars !== undefined && !(Number.isInteger(U.stars) && U.stars >= 0)) delete U.stars;
  hats27(s);
  return U;
}
const need = s => (s.u27?.xpf !== undefined ? s.u27 : migrate27(s)); // Inseln, die nie geladen wurden (Tests)

export const E27_ACTIONS = { lvbox27 };
