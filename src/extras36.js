// Inselleben 36 „Noch näher dran“ – Regeln (laufen beim Host; ohne Grafik):
//  · Museum: Fossilien bestimmen (state.identify), eigener Ausstellungsraum (gal36), Museumstag mit Stempelrallye (stamp36)
//  · Heimatfrucht: fremdes Obst bringt mehr, am Heimatbaum hängt selten eine perfekte Frucht
//  · Feste: Federfest (feather36, fest36), Erntefest (ernte36), Irrgarten (mazeRoom, maze36)
//  · Nachbarn: basteln und verschenken Baupläne (craft36), Briefe mit Antwort (letter36), Besuch zu Hause (visit36) und
//    Einladungen (invite36), Wiedersehen nach einer Pause (back36), Floh und Kescher-Streich (net36), Floskeln wandern
//  · Sternzeichen-Leuchten nach Sternschnuppen-Nächten (starNight), Glücksfarbe (lucky36)
// Zustand: s.u36 – alte Spielstände bekommen nur dieses Feld dazu.
import { ITEMS, FRUITS, NPC_IDS } from './data.js';
import { FURNITURE } from './furni-data.js';
import { PLAZA } from './island.js';
import * as S from './state.js';
import * as X from './extras.js';
import { who, note } from './features/util.js';
import { PERSONA } from './features/persona.js';
import { now15 } from './features/advent.js';
import { xroomBlank } from './features/home2.js';
import { sickId } from './extras34.js';
import * as E35 from './extras35.js';
import { CURATOR } from './features/museum35.js';
import { FEATHERS, FEATHER_TRADE, DISHES, ZODIAC, LUCKY, BONK, FLEA_SAY, FLEA_THANKS, CRAFT_SAY, VISIT_CAT, VISIT_ANY, VISIT_HELLO, INVITE_SAY, INVITE_HOME, BACK, LETTER_REPLY, PHRASE_SPREAD } from './talk36.js';

const need = s => (s.u36 ||= { native: null, stamp: {}, fe: null, ernte: null, maze: 0, craft: null, sent: {}, reply: [], visit: null, inv: null, last: 0, back: null, flea: null, bonk: {}, lucky: {} });
const pick = a => a[Math.floor(Math.random() * a.length)];
const key = (x, z) => `${x},${z}`, xz = k => k.split(',').map(Number);
const fmt = n => n.toLocaleString('de-DE');
const hourOf = s => 6 + s.dayTime * 18;
const today = (o, s) => (o && o.day === s.day ? o : null);
const isNpc = id => typeof id === 'string' && Object.hasOwn(PERSONA, id); // kein Griff in die Prototypen-Kette (id kommt von außen)
export const fest36 = (s, k) => S.softFestOf(s.day) === k;
export const FEST_AT = E35.TELL_AT; // Dorfplatz: Tänzerin, Koch und der Eingang zum Irrgarten stehen (an verschiedenen Tagen) am selben Fleck

// ---------- Heimatfrucht ----------
export const nativeOf = s => s.u36?.native || FRUITS[0];
export const fruitFactor = (s, id) => (s.u36?.native && FRUITS.includes(id) && id !== s.u36.native ? 1.5 : 1); // fremdes Obst ist im Laden begehrter
export const perfect = (s, id) => (id === nativeOf(s) && Math.random() < 0.04 ? 'perfektfrucht' : null); // state.shake: am Heimatbaum

