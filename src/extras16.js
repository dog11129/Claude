// Inselleben 16 „Wohlfühlzeit“: Badefass für zwei, Eiswagen mit zwölf Sorten, Fang-Rekorde, Tombola am Mittwoch,
// Sparschwein mit gemeinsamem Sparziel, Haustier auf Entdeckungstour und der Rückblick auf jede Jahreszeit.
// Alles kommt nur dazu: Alte Spielstände bekommen die neuen Felder beim Laden (migrate16), nichts wird umgebaut.
// Alles liegt in s.w16 = { rec, eis, bath, tomb, spar, tour, recap }.
import { ITEMS, FISH, NPC_IDS, SEASONS, ICES, weekday } from './data.js';
import * as S from './state.js';
import * as X from './extras.js';
import { who, note, fmt, hour } from './features/util.js';
import { addLove } from './features/love.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const own = (t, k) => (typeof k === 'string' && Object.hasOwn(t, k) ? t[k] : null); // Eingaben kommen von Mitspielern
const hasObj = (s, id) => Object.values(s.obj || {}).some(o => o?.k === id);
const need = s => { if (!s.w16?.recap?.list) migrate16(s); return s.w16; }; // Inseln, die nie geladen wurden (Tests), bekommen die Felder hier

// ---------- ♨️ Badefass (draußen; der „Badezuber“ ist ein Möbelstück fürs Haus) ----------
export const TUB_ID = 'badefass';
export const bathedToday = (s, me) => s.w16?.bath?.day === s.day && !!s.w16.bath.who[me];
export function bath16(s, a, out) {
  if (s.obj?.[`${a.x},${a.z}`]?.k !== TUB_ID) return false;
  const me = who(s), B = need(s).bath;
  if (B.day !== s.day) { B.day = s.day; B.who = {}; }
  if (B.who[me]) { out.msg = '♨️ Für heute bist du schon ganz schrumpelig – morgen wieder.'; return false; }
  B.who[me] = 1;
  s.stats.baths = (s.stats.baths || 0) + 1;
  const night = hour(s) >= 18, both = Object.keys(B.who).length === 2;
  S.addXpX(s, 4, out);
  out.msg = night ? '♨️ Aaah … heißes Wasser und über dir die Sterne.' : '♨️ Aaah … das tut gut!';
  if (both) { addLove(s, night ? 8 : 5, out); out.msg = `♨️ Zu zweit im Badefass${night ? ' unterm Sternenhimmel' : ''} – so lässt es sich aushalten! 💕`; X.moment(s, 'bath16', '♨️', 'Zu zweit im Badefass', 'Heißes Wasser, kalte Nasen und ganz viel Zeit füreinander.', out); }
  (out.fx ||= []).push({ x: a.x, z: a.z, txt: '♨️', k: 'smoke' });
  out.snd = 'splash';
  return true;
}

// ---------- 🍦 Eiswagen ----------
export const ICE_ID = 'eiswagen';
export const iceItem = id => 'eis_' + id;
export const iceOfDay = day => ICES[(day * 7 + 3) % ICES.length][0]; // Sorte des Tages: zwei Kugeln statt einer
export const iceFav = npc => { const i = NPC_IDS.indexOf(npc); return i < 0 ? null : ICES[(i * 5 + 1) % ICES.length][0]; }; // Lieblingseis je Nachbar
// Geschenk an Nachbarn: Eis mögen alle, das Lieblingseis lieben sie
export const iceTaste = (npc, item) => (typeof item === 'string' && item.startsWith('eis_') && ITEMS[item] ? (iceItem(iceFav(npc)) === item ? 'love' : 'like') : null);
export function eis16(s, a, out) {
  const I = ICES.find(x => x[0] === a.id);
  if (!I) return false;
  if (!hasObj(s, ICE_ID)) { out.msg = '🍦 Dafür muss der Eiswagen auf der Insel stehen.'; return false; }
  if (!Object.entries(I[3]).every(([id, n]) => (s.inv[id] || 0) >= n)) { out.msg = `🍦 Für ${I[1]} brauchst du ${Object.entries(I[3]).map(([id, n]) => `${n}× ${ITEMS[id].icon} ${ITEMS[id].name}`).join(', ')}.`; return false; }
  for (const [id, n] of Object.entries(I[3])) S.takeInvX(s, id, n);
  const n = iceOfDay(s.day) === I[0] ? 2 : 1, E = need(s).eis, first = !E[I[0]];
  S.addInvX(s, iceItem(I[0]), n);
  E[I[0]] ||= s.day;
  s.stats.ices = (s.stats.ices || 0) + n;
  out.got = iceItem(I[0]);
  out.msg = `${I[2]} ${n}× ${I[1]}${n > 1 ? ' – Sorte des Tages, eine Kugel extra!' : ''}${first ? ' · neu im Sortenbuch' : ''}`;
  const kinds = Object.keys(E).length;
  if (first && kinds === 6) { s.money += 2500; out.msg += ` · 6 Sorten: +${fmt(2500)} Taler`; }
  if (first && kinds === ICES.length) { s.money += 10000; X.moment(s, 'eis16', '🍦', 'Alle zwölf Eissorten', 'Vom Milcheis bis zum Lavendel-Honig-Eis: Euer Sortenbuch ist voll!', out); out.msg += ` · alle ${ICES.length} Sorten: +${fmt(10000)} Taler`; }
  out.snd = 'plopp';
  return true;
}

