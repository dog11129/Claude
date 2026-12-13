// Inselleben 19 „Neue Ufer“: neue Wege, Taler zu verdienen – und zwei neue Orte, die sich lohnen.
//  · Pension: Gästezimmer und Ferienhäuser bringen jeden Morgen Miete, je schöner eingerichtet, desto mehr (Gastwünsche: +50 %)
//  · Betriebe: Sägewerk (Kiefernwald), Imkerei (Blütenwiese), Schmelzhütte (Kristallhöhle) liefern jeden Tag von allein
//  · 🏖️ Sonnenbucht: drei Ferienhäuser zum Einrichten (eigene Zimmer wie im Haus), Rezeption mit Gästebuch
//  · 🍎 Sonnenhang: 18 Obstbäume, die jeden Tag tragen, ein Erntehelfer – und Hugos Ankauf mit Tagesgesuchen (+40 %)
// Beide Orte liegen wie Moor und Bambushain weit im Norden (z = -1500 / -1800) und werden mit dem Boot erreicht.
// Zustand: s.u19 = { open: { bucht, hang }, pension: { cash, total, nights, book, up: { cot1: Ausbaustufe } }, betr: { wald: { lv, box } … }, hang: { pick, crate, sold } }
import { ITEMS } from './data.js';
import { FURNITURE } from './furni-data.js';
import * as S from './state.js';
import { XROOMS, xroomOpen, xroomBlank } from './features/home2.js';
import { AREAS, NODES, nodeToday, pathX, areaProps } from './areas.js';
import { WORKS } from './features/areas2.js';
import { stuff, keep } from './extras17.js';
import { note, fmt } from './features/util.js';
import { autoFeed } from './features/farm.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const own = (t, k) => (typeof k === 'string' && Object.hasOwn(t, k) ? t[k] : null); // Eingaben kommen von Mitspielern
const need = s => { if (!s.u19?.pension?.book) migrate19(s); return s.u19; }; // Inseln, die nie geladen wurden (Tests)
const h32 = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; return (Math.imul(h, 0x27d4eb2f) ^ (h >>> 16)) >>> 0; };

