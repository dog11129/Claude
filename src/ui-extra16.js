// Fenster für Inselleben 21 „Aufstieg“: Handy-App ⭐ Levelweg (was jedes Level bringt, Levelgeschenke) und die Läden
// der Neuen Gasse: Möbelhaus Hobelspan, Schmiede Funkenflug, Kuriositäten Glitzerstein. Jeder Laden zeigt seine Stufe
// und was die nächste bringt.
import { ITEMS, FUNDE, UPGRADES, needXp, MAX_LEVEL } from './data.js';
import { FURNITURE } from './furni-data.js';
import { buyPrice, shopOpen, shopHours } from './newleaf.js';
import * as S from './state.js';
import * as E from './extras21.js';
import * as M from './extras27.js';
import { itemIcon } from './icons.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '', locked = false) => `<div class="row${locked ? ' locked' : ''}"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;
const pcard = (icon, name, info, buttons, o = {}) => `<div class="pcard${o.locked ? ' locked' : ''}${o.have ? ' owned' : ''}">${o.have ? `<span class="pc-have">${o.have}×</span>` : ''}<div class="pc-ic">${icon}</div><b class="pc-name">${name}</b>${o.locked ? `<span class="lv">🔒 ab Level ${o.lvl}</span>` : ''}<div class="pc-info">${info}</div><div class="pc-bt">${buttons}</div></div>`;
const grid = cards => `<div class="pgrid">${cards.join('')}</div>`;
const bar = (v, max) => `<div class="bar big"><i style="width:${Math.min(100, Math.round(v / max * 100))}%"></i><span>${fmt(v)} / ${fmt(max)}</span></div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const hrs = ([a, b]) => `${a}–${b} Uhr`;
const closed = (s, id) => `<div class="note">🔒 Gerade geschlossen. Öffnungszeiten: <b>${hrs(shopHours(s, id))}</b></div>`;
const pips = (l, max) => `<span class="pips">${'●'.repeat(l)}${'○'.repeat(Math.max(0, max - l))}</span>`;

// Kopf eines Ladens: Stufe, was die nächste Stufe bringt
function shopHead(s, id, text, next) {
  const B = E.SHOPS21[id], t = E.tierOf(s, id);
  let h = hero(B.who, `${B.name} · ${E.TIER_NAME[t]}`, text);
  h += t < E.TIER_MAX ? `<div class="note">⬆️ <b>${E.TIER_NAME[t + 1]}</b> ab Level ${E.tierLvl(id, t + 1)}: ${next[t] || 'der Laden öffnet'}</div>` : '<div class="note">🌟 Höchste Stufe – mehr gibt es nirgends.</div>';
  return h;
}
const furnCard = (s, id, tierLvl) => {
  const f = FURNITURE[id], locked = (s.level | 0) < tierLvl, have = s.inv[id] || 0, p = buyPrice(s, f.buy);
  const info = chip(`${f.w}×${f.d}`) + (f.sit ? chip('🪑 Sitzen') : '') + (f.bed ? chip('😴 Schlafen') : '') + (f.glow ? chip('✨ Licht') : '') + (f.rug ? chip('🟫 Teppich') : '') + (f.wall ? chip('🖼️ Wand') : '');
  return pcard(itemIcon(id), f.name, info, btn(`🪙 ${fmt(p)}`, { t: 'buy', id, n: 1 }, 'pink', locked || s.money < p), { have, locked, lvl: tierLvl });
};

function moebel(s) {
  let h = shopHead(s, 'moebel', 'Na, ihr zwei? Bei mir gibt es die Serie <b>Kirschblüte</b> – handgemacht, nur hier. Je weiter ihr kommt, desto mehr baue ich euch.',
    [, 'Sofa, Kommode, Regal, Rollbild – und jede Woche ein Stück der Woche', 'Himmelbett, Schrank, Spiegel und ein Kirschbäumchen', 'die neue Serie Sternenglanz: Sofa, Tisch, Lampe, Teppich', 'Sternenglanz-Bett, -Schrank, -Spiegel und -Leuchter']);
  if (!shopOpen(s, 'moebel')) return h + closed(s, 'moebel');
  const T = E.tierOf(s, 'moebel'), ids = Object.keys(FURNITURE).filter(k => FURNITURE[k].rare === 'm21');
  for (let t = 1; t <= E.TIER_MAX; t++) {
    const L = E.tierLvl('moebel', t);
    h += `<h3>${t > 3 ? '✨ Sternenglanz' : '🌸 Kirschblüte'} · ${E.TIER_NAME[t]}${T < t ? ` <span class="lv">ab Level ${L}</span>` : ''}</h3>` + grid(ids.filter(k => FURNITURE[k].lvl === L).map(k => furnCard(s, k, L)));
  }
  const W = E.weeklyPiece(s);
  if (W) {
    const got = s.u21?.week === E.weekOf(s), lock = T < 2;
    h += '<h3>⭐ Stück der Woche</h3>' + row(itemIcon(W), FURNITURE[W].name, lock ? `Ab ${E.TIER_NAME[2]} (Level ${E.tierLvl('moebel', 2)}) bringt Bruno jede Woche ein seltenes Stück mit.` : got ? 'Diese Woche schon gekauft – nächste Woche gibt es etwas anderes.' : 'Gibt es sonst nur als Belohnung im Traumhaus. Nur diese Woche!',
      got ? '<span class="lv">✓</span>' : btn(`🪙 ${fmt(E.WEEKLY_PRICE)}`, { t: 'moebel21', op: 'weekly' }, 'pink', lock || s.money < E.WEEKLY_PRICE), lock);
  }
  h += '<h3>🎨 Wohnstudio</h3>' + row('🎨', 'Hinten im Laden: das Wohnstudio', 'Die Nachbarn wünschen sich Zimmer – ihr richtet mit meinem ganzen Katalog ein, ohne etwas zu kaufen.', `${btn('📋 Aufträge', { ui: 'p:studio28' }, 'white')} ${btn('🚪 Hinein', { ui: 'go28' })}`);
  return h + '<div class="note">💡 Gekauft ➜ im Haus den 🔨 Baumodus öffnen. Vier verschiedene Kirschblüten-Stücke im Haus = Serien-Bonus beim Wohnwert.</div>';
}

function upRow(s, id) {
  const u = UPGRADES[id], i = S.upgradeInfo(s, id);
  const sub = `${pips(i.level, i.max)} Jetzt: ${u.desc(i.level)}` + (i.done ? '' : `<br>➜ ${u.desc(i.level + 1)}`);
  if (i.done) return row(u.icon, u.name, sub, '<span class="lv">MAX</span>');
  const locked = i.req > (s.level | 0), c = i.cost;
  return row(u.icon, u.name + (locked ? ` <span class="lv">ab Level ${i.req}</span>` : ''), sub, btn(`🪙 ${fmt(c)}`, { t: 'upgrade', id, lvl: i.level }, 'pink', locked || s.money < c), locked);
}
function schmiede(s) {
  let h = shopHead(s, 'schmiede', 'Tach! Hier wird geschmiedet, was eure Arbeit leichter macht: Meisterwerkzeuge und mein ganzer Stolz – der Metalldetektor. Jeden Tag liegen auf eurer Insel Schätze vergraben.',
    [, 'Meisteraxt (Level 15) und Meisterschaufel (17)', 'Meisterkescher (19) und die goldenen Werkzeuge (23–27)', 'Goldsucher-Detektor (29) und die ersten Diamantwerkzeuge (33)', 'Diamantschaufel und -kescher (35, 37) und der Sternensucher-Detektor (39)']);
  if (!shopOpen(s, 'schmiede')) return h + closed(s, 'schmiede');
  const own = s.inv.detektor > 0, it = ITEMS.detektor, p = buyPrice(s, it.buy);
  h += '<h3>🧲 Metalldetektor</h3>' + row(itemIcon('detektor'), it.name + (own ? ' <span class="lv">✓ habt ihr</span>' : ''), own ? `In der Leiste wählen und über die Insel laufen: je näher, desto schneller piept es. Wo es glitzert, graben! Heute noch <b>${E.treLeft(s)}</b> von ${E.treN(s)} Schätzen.` : 'Findet jeden Tag vergrabene Schätze: Taler und Fundstücke – je höher euer Level, desto seltenere.',
    own ? '' : btn(`🪙 ${fmt(p)}`, { t: 'buy', id: 'detektor', n: 1 }, 'pink', s.money < p || (s.level | 0) < it.lvl));
  if (own) h += upRow(s, 'detect');
  h += '<h3>🔨 Meisterwerkzeuge</h3>' + ['axe', 'shovel', 'net'].map(id => upRow(s, id)).join('');
  return h + '<div class="note">💡 Die Werkzeuge in eurer Leiste werden einfach besser – für alle auf der Insel.</div>';
}

function kurios(s) {
  const T = E.tierOf(s, 'kurios');
  let h = shopHead(s, 'kurios', `Krah! Glitzer! Bringt mir eure Fundstücke – ich zahle das <b>${String(E.ELLI[T].toFixed(1)).replace('.', ',')}-fache</b> vom Krämerladen. Oder tauscht sie gegen Sammlerstücke, die es nirgends sonst gibt.`,
    [, 'Globus, Meteoriten-Vitrine, Sternenkugel – und bessere Preise', 'Feenspiegel, die Schatztruhe – und noch bessere Preise', 'Mondperlen-Lampe, Krone auf Samtkissen', 'Phönix-Lampe, die Große Sammlervitrine – und die besten Preise']);
  if (!shopOpen(s, 'kurios')) return h + closed(s, 'kurios');
  h += '<h3>✨ Sammlerstücke</h3>' + grid(E.KURIOS.map(([id, need, taler, t]) => {
    const L = E.tierLvl('kurios', t), locked = T < t, ok = Object.entries(need).every(([k, n]) => (s.inv[k] || 0) >= n);
    const info = Object.entries(need).map(([k, n]) => chip(`${ITEMS[k].icon} ${n}× ${(s.inv[k] || 0) >= n ? '✓' : `(${s.inv[k] || 0})`}`, (s.inv[k] || 0) >= n ? 'ok' : '')).join('') + chip(`🪙 ${fmt(taler)}`);
    return pcard(itemIcon(id), FURNITURE[id].name, info, btn('Eintauschen', { t: 'kurios21', op: 'buy', id }, 'pink', locked || !ok || s.money < taler), { have: s.inv[id] || 0, locked, lvl: L });
  }));
  h += '<h3>🪙 Ankauf</h3>';
  for (const [id, , , , lvl] of FUNDE) {
    const n = s.inv[id] || 0, seen = s.u21?.found?.[id];
    h += row(seen ? itemIcon(id) : '❔', seen ? `${ITEMS[id].name}${n ? ` <span class="lv">${n}×</span>` : ''}` : '???', seen ? `Elli zahlt ${fmt(E.elliPrice(s, id))} statt ${fmt(S.price(s, id))} Taler` : `Noch nicht gefunden – taucht ab Level ${lvl} auf`,
      n ? btn('1×', { t: 'kurios21', op: 'sell', id, n: 1 }, 'white') + (n > 1 ? btn(`Alle ${n}`, { t: 'kurios21', op: 'sell', id, n }, 'pink') : '') : '');
  }
  return h;
}

// ⭐ Levelweg: oben das nächste Ziel, dann jedes Level mit allem, was es bringt
function levelweg(s) {
  const L = s.level | 0, max = L >= MAX_LEVEL, ready = E.giftsReady(s), T = M.titleOf(L);
  let h = hero(`Insel-Level ${L} · ${T[1]} ${T[2]}`, max ? `🌟 ${M.stars(s)} Meistersterne · noch ${fmt(needXp(L) - s.xp)} Erfahrung bis zum nächsten` : `Noch ${fmt(needXp(L) - s.xp)} Erfahrung bis Level ${L + 1}`,
    max ? `Alles erreicht! Jetzt bringt jede ${fmt(needXp(L))} Erfahrung einen Meisterstern mit ${fmt(M.STAR_MONEY)} Talern und einem Fundstück.`
      : 'Erfahrung gibt es für fast alles: ernten, angeln, fangen, kochen, Aufträge, Schätze. Jedes Level öffnet Neues und legt einen dauerhaften Bonus obendrauf.');
  h += bar(s.xp, needXp(L));
  if (L > 1) h += `<div class="note">🎉 Neu mit Level ${L}: ${S.unlocksAt(L).map(esc).join(' · ')}</div>`;
  if (ready.length > 1) h += row('🎁', `${ready.length} Levelgeschenke warten`, `${ready.length} Möbelstücke und ${fmt(ready.reduce((a, l) => a + E.GIFTS[l][1], 0))} Taler`, btn('Alle abholen', { t: 'lvl21', all: 1 }, 'pink'));
  const box = M.boxReady(s), luck = L >= M.LUCK_LVL;
  h += row('🎁', 'Tägliche Levelkiste', L < M.BOX_LVL ? `Ab Level ${M.BOX_LVL}: jeden Tag Taler (und ab Level ${M.LUCK_LVL} ein Fundstück)` : box ? `Heute drin: ${fmt(M.boxMoney(s))} Taler${luck ? ' und ein Fundstück' : ''}` : 'Schon geöffnet – morgen ist sie wieder voll',
    L >= M.BOX_LVL ? btn('Öffnen', { t: 'lvbox27' }, 'pink', !box) : '', L < M.BOX_LVL);
  for (const l of ready) { const [id, m] = E.GIFTS[l]; h += row(itemIcon(id), `🎁 Levelgeschenk für Level ${l}`, `${FURNITURE[id].name} und ${fmt(m)} Taler`, btn('Abholen', { t: 'lvl21', l }, 'pink')); }
  h += '<h3>💪 Dauerhafte Boni</h3>';
  for (const [k, [ic, txt]] of Object.entries(M.BONI)) {
    const now = M.lvB(s, k), next = Array.from({ length: MAX_LEVEL - L }, (_, i) => L + 1 + i).find(l => M.bonusAt(l) === k);
    h += row(ic, `+${now} % ${txt}`, next ? `Level ${next}: +${M.lvBAt(next, k)} % · bis Level ${MAX_LEVEL}: +${M.lvBAt(MAX_LEVEL, k)} %` : 'Ganz ausgebaut', '', !now);
  }
  h += '<h3>🌟 Besondere Freischaltungen</h3>';
  for (const [l, ic, name, txt] of M.SPECIAL) h += row(l <= L ? '✅' : ic, `${ic} ${name} <span class="lv">Level ${l}</span>`, esc(txt), '', l > L);
  h += `<div class="note">Titel: ${M.TITLES.map(([l, ic, n]) => `${l <= L ? '' : '🔒'}${ic} ${n} (${l})`).join(' · ')}</div>`;
  h += '<h3>🗺️ Euer Weg</h3>';
  const way = l => { const g = E.GIFTS[l], got = s.u21?.gifts?.[l]; return row(l <= L ? '✅' : l === L + 1 ? '👉' : '🔒', `Level ${l}${g ? ` <span class="lv">🎁${got ? ' ✓' : ''}</span>` : ''}`, S.unlocksAt(l).map(esc).join(' · '), '', l > L + 1); };
  for (let l = L + 1; l <= MAX_LEVEL; l++) h += way(l);
  if (L > 1) h += `<details class="tip"><summary>✅ Schon erreicht: Level 2–${L}</summary>${Array.from({ length: L - 1 }, (_, i) => way(L - i)).join('')}</details>`;
  return h;
}

export const PANELS_21 = { level21: levelweg, moebel21: moebel, schmiede21: schmiede, kurios21: kurios };
export const TITLES_21 = { level21: '⭐ Levelweg', moebel21: '🦫 Möbelhaus Hobelspan', schmiede21: '🦡 Schmiede Funkenflug', kurios21: '🐦 Kuriositäten Glitzerstein' };
export const KIND_21 = { lilac: ['level21', 'kurios21'], green: ['moebel21', 'schmiede21'] };
export const sig21 = (s, g, open) => (PANELS_21[open] ? [s.u21, s.u27?.box, s.u27?.stars, s.xp, s.level, s.day, Math.floor(s.dayTime * 18)] : open === 'phone' ? [E.giftsReady(s).length, M.boxReady(s)] : 0);
// Handy: das Pünktchen zeigt ein wartendes Levelgeschenk
export const apps21 = s => [['level21', '⭐', 'Levelweg', '#ffe39a', E.giftsReady(s).length + (M.boxReady(s) ? 1 : 0)]];
