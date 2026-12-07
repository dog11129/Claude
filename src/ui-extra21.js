// Fenster für Inselleben 35 „Wie im Original“: 🔎 Schild am Ausstellungsstück (Museum), ✏️ neue Floskel, 🔮 Wahrsagerin Fenja,
// dazu der Abschnitt „In der Hand“ im Emote-Fenster (Luftballon & Co., Fallgrube vergraben).
import { ITEMS } from './data.js';
import { FURNITURE } from './furni-data.js';
import { SKELETONS, skelOf } from './items34.js';
import { exhibitAt } from './features/museum35.js';
import { factOf } from './lore35.js';
import { LUCKS, luckOf } from './features/pure15.js';
import * as E from './extras35.js';
import * as X from './extras.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const ubtn = (label, ui, data = {}, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-ui="k:${ui}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const nameOf = id => ITEMS[id]?.name || FURNITURE[id]?.name || id;

function mus35(s, g) {
  const q = exhibitAt(g.uiAt?.x, g.uiAt?.z);
  if (!q) return '<div class="note">Hier steht nichts.</div>';
  const M = s.museum || {}, have = q.ids.filter(id => M[id]), skel = q.ids.length === 4 && skelOf(q.ids[0]);
  let h = hero('🧐 Professor Grabowski', skel ? SKELETONS[skel]?.[0] || 'Skelett' : q.wall || q.art ? 'Kunstflügel' : `${have.length}/${q.ids.length} ausgestellt`,
    !have.length ? 'Hier ist noch Platz. Bringt mir, was ihr findet – ich stelle es mit Freuden aus!' : skel && have.length === 4 ? esc(factOf(q.ids[0])) : 'Bitte nichts anfassen. Nur staunen.');
  for (const id of q.ids) h += M[id] ? row(itemIcon(id), esc(nameOf(id)), skel ? `gespendet an Tag ${M[id]}` : esc(factOf(id))) : row('❔', '???', 'noch nicht gespendet');
  return h;
}
function phrase35(s, g) {
  const id = g.uiAt?.id;
  if (!id || !X.pname(id)) return '<div class="note">Niemand da.</div>';
  return hero(`✏️ ${esc(X.pname(id))}`, 'Eine neue Floskel', `Bisher: „${esc(E.phraseNow(s, id))}“. Was soll ${esc(X.pname(id))} ab jetzt ans Satzende hängen?`)
    + row('✏️', 'Neue Floskel', 'bis zu 14 Zeichen – leer lassen für die alte', `<input id="phrase35" class="tin14" maxlength="14" value="${esc(s.u35?.phrase?.[id] || '')}"> ${ubtn('Speichern', 'phrase', { id })}`);
}
function tell35(s) {
  let h = hero('🔮 Fenja', 'Ein Blick in die Karten', 'Drei Karten liegen verdeckt vor dir. Wähle eine – sie bestimmt das Glück des heutigen Tages für die ganze Insel.');
  if (!E.tellOpen(s)) return h + '<div class="note">Fenja kommt freitags von 12 bis 22 Uhr auf den Dorfplatz.</div>';
  const k = luckOf(s);
  if (s.u35?.tell === s.day) return h + (k ? row(LUCKS[k][0], LUCKS[k][1], LUCKS[k][2]) : '') + '<div class="note">Für heute sind die Karten gelegt. Bis nächsten Freitag!</div>';
  if (k) h += `<div class="note">Heute gilt schon ${LUCKS[k][0]} ${LUCKS[k][1]} – die Karte ersetzt es.</div>`;
  h += E.tellCards(s).map((_, i) => row('🂠', `${['Linke', 'Mittlere', 'Rechte'][i]} Karte`, `${E.TELL_PRICE} Taler`, btn('Aufdecken', { t: 'tell35', i }, 'pink', s.money < E.TELL_PRICE))).join('');
  return h;
}
// Abschnitt im Emote-Fenster: Spielzeug in die Hand nehmen, Fallgrube vergraben
export function toys35(s, g) {
  const toys = Object.keys(ITEMS).filter(id => ITEMS[id].toy && s.inv[id] > 0), pits = s.inv.fallgrube || 0;
  if (!toys.length && !pits) return '';
  let h = '<h3>🎈 In der Hand</h3>';
  if (toys.length) h += `<div class="emogrid">${toys.map(id => `<button data-ui="k:toy" data-id="${id}"${g.toy35 === id ? ' class="on"' : ''}><span>${ITEMS[id].icon}</span><small>${ITEMS[id].name}</small></button>`).join('')}<button data-ui="k:toy" data-id=""><span>✋</span><small>Nichts</small></button></div>`;
  if (pits) h += row('🕳️', `Fallgrube (${pits}×)`, 'genau hier vergraben – wer drüberläuft, plumpst hinein', ubtn('Vergraben', 'pit'));
  return h;
}

export const PANELS_35 = { mus35, phrase35, tell35 };
export const TITLES_35 = { mus35: '🔎 Ausstellung', phrase35: '✏️ Floskel', tell35: '🔮 Fenja' };
export const KIND_35 = { lilac: ['tell35'], sun: ['mus35', 'phrase35'] };
export const sig35 = (s, g, open) => (PANELS_35[open] ? [s.u35, s.day, Math.floor(s.dayTime * 18), g.uiAt, s.luck, Object.keys(s.museum || {}).length] : open === 'emotes' ? [g.toy35, s.inv.fallgrube, Object.keys(ITEMS).filter(id => ITEMS[id].toy).map(id => s.inv[id] || 0)] : 0);
