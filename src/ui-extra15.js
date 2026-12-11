// Fenster für Inselleben 20 „Inseltrubel“: die Handy-App 🎪 Heute (Tagesereignis, Treibgut, Rübenkurs mit Gerücht,
// was diese Woche ansteht) und der Zusatz fürs Rüben-Fenster (Gerücht, Rekorde, Hoppels Treuekarte).
import { WEEKDAYS, weekday, FESTS } from './data.js';
import * as S from './state.js';
import * as E from './extras20.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const bar = (v, max) => `<div class="bar big"><i style="width:${Math.min(100, Math.round(v / max * 100))}%"></i><span>${v} / ${max}</span></div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');

// Zusatz fürs Rüben-Fenster (ui.js): Gerücht des Tages, Rekorde, Treuekarte
export function turnip20(s) {
  const R = E.rumor(s), rec = s.t20?.rec || {}, L = s.t20?.loyal || {}, left = E.LOYAL_EVERY - ((L.n || 0) % E.LOYAL_EVERY);
  let h = R ? row('💬', `Gerücht von ${esc(R.who)}`, `„${esc(R.text)}“ – vier von fünf Gerüchten stimmen.`) : '';
  h += row('🏆', rec.best ? `Bester Verkauf: ${fmt(rec.best)} Taler je Rübe` : 'Noch kein Rüben-Rekord', rec.best ? `an Tag ${rec.day} · ${fmt(rec.n || 0)} Rüben verkauft · Gewinn bisher ${fmt(s.stats?.turnipProfit || 0)} Taler` : 'Euer bester Verkaufspreis steht dann hier.');
  h += row('🐰', 'Hoppels Treuekarte', `${'🍠'.repeat((L.n || 0) % E.LOYAL_EVERY)}${'▫️'.repeat(left)} – noch ${left} Sonntag${left === 1 ? '' : 'e'} bis zu ${E.LOYAL_GIFT} Rüben geschenkt`);
  return h + '<div class="note">🥀 Faule Rüben sind nicht verloren: Im Komposter werden sie zu Kompost.</div>';
}

function heute(s, g, tab, extra = '') { // extra: „Wartet auf euch“ aus ui.js
  const Ev = E.eventOf(s.day), P = E.progress(s), done = E.eventDone(s), paid = E.eventPaid(s), wd = weekday(s.day), D = s.t20?.drift;
  let h = Ev ? hero(`${WEEKDAYS[wd]} · Tag ${s.day}`, `${Ev[1]} ${Ev[2]}`, `${Ev[3]} Belohnung: ${fmt(Ev[6])} Taler${Ev[7] ? ' – und Herzpunkte, wenn ihr beide dabei wart' : ''}.`)
    : hero(`${WEEKDAYS[wd]} · Tag ${s.day}`, (S.festOf(s.day) || S.softFestOf(s.day)) ? `🎉 ${FESTS[(S.festOf(s.day) || S.softFestOf(s.day))]?.name || 'Festtag'}` : '☀️ Ein ruhiger Tag', (S.festOf(s.day) || S.softFestOf(s.day)) ? 'Heute gehört der Tag dem Fest – schaut im Handy unter Feste & Spaß ➜ Feste.' : 'Heute steht nichts Besonderes an. Zeit für alles, was liegen geblieben ist.');
  if (Ev) h += (Ev[7] ? '' : bar(P.n, P.max)) + `<div class="pattools">${paid ? '<span class="lv">✓ Belohnung abgeholt</span>' : btn(`🪙 Belohnung abholen (${fmt(Ev[6])})`, { t: 'event20', op: 'claim' }, 'pink', !done)}</div>`;
  h += extra;
  const left = D?.day === s.day ? D.list.filter((_, i) => !D.got[i]).length : 0;
  h += row('📦', 'Treibgut am Strand', left ? `Heute liegen noch ${left} Kiste${left === 1 ? '' : 'n'} am Strand – einfach antippen.` : 'Für heute ist alles eingesammelt. Morgen früh spült das Meer Neues an.');
  if (wd !== 0 && s.turnip?.p) { const p = S.turnipPrice(s), R = E.rumor(s); h += row('🍠', `Rübenkurs: ${p} Taler <span class="lv">Einkauf ${s.turnip.buy}</span>`, R ? `${esc(R.who)}: „${esc(R.text)}“` : ''); }
  h += '<h3>🗓️ Die nächsten Tage</h3>';
  for (let d = s.day + (Ev || E.WEEKLY[wd] ? 0 : 1), n = 0; n < 5; d++, n++) {
    const e = E.eventOf(d), w = E.WEEKLY[weekday(d)], f = S.festOf(d) || S.softFestOf(d), parts = [f ? `🎉 ${FESTS[f]?.name || 'Fest'}` : e ? `${e[1]} ${e[2]}` : '', w || ''].filter(Boolean);
    h += row(d === s.day ? '👉' : '🗓️', `${d === s.day ? 'Heute' : d === s.day + 1 ? 'Morgen' : WEEKDAYS[weekday(d)]} <span class="lv">Tag ${d}</span>`, parts.join(' · ') || 'nichts Besonderes');
  }
  return h;
}

export const PANELS_20 = { heute20: heute };
export const TITLES_20 = { heute20: '🎪 Heute' };
export const KIND_20 = { love: ['heute20'] };
export const sig20 = (s, g, open) => (open === 'heute20' ? [s.t20, s.day, s.money, E.progress(s), S.turnipPrice(s), Math.floor((6 + s.dayTime * 18))] : open === 'turnip' ? [s.t20?.rec, s.t20?.loyal] : open === 'phone' ? [E.eventDone(s) && !E.eventPaid(s)] : 0);
// Handy: das Pünktchen zeigt, dass eine Belohnung wartet
export const apps20 = s => [['heute20', '🎪', 'Heute', '#ffd9a8', E.eventDone(s) && !E.eventPaid(s) ? '!' : 0]];
