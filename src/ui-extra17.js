// Fenster für Inselleben 22 „Rund ums Haus“: die letzten drei Läden der Neuen Gasse – Gartenhof Rosenbogen
// (Gartenschmuck, Fassade, Blütenblätter-Tausch), Farbenladen Pinselstrich (Tapeten, Böden, Lichtstimmungen) und
// Reisebüro Fernweh (Blüteninsel mit drei Ausbaustufen).
import { ITEMS, PLACE } from './data.js';
import { WALLS, FLOORS, LIGHTS } from './furni-data.js';
import { buyPrice, shopOpen, shopHours } from './newleaf.js';
import * as E21 from './extras21.js';
import * as E from './extras22.js';
import { itemIcon } from './icons.js';

const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const ubtn = (label, ui, cls = 'pink') => `<button class="btn small ${cls}" data-ui="${ui}">${label}</button>`;
const row = (icon, title, sub, right = '', locked = false) => `<div class="row${locked ? ' locked' : ''}"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;
const pcard = (icon, name, info, buttons, o = {}) => `<div class="pcard${o.locked ? ' locked' : ''}${o.have ? ' owned' : ''}">${o.have ? `<span class="pc-have">${o.have}×</span>` : ''}<div class="pc-ic">${icon}</div><b class="pc-name">${name}</b>${o.locked ? `<span class="lv">🔒 ab Level ${o.lvl}</span>` : ''}<div class="pc-info">${info}</div><div class="pc-bt">${buttons}</div></div>`;
const grid = cards => `<div class="pgrid">${cards.join('')}</div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const closed = (s, id) => `<div class="note">🔒 Gerade geschlossen. Öffnungszeiten: <b>${shopHours(s, id).join('–')} Uhr</b></div>`;
function head(s, id, text, next) {
  const B = E21.SHOPS21[id], t = E21.tierOf(s, id);
  return hero(B.who, `${B.name} · ${E21.TIER_NAME[t]}`, text) + (t < E21.TIER_MAX ? `<div class="note">⬆️ <b>${E21.TIER_NAME[t + 1]}</b> ab Level ${E21.tierLvl(id, t + 1)}: ${next[t] || 'der Laden öffnet'}</div>` : '<div class="note">🌟 Höchste Stufe – mehr gibt es nirgends.</div>');
}

function garten(s) {
  let h = head(s, 'garten', 'Willkommen im Gartenhof! Hier gibt es alles für draußen: Gartenschmuck, den ihr auf der Insel aufstellt, und für euer Haus Laternen, Vorgärten und eine Veranda.',
    [, 'Pavillon, Laternenbaum, Schwanenteich – und Rosenbeete, Lampions und eine Veranda fürs Haus', 'Marmorbrunnen, Rosenlaube, Mondschaukel – und die Rosenveranda', 'Feuerschale, Großer Kirschbaum, Vogelhaus-Turm – und Mondlaternen, Regenbogenbeete', 'Regenbogenbogen, Feenschloss, Kristallbrunnen – und die Glasveranda']);
  if (!shopOpen(s, 'garten')) return h + closed(s, 'garten');
  h += `<div class="pattools">${ubtn('🏡 Haus von außen gestalten', 'p:ext14')}</div>`;
  const leaves = s.inv.bluetenblatt || 0;
  for (let t = 1; t <= E21.TIER_MAX; t++) {
    const L = E21.tierLvl('garten', t);
    const lk = E21.tierOf(s, 'garten') < t;
    h += `<h3>🌹 Gartenschmuck · ${E21.TIER_NAME[t]}${lk ? ` <span class="lv">ab Level ${L}</span>` : ''}</h3>` + grid(E.GARTEN.filter(k => PLACE[k].lvl === L).map(k => {
      const P = PLACE[k], p = buyPrice(s, P.buy), n = E.blattPrice(k);
      const info = (P.glow ? chip('✨ leuchtet nachts') : '') + (P.sit ? chip(P.cuddle ? '💞 für zwei' : '🪑 Sitzen') : '') + `<small>${P.desc}</small>`;
      return pcard(itemIcon(k), P.name, info, btn(`🪙 ${fmt(p)}`, { t: 'buy', id: k, n: 1 }, 'pink', lk || s.money < p) + btn(`🌸 ${n}`, { t: 'garten22', op: 'trade', id: k }, 'white', lk || leaves < n), { have: s.inv[k] || 0, locked: lk, lvl: L });
    }));
  }
  return h + `<div class="note">🌸 Kirschblütenblätter von der Blüteninsel (Reisebüro Fernweh) nimmt Frau Schwan statt Talern – ihr habt ${leaves}. Gekauftes stellt ihr im 🔨 Baumodus auf der Insel auf.</div>`;
}

