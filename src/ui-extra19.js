// Fenster für Inselleben 28 „Wohnzauber“: 🎨 Wohnstudio (Handy ➜ Wohnen & Stil, und im Möbelhaus).
import { NPC_DATA } from './data.js';
import { FURNITURE, WALLS, FLOORS } from './furni-data.js';
import { buyPrice } from './newleaf.js';
import * as E from './extras28.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('de-DE');
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false, ask = '') => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}'${ask ? ` data-confirm="${esc(ask)}"` : ''} ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '', cls = '') => `<div class="row${cls ? ' ' + cls : ''}"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;
const who = id => `${NPC_DATA[id]?.icon || '🙂'} ${NPC_DATA[id]?.name || id}`;
const stars = n => '⭐'.repeat(n) + '☆'.repeat(Math.max(0, 5 - n));

function studio28(s) {
  let h = hero('🦫 Biber Bruno · Möbelhaus', '🎨 Wohnstudio', 'Hinter meinem Laden ist Platz für eure Ideen! Die Nachbarn wünschen sich Zimmer – ihr dürft mit <b>allen</b> Möbeln aus meinem Katalog einrichten, ohne etwas zu kaufen. Zu zweit macht es doppelt Spaß.');
  if (!E.studioOpen(s)) return h + `<div class="note">🔒 Das Wohnstudio öffnet ab Level ${E.STUDIO_LVL}.</div>`;
  const U = s.u28 || {}, today = U.day === s.day, jobs = E.jobsToday(s), R = E.studioRoom(s), cur = U.cur && E.TH28[U.cur];
  const filled = Object.values(R.items).length + Object.values(R.rugs).length + Object.values(R.walls).length + Object.values(R.tops).length;
  if (cur) {
    const r = E.rate(s, U.cur);
    h += `<h3>${cur.icon} Gerade dran: ${cur.name}</h3>` + row(NPC_DATA[E.clientOf(s.day, U.cur)]?.icon || '🙂', `Für ${who(E.clientOf(s.day, U.cur))}`, `„${esc(cur.wish)}“`);
    h += r.reqs.map(q => row(q.ok ? '✅' : '▫️', q.label, `${Math.min(q.have, q.n)} von ${q.n}`)).join('')
      + row(r.full ? '✅' : '▫️', `Mindestens ${r.min} Stücke im Zimmer`, `gerade ${r.total}`)
      + row(r.style ? '✅' : '▫️', 'Stil', 'Vier Stücke einer Serie – oder eigene Tapete bzw. eigener Boden');
    h += `<div class="note">Bewertung jetzt: <b>${stars(r.stars)}</b> · ${fmt(r.stars * (300 + 30 * Math.min(50, s.level | 0)))} Taler und ${r.stars} Designpunkte</div>`;
    h += `<div class="chips">${btn('🚪 Ins Wohnstudio', { ui: 'go28' })} ${btn('✅ Abgeben', { t: 'studio28', op: 'done' }, 'pink', !r.stars || r.total < 3)} ${btn('🧹 Leer räumen', { t: 'studio28', op: 'clear' }, 'white', !filled, 'Alles aus dem Studio wegräumen?')}</div>`;
  } else h += `<div class="note">💡 Auftrag annehmen ➜ ins Wohnstudio ➜ 🔨 Baumodus: unter „⭐ Passend“ steht, was zum Wunsch passt. Fertig? Hier abgeben.</div>`;

  h += '<h3>📋 Aufträge heute</h3>' + jobs.map(th => {
    const T = E.TH28[th], c = E.clientOf(s.day, th), got = today && U.done?.[th];
    const sub = `${who(c)}: „${esc(T.wish)}“<br>${T.req.map(q => chip(E.reqLabel(q))).join(' ')} ${chip(`ab ${T.min} Stücke`)}`;
    const right = got ? `<span class="lv">${'⭐'.repeat(got)}</span>` : U.cur === th ? '<span class="lv">läuft</span>' : btn('Annehmen', { t: 'studio28', op: 'take', th }, 'pink', false, filled ? 'Das Studio wird dafür leer geräumt. Neuen Auftrag annehmen?' : '');
    return row(T.icon, T.name, sub, right, got ? 'done' : '');
  }).join('') + '<div class="note">Morgen wünschen sich andere Nachbarn etwas Neues.</div>';

  h += '<h3>🖌️ Tapete & Boden im Studio</h3>';
  const sw = (kind, list) => `<div class="swatches">${list.map(([id, l, c]) => `<button title="${esc(l)}" style="background:${c}" class="${R[kind] === id ? 'on' : ''}" data-act='${JSON.stringify({ t: 'studio28', op: 'style', kind, id })}'></button>`).join('')}</div>`;
  h += '<small>Tapete</small>' + sw('wall', WALLS) + '<small>Boden</small>' + sw('floor', FLOORS) + '<div class="note">Im Studio kostet nichts etwas – lackieren geht im Baumodus auch ohne Farbpinsel.</div>';

  const buy = [...Object.values(R.items), ...Object.values(R.rugs), ...Object.values(R.walls), ...Object.values(R.tops)].map(o => o?.k).filter(id => E.inCatalog(s, id));
  if (buy.length) {
    const cost = buy.reduce((t, id) => t + buyPrice(s, FURNITURE[id].buy), 0), uniq = [...new Set(buy)];
    h += '<h3>🛒 Gefällt euch? Nachkaufen</h3>' + uniq.slice(0, 12).map(id => row(itemIcon(id), FURNITURE[id].name, `${fmt(buyPrice(s, FURNITURE[id].buy))} Taler${buy.filter(k => k === id).length > 1 ? ` · ${buy.filter(k => k === id).length}× im Studio` : ''}`, btn('Kaufen', { t: 'buy', id, n: 1 }, 'white', s.money < buyPrice(s, FURNITURE[id].buy)))).join('')
      + (uniq.length > 12 ? `<div class="note">… und ${uniq.length - 12} weitere</div>` : '')
      + `<div class="chips">${btn(`🛒 Alles kaufen · ${fmt(cost)} Taler`, { t: 'studio28', op: 'buyall' }, 'pink', s.money < cost, `${buy.length} Möbel für ${fmt(cost)} Taler kaufen? Sie kommen in deine Tasche.`)}</div>`;
  }

  const pts = U.pts | 0, next = E.REWARDS28.find(([p]) => pts < p);
  h += `<h3>✨ Designer-Kollektion · ${pts} Designpunkte</h3>` + (next ? `<div class="bar big"><i style="width:${Math.min(100, Math.round(pts / next[0] * 100))}%"></i><span>${pts} / ${next[0]}</span></div>` : '<div class="note">🌟 Alles freigeschaltet – ihr seid echte Wohn-Profis!</div>');
  h += E.REWARDS28.map(([p, id]) => row(itemIcon(id), FURNITURE[id].name, pts >= p ? 'Kam mit der Post ✓' : `ab ${p} Designpunkten`, pts >= p ? '<span class="lv">✓</span>' : '<span class="lv">🔒</span>', pts >= p ? 'done' : 'locked')).join('');

  if (U.log?.length) h += '<h3>📁 Eure Mappe</h3>' + U.log.slice(0, 8).map(e => row(E.TH28[e.th].icon, E.TH28[e.th].name, `Tag ${e.day} · für ${who(e.who)}`, `<span class="lv">${'⭐'.repeat(e.stars)}</span>`)).join('') + `<div class="note">${U.n} Zimmer eingerichtet.</div>`;
  return h;
}

export const PANELS_28 = { studio28 };
export const TITLES_28 = { studio28: '🎨 Wohnstudio' };
export const KIND_28 = { green: ['studio28'] };
export const sig28 = (s, g, open) => (open === 'studio28' ? [s.u28, s.level, s.money, s.day] : 0);
export const apps28 = s => (E.studioOpen(s) ? [['studio28', '🎨', 'Wohnstudio', '#ffd6e8', s.u28?.n ? 0 : '!']] : []); // der Punkt lockt nur bis zum ersten Auftrag
