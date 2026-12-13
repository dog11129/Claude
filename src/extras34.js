// Inselleben 34 „Inselalltag“: was dem Alltag noch gefehlt hat – Nachbarn tragen geschenkten Kopfschmuck und schenken bei
// bester Freundschaft ihr Foto, eine Kunsthändlerin bringt echte und gefälschte Werke (Museumsflügel), Fossilien fügen
// sich zu Skeletten, nachts lauern Vogelspinne und Skorpion, kranke Nachbarn brauchen Medizin, dazu Pass mit Titeln und
// Reaktionen, die man von Nachbarn lernt. Zustand: s.u34. Persönlichkeit und Hobbys: features/persona.js.
import { ITEMS, NPC_DATA, NPC_IDS, BUGS, weekday } from './data.js';
import { FURNITURE } from './furni-data.js';
import { ART34, isFake } from './furni-data34.js';
import { SKELETONS, skelParts, skelOf } from './items34.js';
import { PLAZA } from './island.js';
import * as S from './state.js';
import * as X from './extras.js';
import { who, note } from './features/util.js';

export { isFake };
const need = s => { const u = (s.u34 ||= {}); u.wear ||= {}; u.photo ||= {}; u.title ||= {}; u.skel ||= {}; if (!Array.isArray(u.emo)) u.emo = []; return u; };
const hour = s => 6 + s.dayTime * 18;
const h32 = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; return (Math.imul(h, 0x27d4eb2f) ^ (h >>> 16)) >>> 0; };
const everyone = s => [...NPC_IDS, ...Object.keys(s.residents || {})];

// ---------- Kopfschmuck: Nachbarn tragen, was sie zuletzt geschenkt bekamen ----------
export function onGift(s, id, item, out) {
  if (!ITEMS[item]?.hat) return;
  need(s).wear[id] = item;
  out.msg = `${X.pname(id)} setzt ${ITEMS[item].icon} ${ITEMS[item].name} gleich auf – steht prima!`;
}
export const wearOf = (s, id) => (ITEMS[s.u34?.wear?.[id]]?.hat ? s.u34.wear[id] : null);

// ---------- Foto bei bester Freundschaft (kommt mit der Post) ----------
function photos(s) {
  const u = need(s);
  for (const id of everyone(s)) {
    if (u.photo[id] || S.hearts(s, id) < 10 || !FURNITURE['foto_' + id]) continue;
    u.photo[id] = s.day;
    note(s, `🖼️ Ein Foto von ${X.pname(id)}`, `Ihr Lieben,\nbeste Freunde sollten ein Bild voneinander haben. Hier ist meins – stellt es irgendwohin, wo ihr es oft seht!\n\n${X.pname(id)}`, 'foto_' + id, 1);
  }
}

// ---------- Kunsthändlerin Elvira Elster: mittwochs und samstags auf dem Dorfplatz ----------
export const ART_PRICE = 4980, ART_AT = [PLAZA.x - 1.9, PLAZA.z + 2]; // auf dem Pflaster des Dorfplatzes – dort kann niemand etwas hinbauen
export const artDay = s => [3, 6].includes(weekday(s.day)) && !s.intro?.on;
export const artOpen = s => artDay(s) && hour(s) >= 9 && hour(s) < 21;
// Vier Werke je Besuch, gemischt nach dem Tag; mindestens ein echtes und eine Fälschung
export function artOffer(s) {
  const ids = ART34.map(a => a[0]).map((id, i) => [id, h32(s.day, i * 7 + 3)]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]);
  const fake = ids.map((_, i) => h32(s.day * 13 + 5, i) % 2 === 1);
  if (fake.every(Boolean)) fake[h32(s.day, 99) % 4] = false;
  if (!fake.some(Boolean)) fake[h32(s.day, 98) % 4] = true;
  return ids.map((id, i) => `kunst_${id}${fake[i] ? '_f' : ''}`);
}
function art34(s, a, out) {
  const u = need(s), id = artOffer(s)[a.i];
  if (!artOpen(s) || !id) return false;
  if (u.art === s.day) { out.msg = '🪶 Elvira: „Ein Werk am Tag, mein Schatz – Kunst will mit Bedacht gekauft sein.“'; return false; }
  if (s.money < ART_PRICE) { out.msg = 'Nicht genug Taler.'; return false; }
  s.money -= ART_PRICE; u.art = s.day;
  S.addInvX(s, id, 1);
  out.got = id; out.snd = 'coin';
  out.msg = '🪶 Elvira: „Eine vorzügliche Wahl! Das Museum freut sich bestimmt … wenn es echt ist. Hihi.“';
  return true;
}
// Museum: Fälschungen werden abgelehnt (von state.js vor dem Ausstellen gefragt)
export const fakeMsg = id => `🔍 Oh je – ${FURNITURE[id]?.name || 'das Werk'} ist eine Fälschung. Die können wir nicht ausstellen. Als Wandschmuck macht sie sich trotzdem gut!`;

