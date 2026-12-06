// Fenster für Inselleben 17 „Traumhaus“: die Handy-App 🛋️ Traumhaus mit Zimmern (anbauen, vergrößern), Tapete & Boden
// für jedes Zimmer samt Musterwerkstatt, Wohnideen und gemütlichen Momenten. Die Auswahl in der Musterwerkstatt
// (g.h17) merkt sich main.js über { ui: 'h17', … }; alles andere sind fertige Aktionen.
import { FURNITURE, WALLS as WALLS0, FLOORS as FLOORS0, WALL_PATS as WP0, FLOOR_PATS as FP0, MIX_COLORS, mixId, styleDef, WINDOWS, CURTAINS, LIGHTS as LIGHTS0 } from './furni-data.js';
import * as E22 from './extras22.js';
// Was der Farbenladen Pinselstrich verkauft, erscheint erst nach dem Kauf (Inselleben 22)
const mine = (s, kind) => ({ WALLS: WALLS0.filter(w => E22.styleOk(s, 'wall', w[0])), FLOORS: FLOORS0.filter(w => E22.styleOk(s, 'floor', w[0])), WALL_PATS: WP0.filter(p => !p[2] || E22.owns(s, p[0])), FLOOR_PATS: FP0.filter(p => !p[2] || E22.owns(s, p[0])), LIGHTS: LIGHTS0.filter(l => !l[3] || E22.owns(s, l[0])) });
import * as S from './state.js';
import * as E from './extras17.js';
import * as E18 from './extras18.js';
import { PET_KINDS, PET_COLORS } from './models-18.js';
import { XROOMS, XGROW, XGROW_LVL, xsize, xroomOpen } from './features/home2.js';
import { itemIcon } from './icons.js';

const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const btn = (label, a, cls = 'pink', dis = false) => `<button class="btn small ${cls}" data-act='${JSON.stringify(a)}' ${dis ? 'disabled' : ''}>${label}</button>`;
const row = (icon, title, sub, right = '') => `<div class="row"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${right}</div></div>`;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const hourOf = s => 6 + s.dayTime * 18;
const done = '<span class="lv">✓</span>';
// das eigene Zimmer, in dem die Figur gerade steht (undefined = draußen oder bei Nachbarn)
function myRoom(s, g) {
  const me = g.players?.[g.me];
  if (!me || !S.inside(me)) return undefined;
  const id = S.roomIdAt(me.z);
  return id === null || (Object.hasOwn(XROOMS, id) && xroomOpen(s, id)) ? id : undefined;
}

function zimmer(s) {
  const ids = Object.keys(XROOMS).filter(id => XROOMS[id].price), built = ids.filter(id => s.xrooms?.[id]).length, [w, d] = S.roomSize(s);
  let h = hero('🛋️ Traumhaus', `${built} von ${ids.length} Zimmern angebaut`, 'Jedes neue Zimmer bringt eine Tür oder Treppe in die Tasche: die Tür im Haus an eine Wand hängen (die Treppe aufstellen), antippen – und ihr steht drin. Jedes Zimmer lässt sich viermal vergrößern (das dritte Mal ab Level 22, das vierte ab Level 43) und wie das Haus einrichten.');
  h += row('🏡', `Haus · Stufe ${s.up.house}`, `${w} × ${d} Felder`);
  for (const id of ids) {
    const R = XROOMS[id], x = s.xrooms?.[id];
    if (!x) { const lk = R.need > (s.level | 0); h += row(R.icon, R.name + (R.need ? ` <span class="lv">${lk ? '🔒 ' : ''}ab Level ${R.need}</span>` : ''), `${fmt(R.price)} Taler · ab Haus-Stufe ${R.house} · ${R.size[0]} × ${R.size[1]} Felder`, btn(`🪙 ${fmt(R.price)}`, { t: 'xroom', op: 'build', id }, 'pink', s.money < R.price || s.up.house < R.house || lk)); continue; }
    const [rw, rd] = xsize(id, x), cost = XGROW[x.lv | 0], gl = XGROW_LVL[x.lv | 0] || 0;
    h += row(R.icon, `${R.name} ${done}`, `${rw} × ${rd} Felder · ${FURNITURE[R.item].name} im Haus ${FURNITURE[R.item].door ? 'an die Wand hängen' : 'aufstellen'}`, cost ? btn(`Vergrößern · 🪙 ${fmt(cost)}${gl > (s.level | 0) ? ` · ab Level ${gl}` : ''}`, { t: 'grow17', id }, 'white', s.money < cost || gl > (s.level | 0)) : 'größte Stufe');
  }
  if (xroomOpen(s, 'tree')) h += row('🌳', `Baumhaus ${done}`, '5 × 5 Felder · draußen hinaufklettern');
  return h + row(itemIcon('farbpinsel'), 'Farbpinsel', '600 Taler · Baumodus im Haus ➜ 🎨 Lackieren', s.inv.farbpinsel > 0 ? '✓' : btn('🪙 600', { t: 'buy', id: 'farbpinsel', n: 1 }, 'pink', s.money < 600));
}

