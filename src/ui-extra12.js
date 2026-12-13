// Fenster für Inselleben 16 „Wohlfühlzeit“: die Handy-App 🌿 Wohlfühlzeit (Sparschwein, Tombola, Haustier-Tour, Rekordbuch,
// Rückblick) und das Eis-Fenster am Eiswagen. Alle Knöpfe schicken fertige Aktionen – eigenen Client-Code braucht es nicht.
import { ITEMS, FISH, SEASONS, NPC_DATA, NPC_IDS, WEEKDAYS, weekday } from './data.js';
import * as E from './extras16.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const bar = (v, max) => `<div class="bar big"><i style="width:${Math.min(100, Math.round(v / max * 100))}%"></i><span>${fmt(v)} / ${fmt(max)}</span></div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const money = n => `<span class="money">🪙 ${fmt(n)}</span>`;
const myKey = g => g.players?.[g.me]?.key || 'host';
const hourOf = s => 6 + s.dayTime * 18;

function spar(s) {
  const P = s.w16?.spar;
  if (!P) {
    let h = hero('🐷 Sparschwein', 'Worauf wollt ihr sparen?', 'Sucht euch ein Ziel und einen Betrag aus. Was ihr hineinwerft, ist sicher verwahrt – und wenn das Ziel erreicht ist, kommt alles zurück in die Inselkasse, plus Zinsen von Rosi (5 %, höchstens 5.000 Taler).');
    for (const [id, icon, name] of E.SPAR_GOALS) h += `<h3>${icon} ${name}</h3><div class="pattools">${E.SPAR_SUMS.map(n => btn(fmt(n), { t: 'spar16', op: 'set', goal: id, sum: n }, 'white')).join('')}</div>`; // Knöpfe brechen am Handy um
    return h + (s.w16?.spared ? `<div class="note">🎉 Schon ${s.w16.spared} Sparziel${s.w16.spared === 1 ? '' : 'e'} geschafft!</div>` : '');
  }
  const G2 = E.SPAR_GOALS.find(g => g[0] === P.goal), left = P.sum - P.amt;
  return hero('🐷 Euer Sparziel', `${G2[1]} ${G2[2]}`, `Noch ${fmt(left)} Taler, dann ist es geschafft – und Rosi legt ${fmt(E.sparBonus(P.sum))} Taler Zinsen obendrauf.`)
    + bar(P.amt, P.sum)
    + row('🪙', 'Einzahlen', `In der Inselkasse: ${fmt(s.money)} Taler`)
    + `<div class="pattools">${[1000, 10000].map(n => btn('+' + fmt(n), { t: 'spar16', op: 'in', n }, 'pink', s.money < n)).join('')}${btn('Alles', { t: 'spar16', op: 'in', n: 'all' }, 'pink', s.money < 1)}</div>`
    + row('🔨', 'Schwein leeren', 'Alles zurück in die Inselkasse – aber ohne Zinsen', btn('Leeren', { t: 'spar16', op: 'break' }, 'white'));
}
function tombola(s, g) {
  const me = myKey(g), n = E.loseOf(s, me), T = s.w16?.tomb || {}, all = Object.values(T.lose || {}).reduce((a, b) => a + b, 0), days = (E.DRAW_DAY - weekday(s.day) + 7) % 7 || 7;
  let h = hero('🎟️ Tombola', `Ziehung am ${WEEKDAYS[E.DRAW_DAY]}morgen`, `Jedes Los gewinnt – vom Trostpreis bis zum Hauptgewinn von ${fmt(25000)} Talern. Höchstens ${E.LOS_MAX} Lose für jede:n bis zur nächsten Ziehung (in ${days === 1 ? 'einem Tag' : days + ' Tagen'}).`);
  h += row('🎟️', `Deine Lose: ${n} von ${E.LOS_MAX}`, `Im Lostopf der Insel: ${all} Los${all === 1 ? '' : 'e'}`, btn(`Los kaufen · 🪙 ${E.LOS_PRICE}`, { t: 'tombola16', op: 'buy' }, 'pink', n >= E.LOS_MAX || s.money < E.LOS_PRICE));
  if (T.last) h += `<div class="note">Letzte Ziehung (Tag ${T.last.day}): ${T.last.n} Los${T.last.n === 1 ? '' : 'e'}, zusammen ${fmt(T.last.sum)} Taler gewonnen – bester Gewinn ${fmt(T.last.best)} Taler.</div>`;
  return h;
}
function tour(s, g) {
  const me = myKey(g), pet = g.players?.[g.me]?.look?.pet, P = E.PETS16[pet], T = E.tourOf(s, me);
  let h = hero('🐾 Entdeckungstour', P ? `${P[0]} ${P[1]}` : 'Noch kein Haustier', P ? `Einmal am Tag kannst du dein Haustier auf Tour schicken. Nach ${E.TOUR_HOURS} Stunden ist es zurück und bringt dir mit, was es gefunden hat – je nach Jahreszeit etwas anderes.` : 'Such dir ein Haustier aus (⚙️ ➜ Aussehen ➜ Haustier), dann kann es für dich auf Entdeckungstour gehen.');
  if (!P) return h;
  if (T && !T.got && !E.tourBack(s, T)) {
    const left = Math.max(0, T.h0 + E.TOUR_HOURS - hourOf(s));
    return h + row(P[0], 'Unterwegs …', `Noch etwa ${left < 1 ? Math.max(1, Math.round(left * 60)) + ' Minuten' : left.toFixed(1).replace('.', ',') + ' Stunden'}`);
  }
  if (E.tourBack(s, T)) return h + row(P[0], 'Wieder da!', 'Es wedelt aufgeregt – was hat es wohl gefunden?', btn('Begrüßen 💕', { t: 'tour16', op: 'home' }));
  const done = T && T.day === s.day, late = hourOf(s) > 24 - E.TOUR_HOURS;
  return h + row(P[0], done ? `Heute mitgebracht: ${ITEMS[T.got]?.icon || ''} ${esc(ITEMS[T.got]?.name || '')}` : late ? 'Schon ganz müde' : 'Bereit für ein Abenteuer', done ? 'Morgen geht es wieder los.' : late ? 'Heute ist es zu spät für eine Tour – morgen früh geht es los.' : 'Los geht es am besten gleich morgens.', btn('Auf Tour schicken', { t: 'tour16', op: 'go', pet }, 'pink', done || late));
}
function rekord(s) {
  const R = s.w16?.rec || {}, list = FISH.filter(f => ITEMS[f[0]]?.cat === 'fish'), n = list.filter(f => R[f[0]]).length;
  return hero('🏆 Rekordbuch der Angler', `${n} von ${list.length} Fischarten`, 'Jeder Fisch hat eine Länge. Der längste jeder Art steht hier – mit dem Namen der Anglerin oder des Anglers.')
    + list.map(f => (R[f[0]] ? row(itemIcon(f[0]), `${esc(f[1])} · ${R[f[0]].cm} cm`, `${esc(R[f[0]].by)} · Tag ${R[f[0]].day}`) : row('❔', '???', 'Noch nicht gefangen'))).join('');
}
function rueck(s) {
  const L = (s.w16?.recap?.list || []).slice().reverse();
  let h = hero('📖 Rückblick', 'Eure Jahreszeiten auf der Insel', 'Am ersten Morgen jeder neuen Jahreszeit schreibt Rosi auf, was ihr in der letzten alles erlebt habt.');
  if (!L.length) return h + '<div class="note">Der erste Rückblick kommt, wenn die laufende Jahreszeit zu Ende ist.</div>';
  for (const e of L) h += `<h3>${SEASONS[e.sea][1]} ${SEASONS[e.sea][0]} (bis Tag ${e.day})</h3>` + E.RECAP_KEYS.filter(([k]) => e.n[k]).map(([k, ic, t]) => row(ic, `${fmt(e.n[k])} ${t}`, '')).join('');
  return h;
}
const w16 = (s, g, tab) => (tab === 'tombola' ? tombola(s, g) : tab === 'tour' ? tour(s, g) : tab === 'rekord' ? rekord(s) : tab === 'rueck' ? rueck(s) : spar(s));