// ---------- Museum: Ausstellungsraum und Museumstag ----------
export const GAL_PRICE = 30000, GAL_AT = [-2, 14], STAMP_AT = [[-1, -8], [-1, 1], [-1, 9]], STAMP_GAIN = 1500;
function gal36(s, a, out) {
  if (s.xrooms?.galerie) return false;
  if (s.money < GAL_PRICE) { out.msg = `🖼️ Der Ausstellungsraum kostet ${fmt(GAL_PRICE)} Taler.`; return false; }
  s.money -= GAL_PRICE; (s.xrooms ||= {}).galerie = xroomBlank('galerie');
  out.msg = '🖼️ Der Ausstellungsraum gehört jetzt euch – die Treppe links vom Professor führt hinauf. Richtet ihn ein, wie ihr mögt!'; out.snd = 'level';
  return true;
}
export const stampsOf = (s, w) => today(s.u36?.stamp?.[w], s)?.got || [];
function stamp36(s, a, out) {
  const u = need(s), w = who(s);
  if (!fest36(s, 'museumstag')) return false;
  const st = today(u.stamp[w], s) || (u.stamp[w] = { day: s.day, got: [], prize: 0 });
  if (a.op === 'prize') {
    if (st.got.length < STAMP_AT.length || st.prize) return false;
    st.prize = 1; s.money += STAMP_GAIN; S.addInvX(s, 'mus_sockel', 1);
    out.msg = `🏛️ Alle Stempel! Der Professor überreicht ${fmt(STAMP_GAIN)} Taler und einen Museumssockel für eure eigene Ausstellung.`; out.snd = 'fanfare';
    return true;
  }
  if (!Number.isInteger(a.i) || !STAMP_AT[a.i] || st.got.includes(a.i)) return false;
  st.got.push(a.i);
  out.msg = `📮 Stempel ${st.got.length}/${STAMP_AT.length}${st.got.length === STAMP_AT.length ? ' – ab zum Professor!' : ''}`; out.snd = 'found';
  return true;
}

// ---------- Federfest ----------
const FEATHER_N = 12, FEATHER_MAX = 45;
const featherSpot = s => { for (let t = 0; t < 60; t++) { const k = E35.freeTile(s); if (k && !s.u36.fe.at[k] && Math.hypot(xz(k)[0] - FEST_AT[0], xz(k)[1] - FEST_AT[1]) > 3) return k; } return null; }; // nicht direkt vor Rosalie
const newFeather = s => { const k = featherSpot(s); if (k) s.u36.fe.at[k] = Math.random() < 0.12 ? FEATHERS[2] : FEATHERS[Math.floor(Math.random() * 2)]; };
export const feathers = s => (fest36(s, 'federn') && today(s.u36?.fe, s)?.at) || {};
function feather36(s, a, out) {
  const fe = today(need(s).fe, s), k = Number.isInteger(a.x) && Number.isInteger(a.z) ? key(a.x, a.z) : '', id = fe && Object.hasOwn(fe.at, k) ? fe.at[k] : null;
  if (!fest36(s, 'federn') || !id) return false;
  delete fe.at[k]; S.addInvX(s, id, 1);
  if (++fe.n < FEATHER_MAX) newFeather(s); // die nächste schwebt woanders herab
  out.msg = `🪶 ${ITEMS[id].name} gefangen!`; out.snd = 'found';
  return true;
}
function fest36act(s, a, out) { // Tausch bei der Tänzerin
  const T = Object.hasOwn(FEATHER_TRADE, a.id) ? FEATHER_TRADE[a.id] : null;
  if (!fest36(s, 'federn') || !T || !((s.inv[a.id] || 0) >= T[0])) return false;
  S.takeInvX(s, a.id, T[0]); S.addInvX(s, T[1], 1);
  out.msg = `💃 Rosalie wirbelt herum und überreicht: ${FURNITURE[T[1]].icon} ${FURNITURE[T[1]].name}`; out.snd = 'fanfare';
  return true;
}