// ---------- Skelette: sind alle vier Teile ausgestellt, gibt es ein Mini-Skelett ----------
export function onDonate(s, id, out) {
  const u = need(s), sk = skelOf(id);
  if (!sk || !SKELETONS[sk] || u.skel[sk] || !skelParts(sk).every(p => s.museum[p])) return;
  u.skel[sk] = s.day;
  S.addInvX(s, 'skelett_' + sk, 1); s.money += 3000; s.stats.earned += 3000;
  out.msg = `🦴 Das Skelett ist vollständig: ${SKELETONS[sk][1]} ${SKELETONS[sk][0]}! Zum Dank gibt es ein Mini-Skelett für zu Hause und 3.000 Taler.`;
  out.snd = 'fanfare';
}

// ---------- Gefahr bei Nacht: Vogelspinne und Skorpion jagen einen – wer schneller ist, fängt sie mit dem Kescher ----------
export const DANGER_MAX = 4;
export const dangerNight = s => !s.intro?.on && (hour(s) >= 19.5 || hour(s) < 5);
export const dangerKinds = (s, sea = S.seasonOf(s.day)) => BUGS.filter(b => b[9] === 'danger' && b[4].includes(sea)).map(b => b[0]);
export const isDanger = id => BUGS.some(b => b[0] === id && b[9] === 'danger');
// Für die Mitspieler: [Art, x, z, Blickrichtung] des Tiers, das gerade jemanden jagt (sonst null)
export const dangerSeen = d => (Array.isArray(d) && d.length === 4 && isDanger(d[0]) && d.slice(1).every(Number.isFinite) ? d : null);
export const dangerCount = s => (s.u34?.dn?.d === s.day ? s.u34.dn.n : 0); // heute schon gefangen (Insel)
export const dangerLeft = s => (s.u34?.dn?.d === s.day ? Math.max(0, DANGER_MAX - s.u34.dn.n) : DANGER_MAX);
function danger34(s, a, out) {
  const u = need(s);
  if (a.op === 'faint') { s.stats.faint = (s.stats.faint || 0) + 1; out.msg = '😵 Autsch! Das hat gepikst … Ihr wacht vor eurem Haus wieder auf.'; out.snd = 'fail'; return true; }
  if (a.op !== 'catch' || !dangerNight(s) || !isDanger(a.id) || !dangerLeft(s)) return false;
  u.dn = u.dn?.d === s.day ? { d: s.day, n: u.dn.n + 1 } : { d: s.day, n: 1 };
  S.addInvX(s, a.id, 1); S.collectX(s, a.id, out);
  s.stats.bugs = (s.stats.bugs || 0) + 1;
  S.questEventX(s, 'bug', 1, out);
  out.caught = a.id; out.snd = 'fanfare';
  out.msg = `${ITEMS[a.id].icon} ${ITEMS[a.id].name} gefangen! Mutig, mutig.`;
  return true;
}

