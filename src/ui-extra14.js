// Fenster für Inselleben 19 „Neue Ufer“: die Handy-App 💰 Einnahmen (Pension, Betriebe, Sonnenhang) – dieselben Ansichten
// öffnen sich auch vor Ort (Rezeption, Betrieb, Schuppen, Marktwagen). Dazu die Seekarten bei Käpt'n Flossi.
import { ITEMS } from './data.js';
import * as S from './state.js';
import * as E from './extras19.js';
import { XROOMS } from './features/home2.js';
import { AREAS } from './areas.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const starsOf = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const goods = box => Object.entries(box || {}).filter(([id, n]) => n > 0 && ITEMS[id]).map(([id, n]) => `${n}× ${ITEMS[id].icon} ${ITEMS[id].name}`).join(' · ');

function pension(s) {
  const U = s.u19 || {}, P = U.pension || { cash: 0, total: 0, nights: 0, book: [] };
  let h = hero('🛎️ Pension', `${fmt(P.cash)} Taler in der Kasse`, `Gästezimmer und Ferienhäuser bringen jeden Morgen Miete – je wohnlicher, desto mehr. Erfüllt ihr den Wunsch des Gastes, zahlt er die Hälfte obendrauf. Ferienhäuser lassen sich in vier Stufen ausbauen – jede bringt deutlich mehr Miete. Bisher: ${fmt(P.nights)} Übernachtungen, ${fmt(P.total)} Taler.`);
  h += `<div class="pattools">${btn(`🪙 Kasse leeren (${fmt(P.cash)})`, { t: 'pension19', op: 'collect' }, 'pink', !(P.cash > 0))}</div>`;
  for (const id of E.LODGES) {
    const R = XROOMS[id];
    if (!E.lodgeOpen(s, id)) {
      h += id === 'guest' ? row(R.icon, R.name, 'Noch nicht gebaut · Handy ➜ Wohnen & Stil ➜ Traumhaus ➜ Zimmer')
        : U.open?.bucht ? row(R.icon, R.name, `Bauplatz in der Sonnenbucht · ${fmt(R.cot)} Taler`, btn(`🪙 ${fmt(R.cot)}`, { t: 'pension19', op: 'build', id }, 'pink', s.money < R.cot)) : row(R.icon, R.name, 'In der Sonnenbucht · Seekarte bei Käpt\'n Flossi am Steg');
      continue;
    }
    const p = E.comfort(s, id), W = E.wishOf(s, id), ok = E.wishOk(s, id), up = E.cotUp(s, id), N = id === 'guest' ? null : E.COT_UP[up]; // N: nächste Ausbaustufe (nur Ferienhäuser)
    const upB = N ? btn(`${N[1]} ${N[0]} · 🪙 ${fmt(N[2])}${(s.level | 0) < N[4] ? ` · ab Level ${N[4]}` : ''}`, { t: 'pension19', op: 'up', id }, 'white', s.money < N[2] || (s.level | 0) < N[4]) : '';
    const upT = up ? ` · ${E.COT_UP[up - 1][1]} ${E.COT_UP[up - 1][0]} (Miete ×${String(E.COT_UP[up - 1][3]).replace('.', ',')})` : '';
    h += p === null ? row(R.icon, R.name, '🛏️ Kein Bett – ohne Bett kommt kein Gast' + upT, upB)
      : row(R.icon, `${R.name} <span class="lv">${starsOf(E.stars(p))}</span>`, `${fmt(E.rentAt(s, id, p, ok))} Taler je Nacht${upT} · Wunsch: ${W[1]} ${W[2]} ${ok ? '✓ erfüllt (+50 %)' : `– ${W[3]}`}${N ? `<br>Ausbauen: ${N[5]} ➜ Miete ×${String(N[3]).replace('.', ',')}` : ''}`, upB);
  }
  if (P.book.length) h += '<h3>📖 Gästebuch</h3>' + P.book.map(e => row(XROOMS[e.id]?.icon || '🛎️', `${esc(e.who)} <span class="lv">${starsOf(e.stars)}</span>`, `Tag ${e.day} · ${XROOMS[e.id]?.name || ''} · ${fmt(e.rent)} Taler${e.wish ? ' · Wunsch erfüllt 💕' : ''}`)).join('');
  return h;
}
function betriebe(s) {
  let h = hero('🏭 Betriebe', 'Liefern jeden Tag von allein', 'In jedem Gebiet könnt ihr einen Betrieb bauen und bis Stufe 5 ausbauen – ab Stufe 4 liefert er sogar etwas Besonderes dazu. Was er herstellt, wartet bis zu drei Tage in der Kiste – abholen oder gleich verkaufen, auch von unterwegs.');
  for (const [id, B] of Object.entries(E.BETRIEBE)) {
    const A = AREAS[id], lv = E.betrLv(s, id), W = s.u19?.betr?.[id], next = E.BETRIEB_COST[lv], mats = E.BETRIEB_MATS[lv];
    if (!s.areas?.[id]) { h += row(B.icon, B.name, `${A.icon} ${A.name} ist noch nicht freigeschaltet (Rathaus)`); continue; }
    const out = lvl => goods(B.out[lvl - 1]), need = mats ? Object.entries(mats).map(([k, n]) => `${n}× ${ITEMS[k].icon} (${s.inv[k] || 0})`).join(' ') : '';
    const can = mats && s.money >= next && Object.entries(mats).every(([k, n]) => (s.inv[k] || 0) >= n), box = goods(W?.box);
    h += row(B.icon, `${B.name}${lv ? ` <span class="lv">Stufe ${lv}</span>` : ''}`, (lv ? `${A.icon} ${A.name} · täglich ${out(lv)}` : `${A.icon} ${A.name} · liefert täglich ${out(1)}`) + ` · heute dort: ${E.areaToday(id, s.day)}`);
    h += `<div class="pattools">${lv ? btn(`📦 Abholen${box ? '' : ' (leer)'}`, { t: 'betrieb19', id, op: 'take' }, 'pink', !box) + btn('🪙 Verkaufen', { t: 'betrieb19', id, op: 'sell' }, 'white', !box) : ''}${mats ? btn(`${lv ? '⬆️ Ausbauen' : '🔨 Bauen'} · 🪙 ${fmt(next)} · ${need}`, { t: 'betrieb19', id, op: 'build' }, 'white', !can) : '<span class="lv">größte Stufe</span>'}</div>`;
    if (lv >= E.AUTO_LV) {
      const a = W?.auto || '', seg = (v, l) => btn(l, { t: 'betrieb19', id, op: 'auto', v }, a === v ? 'pink' : 'white', a === v);
      h += `<div class="pattools"><span class="lv">🚚 Lieferdienst</span>${seg('', '✋ Selbst abholen')}${seg('box', '🧰 In die Lagerkiste')}${seg('sell', '🪙 Gleich verkaufen')}</div>`;
      if (W?.last?.day === s.day) h += `<div class="note">🚚 Heute früh: ${W.last.sold != null ? `für ${fmt(W.last.sold)} Taler verkauft` : `${W.last.boxed} Sachen in die Lagerkiste gebracht${box ? ' – der Rest passte nicht mehr hinein' : ''}`}</div>`;
    } else if (lv) h += `<div class="note">🚚 Ab Stufe ${E.AUTO_LV}: Lieferdienst bringt alles jeden Morgen in die Lagerkiste oder verkauft es.</div>`;
    if (box) h += `<div class="note">In der Kiste: ${box}</div>`;
  }
  return h;
}
function hang(s) {
  const U = s.u19 || {}, H = U.hang || { pick: {}, crate: {} };
  if (!U.open?.hang) return hero('🍎 Sonnenhang', 'Noch nicht entdeckt', `${E.PLACES.hang.desc} Die Seekarte gibt es bei Käpt'n Flossi am Steg (${fmt(E.PLACES.hang.price)} Taler, ab Insel-Level ${E.PLACES.hang.lvl}).`);
  const picked = E.TREES.filter((_, i) => H.pick[i] === s.day).length, crate = goods(H.crate), W = E.wanted(s.day), left = E.hugoLeft(s);
  let h = hero('🍎 Sonnenhang', `${picked} von ${E.TREES.length} Bäumen heute abgeerntet`, `Jeder Baum trägt jeden Tag ${E.PICK_N} Früchte. Was hängen bleibt, pflückt der Erntehelfer am nächsten Morgen in die Kiste (eine Frucht je Baum).`);
  h += row('🧺', 'Kiste des Erntehelfers', crate || 'leer', btn('Abholen', { t: 'hang19', op: 'take' }, 'pink', !crate));
  h += `<h3>🛒 Hugos Ankauf</h3><div class="note">Heute gesucht: <b>${W.map(w => w[1]).join('</b> und <b>')}</b> – dafür zahlt Hugo 40 % mehr. Heute nimmt er noch ${left} Stück.</div>`;
  const mine = Object.entries(s.inv || {}).filter(([id, n]) => n > 0 && ITEMS[id] && !ITEMS[id].turnip && W.some(w => w[0] === ITEMS[id].cat) && S.price(s, id) > 0).sort((a, b) => E.hugoPrice(s, b[0]) - E.hugoPrice(s, a[0]));
  h += mine.length ? mine.map(([id, n]) => row(itemIcon(id), `${ITEMS[id].name} <span class="lv">${n}×</span>`, `🪙 ${fmt(E.hugoPrice(s, id))} statt ${fmt(S.price(s, id))}`, btn('1×', { t: 'hang19', op: 'sell', id, n: 1 }, 'white', left < 1) + btn('Alle', { t: 'hang19', op: 'sell', id, n: 'all' }, 'pink', left < 1))).join('') : '<div class="note">Gerade nichts Passendes in der Tasche.</div>';
  return h;
}
// bei Käpt'n Flossi: Seekarten kaufen bzw. hinfahren
export function boat19(s) {
  let h = '<h3>🗺️ Neue Ufer</h3>';
  for (const [id, P] of Object.entries(E.PLACES)) {
    h += E.open19(s, id) ? row(P.icon, P.name, P.desc, `<button class="btn small pink" data-act='${JSON.stringify({ ui: 'go19', to: id })}'>⛵ Hinfahren</button>`)
      : row(P.icon, `${P.name} 🔒`, `${P.desc} Seekarte: ${fmt(P.price)} Taler · ab Insel-Level ${P.lvl}`, btn(`🪙 ${fmt(P.price)}`, { t: 'ufer19', op: 'open', id }, 'pink', s.money < P.price || s.level < P.lvl));
  }
  return h;
}

