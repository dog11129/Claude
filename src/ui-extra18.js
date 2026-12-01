// Fenster für Inselleben 24 „Inselzauber“: Entdeckerbuch (Handy-App), Andenkenstand und Werkstück des Ortes, an dem man
// gerade steht (Raupenkasten, Kristallbecken, Vogelscheuchen-Werkstatt, Laternenstand; Wildkamera und Flaschenpost gehen direkt).
import { ITEMS } from './data.js';
import * as E from './extras24.js';
import { itemIcon } from './icons.js';

const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '', locked = false) => `<div class="row${locked ? ' locked' : ''}"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;
const pcard = (icon, name, info, buttons, o = {}) => `<div class="pcard${o.locked ? ' locked' : ''}${o.have ? ' owned' : ''}">${o.have ? `<span class="pc-have">${o.have}×</span>` : ''}<div class="pc-ic">${icon}</div><b class="pc-name">${name}</b>${o.locked ? `<span class="lv">🔒 ab Level ${o.lvl}</span>` : ''}<div class="pc-info">${info}</div><div class="pc-bt">${buttons}</div></div>`;
const grid = cards => `<div class="pgrid">${cards.join('')}</div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const me = g => g?.players?.[g.me];
const myKey = g => me(g)?.key || 'host';
const here = g => { const p = me(g); return p ? E.placeAt(p.x, p.z) : null; };
const costTxt = (s, cost) => Object.entries(cost).map(([k, n]) => `${(s.inv[k] || 0) >= n ? '' : '⚠️'}${n} ${ITEMS[k]?.icon || ''}`).join(' ');
const hasAll = (s, cost) => Object.entries(cost).every(([k, n]) => (s.inv[k] || 0) >= n);
const nowhere = txt => `<div class="note">${txt}</div>`;

// ---------- 🧭 Entdeckerbuch ----------
function entdecker(s) {
  const U = s.u24 || {}, n = Object.keys(U.found || {}).length;
  let h = hero('🧭 Entdeckerbuch', `${n} von ${E.D24.length} Entdeckungen`, 'Auf jeder Insel-Erweiterung sind fünf Dinge versteckt. Sie glitzern, wenn die Zeit stimmt – manche nur nachts, morgens, abends, bei Sonne oder Regen. Geht hin und schaut euch um!');
  for (const [id, P] of Object.entries(E.PL)) {
    const list = E.D24.filter(d => d.place === id), got = list.filter(d => U.found?.[d.id]).length, open = E.open24(s, id);
    h += `<h3>${P.icon} ${P.name} <span class="lv">${got}/${list.length}</span></h3>`;
    if (!open) { h += nowhere(`🔒 ${P.name} ist noch nicht freigeschaltet${id === 'bluete' ? ' (Reisebüro Fernweh)' : id === 'bucht' || id === 'hang' ? ' (Seekarte bei Käpt\'n Flossi)' : ' (Rathaus)'}.`); continue; }
    for (const d of list) {
      const f = U.found?.[d.id], gate = E.gateOk(s, d), when = E.WHEN[d.when][0];
      h += f ? row(itemIcon(d.id), d.name, `✓ Entdeckt an Tag ${f}`) : row('❔', gate ? 'Noch unentdeckt' : `Noch verborgen (${E.gateTxt(d)})`, gate ? `${d.hint}${when ? ' · ' + when : ''}` : 'Mit der Zeit zeigt sich hier mehr.', '', !gate);
    }
    const R = ITEMS[P.reward];
    h += U.set?.[id] ? row(itemIcon(P.reward), `${R.name}`, '✓ Belohnung abgeholt') : row(itemIcon(P.reward), `Belohnung: ${R.name}`, 'Für alle fünf Entdeckungen – dazu 5.000 Taler', btn('🎁 Abholen', { t: 'disc24', op: 'reward', place: id }, 'pink', got < list.length));
    h += `<div class="note">${P.wicon} ${P.wname}${(s.level | 0) < P.lvl ? ` · ab Level ${P.lvl}` : ''}${P.stage && E.workOn(s, id) === false ? ' · ab Ausbaustufe 2' : ''} · 🎁 Andenkenstand von ${P.keeper}</div>`;
  }
  return h;
}

