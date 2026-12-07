// Fenster für Inselleben 34 „Inselalltag“: 🪶 Kunsthändlerin Elvira (mittwochs und samstags auf dem Dorfplatz) und 🪪 Pass
// (Handy): Titel wählen, gelernte Reaktionen, Nachbarn mit Typ, Hobby und Floskel.
import { NPC_DATA, EMOTE_LIST, ITEMS } from './data.js';
import { FURNITURE } from './furni-data.js';
import * as E from './extras34.js';
import * as X from './extras.js';
import { PERSONA, TYPES, HOBBIES, hobbyHour } from './features/persona.js';
import { hearts } from './state.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('de-DE');
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '', cls = '') => `<div class="row${cls ? ' ' + cls : ''}"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const myKey = g => g.players?.[g.me]?.key || 'host';

function art34(s) {
  let h = hero('🪶 Elvira Elster', 'Kunst aus aller Welt', 'Gemälde und Statuen für euer Zuhause – oder fürs Museum. Schaut genau hin: Nicht jedes Stück ist, was es scheint. Ein Werk am Tag. (Meine Schwester Elli in der Bummelgasse sammelt Glitzerkram – ich sammle Kunst.)');
  if (!E.artOpen(s)) return h + '<div class="note">Elvira kommt mittwochs und samstags von 9 bis 21 Uhr auf den Dorfplatz.</div>';
  const done = s.u34?.art === s.day;
  E.artOffer(s).forEach((id, i) => { h += row(itemIcon(id), FURNITURE[id].name, s.museum?.[id.replace(/_f$/, '')] ? 'hängt schon im Museum' : 'noch nicht im Museum', btn(`🪙 ${fmt(E.ART_PRICE)}`, { t: 'art34', i }, 'pink', done || s.money < E.ART_PRICE)); });
  return h + `<div class="note">${done ? 'Heute habt ihr schon ein Werk gekauft.' : 'Tipp: Vergleicht das Bild mit dem, was ihr schon kennt – Fälschungen haben immer einen kleinen Fehler.'}</div>`;
}

function pass34(s, g) {
  const me = myKey(g), mine = s.u34?.title?.[me], name = g.players?.[g.me]?.name || g.myName || 'Du';
  let h = hero('🪪 Inselpass', esc(name), `${esc(E.titleOf(s, me) || 'ohne Titel')} · Tag ${s.day} · Insel-Level ${s.level}`);
  const others = Object.values(g.players || {}).filter(p => p.id !== g.me);
  for (const p of others) h += row('🪪', esc(p.name), esc(E.titleOf(s, p.key || 'host') || 'ohne Titel'));
  h += '<h3>🎖️ Titel</h3>';
  for (const [k, label, ok, hint] of E.TITLES34) { const has = ok(s); h += row(has ? '🎖️' : '🔒', label, hint, has ? (mine === k ? '<span class="lv">gewählt</span>' : btn('Tragen', { t: 'title34', k }, 'white')) : '', has ? '' : 'locked'); }
  h += `<h3>🙌 Gelernte Reaktionen <span class="lv">${(s.u34?.emo || []).length}/${E.LEARN34.length}</span></h3><div class="note">${E.LEARN34.map(e => (s.u34?.emo?.includes(e) ? `${e} ${EMOTE_LIST.find(x => x[0] === e)?.[1] || ''}` : '❔')).join(' · ')}<br>Plaudert mit Nachbarn, die euch mögen (ab 3 Herzen) – manchmal zeigen sie euch eine neue.</div>`;
  h += '<h3>🏡 Eure Nachbarn</h3>';
  for (const id of [...Object.keys(NPC_DATA), ...Object.keys(s.residents || {})]) {
    const P = PERSONA[id]; if (!P) continue;
    const d = NPC_DATA[id] || X.VISITORS[id], hb = HOBBIES[P[1]], wear = E.wearOf(s, id);
    h += row(d.icon, `${d.name} <span class="lv">${'💗'.repeat(Math.min(10, hearts(s, id))) || '🤍'}</span>`, `${TYPES[P[0]][0]} · ${hb[0]} ${hb[1]} gern (um ${hobbyHour(id)} Uhr) · sagt gern „${esc(P[2])}“${wear ? ` · trägt ${ITEMS[wear]?.name || ''}` : ''}${E.sickId(s) === id ? ' · 🤒 heute krank' : ''}${s.u34?.photo?.[id] ? ' · 🖼️ Foto geschenkt' : ''}`);
  }
  return h;
}

export const PANELS_34 = { art34, pass34 };
export const TITLES_34 = { art34: '🪶 Elviras Kunst', pass34: '🪪 Inselpass' };
export const KIND_34 = { lilac: ['art34'], sun: ['pass34'] };
export const sig34 = (s, g, open) => (PANELS_34[open] ? [s.u34, s.day, Math.floor(s.dayTime * 18), s.level, Object.keys(s.museum || {}).length] : open === 'museum' || open === 'emotes' ? [s.u34] : 0);
export const apps34 = s => [['pass34', '🪪', 'Pass', '#ffd9a8', E.sickId(s) ? '!' : 0]];