const geld19 = (s, g, tab) => (tab === 'betriebe' ? betriebe(s) : tab === 'hang' ? hang(s) : pension(s));
export const PANELS_19 = { geld19, pension19: pension, betrieb19: betriebe, hang19: hang };
export const TITLES_19 = { geld19: '💰 Einnahmen', pension19: '🛎️ Pension', betrieb19: '🏭 Betriebe', hang19: '🍎 Sonnenhang' };
export const TABS_19 = { geld19: [['pension', '🛎️ Pension'], ['betriebe', '🏭 Betriebe'], ['hang', '🍎 Sonnenhang']] };
export const KIND_19 = { green: ['geld19', 'pension19', 'betrieb19', 'hang19'] };
const rooms = s => E.LODGES.map(id => { const h = s.xrooms?.[id]; return h ? [h.lv, h.win, h.cur, h.light, JSON.stringify([h.items, h.rugs, h.walls, h.tops]).length] : 0; });
export const sig19 = (s, g, open) => (PANELS_19[open] ? [s.u19, s.money, s.day, s.level, s.areas, rooms(s), open === 'hang19' || open === 'geld19' || open === 'betrieb19' ? s.inv : 0] : open === 'boat' ? [s.u19?.open, s.money, s.level] : 0);
// Handy: das Pünktchen zeigt, dass Miete in der Kasse liegt
export const apps19 = s => [['geld19', '💰', 'Einnahmen', '#ffe9a8', s.u19?.pension?.cash > 0 ? '!' : 0]];