// ---------- Die zwei Orte ----------
export const PLACES = {
  bucht: { name: 'Sonnenbucht', icon: '🏖️', x: 0, z: -1500, w: 13, d: 9, price: 60000, lvl: 6, desc: 'Eine geschützte Bucht mit drei Ferienhäusern, die ihr einrichtet – die Gäste zahlen jeden Morgen Miete.' },
  hang: { name: 'Sonnenhang', icon: '🍎', x: 0, z: -1800, w: 13, d: 9, price: 40000, lvl: 4, desc: 'Ein sonniger Obsthang: 18 Bäume tragen jeden Tag, ein Erntehelfer pflückt mit – und Hugo kauft Gesuchtes 40 % teurer an.' },
};
export const zone19 = z => (z < -1950 ? null : z < -1650 ? 'hang' : z < -1350 ? 'bucht' : null); // noch weiter nördlich: Blüteninsel (extras22.js)
export const open19 = (s, id) => !!s.u19?.open?.[id];
const local = (id, x, z) => [x - PLACES[id].x, z - PLACES[id].z];
// Sonnenbucht: Ferienhäuser (Tür nach Süden), Rezeption, Palmen, Liegen
export const COTS = [{ id: 'cot1', x: -8, z: -3.4 }, { id: 'cot2', x: 0, z: -4.6 }, { id: 'cot3', x: 8, z: -3.4 }], COT_W = 1.7, COT_D = 1.3;
export const RECEPTION = { x: 6, z: 5, w: 1.2, d: 1 };
export const PALMS = [[-11.5, -6.5], [-4.2, -6.8], [4.2, -6.8], [11.5, -6.5], [-11.6, 1.5], [11.6, 0.8], [-6.5, 6.5], [10.5, 6.8], [-3.6, 4.2]];
export const LOUNGERS = [[-8.4, 3.2], [-7, 3.6]];
// Sonnenhang: sechs Reihen mit je drei Bäumen, Schuppen des Erntehelfers, Hugos Marktwagen
export const TREE_FRUIT = ['apfel', 'birne', 'kirsche', 'pfirsich', 'orange', 'apfel'];
export const TREES = [-10, -7, -4, 4, 7, 10].flatMap((x, c) => [-5.4, -1.8, 1.8].map(z => ({ x, z, fruit: TREE_FRUIT[c] })));
export const SHED = { x: -6.5, z: 6, w: 1.3, d: 1 }, CART = { x: 6.5, z: 6, w: 1.4, d: 0.9 };
const boxHit = (B, lx, lz, pad = 0) => Math.abs(lx - B.x) < B.w + pad && Math.abs(lz - B.z) < B.d + pad;
// Steg im Süden: dort legt das Boot an (schmal, ragt über den Rand hinaus)
const onPier = (P, lx, lz) => Math.abs(lx) <= 1.1 && lz > P.d - 0.3 && lz <= P.d + 2.4;
export function blocked19(s, x, z) {
  const id = zone19(z), P = PLACES[id], [lx, lz] = local(id, x, z);
  if (onPier(P, lx, lz)) return false;
  if (Math.abs(lx) > P.w || Math.abs(lz) > P.d) return true;
  if (id === 'bucht') {
    if (lz < -P.d + 1.6) return true; // Wasser
    if (COTS.some(c => xroomOpen(s, c.id) && (boxHit({ ...c, w: COT_W, d: COT_D }, lx, lz) || [1, 2].some(n => cotUp(s, c.id) >= n && boxHit({ x: c.x + (n === 1 ? 1 : -1) * cotSide(c.id) * COT_SIDE, z: c.z, w: 0.95, d: 0.9 }, lx, lz))))) return true;
    if (COTS.some(c => xroomOpen(s, c.id) && cotUp(s, c.id) >= 4 && [-1, 1].some(sd => Math.hypot(lx - c.x - sd * (COT_W + 0.45), lz - c.z - COT_D - 0.75) < 0.25))) return true; // Inselleben 41: Palmen in Kübeln vor dem Luxus-Resort
    return boxHit(RECEPTION, lx, lz) || PALMS.some(([px, pz]) => Math.hypot(lx - px, lz - pz) < 0.45) || LOUNGERS.some(([px, pz]) => Math.hypot(lx - px, lz - pz) < 0.6);
  }
  return boxHit(SHED, lx, lz) || boxHit(CART, lx, lz) || TREES.some(t => Math.hypot(lx - t.x, lz - t.z) < 0.5);
}
export function resolve19(s, me, sel, at) {
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, id = zone19(me.z), P = PLACES[id], [lx, lz] = local(id, px, pz), U = need(s);
  if (lz > P.d + 0.9 && Math.abs(lx) <= 1.3) return { go: 'pier', label: '⛵ Zurück zur Insel', tiles: [] };
  if (id === 'bucht') {
    if (boxHit(RECEPTION, lx, lz, 0.8)) return { ui: 'pension19', label: U.pension.cash > 0 ? `🛎️ Rezeption · ${fmt(U.pension.cash)} Taler in der Kasse` : '🛎️ Rezeption', tiles: [] };
    const wx = px - lx, wz = pz - lz; // von der Bucht zurück in die Welt
    for (const c of COTS) if (xroomOpen(s, c.id)) { // Sonnenterrasse (zwei Liegen) und Pool neben dem Ferienhaus
      const tx = c.x + cotSide(c.id) * COT_SIDE, bx = c.x - cotSide(c.id) * COT_SIDE;
      if (cotUp(s, c.id) >= 1 && boxHit({ x: tx, z: c.z, w: 0.95, d: 0.9 }, lx, lz, 0.4)) return { sit: { x: wx + tx + (lx < tx ? -0.42 : 0.42), z: wz + c.z + 0.1, r: 0, nap: 2 }, label: '⛱️ Auf die Liege legen', tiles: [] };
      if (cotUp(s, c.id) >= 2 && boxHit({ x: bx, z: c.z, w: 0.95, d: 0.9 }, lx, lz, 0.4)) return { sit: { x: wx + bx, z: wz + c.z, r: 0 }, little: { kind: 'bath', fx: '💦', snd: 'splash', say: ['Platsch!', 'Urlaub!'], x: wx + bx, z: wz + c.z, r: 0 }, label: '🏊 In den Pool steigen', tiles: [] };
    }
    for (const c of COTS) if (boxHit({ ...c, w: COT_W, d: COT_D }, lx, lz, 0.9)) {
      const R = XROOMS[c.id];
      return xroomOpen(s, c.id) ? { go: 'xroom:' + c.id, label: `🚪 ${R.name}`, tiles: [] } : { ui: 'pension19', label: `🏗️ Bauplatz: ${R.name} (${fmt(R.cot)} Taler)`, tiles: [] };
    }
    const lg = LOUNGERS.find(([x, z]) => Math.hypot(lx - x, lz - z) < 1.1);
    if (lg) return { sit: { x: wx + lg[0], z: wz + lg[1], r: 0, nap: 2 }, label: '🏖️ Auf die Liege – Füße hoch!', tiles: [] };
    return null;
  }
  if (boxHit(SHED, lx, lz, 0.8)) { const n = Object.values(U.hang.crate).reduce((a, b) => a + b, 0); return { ui: 'hang19', label: n ? `🧺 Erntehelfer · ${n} Früchte in der Kiste` : '🧺 Schuppen des Erntehelfers', tiles: [] }; }
  if (boxHit(CART, lx, lz, 0.8)) return { ui: 'hang19', label: '🛒 Hugos Ankauf', tiles: [] };
  const i = TREES.findIndex(t => Math.hypot(lx - t.x, lz - t.z) < 1.3);
  if (i >= 0) { const it = ITEMS[TREES[i].fruit]; return U.hang.pick[i] === s.day ? { label: `${it.icon} Für heute abgeerntet`, tiles: [] } : { a: { t: 'hang19', op: 'pick', i }, label: `${it.icon} ${it.name} pflücken`, tiles: [] }; }
  return null;
}
// Seekarte bei Käpt'n Flossi: einmal kaufen, danach fährt das Boot kostenlos
export function ufer19(s, a, out) {
  const P = own(PLACES, a.id), U = need(s);
  if (a.op !== 'open' || !P || U.open[a.id]) return false;
  if (s.level < P.lvl) { out.msg = `${P.icon} ${P.name}: erst ab Insel-Level ${P.lvl}.`; return false; }
  if (s.money < P.price) { out.msg = `${P.icon} Die Seekarte zur ${P.name === 'Sonnenhang' ? 'Fahrt zum Sonnenhang' : 'Sonnenbucht'} kostet ${fmt(P.price)} Taler.`; return false; }
  s.money -= P.price;
  U.open[a.id] = s.day;
  (s.diary ||= []).push({ day: s.day, icon: P.icon, text: `Neu entdeckt: ${P.name}!` });
  out.msg = `${P.icon} ${P.name} entdeckt! Käpt'n Flossi fährt euch ab jetzt kostenlos hin.`;
  out.snd = 'fanfare';
  return true;
}