// ---------- Kranke Nachbarn: mit Medizin im Gepäck ansprechen ----------
export const sickId = s => (s.u34?.sick?.day === s.day && !s.u34.sick.done ? s.u34.sick.id : null);
function sickMorning(s) {
  const u = need(s), all = everyone(s);
  u.sick = all.length && Math.random() < 0.12 ? { id: all[Math.floor(Math.random() * all.length)], day: s.day } : null;
}
// Beim Plaudern (state.js: talk; extras.js: Gespräch mit Zugezogenen): Medizin geben, Reaktion lernen
export const LEARN34 = ['🙇', '🤸', '🥱', '🙌'];
export function onTalk(s, id, out) {
  const u = need(s);
  if (sickId(s) === id) {
    if (!(s.inv.medizin > 0)) { out.msg = `🤒 ${X.pname(id)}: „Mir ist gar nicht gut … hättest du vielleicht 💊 Medizin?“ (Krämerladen ➜ Werkzeug)`; return; }
    S.takeInvX(s, 'medizin', 1); u.sick.done = 1; X.befriend(s, id, 60);
    s.money += 500; s.stats.earned += 500; s.stats.healed = (s.stats.healed || 0) + 1;
    out.msg = `💊 ${X.pname(id)}: „Medizin! Du bist ein Schatz – mir geht es gleich besser.“ +500 Taler`; out.snd = 'love';
    return;
  }
  const next = LEARN34.find(e => !u.emo.includes(e));
  if (next && S.hearts(s, id) >= 3 && Math.random() < 0.2) {
    u.emo.push(next);
    out.msg = `${X.pname(id)} zeigt euch eine neue Reaktion: ${next} – sie steht jetzt bei euren Reaktionen.`; out.snd = 'level';
  }
}
export const knowsEmote = (s, e) => !LEARN34.includes(e) || !!s.u34?.emo?.includes(e);

// ---------- Pass: Titel, die man sich verdient ----------
// [Schlüssel, Titel, Bedingung, Hinweis]
export const TITLES34 = [
  ['neu', 'Inselneuling', () => true, 'von Anfang an'],
  ['angler', 'Petri-Heil-Profi', s => (s.stats.fish || 0) >= 100, '100 Fische fangen'],
  ['kescher', 'Schmetterlingsflüsterer', s => (s.stats.bugs || 0) >= 100, '100 Insekten fangen'],
  ['gaertner', 'Grüner Daumen', s => (s.stats.harvested || 0) >= 200, '200-mal ernten'],
  ['holz', 'Holzwurm', s => (s.stats.wood || 0) >= 300, '300 Holz hacken'],
  ['museum', 'Museumsfreund', s => Object.keys(s.museum || {}).length >= 40, '40 Stücke im Museum'],
  ['kunst', 'Kunstkenner', s => ART34.filter(a => s.museum?.['kunst_' + a[0]]).length >= 5, '5 echte Kunstwerke im Museum'],
  ['knochen', 'Knochenjäger', s => Object.keys(s.u34?.skel || {}).length >= 3, '3 vollständige Skelette'],
  ['herz', 'Liebling der Insel', s => everyone(s).filter(id => S.hearts(s, id) >= 10).length >= 3, 'beste Freundschaft mit 3 Nachbarn'],
  ['doktor', 'Inseldoktor', s => (s.stats.healed || 0) >= 3, '3 kranke Nachbarn gesund pflegen'],
  ['mutig', 'Furchtlos', s => (s.album?.vogelspinne || 0) > 0 && (s.album?.skorpion || 0) > 0, 'Vogelspinne und Skorpion fangen'],
  ['reich', 'Talerkönig', s => (s.stats.earned || 0) >= 1000000, 'eine Million Taler verdienen'],
  ['meister', 'Inselmeister', s => s.level >= 30, 'Level 30'],
  ['legende', 'Legende der Kuschelinsel', s => s.level >= 50, 'Level 50'],
];
export const titleOf = (s, w) => TITLES34.find(t => t[0] === s.u34?.title?.[w])?.[1] || '';
function title34(s, a, out) {
  const u = need(s), t = TITLES34.find(x => x[0] === a.k);
  if (!t || !t[2](s)) return false;
  u.title[who(s)] = t[0];
  out.msg = `🪪 Im Pass steht jetzt: „${t[1]}“`; out.snd = 'click';
  return true;
}

// ---------- Am Kunststand stehen ----------
export function resolve34(s, me, at) {
  if (S.zoneOf(me) !== 'island' || !artOpen(s)) return null;
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9;
  return Math.hypot(px - ART_AT[0], pz - ART_AT[1]) < 1.3 ? { ui: 'art34', label: '🪶 Elviras Kunststand', tiles: [] } : null;
}

export function morning34(s) { photos(s); sickMorning(s); }
export function migrate34(s) {
  const u = need(s);
  for (const k of ['wear', 'photo', 'title', 'skel']) if (!u[k] || typeof u[k] !== 'object' || Array.isArray(u[k])) u[k] = {};
  for (const [id, h] of Object.entries(u.wear)) if (!ITEMS[h]?.hat) delete u.wear[id];
  u.emo = u.emo.filter(e => LEARN34.includes(e));
}
export const E34_ACTIONS = { art34, danger34, title34 };