// ---------- 🏆 Fang-Rekorde ----------
const CM = [0, 9, 20, 38, 70, 110, 240]; // übliche Länge je Schattengröße (cm)
// Beim Angeln aufgerufen (state.js): jeder Fisch hat eine Länge; die längste je Art steht mit Namen im Rekordbuch
export function record16(s, id, name, out) {
  const f = FISH.find(x => x[0] === id);
  if (!f || ITEMS[id]?.cat !== 'fish') return; // Schatzkiste & Flaschenpost haben keine Länge
  const cm = Math.max(3, Math.round((CM[f[7]] || 30) * (0.7 + 0.3 * (Math.random() + Math.random()))));
  const R = need(s).rec, old = R[id];
  out.cm16 = cm;
  if (old && cm <= old.cm) return;
  R[id] = { cm, by: String(name || '').slice(0, 16) || 'Jemand', day: s.day };
  out.msg = old ? `🏆 Neuer Inselrekord: ${ITEMS[id].icon} ${ITEMS[id].name}, ${cm} cm (vorher ${old.cm} cm)!` : `📏 ${ITEMS[id].icon} ${ITEMS[id].name}: ${cm} cm – steht jetzt im Rekordbuch.`;
}

// ---------- 🎟️ Tombola (Ziehung jeden Mittwochmorgen) ----------
export const LOS_PRICE = 200, LOS_MAX = 5, DRAW_DAY = 3; // weekday 3 = Mittwoch
// [bis zu diesem Wurf (0–1), Taler, Text]
const PRIZES = [[0.5, 60, 'Trostpreis'], [0.8, 400, 'Kleiner Gewinn'], [0.94, 1500, 'Schöner Gewinn'], [0.99, 6000, 'Großer Gewinn'], [1.01, 25000, '🎉 HAUPTGEWINN']];
export const loseOf = (s, me) => s.w16?.tomb?.lose?.[me] || 0;
export function tombola16(s, a, out) {
  if (a.op !== 'buy') return false;
  const me = who(s), T = need(s).tomb;
  if ((T.lose[me] || 0) >= LOS_MAX) { out.msg = `🎟️ Mehr als ${LOS_MAX} Lose bekommt niemand – bis zur Ziehung am Mittwoch.`; return false; }
  if (s.money < LOS_PRICE) { out.msg = `🎟️ Ein Los kostet ${LOS_PRICE} Taler.`; return false; }
  s.money -= LOS_PRICE;
  T.lose[me] = (T.lose[me] || 0) + 1;
  out.msg = `🎟️ Los Nr. ${T.lose[me]} gekauft – Ziehung am Mittwochmorgen!`;
  out.snd = 'coin';
  return true;
}
function drawMorning(s) {
  const T = need(s).tomb, n = Object.values(T.lose).reduce((a, b) => a + (b | 0), 0);
  if (weekday(s.day) !== DRAW_DAY || !n) return;
  let sum = 0, best = PRIZES[0];
  const lines = [];
  for (let i = 0; i < Math.min(n, 4 * LOS_MAX); i++) {
    const r = Math.random(), P = PRIZES.find(p => r < p[0]);
    sum += P[1];
    if (P[1] > best[1]) best = P;
    lines.push(`Los ${i + 1}: ${P[2]} – ${fmt(P[1])} Taler`);
  }
  s.money += sum; s.stats.earned += sum;
  T.lose = {};
  T.last = { day: s.day, n, sum, best: best[1] };
  s.stats.tombola = Math.max(s.stats.tombola || 0, best[1]);
  note(s, '🎟️ Tombola: die Ziehung!', `Ihr Lieben,\n\nheute früh habe ich die Lostrommel gedreht:\n\n${lines.join('\n')}\n\nZusammen ${fmt(sum)} Taler – sie liegen schon in der Inselkasse. Neue Lose gibt es ab sofort im Handy (🌿 Wohlfühlzeit).\n\nRosi`, null, 1);
  if (best[1] >= 25000) X.moment(s, 'tombola16', '🎟️', 'Hauptgewinn in der Tombola', `${fmt(25000)} Taler auf einen Schlag – die ganze Insel hat gejubelt!`, {});
}