// ---------- 🛎️ Pension: Gästezimmer und Ferienhäuser ----------
export const LODGES = ['guest', 'cot1', 'cot2', 'cot3'];
const GUESTS = ['Familie Sonnenschein', 'Oma Hilde', 'Kapitän Bart', 'die Zwillinge Pim & Pam', 'Herr Kofferlein', 'Tante Trude', 'Wanderer Wim', 'Malerin Mona', 'Professor Kauz', 'die Radlertruppe', 'Bäckerin Rosa', 'Opa Seebär'];
const cat = (L, c) => L.filter(o => FURNITURE[o.k].cat === c).length;
// [id, Icon, Wunsch, was es braucht, Prüfung]
export const WISHES = [
  ['gruen', '🌿', 'viel Grün', 'vier Pflanzen', (L, R) => cat(L, 'pflanzen') >= 4],
  ['lesen', '📚', 'etwas zum Lesen', 'ein Regal oder Bücher und ein Sitzplatz', L => L.some(o => /regal|buecher|zeitschrift/.test(o.k)) && L.some(o => FURNITURE[o.k].sit)],
  ['licht', '🕯️', 'gemütliches Licht', 'drei Lichter', L => cat(L, 'licht') >= 3],
  ['bild', '🖼️', 'Bilder an der Wand', 'drei Wand-Dekos', L => L.filter(o => FURNITURE[o.k].wall).length >= 3],
  ['kuschel', '🧸', 'etwas zum Kuscheln', 'zwei Kuscheltiere', L => L.filter(o => /teddy|pluesch|kuscheltier|lieblingstier|traumschaf/.test(o.k)).length >= 2],
  ['tisch', '🥐', 'Frühstück am Tisch', 'ein Tisch und zwei Sitzplätze', L => cat(L, 'tische') >= 1 && L.filter(o => FURNITURE[o.k].sit).length >= 2],
  ['teppich', '🧶', 'weiche Teppiche', 'zwei Teppiche', L => L.filter(o => FURNITURE[o.k].rug).length >= 2],
  ['deko', '🪴', 'liebevolle Details', 'drei Dekostücke auf den Möbeln', (L, R) => Object.keys(R.tops || {}).length >= 3],
];
// Wohnlichkeit eines Zimmers in Punkten; null = kein Bett, also kein Gast
export function comfort(s, id) {
  const R = S.roomOf(s, id), L = stuff(R), st = R.st || {};
  if (!L.some(o => FURNITURE[o.k].bed)) return null;
  let p = Math.min(30, L.length) * 40 + Math.min(20, new Set(L.map(o => o.k)).size) * 60;
  if (L.some(o => FURNITURE[o.k].bed && FURNITURE[o.k].w > 1)) p += 300;
  if (cat(L, 'licht') >= 1) p += 150;
  if (cat(L, 'pflanzen') >= 2) p += 150;
  if (L.some(o => FURNITURE[o.k].rug)) p += 100;
  if (L.filter(o => FURNITURE[o.k].wall).length >= 2) p += 100;
  if (Object.keys(R.tops || {}).length >= 3) p += 150;
  if (st.win || st.cur || st.light) p += 100;
  return p;
}
export const stars = p => (p >= 3000 ? 5 : p >= 2100 ? 4 : p >= 1300 ? 3 : p >= 650 ? 2 : 1);
export const rentOf = (p, wish) => Math.round((250 + stars(p) * 280 + p / 6) * (wish ? 1.5 : 1) / 10) * 10;
export const wishOf = (s, id) => WISHES[h32(Math.floor(s.day / 3), LODGES.indexOf(id) + 3) % WISHES.length]; // wechselt alle drei Tage
export const wishOk = (s, id) => { const R = S.roomOf(s, id); return !!wishOf(s, id)[4](stuff(R), R); };
export const lodgeOpen = (s, id) => LODGES.includes(id) && xroomOpen(s, id);
// Ferienhäuser ausbauen (Inselleben 30): jede Stufe bringt deutlich mehr Miete und ist am Haus zu sehen. [Name, Icon, Preis, Miete ×, ab Insel-Level, was dazukommt]
export const COT_UP = [
  ['Sonnenterrasse', '⛱️', 25000, 2, 0, 'Holzterrasse mit Liegestühlen und Sonnenschirm'],
  ['Pool', '🏊', 60000, 3.5, 10, 'ein eigener Pool mit Lichtern'],
  ['Strandvilla', '🏡', 140000, 5.5, 18, 'ein Obergeschoss mit Balkon'],
  ['Luxus-Resort', '👑', 300000, 8, 28, 'Palmengarten, Laternen und goldene Wetterfahne'],
];
// Terrasse (ab Stufe 1) und Pool (ab Stufe 2) stehen neben dem Haus: Terrasse außen bzw. rechts, der Pool gegenüber
export const COT_SIDE = 2.75, cotSide = id => (id === 'cot1' ? -1 : 1);
export const cotUp = (s, id) => Math.min(COT_UP.length, Math.max(0, s.u19?.pension?.up?.[id] | 0));
export const rentAt = (s, id, p, wish) => Math.round(rentOf(p, wish) * (cotUp(s, id) ? COT_UP[cotUp(s, id) - 1][3] : 1) / 10) * 10;
function pensionMorning(s) {
  const P = need(s).pension;
  for (const [i, id] of LODGES.entries()) {
    const p = lodgeOpen(s, id) ? comfort(s, id) : null;
    if (p === null) continue;
    const wish = wishOk(s, id), rent = rentAt(s, id, p, wish);
    P.cash += rent; P.total += rent; P.nights++;
    s.stats.rent = (s.stats.rent || 0) + rent;
    P.book.unshift({ day: s.day, id, who: GUESTS[h32(s.day, i + 11) % GUESTS.length], stars: stars(p), rent, wish: wish ? 1 : 0 });
  }
  P.book.length = Math.min(P.book.length, 12);
}
export function pension19(s, a, out) {
  const U = need(s), P = U.pension;
  if (a.op === 'collect') {
    if (!(P.cash > 0)) return false;
    s.money += P.cash;
    out.msg = `🛎️ ${fmt(P.cash)} Taler Miete in die Inselkasse gelegt.`;
    P.cash = 0;
    out.snd = 'coin';
    return true;
  }
  if (a.op === 'build') { // Ferienhaus in der Sonnenbucht
    const C = COTS.find(c => c.id === a.id), R = C && XROOMS[C.id];
    if (!R || !U.open.bucht || s.xrooms?.[C.id]) return false;
    if (s.money < R.cot) { out.msg = `🏗️ ${R.name}: ${fmt(R.cot)} Taler aus der Inselkasse.`; return false; }
    s.money -= R.cot;
    (s.xrooms ||= {})[C.id] = xroomBlank(C.id);
    if (s.h17) keep(s); // gleich gegen ältere Spielfassungen sichern (extras17.js)
    S.addInvX(s, 'einzelbett', 1); // ohne Bett kein Gast
    out.msg = `${R.icon} ${R.name} steht! Ein Bett liegt in deiner Tasche – richtet es ein, dann kommen die ersten Gäste.`;
    out.snd = 'level';
    return true;
  }
  if (a.op === 'up') { // Ferienhaus ausbauen
    const R = COTS.some(c => c.id === a.id) && lodgeOpen(s, a.id) ? XROOMS[a.id] : null, lv = R ? cotUp(s, a.id) : 0, N = COT_UP[lv];
    if (!R) return false;
    if (!N) { out.msg = `${R.icon} ${R.name} ist schon ein Luxus-Resort – mehr geht nicht.`; return false; }
    if ((s.level | 0) < N[4]) { out.msg = `${N[1]} ${N[0]}: ab Insel-Level ${N[4]}.`; return false; }
    if (s.money < N[2]) { out.msg = `${N[1]} ${N[0]} für ${R.name}: ${fmt(N[2])} Taler aus der Inselkasse.`; return false; }
    s.money -= N[2];
    (P.up ||= {})[a.id] = lv + 1;
    out.msg = `${N[1]} ${R.name} hat jetzt ${N[5]} – die Gäste zahlen ab morgen ${String(N[3]).replace('.', ',')}-mal so viel Miete.`;
    out.snd = 'level';
    return true;
  }
  return false;
}

