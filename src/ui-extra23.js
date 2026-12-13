// Fenster für Inselleben 39 „Inselfieber“: 📅 Tagesstempel (Handy) mit Tagesware, Sammler, Bescherung, Raumklang und
// Haus-Umzug, 🔍 Sammler am Dorfplatz, 🦦 der Otter.
import { ITEMS, WEEKDAYS, weekday } from './data.js';
import * as S from './state.js';
import * as E from './extras39.js';
import * as X from './extras.js';
import { COLLECT, COL_MODEL_N, AMB, MOVE_PRICE } from './talk39.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n.toLocaleString('de-DE');
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;

function insel39(s, g) {
  const w = g.myKey || 'host', st = E.stampOf(s, w), hot = E.hotOf(s), kind = E.colOf(s), next = Object.values(COLLECT).map(c => [(c.wd - weekday(s.day) + 7) % 7 || 7, c]).sort((a, b) => a[0] - b[0])[0];
  let h = hero('📅 Tagesstempel', st.n ? `${st.n} ${st.n === 1 ? 'Tag' : 'Tage'} in Folge` : 'Heute geht es los', 'Jeden echten Tag einmal abholen. In Folge wächst der Bonus bis zum siebten Tag – und jede volle Woche gibt es einen Bauplan dazu.');
  h += `<div class="pattools">${st.open ? btn(`🪙 Stempel abholen (${fmt(E.stampPay(st.n + 1))} Taler)`, { t: 'stamp39' }) : '<span class="lv">✓ Heute schon gestempelt – bis morgen!</span>'}</div>`;
  if (hot) h += row(itemIcon(hot), `Tagesware: ${esc(ITEMS[hot].name)}`, `Heute zahlt der Laden das Doppelte: ${fmt(S.price(s, hot))} Taler je Stück – selbst gebastelt oder gekocht.`);
  h += kind ? row(COLLECT[kind].icon, `${COLLECT[kind].name} ist heute da`, `Am Dorfplatz: kauft ${COLLECT[kind].what} zum anderthalbfachen Preis und baut Modelle.`)
    : row(next[1].icon, `${next[1].name} kommt ${next[0] === 1 ? 'morgen' : 'am ' + WEEKDAYS[next[1].wd]}`, `Kauft ${next[1].what} zum anderthalbfachen Preis und baut aus ${COL_MODEL_N} gleichen ein Modell.`);
  if (E.wichtelDay(s)) { const left = E.wichtelLeft(s); h += row('🎄', 'Bescherung', left.length ? `Ihr seid heute die Wichtel! Noch nicht beschenkt: ${left.map(id => esc(X.pname(id))).join(', ')}. Einfach ansprechen.` : 'Alle haben ihr Wichtelgeschenk – frohes Lichterfest!'); }
  if (E.winter(s)) h += row('🔴', 'Zierkugeln', 'Im Winter hängen sie in den Bäumen: schütteln und an der Werkbank Winterschmuck daraus bauen.');
  if (E.stung(s, w)) h += row('🐝', 'Wespenstich', 'Das Auge ist zugeschwollen. Medizin hilft sofort, sonst ist es morgen früh vorbei.', btn('💊 Medizin nehmen', { t: 'heal39' }, 'pink', !(s.inv.medizin > 0)));
  // Raumklang: nur in den eigenen Zimmern
  if (g.room39) {
    const cur = E.ambOf(s, g.room39 === 'main' ? null : g.room39);
    h += `<h3>🎧 So klingt dieses Zimmer</h3><div class="pattools">${Object.entries(AMB).map(([k, [ic, name]]) => btn(`${ic} ${name}`, { t: 'amb39', room: g.room39, k }, cur === k ? 'pink' : 'white')).join('')}${btn('🔇 Still', { t: 'amb39', room: g.room39, k: '' }, cur ? 'white' : 'pink')}</div>`;
  } else h += row('🎧', 'Raumklang', 'Geht in eines eurer Zimmer und öffnet dieses Fenster: Meeresrauschen, Regen, Kaminknistern, Grillen oder Wind als Hintergrund.');
  // Nachbarhäuser umsetzen
  const res = Object.keys(s.residents || {}).filter(id => s.residents[id]?.home);
  if (res.length) {
    const f = g.front39;
    h += `<h3>🏠 Nachbarhaus umsetzen · 🪙 ${fmt(MOVE_PRICE)}</h3><div class="note">Stellt euch draußen vor ein freies Feld und wählt, wer dorthin zieht.${f ? '' : ' (Gerade steht ihr nicht draußen auf der Insel.)'}</div>`;
    for (const id of res) h += row(X.VISITORS[id]?.icon || '🏠', esc(X.pname(id)), `wohnt bei ${s.residents[id].home.replace(',', ' · ')}`, btn('Hierher', { t: 'move39', id, x: f?.[0], z: f?.[1] }, 'white', !f || s.money < MOVE_PRICE));
  }
  return h;
}