// ---------- 🐷 Sparschwein: ein gemeinsames Sparziel ----------
export const SPAR_GOALS = [['haus', '🏡', 'Hausausbau'], ['land', '🗺️', 'Neues Land'], ['moebel', '🛋️', 'Traummöbel'], ['fest', '🎉', 'Ein großes Fest'], ['reise', '⛵', 'Ein Ausflug'], ['herz', '💍', 'Etwas ganz Besonderes'], ['so', '🐷', 'Einfach so']];
export const SPAR_SUMS = [5000, 20000, 50000, 100000, 250000];
export const sparBonus = goal => Math.min(5000, Math.round(goal * 0.05));
export function spar16(s, a, out) {
  const W = need(s), P = W.spar;
  if (a.op === 'set') {
    if (P) { out.msg = '🐷 Ihr spart schon auf etwas – erst fertig sparen oder das Schwein leeren.'; return false; }
    if (!SPAR_GOALS.some(g => g[0] === a.goal) || !SPAR_SUMS.includes(a.sum)) return false;
    W.spar = { goal: a.goal, sum: a.sum, amt: 0, day: s.day };
    out.msg = `🐷 Neues Sparziel: ${SPAR_GOALS.find(g => g[0] === a.goal)[2]} – ${fmt(a.sum)} Taler. Los geht's!`;
    out.snd = 'plopp';
    return true;
  }
  if (!P) return false;
  if (a.op === 'in') {
    const n = Math.min(a.n === 'all' ? s.money : a.n, s.money, P.sum - P.amt);
    if (!Number.isInteger(n) || n < 1) { out.msg = '🐷 Dafür ist gerade nichts in der Inselkasse.'; return false; }
    s.money -= n; P.amt += n;
    out.snd = 'coin';
    if (P.amt < P.sum) { out.msg = `🐷 Klimper! ${fmt(P.amt)} von ${fmt(P.sum)} Talern gespart.`; return true; }
    const bonus = sparBonus(P.sum), G2 = SPAR_GOALS.find(g => g[0] === P.goal);
    s.money += P.sum + bonus;
    W.spar = null;
    W.spared = (W.spared || 0) + 1;
    addLove(s, 10, out);
    X.moment(s, 'spar16:' + W.spared, '🐷', `Sparziel geschafft: ${G2[2]}`, `${fmt(P.sum)} Taler zusammen gespart – Münze für Münze.`, out);
    out.msg = `🎉 Geschafft! ${G2[1]} ${G2[2]}: ${fmt(P.sum)} Taler sind zurück in der Inselkasse – plus ${fmt(bonus)} Taler Zinsen von Rosi.`;
    out.snd = 'fanfare';
    return true;
  }
  if (a.op === 'break') { // Schwein leeren: alles zurück, aber ohne Zinsen
    s.money += P.amt;
    W.spar = null;
    out.msg = `🐷 Das Schwein ist leer – ${fmt(P.amt)} Taler sind zurück in der Inselkasse.`;
    out.snd = 'coin';
    return true;
  }
  return false;
}

