// Inselleben 18 „Wohnglück“: Fenster, Vorhänge und Lichtstimmung für jedes eigene Zimmer, persönliche Stücke (Fußmatte und
// Schild mit euren Namen, Jahrestags-Kalender, Lieblingstier als Kuscheltier) und vier weitere Zimmer (Daten in
// features/home2.js). Deko auf Möbeln steckt im Kern (state.js: topSpot, hplace, hpick), die Maße in furni-tops.js.
// Zustand: s.pers = { names, pet: { kind, col, name } }; Fenster & Co. stehen im Speicher des Zimmers (win, cur, light, wallW, wallE).
import { FURNITURE, WINDOWS, CURTAINS, LIGHTS } from './furni-data.js';
import * as S from './state.js';
import * as E22 from './extras22.js';
import { XROOMS, xroomOpen } from './features/home2.js';
import { note, fmt } from './features/util.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const ownRoom = (s, id) => id === null || (typeof id === 'string' && id !== 'studio' && Object.hasOwn(XROOMS, id) && xroomOpen(s, id));
export const storeOf = (s, id) => (id ? (S.roomOf(s, id), s.xrooms[id]) : s.home); // roomOf legt das Baumhaus-Zimmer an, falls noch niemand oben war

// ---------- 🪟 Fenster, Vorhänge, Licht ----------
export const LOOK_PRICE = { win: 800, cur: 300, light: 500 };
const LOOKS = { win: WINDOWS, cur: CURTAINS, light: LIGHTS }, LOOK_NAME = { win: '🪟 Neue Fenster', cur: '🎀 Neue Vorhänge', light: '💡 Neues Licht' };
export function look18(s, a, out) {
  const list = typeof a.k === 'string' && Object.hasOwn(LOOKS, a.k) ? LOOKS[a.k] : null, id = a.room || null, hit = list?.find(l => l[0] === a.id);
  if (!hit || !ownRoom(s, id)) return false;
  if (a.k === 'light' && !E22.lightOk(s, hit[0])) { out.msg = '🦚 Diese Lichtstimmung gibt es im Farbenladen Pinselstrich.'; return false; }
  const store = storeOf(s, id);
  if ((store[a.k] || '') === hit[0]) return false;
  if (s.money < LOOK_PRICE[a.k]) { out.msg = 'Nicht genug Taler.'; return false; }
  s.money -= LOOK_PRICE[a.k];
  if (hit[0]) store[a.k] = hit[0]; else delete store[a.k];
  s.stats.looks = (s.stats.looks || 0) + 1;
  out.msg = `${LOOK_NAME[a.k]}: ${hit[1]}!`;
  out.snd = 'coin';
  return true;
}

// ---------- 💞 Persönliches ----------
export const PET_IDS = ['hund', 'katze', 'hase', 'meerschwein', 'vogel'], PET_COLS = 8;
export const PERS_ITEMS = { namensmatte: 600, namensschild: 500, jahrestagskalender: 700, lieblingstier: 900 };
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n); // landet als Schriftzug im Spiel und in Fenstern
export const persOf = s => { const P = obj(s.pers), pet = obj(P.pet); return { ...(P.hello ? { hello: 1 } : {}), names: typeof P.names === 'string' ? clean(P.names, 24) : '', pet: { kind: PET_IDS.includes(pet.kind) ? pet.kind : 'hund', col: Number.isInteger(pet.col) && pet.col >= 0 && pet.col < PET_COLS ? pet.col : 0, name: typeof pet.name === 'string' ? clean(pet.name, 12) : '' } }; };
export function pers18(s, a, out) {
  const P = s.pers = persOf(s);
  if (a.op === 'set') {
    if (a.names !== undefined) P.names = clean(a.names, 24);
    const pet = obj(a.pet);
    if (PET_IDS.includes(pet.kind)) P.pet.kind = pet.kind;
    if (Number.isInteger(pet.col) && pet.col >= 0 && pet.col < PET_COLS) P.pet.col = pet.col;
    if (pet.name !== undefined) P.pet.name = clean(pet.name, 12);
    out.snd = 'plopp';
    return true;
  }
  if (a.op !== 'order' || typeof a.item !== 'string' || !Object.hasOwn(PERS_ITEMS, a.item)) return false;
  if (['namensmatte', 'namensschild'].includes(a.item) && !P.names) { out.msg = '💞 Tragt erst eure Namen ein.'; return false; }
  if (a.item === 'jahrestagskalender' && !s.couple?.since) { out.msg = '📅 Tragt erst euren Tag ein (Handy ➜ Zu zweit ➜ Herzensbuch ➜ Unser Tag).'; return false; }
  const price = PERS_ITEMS[a.item];
  if (s.money < price) { out.msg = `Dafür braucht ihr ${fmt(price)} Taler.`; return false; }
  s.money -= price;
  S.addInvX(s, a.item, 1);
  s.stats.pers = (s.stats.pers || 0) + 1;
  out.msg = `${FURNITURE[a.item].icon} ${FURNITURE[a.item].name} liegt in deiner Tasche – ein Stück nur für euch.`;
  out.snd = 'fanfare';
  return true;
}

// ---------- Laden, Begrüßung ----------
export function migrate18(s) {
  s.pers = persOf(s);
}
// nur beim Gastgeber (tickX): der Brief kommt genau einmal
export function tick18(s) {
  if (s.pers?.hello) return false;
  (s.pers = persOf(s)).hello = 1;
  note(s, '🏡 Neu: Wohnglück', 'Ihr Lieben,\nab heute dürft ihr stapeln: Vasen, Lampen, Bücher und Kuscheltiere lassen sich auf Tische, Kommoden, Regale und Betten stellen – einfach im Baumodus auf das Möbelstück tippen. Teppiche passen auch unter Möbel.\nIm Inselhandy unter 🛋️ Traumhaus gibt es außerdem neue Fenster, Vorhänge und Lichtstimmungen, jede Wand bekommt ihre eigene Tapete, vier weitere Zimmer warten – und unter „Persönliches“ Dinge, die es nur für euch zwei gibt.\nZum Ausprobieren liegt eine Kristallvase bei.\n\nEure Rosi', 'kristallvase');
  return true;
}
export const E18_ACTIONS = { look18, pers18 };