const pick = (set, on, label) => `<button class="btn small ${on ? 'pink' : 'white'}" data-act='${JSON.stringify({ ui: 'h17', ...set })}'>${label}</button>`;
const dot = (c, set, on) => `<button title="#${c}" style="background:#${c};width:34px;height:34px;border-radius:10px" class="${on ? 'on' : ''}" data-act='${JSON.stringify({ ui: 'h17', ...set })}'></button>`;
function tapete(s, g) {
  const { WALLS, FLOORS, WALL_PATS, FLOOR_PATS } = mine(s);
  const M = g.h17 || {}, ids = E.roomIds(s), room = ids.includes(M.room) ? M.room : ids.includes(myRoom(s, g)) ? myRoom(s, g) : null, R = S.roomOf(s, room);
  const kind = M.kind === 'floor' ? 'floor' : 'wall', pats = kind === 'wall' ? WALL_PATS : FLOOR_PATS, pat = pats.some(p => p[0] === M.pat) ? M.pat : pats[0][0];
  const a = MIX_COLORS.includes(M.a) ? M.a : MIX_COLORS[0], b = MIX_COLORS.includes(M.b) ? M.b : MIX_COLORS[3], poor = s.money < E.STYLE17;
  const side = kind === 'wall' && ['n', 'w', 'e'].includes(M.side) ? M.side : null, st = R.st || {}, wallNow = side === 'w' ? st.wallW || R.wall : side === 'e' ? st.wallE || R.wall : R.wall; // welche Wand bekommt die Tapete?
  const act = (k, id) => ({ t: 'style17', room, kind: k, id, ...(k === 'wall' && side ? { side } : {}) });
  const sw = (k, list) => `<div class="swatches">${list.map(([id, l, c]) => `<button title="${l}" style="background:${c};width:44px;height:44px;border-radius:12px" data-act='${JSON.stringify(act(k, id))}' class="${(k === 'wall' ? wallNow : R[k]) === id ? 'on' : ''}"></button>`).join('')}</div>`;
  let h = hero('🖌️ Tapete & Boden', E.roomName(room), `Jedes Zimmer bekommt seine eigene Tapete und seinen eigenen Boden – je ${fmt(E.STYLE17)} Taler. In der Musterwerkstatt mischt ihr Muster und Farben selbst.`);
  h += `<div class="pattools">${ids.map(id => pick({ room: id }, id === room, E.roomName(id))).join('')}</div>`; // umbrechen: alle Zimmer auf einen Blick
  h += `<div class="note" style="margin-bottom:2px">Welche Wand?</div><div class="pattools">${[[null, '🏠 Alle Wände'], ['n', '⬆️ Rückwand'], ['w', '⬅️ Links'], ['e', '➡️ Rechts']].map(([v, l]) => pick({ side: v }, v === side, l)).join('')}</div>`;
  h += `<div class="row"><div class="ic">🖌️</div><div class="tx"><b>Tapete · ${styleDef('wall', wallNow)?.[1] || ''}</b>${sw('wall', WALLS)}</div></div>`;
  h += `<div class="row"><div class="ic">🪵</div><div class="tx"><b>Boden · ${styleDef('floor', R.floor)?.[1] || ''}</b>${sw('floor', FLOORS)}</div></div>`;
  h += `<h3>🎨 Musterwerkstatt</h3><div class="pattools chips">${pick({ kind: 'wall' }, kind === 'wall', '🖌️ Tapete')}${pick({ kind: 'floor' }, kind === 'floor', '🪵 Boden')}</div>`;
  h += `<div class="pattools">${pats.map(([id, n]) => pick({ pat: id }, id === pat, n)).join('')}</div>`;
  h += `<div class="note" style="margin-bottom:2px">Grundfarbe</div><div class="swatches">${MIX_COLORS.map(c => dot(c, { a: c }, c === a)).join('')}</div>`;
  h += `<div class="note" style="margin-bottom:2px">Musterfarbe</div><div class="swatches">${MIX_COLORS.map(c => dot(c, { b: c }, c === b)).join('')}</div>`;
  return h + `<div class="pattools">${btn(`${kind === 'wall' ? '🖌️ Tapezieren' : '🪵 Verlegen'} · ${pats.find(p => p[0] === pat)[1]} · 🪙 ${fmt(E.STYLE17)}`, act(kind, mixId(pat, a, b)), 'pink', poor)}</div>` + (Object.keys(s.u22?.own || {}).length < E22.FARBEN.length ? '<div class="note">🦚 Noch mehr Muster, Böden und Lichtstimmungen gibt es im Farbenladen Pinselstrich (Neue Gasse).</div>' : '');
}