// ---------- Erntefest ----------
export const ernteDone = s => today(s.u36?.ernte, s)?.done || [];
function ernte36(s, a, out) {
  const u = need(s), D = Number.isInteger(a.i) ? DISHES[a.i] : null, e = today(u.ernte, s) || (u.ernte = { day: s.day, done: [] });
  if (!fest36(s, 'ernte') || !D || e.done.includes(a.i)) return false;
  const miss = Object.entries(D[2]).filter(([id, n]) => (s.inv[id] || 0) < n);
  if (miss.length) { out.msg = `🍲 Für ${D[0]} fehlt noch: ${miss.map(([id, n]) => `${n - (s.inv[id] || 0)}× ${ITEMS[id].name}`).join(', ')}`; return false; }
  for (const [id, n] of Object.entries(D[2])) S.takeInvX(s, id, n);
  e.done.push(a.i); s.money += 600;
  out.msg = `${D[1]} ${D[0]} dampft auf der Festtafel! +600 Taler`; out.snd = 'coin';
  if (e.done.length === DISHES.length) {
    S.addInvX(s, 'festtafel', 1); for (const id of NPC_IDS) X.befriend(s, id, 10);
    out.msg = '🥧 Das Festessen ist fertig – alle Nachbarn langen zu! Bertram schenkt euch die Festtafel.'; out.snd = 'fanfare';
  }
  return true;
}