// ---------- 🎁 Andenkenstand ----------
function stand(s, g) {
  const p = here(g);
  if (!p) return nowhere('🎁 Andenkenstände gibt es auf den Insel-Erweiterungen: Kiefernwald, Blütenwiese, Kristallhöhle, Sonnenbucht, Sonnenhang und Blüteninsel.');
  const P = E.PL[p.id], cur = ITEMS[P.cur], have = s.inv[P.cur] || 0;
  let h = hero(P.keeper, `Andenken ${P.at}`, `Hier gibt es Dinge, die es nirgendwo sonst gibt. Bezahlt wird mit ${cur.icon} ${cur.name} von hier – und ein paar Talern.`);
  h += grid(E.STAND24[p.id].map((k, i) => {
    const [n, money, lvl] = E.STAND_PRICE[i], it = ITEMS[k], lk = (s.level | 0) < lvl;
    return pcard(itemIcon(k), it.name, `<small>${n}× ${cur.icon} + 🪙 ${fmt(money)}</small>`, btn('Kaufen', { t: 'stand24', place: p.id, id: k }, 'pink', lk || have < n || s.money < money), { have: s.inv[k] || 0, locked: lk, lvl });
  }));
  return h + `<div class="note">${cur.icon} ${cur.name}: ihr habt ${have}. Möbel stellt ihr im Haus auf, Deko draußen im 🔨 Baumodus.</div>`;
}