// ---------- 🏭 Betriebe in den drei Gebieten ----------
export const BETRIEBE = { // Stufe 4 und 5: mehr von allem und etwas Besonderes dazu
  wald: { name: 'Sägewerk', icon: '🪚', out: [{ holz: 8, harz: 1 }, { holz: 14, harz: 2 }, { holz: 22, harz: 4 }, { holz: 32, harz: 6, kiefernzapfen: 2 }, { holz: 45, harz: 9, kiefernzapfen: 4 }] },
  wiese: { name: 'Imkerei', icon: '🍯', out: [{ honig: 2 }, { honig: 3 }, { honig: 5 }, { honig: 7 }, { honig: 9, kleehonig: 2 }] },
  hoehle: { name: 'Schmelzhütte', icon: '⚒️', out: [{ stein: 5, eisen: 1 }, { stein: 8, eisen: 2 }, { stein: 12, eisen: 4 }, { stein: 16, eisen: 6 }, { stein: 22, eisen: 9, kristall: 1 }] },
};
export const BETRIEB_COST = [10000, 28000, 62000, 120000, 220000], BOX_DAYS = 3;
export const BETRIEB_MATS = [{ holz: 20, stein: 10 }, { holz: 40, stein: 30, eisen: 5 }, { holz: 60, stein: 50, eisen: 15 }, { holz: 100, stein: 80, eisen: 30 }, { holz: 150, stein: 120, eisen: 50, kristall: 2 }];
export const betrLv = (s, id) => s.u19?.betr?.[id]?.lv | 0;
// Inselleben 41: gesperrt ist auch, was neben dem Häuschen steht – Holz- und Bretterstapel, die Reihe Bienenkästen (wächst mit der
// Stufe), Amboss und Erzlore. Kästen [x0, z0, x1, z1] um den Bauplatz, an den Modellen gemessen (world-extra14.js betrieb)
const BETRIEB_BOX = {
  wald: () => [[-1.95, -0.95, 1.95, 0.95]],
  wiese: lv => [[-1.9, 0.55, Math.max(0.8, -1.6 + lv * 0.75 + (lv > 1 ? 1 : 0) + 0.35), 1.25]],
  hoehle: () => [[0.9, 0.25, 1.7, 0.75], [-1.85, 0.15, -0.95, 0.85]],
};
export function betriebBlocked(s, id, lx, lz) {
  const lv = betrLv(s, id), dx = lx - WORKS[id][0], dz = lz - WORKS[id][1];
  return lv > 0 && (Math.hypot(dx, dz) < 1.25 || BETRIEB_BOX[id](lv).some(([x0, z0, x1, z1]) => dx >= x0 && dx <= x1 && dz >= z0 && dz <= z1));
}
// Tafel am Eingang jedes Gebiets: was dort heute wächst (für alle gleich, steht fest je Tag)
export const boardAt = id => areaProps(id).board; // links vom Weg – rechts steht die Stempelstelle
const KIND_ICON = { pine: '🌲', mush: '🍄', berry: '🫐', hive: '🍯', bloom: '🌸', ore: '⛏️', spot: '✨' };
export function areaToday(id, day) {
  const n = {};
  for (const node of NODES[id] || []) if (nodeToday(id, node, day)) n[node.kind] = (n[node.kind] || 0) + 1;
  return Object.entries(n).map(([k, c]) => `${KIND_ICON[k] || '•'} ${c}`).join(' · ');
}
export function resolveBetrieb(s, id, lx, lz) {
  const B = BETRIEBE[id];
  if (B && Math.hypot(lx - boardAt(id)[0], lz - boardAt(id)[1]) < 1.3) return { ui: 'betrieb19', label: `📋 Heute hier: ${areaToday(id, s.day)}`, tiles: [] };
  if (!B || Math.hypot(lx - WORKS[id][0], lz - WORKS[id][1]) > 2.1) return null;
  return { ui: 'betrieb19', label: betrLv(s, id) ? `${B.icon} ${B.name}` : `🏗️ Bauplatz: ${B.name}`, tiles: [] };
}
function betriebMorning(s) {
  const U = need(s);
  for (const [id, B] of Object.entries(BETRIEBE)) {
    const W = U.betr[id], lv = W?.lv | 0;
    if (!lv || !s.areas?.[id]) continue;
    for (const [item, n] of Object.entries(B.out[lv - 1])) W.box[item] = Math.min(n * BOX_DAYS, (W.box[item] || 0) + n); // die Kiste fasst drei Tage
    if (lv >= AUTO_LV && W.auto) deliver(s, W);
  }
}
// 🚚 Lieferdienst (ab Stufe 3): jeden Morgen alles in die Lagerkiste im Haus bringen oder gleich verkaufen
export const AUTO_LV = 3;
function deliver(s, W) {
  const items = Object.entries(W.box).filter(([id, n]) => n > 0 && ITEMS[id]);
  if (W.auto === 'sell') {
    const sum = items.reduce((t, [id, n]) => t + S.price(s, id) * n, 0);
    s.money += sum; s.stats.earned = (s.stats.earned || 0) + sum;
    W.box = {}; W.last = { day: s.day, sold: sum };
    return;
  }
  const cap = S.boxCap(s); let n = 0;
  for (const [id, c] of items) {
    if (!s.box[id] && Object.keys(s.box).length >= cap) continue; // passt nicht mehr: bleibt in der Betriebskiste
    s.box[id] = (s.box[id] || 0) + c; n += c; delete W.box[id];
  }
  W.last = { day: s.day, boxed: n };
}
export function betrieb19(s, a, out) {
  const B = own(BETRIEBE, a.id), U = need(s);
  if (!B) return false;
  if (!s.areas?.[a.id]) { out.msg = `${AREAS[a.id].icon} Erst ${AREAS[a.id].name} im Rathaus freischalten.`; return false; }
  const W = U.betr[a.id] ||= { lv: 0, box: {} }, lv = W.lv | 0;
  if (a.op === 'build') { // bauen bzw. ausbauen
    if (lv >= BETRIEB_COST.length) return false;
    const mats = BETRIEB_MATS[lv];
    if (s.money < BETRIEB_COST[lv]) { out.msg = `${B.icon} ${B.name}: ${fmt(BETRIEB_COST[lv])} Taler aus der Inselkasse.`; return false; }
    if (Object.entries(mats).some(([id, n]) => (s.inv[id] || 0) < n)) { out.msg = 'Dafür fehlt noch Material in deiner Tasche.'; return false; }
    for (const [id, n] of Object.entries(mats)) S.takeInvX(s, id, n);
    s.money -= BETRIEB_COST[lv];
    W.lv = lv + 1;
    if (!lv) for (const [item, n] of Object.entries(B.out[0])) W.box[item] = n; // am ersten Tag liegt schon etwas bereit
    out.msg = lv ? `${B.icon} ${B.name} ausgebaut – Stufe ${W.lv}!` : `${B.icon} ${B.name} gebaut! Ab morgen liefert ${a.id === 'wiese' ? 'sie' : a.id === 'wald' ? 'es' : 'sie'} jeden Tag von allein.`;
    out.snd = 'level';
    return true;
  }
  if (a.op === 'auto') { // Lieferdienst ein-/umstellen: '' aus, 'box' in die Lagerkiste, 'sell' verkaufen
    if (lv < AUTO_LV || !['', 'box', 'sell'].includes(a.v)) return false;
    W.auto = a.v;
    out.msg = a.v ? `🚚 ${B.name}: ab morgen ${a.v === 'box' ? 'jeden Morgen in die Lagerkiste' : 'jeden Morgen gleich verkauft'}.` : `🚚 ${B.name}: Lieferdienst aus – ihr holt selbst ab.`;
    return true;
  }
  const items = Object.entries(W.box).filter(([id, n]) => n > 0 && ITEMS[id]);
  if (!lv || !items.length) return false;
  if (a.op === 'take') { for (const [id, n] of items) S.addInvX(s, id, n); out.msg = `${B.icon} Abgeholt: ${items.map(([id, n]) => `${n}× ${ITEMS[id].icon}`).join(' ')}`; out.snd = 'harvest'; }
  else if (a.op === 'sell') { const sum = items.reduce((t, [id, n]) => t + S.price(s, id) * n, 0); s.money += sum; s.stats.earned = (s.stats.earned || 0) + sum; out.msg = `${B.icon} Verkauft für ${fmt(sum)} Taler.`; out.snd = 'coin'; }
  else return false;
  W.box = {};
  return true;
}