function farben(s) {
  let h = head(s, 'farben', 'Buongiorno! Farben sind Gefühle. Was ihr bei mir kauft, gehört euch für immer – in jedem Zimmer, so oft ihr wollt (Handy ➜ Wohnen & Stil ➜ Traumhaus ➜ Tapete bzw. Fenster).',
    [, 'Rosé-Damast, Weißer Marmor und das Abendrot', 'Meerjungfrau-Schuppen und das Sternenzelt', 'Efeu-Ranken, Mosaik und das Traumlicht', 'Goldstuck und das Kerzenmeer']);
  if (!shopOpen(s, 'farben')) return h + closed(s, 'farben');
  const T = E21.tierOf(s, 'farben'), KIND = { wall: '🖌️ Tapete', floor: '🪵 Boden', light: '💡 Licht' };
  h += grid(E.FARBEN.map(([id, k, name, price, t]) => {
    const lk = T < t, have = E.owns(s, id), demo = k === 'wall' ? WALLS.find(w => w[3] === id) : k === 'floor' ? FLOORS.find(f => f[3] === id) : null;
    const sw = demo ? `<span style="display:inline-block;width:44px;height:44px;border-radius:12px;background:${demo[2]};border:6px solid ${demo[4]}"></span>` : `<span style="display:inline-block;width:44px;height:44px;border-radius:22px;background:#${LIGHTS.find(l => l[0] === id)?.[2]}"></span>`;
    return pcard(sw, name, chip(KIND[k]) + (have ? chip('✓ gehört euch', 'ok') : ''), have ? '' : btn(`🪙 ${fmt(price)}`, { t: 'farben22', op: 'buy', id }, 'pink', lk || s.money < price), { locked: lk, lvl: E21.tierLvl('farben', t) });
  }));
  return h + `<div class="pattools">${ubtn('🖌️ Zur Tapete im Traumhaus', 'p:haus17')}</div>`;
}

function reise(s) {
  const st = E.stage(s);
  let h = head(s, 'reise', 'Fernweh? Ich kenne eine Insel, auf der das ganze Jahr die Kirschbäume blühen. Erst ist sie klein – aber sie wächst mit euch.',
    [, 'Teehaus und Wunschbrunnen auf der Blüteninsel', 'der Lichtergarten mit goldenen Blüten und dem Sternenpavillon', 'der Koi-Teich mit roter Brücke', 'der Himmelsgarten mit dem Mutterbaum']);
  if (!shopOpen(s, 'reise')) return h + closed(s, 'reise');
  if (st) h += `<div class="pattools">${ubtn('⛵ Zur Blüteninsel fahren', 'go22')}</div>`;
  h += '<h3>🌸 Blüteninsel</h3>';
  E.STAGES.forEach(([price, lvl, r, name, text], i) => {
    const done = st > i, next = st === i, lk = (s.level | 0) < lvl || E21.tierOf(s, 'reise') < i + 1;
    h += row(done ? '✅' : next ? '🌸' : '🔒', `${i + 1}. ${name}${lk && !done ? ` <span class="lv">ab Level ${lvl}</span>` : ''}`, `${text} · Insel ${r * 2} Felder breit`,
      done ? '' : next ? btn(`🪙 ${fmt(price)}`, { t: 'isle22', op: 'stage' }, 'pink', lk || s.money < price) : '', lk && !done);
  });
  const U = s.u22 || {};
  if (st) h += `<div class="note">Heute auf der Insel: ${E.TREES22.filter(t => t.st <= st).filter((t, i) => U.pick?.[E.TREES22.indexOf(t)] !== s.day).length} Kirschbäume zum Pflücken${st >= 2 ? `, Teehaus ${U.tea === s.day ? '✓' : 'offen'}, Wunschbrunnen ${U.wish === s.day ? '✓' : 'offen'}` : ''}${st >= 3 ? `, Sternenpavillon ${U.star === s.day ? '✓' : 'ab 20 Uhr'}` : ''}${st >= 4 ? `, Koi ${U.koi === s.day ? '✓' : 'hungrig'}` : ''}${st >= 5 ? `, Mutterbaum ${U.band?.done && U.band.day === s.day ? '✓' : 'wartet auf zwei Wunschbänder'}` : ''}.</div>`;
  return h;
}

export const PANELS_22 = { garten21: garten, farben21: farben, reise21: reise };
export const TITLES_22 = { garten21: '🦢 Gartenhof Rosenbogen', farben21: '🦚 Farbenladen Pinselstrich', reise21: '🐧 Reisebüro Fernweh' };
export const KIND_22 = { green: ['garten21'], lilac: ['farben21'], blue: ['reise21'] };
export const sig22 = (s, g, open) => (PANELS_22[open] ? [s.u22, Math.floor(s.dayTime * 18)] : open === 'ext14' ? [s.level] : 0);