function ideen(s) {
  const got = s.h17?.ideen || {}, n = Object.keys(got).length;
  let h = hero('💡 Wohnideen', `${n} von ${E.IDEEN.length} umgesetzt`, 'Zwölf Ideen für euer Zuhause. Stehen die passenden Möbel im Zimmer, holt ihr euch die Belohnung – Taler und Möbelstücke, die es nur hier gibt.');
  for (const [id, icon, name, text, , money, item] of E.IDEEN) {
    const prize = `🪙 ${fmt(money)}${item ? ` + ${FURNITURE[item].icon} ${FURNITURE[item].name}` : ''}`;
    h += row(icon, `${name}${got[id] ? ' ' + done : ''}`, got[id] ? `Umgesetzt an Tag ${got[id]}` : `${text} · ${prize}`, got[id] ? '' : btn('Abholen', { t: 'idee17', id }, 'pink', !E.ideeOk(s, id)));
  }
  return h;
}

function momente(s, g) {
  const H = s.h17 || {}, room = myRoom(s, g), hr = hourOf(s), next = [5, 15, 30].find(n => (H.n || 0) < n), me = g.players?.[g.me];
  let h = hero('🕯️ Gemütliche Momente', `${H.n || 0} erlebt · ${H.duo || 0} davon zu zweit`, `Jeden Tag einmal, in dem Zimmer mit den passenden Möbeln. Steht ihr zu zweit im Zimmer, gibt es Herzpunkte dazu.${next ? ` Beim ${next}. Moment schickt Rosi ein Geschenk.` : ''}`);
  if (room === undefined) h += '<div class="note">🚪 Geht in euer Haus oder in eines eurer Zimmer – dann könnt ihr hier einen Moment erleben.</div>';
  for (const [id, icon, name, needs, , from, to] of E.MOMENTE) {
    const today = E.momentToday(s, id), fits = room !== undefined && E.momentFits(s, room, id), time = hr >= from && hr < to;
    h += row(icon, `${name}${today ? ' ' + done : ''}`, today ? 'Heute schon genossen' : `${needs}${room !== undefined && !fits ? ' · fehlt in diesem Zimmer' : !time ? ' · gerade nicht die Zeit dafür' : ''}`,
      today ? '' : btn('Erleben', { t: 'moment17', id, room: room || null, x: me?.x, z: me?.z }, 'pink', !fits || !time));
  }
  return h;
}

// ---------- 🪟 Fenster, Vorhänge, Licht (Inselleben 18) ----------
function fenster(s, g) {
  const { LIGHTS } = mine(s);
  const M = g.h17 || {}, ids = E.roomIds(s), room = ids.includes(M.room) ? M.room : ids.includes(myRoom(s, g)) ? myRoom(s, g) : null, st = S.roomOf(s, room).st || {};
  const opt = (k, id, label, style = '') => `<button class="btn small ${(st[k] || '') === id ? 'pink' : 'white'}" ${style} data-act='${JSON.stringify({ t: 'look18', room, k, id })}' ${s.money < E18.LOOK_PRICE[k] ? 'disabled' : ''}>${label}</button>`;
  let h = hero('🪟 Fenster & Licht', E.roomName(room), `Jedes Zimmer bekommt eigene Fenster (${fmt(E18.LOOK_PRICE.win)} Taler), Vorhänge (${fmt(E18.LOOK_PRICE.cur)}) und eine Lichtstimmung (${fmt(E18.LOOK_PRICE.light)}).`);
  h += `<div class="pattools">${ids.map(id => pick({ room: id }, id === room, E.roomName(id))).join('')}</div>`;
  h += `<h3>🪟 Fenster</h3><div class="pattools">${WINDOWS.map(([id, n]) => opt('win', id, n)).join('')}</div>`;
  h += `<h3>🎀 Vorhänge</h3><div class="pattools">${CURTAINS.map(([id, n, c]) => opt('cur', id, c ? `<span style="display:inline-block;width:14px;height:14px;border-radius:7px;background:#${c};border:1px solid #0002"></span> ${n}` : n)).join('')}</div>`;
  return h + `<h3>💡 Lichtstimmung</h3><div class="pattools">${LIGHTS.map(([id, n, c]) => opt('light', id, c && c !== 'bunt' ? `<span style="display:inline-block;width:14px;height:14px;border-radius:7px;background:#${c}"></span> ${n}` : (c ? '🌈 ' : '☀️ ') + n)).join('')}</div>`;
}