// ---------- 🐾 Haustier auf Entdeckungstour ----------
export const PETS16 = { cat: ['🐱', 'Deine Katze'], dog: ['🐶', 'Dein Hund'], bunny: ['🐰', 'Dein Hase'], chick: ['🐥', 'Dein Küken'], fox: ['🦊', 'Dein Fuchs'], pig: ['🐷', 'Dein Schweinchen'] };
export const TOUR_HOURS = 3;
// Was das Haustier mitbringt: je Jahreszeit, häufiges zuerst (id, Gewicht)
const TOUR_FINDS = {
  spring: [['ast', 5], ['tulpe', 4], ['erdbeere', 3], ['honig', 1]], summer: [['ast', 4], ['kokosnuss', 3], ['blaubeere', 4], ['honig', 1]],
  autumn: [['ast', 4], ['apfel', 4], ['pilz', 2], ['himbeere', 3]], winter: [['ast', 5], ['stein', 4], ['holz', 4], ['kristall', 1]],
};
export const tourOf = (s, me) => s.w16?.tour?.[me] || null;
export const tourBack = (s, T) => !!T && !T.got && (T.day < s.day || hour(s) >= T.h0 + TOUR_HOURS);
export function tour16(s, a, out) {
  const me = who(s), Tm = need(s).tour, T = Tm[me], P = own(PETS16, a.pet);
  if (a.op === 'go') {
    if (!P) { out.msg = '🐾 Dafür brauchst du ein Haustier (⚙️ ➜ Aussehen ➜ Haustier).'; return false; }
    if (T && !T.got) { out.msg = tourBack(s, T) ? '🐾 Dein Haustier wartet schon auf dich – erst begrüßen!' : '🐾 Dein Haustier ist noch unterwegs.'; return false; }
    if (T && T.day === s.day) { out.msg = '🐾 Für heute reicht es – morgen geht es wieder auf Tour.'; return false; }
    if (hour(s) > 24 - TOUR_HOURS) { out.msg = '🐾 Dafür ist es heute schon zu spät.'; return false; }
    Tm[me] = { day: s.day, h0: hour(s), pet: a.pet };
    out.msg = `${P[0]} ${P[1]} flitzt los – in ${TOUR_HOURS} Stunden ist es zurück.`;
    out.snd = 'plopp';
    return true;
  }
  if (a.op === 'home') {
    if (!tourBack(s, T)) return false;
    const pool = (TOUR_FINDS[S.seasonOf(s.day)] || TOUR_FINDS.spring).filter(([id]) => ITEMS[id]);
    let r = Math.random() * pool.reduce((n, p) => n + p[1], 0), id = pool[0][0];
    for (const p of pool) { r -= p[1]; if (r <= 0) { id = p[0]; break; } }
    const n = id === 'honig' || id === 'kristall' ? 1 : 2, pet = own(PETS16, T.pet) || PETS16.cat;
    S.addInvX(s, id, n);
    T.got = id;
    s.stats.pettours = (s.stats.pettours || 0) + 1;
    out.got = id;
    out.msg = `${pet[0]} ${pet[1]} ist zurück – und hat dir ${n}× ${ITEMS[id].icon} ${ITEMS[id].name} mitgebracht!`;
    out.snd = 'love';
    return true;
  }
  return false;
}

// ---------- 📖 Rückblick auf jede Jahreszeit ----------
const RECAP = [['fish', '🎣', 'Fische geangelt'], ['bugs', '🦋', 'Krabbeltiere gefangen'], ['fruit', '🍎', 'Obst gepflückt'], ['planted', '🌷', 'Blumen & Beete gepflanzt'], ['harvested', '🧺', 'Ernten'], ['shells', '🐚', 'Muscheln gesammelt'],
  ['cooked', '🍳', 'Gerichte gekocht'], ['crafted', '🔨', 'Sachen gebaut'], ['orders', '📦', 'Aufträge erfüllt'], ['donated', '🏛️', 'Stücke fürs Museum'], ['earned', '🪙', 'Taler verdient'], ['baths', '♨️', 'Bäder im Badefass'], ['ices', '🍦', 'Kugeln Eis gemacht']];