function eis16(s, g, tab) {
  const made = s.w16?.eis || {}, today = E.iceOfDay(s.day);
  if (tab === 'buch') {
    const n = Object.keys(made).length;
    return hero('📖 Sortenbuch', `${n} von ${E.ICES.length} Sorten`, `Sechs Sorten bringen ${fmt(2500)} Taler, alle zwölf ${fmt(10000)} Taler und einen Eintrag ins Fotobuch. Die Nachbarn mögen jedes Eis – und jede:r hat eine Lieblingssorte.`)
      + E.ICES.map(I => (made[I[0]] ? row(itemIcon(E.iceItem(I[0])), esc(I[1]), `Seit Tag ${made[I[0]]} · Lieblingseis von ${NPC_IDS.filter(n => E.iceFav(n) === I[0]).map(n => NPC_DATA[n].name).join(' & ') || '–'}`) : row('❔', '???', 'Noch nicht gemacht'))).join('');
  }
  let h = hero('🍦 Eiswagen', `Sorte des Tages: ${ITEMS[E.iceItem(today)].icon} ${ITEMS[E.iceItem(today)].name}`, 'Aus Obst, Milch und Zucker wird Eis – von der Sorte des Tages gibt es gleich zwei Kugeln. Zum Verschenken, Verkaufen oder einfach so.');
  for (const I of E.ICES) {
    const ok = Object.entries(I[3]).every(([id, n]) => (s.inv[id] || 0) >= n);
    h += row(itemIcon(E.iceItem(I[0])), `${esc(I[1])}${I[0] === today ? ' <span class="lv">Sorte des Tages</span>' : ''}${made[I[0]] ? '' : ' <span class="lv">neu</span>'}`,
      Object.entries(I[3]).map(([id, n]) => `${n}× ${ITEMS[id].icon} ${ITEMS[id].name} (${s.inv[id] || 0})`).join(' · ') + ` · Verkauf ${money(I[4])}`, btn('Machen', { t: 'eis16', id: I[0] }, 'pink', !ok));
  }
  return h;
}

export const PANELS_16 = { w16, eis16 };
export const TITLES_16 = { w16: '🌿 Wohlfühlzeit', eis16: '🍦 Eiswagen' };
export const TABS_16 = { w16: [['spar', '🐷 Sparschwein'], ['tombola', '🎟️ Tombola'], ['tour', '🐾 Haustier'], ['rekord', '🏆 Rekorde'], ['rueck', '📖 Rückblick']], eis16: [['machen', '🍦 Eis machen'], ['buch', '📖 Sortenbuch']] };
export const KIND_16 = { green: ['w16'], love: ['eis16'] };
export const sig16 = (s, g, open) => (PANELS_16[open] ? [s.w16, s.money, s.day, Math.floor(s.dayTime * 72), g.players?.[g.me]?.look?.pet] : open === 'phone' ? [E.tourBack(s, E.tourOf(s, myKey(g)))] : 0);
// Handy: eine App für alles; das Pünktchen zeigt, dass das Haustier zurück ist
export const apps16 = (s, g) => [['w16', '🌿', 'Wohlfühlzeit', '#d9f2e0', E.tourBack(s, E.tourOf(s, myKey(g))) ? 1 : 0]];