// ---------- 💞 Persönliches (Inselleben 18) ----------
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p18 = (set, on, label, style = '') => `<button class="btn small ${on ? 'pink' : 'white'}" ${style} data-act='${JSON.stringify({ ui: 'p18', ...set })}'>${label}</button>`;
function pers(s) {
  const P = E18.persOf(s), since = s.couple?.since;
  let h = hero('💞 Persönliches', 'Nur für euch zwei', 'Eure Namen, euer Tag, euer Lieblingstier – als Möbelstücke, die es so nur auf eurer Insel gibt. Erst eintragen und speichern, dann bestellen.');
  h += `<h3>✏️ Eure Namen</h3><div class="pattools"><input id="p18names" maxlength="24" placeholder="z. B. Mia &amp; Shawn" value="${esc(P.names)}" style="flex:1;min-width:150px;padding:8px 12px;border-radius:12px;border:2px solid #f3c9d6;font:inherit">${p18({}, true, '💾 Speichern')}</div>`;
  h += `<h3>🧸 Euer Lieblingstier</h3><div class="pattools">${PET_KINDS.map(([id, n, ic]) => p18({ pet: { kind: id } }, P.pet.kind === id, `${ic} ${n}`)).join('')}</div>`;
  h += `<div class="swatches">${PET_COLORS.map((c, i) => `<button title="Fellfarbe ${i + 1}" style="background:#${c.toString(16).padStart(6, '0')};width:34px;height:34px;border-radius:10px" class="${P.pet.col === i ? 'on' : ''}" data-act='${JSON.stringify({ ui: 'p18', pet: { col: i } })}'></button>`).join('')}</div>`;
  h += `<div class="pattools"><input id="p18pet" maxlength="12" placeholder="Name des Tiers" value="${esc(P.pet.name)}" style="flex:1;min-width:150px;padding:8px 12px;border-radius:12px;border:2px solid #f3c9d6;font:inherit">${p18({}, true, '💾 Speichern')}</div>`;
  h += `<h3>🎁 Bestellen</h3>`;
  const needs = { namensmatte: P.names ? `„${esc(P.names)}“` : 'erst Namen eintragen', namensschild: P.names ? `„${esc(P.names)}“` : 'erst Namen eintragen',
    jahrestagskalender: since ? `Euer Tag: ${since.split('-').reverse().join('.')}` : 'erst euren Tag eintragen (Handy ➜ Zu zweit ➜ Herzensbuch ➜ Unser Tag)', lieblingstier: `${PET_KINDS.find(k => k[0] === P.pet.kind)[1]}${P.pet.name ? ` „${esc(P.pet.name)}“` : ''} · passt auch auf Tisch und Bett` };
  for (const [id, price] of Object.entries(E18.PERS_ITEMS)) h += row(itemIcon(id), FURNITURE[id].name, needs[id], btn(`🪙 ${fmt(price)}`, { t: 'pers18', op: 'order', item: id }, 'pink', s.money < price || needs[id].startsWith('erst')));
  return h;
}

const haus17 = (s, g, tab) => (tab === 'tapete' ? tapete(s, g) : tab === 'fenster' ? fenster(s, g) : tab === 'pers' ? pers(s) : tab === 'ideen' ? ideen(s) : tab === 'momente' ? momente(s, g) : zimmer(s));
const stamp = s => [s.home, ...Object.values(s.xrooms || {})].map(h => [h?.wall, h?.floor, h?.lv, h?.wallW, h?.wallE, h?.win, h?.cur, h?.light, JSON.stringify([h?.items, h?.rugs, h?.walls, h?.tops]).length]);

export const PANELS_17 = { haus17 };
export const TITLES_17 = { haus17: '🛋️ Traumhaus' };
export const TABS_17 = { haus17: [['zimmer', '🚪 Zimmer'], ['tapete', '🖌️ Tapete & Boden'], ['fenster', '🪟 Fenster & Licht'], ['pers', '💞 Persönliches'], ['ideen', '💡 Wohnideen'], ['momente', '🕯️ Momente']] };
export const KIND_17 = { love: ['haus17'] };
export const sig17 = (s, g, open) => (open === 'haus17' ? [s.h17, stamp(s), s.money, s.up.house, g.h17, myRoom(s, g), Math.floor(hourOf(s)), s.inv.farbpinsel, s.pers, s.couple?.since] : 0);
// Handy: das Pünktchen zählt Wohnideen, die fertig eingerichtet sind und nur noch abgeholt werden wollen
export const apps17 = s => [['haus17', '🛋️', 'Traumhaus', '#ffe0d0', E.IDEEN.filter(i => !s.h17?.ideen?.[i[0]] && E.ideeOk(s, i[0])).length || 0]];