// ---------- 🍎 Sonnenhang: Obst, Erntehelfer, Hugos Ankauf ----------
export const PICK_N = 2, CRATE_MAX = 60, SELL_BONUS = 1.4, SELL_MAX = 60;
const WANT_CATS = [['fruit', '🍎 Obst'], ['veg', '🥕 Gemüse & Pilze'], ['fish', '🐟 Fisch'], ['bug', '🦋 Käfer'], ['dish', '🍲 Gekochtes']];
export const wanted = day => { const a = h32(day, 7) % WANT_CATS.length, b = (a + 1 + h32(day, 9) % (WANT_CATS.length - 1)) % WANT_CATS.length; return [WANT_CATS[a], WANT_CATS[b]]; }; // zwei Warengruppen am Tag
export const hugoPrice = (s, id) => Math.round(S.price(s, id) * SELL_BONUS);
export const hugoLeft = s => SELL_MAX - (s.u19?.hang?.sold?.day === s.day ? s.u19.hang.sold.n : 0);
export function hang19(s, a, out) {
  const U = need(s), H = U.hang;
  if (!U.open.hang) return false;
  if (a.op === 'pick') {
    const T = Number.isInteger(a.i) ? TREES[a.i] : null;
    if (!T || H.pick[a.i] === s.day) return false;
    H.pick[a.i] = s.day;
    const n = PICK_N + (s.u24?.scare?.on ? 1 : 0); // eine Vogelscheuche am Hang hält die Vögel fern (Inselleben 24)
    S.addInvX(s, T.fruit, n);
    s.stats.hangfruit = (s.stats.hangfruit || 0) + n;
    S.addXpX(s, 2, out);
    out.fx.push({ x: PLACES.hang.x + T.x, z: PLACES.hang.z + T.z, txt: `+${n} ${ITEMS[T.fruit].icon}`, k: 'leaf' });
    out.snd = 'harvest';
    return true;
  }
  if (a.op === 'take') { // Kiste des Erntehelfers
    const items = Object.entries(H.crate).filter(([id, n]) => n > 0 && ITEMS[id]);
    if (!items.length) return false;
    for (const [id, n] of items) S.addInvX(s, id, n);
    H.crate = {};
    out.msg = `🧺 Aus der Kiste: ${items.map(([id, n]) => `${n}× ${ITEMS[id].icon}`).join(' ')}`;
    out.snd = 'harvest';
    return true;
  }
  if (a.op === 'sell') { // Hugo zahlt für die Gesuche des Tages 40 % mehr – höchstens 60 Stück am Tag
    const it = own(ITEMS, a.id), left = hugoLeft(s), n = a.n === 'all' ? Math.min(s.inv[a.id] || 0, left) : a.n;
    if (!it || it.turnip || !wanted(s.day).some(w => w[0] === it.cat) || !(S.price(s, a.id) > 0) || !Number.isInteger(n) || n < 1) return false;
    if (n > left) { out.msg = `🛒 Hugo nimmt heute nur noch ${left} Stück.`; return false; }
    if (!S.takeInvX(s, a.id, n)) return false;
    const sum = hugoPrice(s, a.id) * n;
    s.money += sum; s.stats.earned = (s.stats.earned || 0) + sum; s.stats.hugo = (s.stats.hugo || 0) + sum;
    H.sold = { day: s.day, n: SELL_MAX - left + n };
    out.msg = `🛒 Hugo zahlt ${fmt(sum)} Taler für ${n}× ${it.icon} ${it.name}.`;
    out.snd = 'coin';
    return true;
  }
  return false;
}
// Was gestern hängen blieb, pflückt der Erntehelfer: eine Frucht je Baum in die Kiste
function hangMorning(s) {
  const U = need(s), H = U.hang;
  if (!U.open.hang) return;
  let room = CRATE_MAX - Object.values(H.crate).reduce((a, b) => a + b, 0);
  for (const [i, T] of TREES.entries()) if (H.pick[i] !== s.day - 1 && room > 0) { H.crate[T.fruit] = (H.crate[T.fruit] || 0) + 1; room--; }
}