export const RECAP_KEYS = RECAP;
const snap = s => Object.fromEntries(RECAP.map(([k]) => [k, s.stats[k] || 0]));
function recapMorning(s) {
  const R = need(s).recap, sea = S.seasonOf(s.day);
  if (R.sea === sea) return;
  if (R.sea && R.at) {
    const n = Object.fromEntries(RECAP.map(([k]) => [k, Math.max(0, (s.stats[k] || 0) - (R.at[k] || 0))]).filter(([, v]) => v > 0));
    if (Object.keys(n).length) {
      R.list.push({ sea: R.sea, day: s.day - 1, n });
      while (R.list.length > 8) R.list.shift();
      const [name, icon] = SEASONS[R.sea];
      note(s, `📖 Euer ${name} auf der Insel`, `Ihr Lieben,\n\nder ${name} ist vorbei – schaut, was ihr alles erlebt habt:\n\n${RECAP.filter(([k]) => n[k]).map(([k, ic, t]) => `${ic} ${fmt(n[k])} ${t}`).join('\n')}\n\nAlle Rückblicke findet ihr im Handy (🌿 Wohlfühlzeit ➜ Rückblick). Auf eine schöne neue Jahreszeit! ${icon}\n\nRosi`, null, 1);
    }
  }
  R.sea = sea;
  R.at = snap(s);
}

// ---------- Draußen: Badefass und Eiswagen ----------
export function resolve16(s, me, sel, at) {
  if (S.inside(me) || S.zoneOf(me) !== 'island') return null;
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, tx = Math.round(px), tz = Math.round(pz), k = tx + ',' + tz, one = [[tx, tz]];
  const o = s.obj?.[k];
  if (o?.k === TUB_ID) return bathedToday(s, me.key || who(s)) ? { label: '♨️ Heute schon gebadet', tiles: one } : { a: { t: 'bath16', x: tx, z: tz }, label: '♨️ Ins heiße Bad steigen', tiles: one };
  if (o?.k === ICE_ID) return { ui: 'eis16', label: '🍦 Eis machen', tiles: one };
  return null;
}

export function migrate16(s) {
  const w = s.w16 = obj(s.w16);
  w.rec = obj(w.rec); w.eis = obj(w.eis); w.tour = obj(w.tour);
  w.bath = obj(w.bath); w.bath.who = obj(w.bath.who);
  w.tomb = obj(w.tomb); w.tomb.lose = obj(w.tomb.lose);
  w.spar = w.spar && SPAR_GOALS.some(g => g[0] === w.spar.goal) && SPAR_SUMS.includes(w.spar.sum) && Number.isFinite(w.spar.amt) && w.spar.amt >= 0 ? w.spar : null;
  w.recap = obj(w.recap); w.recap.list = Array.isArray(w.recap.list) ? w.recap.list.filter(e => e && SEASONS[e.sea] && e.n && typeof e.n === 'object').slice(-8) : [];
}
export function morning16(s) { drawMorning(s); recapMorning(s); }
// Beim Gastgeber, sobald die Insel läuft: Begrüßungspost mit dem Eiswagen (einmal)
export function tick16(s) {
  if (s.i16) return false;
  s.i16 = 1;
  if (!need(s).recap.sea) recapMorning(s);
  note(s, '🌿 Wohlfühlzeit auf der Insel', 'Ihr Lieben,\n\nich finde, ihr habt euch etwas Erholung verdient! Hier ist ein Eiswagen für euch: draußen aufstellen und aus Obst, Milch und Zucker zwölf Sorten Eis mischen – die Nachbarn freuen sich riesig über eine Kugel.\n\nIm Krämerladen gibt es jetzt ein Badefass für zwei, und im Handy findet ihr die neue App 🌿 Wohlfühlzeit: Sparschwein fürs gemeinsame Sparziel, Tombola (Ziehung jeden Mittwoch), Entdeckungstouren für eure Haustiere, das Rekordbuch der Angler und einen Rückblick auf jede Jahreszeit.\n\nLasst es euch gut gehen!\nRosi', ICE_ID, 1);
  return true;
}
export const E16_ACTIONS = { bath16, eis16, tombola16, spar16, tour16 };
export { ICES };