function col39(s, g) {
  const kind = E.colOf(s), w = g.myKey || 'host';
  if (!kind) return '<div class="note">Heute ist kein Sammler da.</div>';
  const C = COLLECT[kind], list = E.colList(kind).filter(id => s.inv[id] > 0), total = E.colTotal(s), ord = E.colOrdered(s, w);
  let h = hero(`${C.icon} ${C.name}`, `${C.what} gesucht!`, C.hello);
  h += `<div class="pattools">${btn(total ? `🪙 Alles verkaufen (${fmt(total)} Taler)` : 'Nichts dabei', { t: 'col39', op: 'sell' }, 'pink', !total)}</div>`;
  h += `<h3>🛠️ Modell bauen lassen · ${COL_MODEL_N} gleiche Tiere</h3>`;
  if (ord) h += `<div class="note">Bestellt: ${ITEMS[ord].icon} ${esc(ITEMS[ord].name)} – morgen liegt das Modell im Briefkasten.</div>`;
  const can = list.filter(id => s.inv[id] >= COL_MODEL_N);
  h += can.length ? can.map(id => row(itemIcon(id), esc(ITEMS[id].name), `ihr habt ${s.inv[id]} · ${fmt(E.colPay(s, id))} Taler je Stück`, btn('Modell', { t: 'col39', op: 'model', id }, 'white', !!ord))).join('')
    : `<div class="note">Dafür braucht ${C.name} ${COL_MODEL_N}× dasselbe Tier in eurer Tasche.</div>`;
  return h;
}

function otter39(s) {
  const o = E.otterNow(s);
  if (!o) return hero('🦦 Ole', 'Blubb.', 'Der Otter ist wieder abgetaucht. Vielleicht morgen – er mag Muscheln.');
  const have = E.OTTER_WANTS.filter(id => s.inv[id] > 0);
  let h = hero('🦦 Ole', 'Oh! Ist das eine Muschel?', 'Ich habe seit Tagen an nichts anderes gedacht. Gibst du sie mir? Ich kenne ein Geheimnis aus Perlmutt …');
  h += have.map(id => row(itemIcon(id), esc(ITEMS[id].name), `ihr habt ${s.inv[id]}`, btn('Geben', { t: 'otter39', op: 'give', id }))).join('');
  return h + `<div class="pattools">${btn('Lieber behalten', { t: 'otter39', op: 'no' }, 'white')}</div>`;
}

export const PANELS_39 = { insel39, col39, otter39 };
export const TITLES_39 = { insel39: '📅 Tagesstempel', col39: '🔍 Sammler', otter39: '🦦 Otter' };
export const KIND_39 = { sun: ['insel39', 'col39', 'otter39'] };
export const sig39 = (s, g, open) => (PANELS_39[open] ? [s.u39, s.day, s.inv, s.money, g.room39, g.front39, Object.keys(s.residents || {})] : 0);
export const apps39 = (s, g) => [['insel39', '📅', 'Stempel', '#ffe7a8', E.stampOf(s, g?.myKey || 'host').open ? '!' : 0]];
