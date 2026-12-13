// Fenster für Inselleben 36 „Noch näher dran“: 🎉 Festfenster (Tänzerin Rosalie am Federfest, Koch Bertram am Erntefest),
// ✉️ Brief an einen Nachbarn, dazu Abschnitte im Museumsfenster (Fossilien bestimmen) und im Emote-Fenster (Zauberstab).
import { ITEMS } from './data.js';
import { FURNITURE } from './furni-data.js';
import * as S from './state.js';
import * as E from './extras36.js';
import * as X from './extras.js';
import { FEATHER_TRADE, DISHES } from './talk36.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const ubtn = (label, ui, data = {}, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-ui="m:${ui}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;

function fest36(s) {
  if (E.fest36(s, 'federn')) {
    let h = hero('💃 Tänzerin Rosalie', 'Federfest!', 'Seht ihr, wie sie tanzen? Fangt mir die Federn mit dem Kescher – für drei gleiche (oder eine goldene) habe ich etwas Schönes.');
    for (const [id, [n, f]] of Object.entries(FEATHER_TRADE)) { const have = s.inv[id] || 0; h += row(itemIcon(f), esc(FURNITURE[f].name), `${n}× ${esc(ITEMS[id].name)} · ihr habt ${have}`, btn('Tauschen', { t: 'fest36', id }, 'pink', have < n)); }
    return h;
  }
  if (E.fest36(s, 'ernte')) {
    const done = E.ernteDone(s);
    let h = hero('👨‍🍳 Koch Bertram', `Erntefest · ${done.length}/${DISHES.length} Gerichte`, 'Ohne Zutaten kein Festessen! Bringt mir, was fehlt – wenn alle vier Gerichte dampfen, schmaust die ganze Insel.');
    DISHES.forEach(([name, icon, need], i) => {
      const ok = Object.entries(need).every(([id, n]) => (s.inv[id] || 0) >= n);
      h += row(icon, name, Object.entries(need).map(([id, n]) => `${Math.min(n, s.inv[id] || 0)}/${n} ${esc(ITEMS[id].name)}`).join(' · '), done.includes(i) ? '<span class="lv">✓ fertig</span>' : btn('Bringen', { t: 'ernte36', i }, 'pink', !ok));
    });
    return h;
  }
  return '<div class="note">Heute ist kein Fest. Schaut in den Festkalender!</div>';
}
function letter36(s, g) {
  const id = g.uiAt?.id;
  if (!E.letterOk(s, g.myKey || 'host', id)) return '<div class="note">Heute ist schon ein Brief an diesen Nachbarn unterwegs.</div>';
  const gifts = Object.keys(s.inv).filter(k => s.inv[k] > 0 && ITEMS[k] && S.price(s, k) > 0).slice(0, 40);
  return hero(`✉️ An ${esc(X.pname(id))}`, 'Ein Brief', 'Schreibt ein paar Zeilen und legt, wenn ihr mögt, ein Geschenk bei. Die Antwort kommt morgen früh mit der Post.')
    + '<div class="field" style="margin:8px 0"><input id="letter36" type="text" maxlength="60" placeholder="Liebe Grüße …"></div>'
    + `<div class="field" style="margin-bottom:10px"><select id="gift36"><option value="">Kein Geschenk</option>${gifts.map(k => `<option value="${esc(k)}">${esc(ITEMS[k].icon)} ${esc(ITEMS[k].name)} (${s.inv[k]}×)</option>`).join('')}</select></div>`
    + `<div class="row2">${ubtn('✉️ Abschicken', 'letter', { id })}</div>`;
}

// Abschnitt im Museumsfenster: der Professor bestimmt Fossilien
export const museum36 = s => (s.inv.fossil_roh > 0 ? row(itemIcon('fossil_roh'), `${s.inv.fossil_roh}× Unbestimmtes Fossil`, 'Der Professor schaut genau hin und sagt euch, was es ist.', btn('🔎 Bestimmen', { t: 'identify' })) : '');
// Abschnitt im Emote-Fenster: der Zauberstab merkt sich vier Outfits (nur auf diesem Gerät)
export function wand36(s, g) {
  if (!(s.inv.zauberstab > 0)) return '';
  const O = g.outfits36 || [];
  return '<h3>🪄 Zauberstab</h3>' + [0, 1, 2, 3].map(i => row('👗', `Outfit ${i + 1}`, O[i] ? 'gemerkt' : 'noch leer', (O[i] ? ubtn('Anziehen', 'wear', { i }) : '') + ubtn('Merken', 'save', { i }, 'white'))).join('');
}

export const PANELS_36 = { fest36, letter36 };
export const TITLES_36 = { fest36: '🎉 Fest', letter36: '✉️ Brief' };
export const KIND_36 = { sun: ['fest36', 'letter36'] };
export const sig36 = (s, g, open) => (PANELS_36[open] ? [s.u36, s.day, g.uiAt, s.inv] : open === 'museum' ? [s.inv.fossil_roh] : open === 'emotes' ? [s.inv.zauberstab, g.outfits36] : 0);
