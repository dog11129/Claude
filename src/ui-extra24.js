// Fenster für Inselleben 41 „Draußen daheim“: 🎁 die Verschenkkiste vor dem Rathaus.
import { ITEMS } from './data.js';
import * as E from './extras41.js';
import * as X from './extras.js';
import { KISTE_MAX } from './talk41.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a).replace(/'/g, '&#39;')}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;

function kiste41(s, g) {
  const K = E.kisteOf(s), name = String(g.players?.[g.me]?.name || 'Jemand').slice(0, 20), full = K.length >= KISTE_MAX;
  let h = hero('🎁 Verschenkkiste', K.length ? `${K.length} von ${KISTE_MAX} Fächern belegt` : 'Noch leer', 'Legt hinein, was ihr verschenken mögt – wer vorbeikommt, darf es mitnehmen. Auch die Nachbarn legen morgens manchmal etwas dazu.');
  h += K.length ? K.map((q, i) => row(itemIcon(q.id), `${q.n}× ${esc(ITEMS[q.id]?.name || q.id)}`, q.npc ? `von ${esc(X.pname(q.npc))}${q.say ? ` · „${esc(q.say)}“` : ''}` : `von ${esc(q.from)}`, btn('Nehmen', { t: 'kiste41', op: 'take', i, id: q.id }))).join('')
    : '<div class="note">Die Kiste ist leer. Legt doch etwas hinein!</div>';
  const mine = Object.keys(s.inv || {}).filter(id => s.inv[id] > 0 && ITEMS[id] && !ITEMS[id].gear).sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name, 'de'));
  h += `<h3>🎒 Aus eurer Tasche hineinlegen</h3>${full ? '<div class="note">Alle Fächer sind belegt – erst muss etwas herausgenommen werden.</div>' : ''}`;
  h += mine.length ? mine.map(id => row(itemIcon(id), esc(ITEMS[id].name), `ihr habt ${s.inv[id]}`, btn('1×', { t: 'kiste41', op: 'put', item: id, n: 1, name }, 'white', full) + (s.inv[id] >= 5 ? ' ' + btn('5×', { t: 'kiste41', op: 'put', item: id, n: 5, name }, 'white', full) : ''))).join('')
    : '<div class="note">Eure Tasche ist leer.</div>';
  return h;
}

export const PANELS_41 = { kiste41 };
export const TITLES_41 = { kiste41: '🎁 Verschenkkiste' };
export const KIND_41 = { sun: ['kiste41'] };
export const sig41 = (s, g, open) => (PANELS_41[open] ? [s.u41?.kiste, s.inv] : 0);