// ---------- Laden, Morgen, Begrüßung ----------
export function migrate19(s) {
  const U = s.u19 = obj(s.u19);
  U.open = obj(U.open);
  const P = U.pension = obj(U.pension);
  for (const k of ['cash', 'total', 'nights']) P[k] = Number.isFinite(P[k]) && P[k] > 0 ? Math.floor(P[k]) : 0;
  P.up = obj(P.up);
  for (const id of Object.keys(P.up)) { const n = Math.min(COT_UP.length, Math.max(0, P.up[id] | 0)); if (n && COTS.some(c => c.id === id)) P.up[id] = n; else delete P.up[id]; }
  P.book = Array.isArray(P.book) ? P.book.filter(e => e && typeof e === 'object' && LODGES.includes(e.id)).slice(0, 12) : [];
  U.betr = obj(U.betr);
  for (const id of Object.keys(U.betr)) { const W = U.betr[id]; if (!Object.hasOwn(BETRIEBE, id) || !W || typeof W !== 'object') { delete U.betr[id]; continue; } W.lv = Math.min(BETRIEB_COST.length, Math.max(0, W.lv | 0)); W.box = obj(W.box); if (!['box', 'sell'].includes(W.auto)) delete W.auto; if (W.last && typeof W.last !== 'object') delete W.last; }
  const H = U.hang = obj(U.hang);
  H.pick = obj(H.pick); H.crate = obj(H.crate); H.sold = obj(H.sold);
}
export function morning19(s) {
  autoFeed(s); // 🌾 Futterautomat (Hof)
  pensionMorning(s);
  betriebMorning(s);
  hangMorning(s);
}
// nur beim Gastgeber (tickX): der Brief kommt genau einmal
export function tick19(s) {
  const U = need(s);
  if (U.hello) return false;
  U.hello = 1;
  note(s, '⛵ Neu: Neue Ufer', 'Ihr Lieben,\nKäpt\'n Flossi hat zwei Seekarten gefunden: zur Sonnenbucht, wo ihr Ferienhäuser einrichtet und Miete bekommt, und zum Sonnenhang mit Obstbäumen, die jeden Tag tragen – dort kauft Hugo, was er gerade sucht, 40 % teurer an.\nAuch daheim gibt es neue Einnahmen: Ein Gästezimmer mit Bett bringt jeden Morgen Miete, und in Kiefernwald, Blütenwiese und Kristallhöhle könnt ihr Betriebe bauen, die von allein liefern. Alles zusammen findet ihr im Inselhandy unter 💰 Einnahmen.\n\nEure Rosi');
  return true;
}
export const E19_ACTIONS = { ufer19, pension19, betrieb19, hang19 };