// ---------- Werkstücke ----------
function raupe(s) {
  const U = s.u24 || {}, L = U.larva;
  let h = hero('🐛 Raupenkasten', 'Häsin Hanni', 'Legt Blüten in den Kasten – eine Raupe frisst sich satt, verpuppt sich und nach zwei Tagen schlüpft ein Falter. Jede Blüte lockt eine andere Art an.');
  if (L) {
    const F = E.FALTER.find(f => f[0] === L.k), left = L.day + E.LARVA_DAYS - s.day;
    h += row('🐛', `${F[1]} im Kasten`, left > 0 ? `Noch ${left} Tag(e) bis zum Schlüpfen` : 'Bereit zum Schlüpfen!', left > 0 ? '' : btn('🦋 Schlüpfen lassen', { t: 'werk24', op: 'hatch' }));
  }
  h += grid(E.FALTER.map(([k, name, food, n, lvl]) => {
    const lk = (s.level | 0) < lvl, cost = { [food]: n };
    return pcard(itemIcon('falter_' + k), name, `<small>${costTxt(s, cost)} ${ITEMS[food].name}</small>${U.butter?.[k] ? chip(`✓ ${U.butter[k]}× geschlüpft`, 'ok') : ''}`, btn('Blüten hineinlegen', { t: 'werk24', op: 'larva', k }, 'pink', lk || !!L || !hasAll(s, cost)), { locked: lk, lvl });
  }));
  return h;
}
function becken(s) {
  const U = s.u24 || {};
  let h = hero('💠 Kristallbecken', 'Fledermaus Flora', `Legt einen Edelstein und ${E.MOSS} Leuchtmoos ins leuchtende Wasser. In ${E.CRYS_DAYS} Tagen wächst daraus ein Kristall – Flora macht eine Lampe daraus.`);
  (U.crys || [null, null, null]).forEach((c, i) => {
    if (c) {
      const left = c.day + E.CRYS_DAYS - s.day, G = E.GEMS24.find(x => x[0] === c.k);
      h += row(itemIcon('kristalllampe_' + c.k), `Platz ${i + 1}: ${G[2]}`, left > 0 ? `wächst noch ${left} Tag(e)` : 'fertig gewachsen!', left > 0 ? '' : btn('💎 Ernten', { t: 'werk24', op: 'harvest', slot: i }));
      return;
    }
    h += `<h3>Platz ${i + 1} ist frei</h3>` + grid(E.GEMS24.map(([k, gem, name, lvl]) => {
      const lk = (s.level | 0) < lvl, cost = { [gem]: 1, leuchtmoos: E.MOSS };
      return pcard(itemIcon('kristalllampe_' + k), name, `<small>${costTxt(s, cost)}</small>`, btn('Einlegen', { t: 'werk24', op: 'grow', slot: i, k }, 'pink', lk || !hasAll(s, cost)), { locked: lk, lvl });
    }));
  });
  return h;
}
function scare(s) {
  const U = s.u24 || {}, built = U.scare?.built || {}, on = U.scare?.on;
  let h = hero('🌾 Vogelscheuchen-Werkstatt', 'Amsel Alma', 'Baut eine Vogelscheuche für den Hang! Solange eine dort steht, gibt jeder Obstbaum beim Pflücken ein Stück mehr. Einen Nachbau für eure Insel bekommt ihr dazu.');
  h += grid(E.SCARES.map(([k, lvl, cost, money]) => {
    const lk = (s.level | 0) < lvl, id = 'scheuche_' + k, b = built[k];
    const bt = b ? (on === k ? chip('✓ steht am Hang', 'ok') : btn('An den Hang stellen', { t: 'werk24', op: 'set', k }, 'white')) : btn(`🪙 ${fmt(money)}`, { t: 'werk24', op: 'scare', k }, 'pink', lk || !hasAll(s, cost) || s.money < money);
    return pcard(itemIcon(id), ITEMS[id].name, b ? '' : `<small>${costTxt(s, cost)}</small>`, bt, { locked: lk, lvl });
  }));
  return h;
}
function laterne(s, g) {
  const U = s.u24 || {}, night = 6 + (s.dayTime || 0) * 18 >= 20, flown = U.fly?.day === s.day ? U.fly.who || {} : {};
  let h = hero('🏮 Laternenstand', 'Kranich Kiku', 'Faltet Wunschlaternen aus Kirschblütenblättern. Nachts lasst ihr sie hier steigen – zu zweit wird daraus ein Lichterhimmel. Oder ihr stellt sie zu Hause auf, sie leuchten auch dort.');
  if (flown[myKey(g)]) h += `<div class="note">🏮 Deine Laterne schwebt heute Nacht schon${Object.keys(flown).length >= 2 ? ' – zusammen mit der deines Schatzes. 💞' : '.'}</div>`;
  else if (!night) h += '<div class="note">🌙 Steigen lassen geht nachts (ab 20 Uhr).</div>';
  h += grid(E.LANTERNS.map(([k, lvl, cost, money]) => {
    const lk = (s.level | 0) < lvl, id = 'laterne_' + k, n = s.inv[id] || 0;
    return pcard(itemIcon(id), ITEMS[id].name, `<small>${costTxt(s, cost)} + 🪙 ${fmt(money)}</small>`,
      btn('Falten', { t: 'werk24', op: 'craft', k }, 'pink', lk || !hasAll(s, cost) || s.money < money) + btn('🏮 Steigen lassen', { t: 'werk24', op: 'fly', k }, 'white', !n || !night || !!flown[myKey(g)]), { locked: lk, lvl, have: n });
  }));
  return h;
}
function werk(s, g) {
  const p = here(g);
  if (!p) return nowhere('Werkstücke gibt es auf den Insel-Erweiterungen – geht zum Raupenkasten, Kristallbecken, zur Vogelscheuchen-Werkstatt oder zum Laternenstand.');
  const P = E.PL[p.id];
  if (!E.workOn(s, p.id)) return nowhere(`${P.wicon} ${P.wname}: ab Ausbaustufe 2 der Blüteninsel.`);
  if ((s.level | 0) < P.lvl) return nowhere(`${P.wicon} ${P.wname}: ab Level ${P.lvl}.`);
  if (p.id === 'wiese') return raupe(s);
  if (p.id === 'hoehle') return becken(s);
  if (p.id === 'hang') return scare(s);
  if (p.id === 'bluete') return laterne(s, g);
  const U = s.u24 || {};
  if (p.id === 'wald') return hero('📷 Wildkamera', 'Eichhörnchen Emil', 'Stellt die Kamera am Abend auf – am nächsten Tag seht ihr, wer in der Nacht vorbeikam.') + grid(E.ANIMALS.map(([k, name, icon, , , lvl]) => pcard(itemIcon('foto_' + k), name, U.photos?.[k] ? chip(`✓ ${U.photos[k]}× fotografiert`, 'ok') : chip('noch nicht gesehen'), '', { locked: (s.level | 0) < lvl, lvl })));
  return hero('🍾 Flaschenpost', 'Krabbe Karl', `Schreibt einen Brief, steckt ihn in eine Flasche und schickt sie aufs Meer (${E.POST_COST} Taler). Nach ${E.POST_DAYS} Tagen spült hier vielleicht eine Antwort von weit her an.`)
    + grid(E.FERNWEH.map(([k, name, from]) => pcard(itemIcon(k), ITEMS[k].name, U.fern?.[k] ? chip(`✓ von ${name}`, 'ok') : chip(`aus ${from}`), '')));
}

export const PANELS_24 = { entdecker24: entdecker, stand24: stand, werk24: werk };
export const TITLES_24 = { entdecker24: '🧭 Entdeckerbuch', stand24: '🎁 Andenkenstand', werk24: '✨ Inselzauber' };
export const KIND_24 = { green: ['entdecker24'], lilac: ['stand24', 'werk24'] };
export const sig24 = (s, g, open) => (PANELS_24[open] ? [s.u24, s.level, Math.floor((s.dayTime || 0) * 18), me(g) && E.placeAt(me(g).x, me(g).z)?.id] : 0);
export const apps24 = s => [['entdecker24', '🧭', 'Entdecker', '#bfe3c8', E.rewardsReady(s).length ? '🎁' : 0]];