// ---------- Irrgarten (Frühling, 7. Tag): jeden Festtag neu gewachsen, in der Mitte wartet die Truhe ----------
const MAZE = { yr: null, room: null };
export function mazeRoom(s) {
  const yr = Math.floor(((s.day | 0) - 7) / 28); // wächst an jedem Irrgartentag (Tag 7 des Jahres) neu – nicht um Mitternacht, während noch jemand drinsteht
  if (MAZE.yr === yr && MAZE.room) return MAZE.room;
  let seed = (Math.imul(yr + 7, 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const open = new Set(['0,6', '0,7']), stack = [[0, 6]]; // Zellen auf den geraden Feldern (−6 … 6), Tiefensuche vom Eingang aus
  while (stack.length) {
    const [x, z] = stack[stack.length - 1], nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([dx, dz]) => [x + dx, z + dz]).filter(([nx, nz]) => Math.abs(nx) <= 6 && Math.abs(nz) <= 6 && !open.has(key(nx, nz)));
    if (!nb.length) { stack.pop(); continue; }
    const [nx, nz] = nb[Math.floor(rnd() * nb.length)];
    open.add(key((x + nx) / 2, (z + nz) / 2)); open.add(key(nx, nz)); stack.push([nx, nz]);
  }
  const items = {};
  for (let x = -7; x <= 7; x++) for (let z = -7; z <= 7; z++) if (!open.has(key(x, z))) items[key(x, z)] = { k: 'irr_hecke', r: 0 };
  items['0,0'] = { k: 'piratentruhe', r: 0 };
  MAZE.yr = yr; MAZE.room = { wall: 'vanille', floor: 'moos', items, rugs: {}, walls: {}, tops: {} };
  return MAZE.room;
}
export const MAZE_GAIN = 2500;
function maze36(s, a, out) {
  const u = need(s);
  if (!fest36(s, 'irrgarten') || u.maze === s.day) return false;
  u.maze = s.day; s.money += MAZE_GAIN; S.addInvX(s, 'heckenfigur', 1);
  out.msg = `🌿 Die Mitte des Irrgartens! In der Truhe liegen ${fmt(MAZE_GAIN)} Taler und eine Heckenfigur.`; out.snd = 'fanfare';
  return true;
}

// ---------- Was steht in einem besonderen Zimmer vor mir? (state.resolveHome) ----------
export function resolveRoom(s, R, lx, lz) {
  const u = s.u36, near = (p, r) => Math.hypot(lx - p[0], lz - p[1]) < r, w = who(s);
  if (R.id === 'museum') {
    if (near(GAL_AT, 1.2)) return s.xrooms?.galerie ? { go: 'xroom:galerie', label: '🖼️ Hinauf in euren Ausstellungsraum', tiles: [] } : { a: { t: 'gal36' }, label: `🖼️ Ausstellungsraum mieten (${fmt(GAL_PRICE)})`, tiles: [] };
    if (fest36(s, 'museumstag')) {
      const got = stampsOf(s, w), i = STAMP_AT.findIndex((p, j) => !got.includes(j) && near(p, 1.2));
      if (i >= 0) return { a: { t: 'stamp36', i }, label: '📮 Stempeln', tiles: [] };
      if (got.length === STAMP_AT.length && !today(u?.stamp?.[w], s)?.prize && near(CURATOR, 1.4)) return { a: { t: 'stamp36', op: 'prize' }, label: '🧐 Stempelkarte zeigen', tiles: [] };
    }
    return null;
  }
  if (R.id === 'irrgarten') return near([0, 0], 1.5) && u?.maze !== s.day ? { a: { t: 'maze36' }, label: '🧰 Truhe öffnen', tiles: [] } : near([0, 0], 1.5) ? { label: 'Die Truhe ist leer – bis zum nächsten Irrgartentag.', tiles: [] } : { label: '', tiles: [] };
  if (R.id === null) { const v = visitNow(s); if (v && near(visitAt(s), 1.3)) return { a: { t: 'visit36' }, label: `💬 ${X.pname(v.id)}`, tiles: [] }; }
  return null;
}

// ---------- Bastelnde Nachbarn, Floh, Einladung, Wiedersehen: was der Nachbar im Gespräch sagt (E35.PLAN_MORE) ----------
export const craftNow = s => today(s.u36?.craft, s);
export const fleaNow = s => today(s.u36?.flea, s);
export const inviteNow = s => today(s.u36?.inv, s);
export const backNow = s => today(s.u36?.back, s);
export const letterOk = (s, w, id) => isNpc(id) && S.hearts(s, id) >= 2 && s.u36?.sent?.[w]?.[id] !== s.day;
E35.PLAN_MORE.push((s, w, id, P) => {
  const u = s.u36;
  if (!u) return null;
  if (letterOk(s, w, id)) P.extras.push(['✉️ Brief schreiben', { ui: 'letter36' }]);
  const b = backNow(s);
  if (b && !b.told[w + ':' + id]) return { ...P, text: pick(BACK).replace('{n}', b.n), choices: [['Schön, wieder da zu sein!', { t: 'back36', id }]] };
  if (fleaNow(s)?.id === id) return { ...P, text: FLEA_SAY, choices: [] };
  const c = craftNow(s);
  if (c?.id === id && !c.got[w]) return { ...P, text: pick(CRAFT_SAY), choices: [['Zeig mal!', { t: 'craft36', id }]] };
  const i = inviteNow(s);
  if (i?.id === id && !i.done[w]) return { ...P, text: INVITE_SAY, choices: [] };
  return null;
});
function back36(s, a, out) {
  const b = backNow(s), w = who(s);
  if (!b || !isNpc(a.id) || b.told[w + ':' + a.id]) return false;
  b.told[w + ':' + a.id] = 1; X.befriend(s, a.id, 5);
  out.taleSay = 'Und ob! Komm, ich erzähle dir, was du verpasst hast: Das Meer hat Treibgut gebracht, der Garten ist gewachsen, und wir alle haben dich vermisst.';
  return true;
}
function craft36(s, a, out) {
  const c = craftNow(s), w = who(s);
  if (!c || c.id !== a.id || c.got[w]) return false;
  c.got[w] = 1; X.befriend(s, a.id, 8);
  S.learn(s, out); // derselbe Weg wie die Flaschenpost: ein Bauplan, den ihr noch nicht kennt
  out.taleSay = 'So, jetzt weißt du, wie es geht. Viel Spaß beim Nachbauen!'; out.snd = 'found';
  return true;
}
function invite36(s, a, out) { // im Haus des Nachbarn (der Browser meldet es beim Ansprechen)
  const i = inviteNow(s), w = who(s);
  if (!i || i.id !== a.id || i.done[w]) return false;
  i.done[w] = 1; X.befriend(s, a.id, 20); S.addInvX(s, 'sternsplitter', 1); s.money += 300;
  out.taleSay = INVITE_HOME; out.msg = '🍵 Tee getrunken: +300 Taler und ein 🌟 Sternsplitter'; out.snd = 'found';
  return true;
}

// ---------- Floh fangen und Kescher-Streich ----------
function net36(s, a, out) {
  const u = need(s), id = a.id;
  if (!isNpc(id)) return false;
  if (fleaNow(s)?.id === id) {
    u.flea = null; S.addInvX(s, 'floh', 1); X.befriend(s, id, 15); s.stats.flea = (s.stats.flea || 0) + 1;
    out.msg = `🐜 ${X.pname(id)}: „${pick(FLEA_THANKS)}“`; out.snd = 'found';
    return true;
  }
  const b = Object.hasOwn(u.bonk, id) && u.bonk[id][0] === s.day ? u.bonk[id] : (u.bonk[id] = [s.day, 0]);
  out.msg = `🥅 ${X.pname(id)}: „${pick(BONK[Math.min(2, b[1])])}“`; out.snd = b[1] >= 2 ? 'fail' : 'chat';
  b[1]++;
  return true;
}

// ---------- Briefe an Nachbarn ----------
function letter36(s, a, out) {
  const u = need(s), w = who(s), id = a.id, gift = a.gift == null ? null : a.gift;
  if (!letterOk(s, w, id)) return false;
  if (gift !== null && (typeof gift !== 'string' || !Object.hasOwn(ITEMS, gift) || !(S.price(s, gift) > 0) || !((s.inv[gift] || 0) > 0))) return false;
  if (gift) S.takeInvX(s, gift, 1);
  (u.sent[w] ||= {})[id] = s.day; u.reply.push({ id, to: w, gift: gift ? 1 : 0, text: String(a.text ?? '').replace(/[^\p{L}\p{N} .,!?\-]/gu, '').trim().slice(0, 60) });
  X.befriend(s, id, gift ? 25 : 10); s.stats.letters36 = (s.stats.letters36 || 0) + 1;
  out.msg = `✉️ Der Brief an ${X.pname(id)} ist unterwegs – morgen früh kommt Antwort.`; out.snd = 'place';
  return true;
}

// ---------- Besuch bei euch zu Hause (10 bis 18 Uhr) ----------
export const visitNow = s => { const v = today(s.u36?.visit, s), h = hourOf(s); return v && h >= 10 && h < 18 ? v : null; };
export function visitAt(s) { // ein freier Platz in der Nähe der Tür
  const R = S.roomOf(s), [w, d] = R.size, hx = (w - 1) / 2, hz = (d - 1) / 2;
  for (const [x, z] of [[1, hz - 1], [-1, hz - 1], [2, hz - 1], [-2, hz - 1], [1, hz - 2], [-1, hz - 2], [0, hz - 2]]) if (Math.abs(x) <= hx && !R.items[key(x, z)]) return [x, z];
  return [0, hz - 1];
}
function visit36(s, a, out) {
  const v = visitNow(s), w = who(s);
  if (!v) return false;
  const cats = [...new Set(Object.values(S.roomOf(s).items).map(o => FURNITURE[o?.k]?.cat).filter(c => VISIT_CAT[c]))], name = X.pname(v.id);
  if (!v.done[w]) {
    v.done[w] = 1; X.befriend(s, v.id, 20);
    out.msg = `🚪 ${name}: „${VISIT_HELLO}“`;
    if (!v.gift) { v.gift = 1; S.addInvX(s, nativeOf(s), 3); out.msg += ` (Mitgebracht: 3× ${ITEMS[nativeOf(s)].name})`; }
  } else out.msg = `💬 ${name}: „${cats.length && Math.random() < 0.7 ? VISIT_CAT[pick(cats)] : pick(VISIT_ANY)}“`;
  out.snd = 'chat';
  return true;
}

// ---------- Sternzeichen: nach einer Sternschnuppen-Nacht (state.newDay, solange s.wishes noch zählt) ----------
export const zodiacOf = day => ZODIAC[Math.floor((((day - 1) % 28) + 28) % 28 * 12 / 28)];
export function starNight(s) {
  const [id, name, sym] = zodiacOf(s.day), k = 'f_zeichen_' + id;
  S.addInvX(s, 'zeichensplitter', 1);
  const fresh = !s.recipes[k];
  s.recipes[k] ||= s.day;
  note(s, `${sym} Sternbild ${name}`, `Ihr Lieben,\nheute Nacht stand ${name} hell am Himmel – und zwischen den Sternsplittern am Strand lag etwas Besonderes: ein Zeichensplitter.${fresh ? `\nAn der Werkbank wird daraus (mit zwei Sternsplittern) die ${name}-Leuchte. Den Bauplan lege ich bei.` : ''}\n\nEure Sternguckerin`);
}

// ---------- Glücksfarbe (Fenja nennt sie: u35.color) ----------
export const luckyColor = s => (s.u35?.color?.day === s.day ? s.u35.color.c : -1);
function lucky36(s, a, out) {
  const u = need(s), w = who(s), c = luckyColor(s);
  if (c < 0 || a.c !== c || u.lucky[w] === s.day) return false;
  u.lucky[w] = s.day; s.money += 500;
  out.msg = `🍀 Du trägst die Glücksfarbe ${LUCKY[c]}: +500 Taler Glücksgroschen!`; out.snd = 'coin';
  return true;
}

// ---------- Auf der Insel: Federn, Tänzerin, Koch, Eingang zum Irrgarten ----------
export function resolve36(s, me, sel, at) {
  if (!s.u36 || S.zoneOf(me) !== 'island') return null;
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, f = S.softFestOf(s.day);
  if (f === 'federn') {
    const k = Object.keys(feathers(s)).find(q => { const [x, z] = xz(q); return Math.hypot(px - x, pz - z) < 1.2; });
    if (k) { const [x, z] = xz(k); return sel === 'net' ? { a: { t: 'feather36', x, z }, label: '🪶 Feder fangen', tiles: [] } : { label: '🪶 Die Feder tanzt davon – nimm den Kescher!', tiles: [] }; }
  }
  if (!['federn', 'ernte', 'irrgarten'].includes(f) || Math.hypot(px - FEST_AT[0], pz - FEST_AT[1]) > 1.4) return null;
  return f === 'irrgarten' ? { go: 'xroom:irrgarten', label: '🌿 In den Irrgarten', tiles: [] } : { ui: 'fest36', label: f === 'federn' ? '💃 Tänzerin Rosalie' : '👨‍🍳 Koch Bertram', tiles: [] };
}

// ---------- Jeden Morgen ----------
export function morning36(s) {
  const u = need(s), all = [...NPC_IDS].filter(id => PERSONA[id] && sickId(s) !== id), f = S.softFestOf(s.day);
  // Antworten auf die Briefe von gestern
  for (const r of u.reply.splice(0)) {
    const back = r.gift ? pick(E35.SOUVENIRS) : null;
    note(s, `✉️ Antwort von ${X.pname(r.id)}`, `Hallo,\n${pick(LETTER_REPLY)}${r.text ? `\n„${r.text}“ – das klebt jetzt an meinem Kühlschrank.` : ''}${back ? '\nFür dein Geschenk revanchiere ich mich mit einer Kleinigkeit.' : ''}\n\n${X.pname(r.id)}`, back, 1, r.id);
  }
  u.fe = null; u.ernte = null; u.flea = null; u.craft = null; u.visit = null; u.inv = null; u.bonk = {};
  if (f === 'federn') { u.fe = { day: s.day, at: {}, n: 0 }; for (let i = 0; i < FEATHER_N; i++) newFeather(s); }
  if (all.length) {
    u.craft = { id: pick(all), day: s.day, got: {} }; // jeden Tag werkelt jemand
    const rest = all.filter(id => id !== u.craft.id);
    if (rest.length && Math.random() < 0.2) u.flea = { id: pick(rest), day: s.day };
    const free = rest.filter(id => id !== u.flea?.id);
    if (free.length && Math.random() < 0.3) u.visit = { id: pick(free), day: s.day, done: {}, gift: 0 };
    else if (free.length && Math.random() < 0.3) u.inv = { id: pick(free), day: s.day, done: {} };
  }
  // Floskeln wandern: wer eine von euch bekommen hat, steckt manchmal jemanden an
  const ph = Object.entries(s.u35?.phrase || {}).filter(([, t]) => t);
  if (ph.length && Math.random() < 0.15) {
    const [from, text] = pick(ph), to = pick(all.filter(id => id !== from && !s.u35.phrase[id]));
    if (to) { s.u35.phrase[to] = text; note(s, `💬 ${X.pname(to)} sagt jetzt „${text}“`, `Hallo ihr zwei,\n„${text}“! ${PHRASE_SPREAD.replace('{a}', X.pname(from))}\n\n${X.pname(to)}`, null, 1, to); }
  }
}

// ---------- Uhr des Gastgebers: Wiedersehen nach mindestens drei Tagen Pause ----------
const DAY_MS = 86400e3;
export function tick36(s) {
  const u = s.u36, now = +now15();
  if (!u) return false;
  const gap = u.last ? now - u.last : 0;
  if (Math.abs(gap) < 60e3 && u.last) return false; // höchstens einmal in der Minute nachtragen
  u.last = now;
  if (gap < 3 * DAY_MS) return false;
  u.back = { day: s.day, n: Math.floor(gap / DAY_MS), told: {} };
  note(s, '🌴 Willkommen zurück!', `Ihr Lieben,\n${u.back.n} Tage wart ihr fort – schön, dass ihr wieder da seid! Die Nachbarn freuen sich schon darauf, euch alles zu erzählen. Zur Begrüßung eine Kleinigkeit von uns allen.\n\nEure Nachbarn`, 'sternsplitter', 2);
  return true;
}

export function migrate36(s) {
  const o = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), u = need(s);
  if (!FRUITS.includes(u.native)) { let h = 0; for (const ch of String(s.name || 'Insel')) h = (h * 31 + ch.codePointAt(0)) >>> 0; u.native = FRUITS[h % FRUITS.length]; }
  for (const k of ['stamp', 'sent', 'bonk', 'lucky']) u[k] = o(u[k]) || {};
  u.reply = (Array.isArray(u.reply) ? u.reply : []).filter(r => o(r) && isNpc(r.id)).slice(0, 40);
  for (const k of ['fe', 'ernte', 'craft', 'visit', 'inv', 'back', 'flea']) u[k] = o(u[k]);
  if (u.fe && !o(u.fe.at)) u.fe = null;
  if (u.ernte && !Array.isArray(u.ernte.done)) u.ernte = null;
  if (u.craft && !o(u.craft.got)) u.craft = null;
  if (u.visit && !o(u.visit.done)) u.visit = null;
  if (u.inv && !o(u.inv.done)) u.inv = null;
  if (u.back && !o(u.back.told)) u.back = null;
  for (const [w, st] of Object.entries(u.stamp)) if (!o(st) || !Array.isArray(st.got)) delete u.stamp[w];
  u.maze = Number.isFinite(u.maze) ? u.maze : 0; u.last = Number.isFinite(u.last) ? u.last : 0;
}

export const E36_ACTIONS = { gal36, stamp36, feather36, fest36: fest36act, ernte36, maze36, back36, craft36, invite36, net36, letter36, visit36, lucky36 };
