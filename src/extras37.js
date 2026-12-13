// Inselleben 37 „Volle Insel“ – Regeln: Die Nachbarn bekommen mit, was ihr gerade getan habt (für ihre Gespräche).
// Zustand: s.u37 = { did: { <Spieler>: [Tat, Ding|null, Tag, Tageszeit] } } – alte Spielstände bekommen nur dieses Feld dazu.
// Die 38 neuen Tiere und zwölf Zuzügler sind reine Daten (data37.js), die neuen Sätze stehen in talk37.js.
import { ITEMS, RECIPES } from './data.js';
import { FURNITURE } from './furni-data.js';
import { who } from './features/util.js';
import { DEED37 } from './talk37.js';

const str = v => (typeof v === 'string' ? v : null);
export function did37(s, a, out) { // aus state.act, nach jeder gelungenen Aktion
  const k = Object.hasOwn(DEED37, a.t) ? DEED37[a.t] : null;
  if (!k) return;
  const id = a.t === 'fish' || a.t === 'bug' ? str(out.caught) : a.t === 'donate' ? str(a.id) : a.t === 'craft' ? str(RECIPES[a.id]?.out) : null;
  if ((a.t === 'fish' || a.t === 'bug') && (!id || ITEMS[id]?.cat === 'trash')) return; // nichts gefangen oder nur Müll: kein Gesprächsstoff
  ((s.u37 ||= { did: {} }).did ||= {})[who(s)] = [k, id, s.day, s.dayTime];
}
// Worüber kann ein Nachbar gerade reden? (höchstens drei Insel-Stunden alt)
export function deedOf(s, w) {
  const d = s.u37?.did?.[w];
  if (!Array.isArray(d) || d[2] !== s.day || s.dayTime < d[3] || s.dayTime - d[3] > 3 / 18) return null;
  return { k: d[0], name: ITEMS[d[1]]?.name || FURNITURE[d[1]]?.name || '' };
}
export function migrate37(s) {
  const o = s.u37, did = o && typeof o === 'object' && o.did && typeof o.did === 'object' && !Array.isArray(o.did) ? o.did : {};
  for (const [w, d] of Object.entries(did)) if (!Array.isArray(d) || d.length !== 4 || typeof d[0] !== 'string') delete did[w];
  s.u37 = { did };
}
