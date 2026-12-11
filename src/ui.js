// Fenster-Inhalte (Laden, Lager, Aufträge, Freunde, Einstellungen). Reines HTML, Klicks gehen an Callbacks.
import { CROPS, ITEMS, PLACE, UPGRADES, SPEED, walkLevel, EMOTE_LIST, AREA_NAME, ACHIEVEMENTS, needXp, SEASONS, RECIPES, ALBUM, BUGS, FOSSILS, FISH, SHELLS, SEA, SOCIAL, STORY, DAILY, MUSEUM, MUSEUM_ALL, isFlower, PAVE, WEEKDAYS, weekday, DIY_IDS, FESTS, NPC_DATA, NPC_IDS } from './data.js';
import { settingsHtml } from './menu.js';
import { boxCap, AREAS } from './state.js';
import { itemIcon, fillIcons } from './icons.js';
import { price, upgradeInfo, seasonOf, hearts, halfDay, turnipSeller, turnipPrice, festOf, softFestOf, birthdayOf, contestOpen } from './state.js';
import { NPCS, letter, requestLine, npcLine } from './npc.js';
import { FURNITURE, WALLS, FLOORS, styleDef } from './furni-data.js';
import { esc } from './world.js';
import { PANELS_W, TITLES_W, TABS_W, APPS_W } from './ui-extra.js';
import { PANELS_V, TITLES_V, APPS_V } from './ui-extra2.js';
import { PANELS_6, TITLES_6, APPS_6 } from './ui-extra3.js';
import { PANELS_7, TITLES_7, APPS_7, sig7 } from './ui-extra4.js';
import { PANELS_8, TITLES_8, APPS_8, sig8 } from './ui-extra5.js';
import { PANELS_9, TITLES_9, sig9 } from './ui-extra6.js';
import { PANELS_10, TITLES_10, APPS_10, sig10 } from './ui-extra7.js';
import { PANELS_11, TITLES_11, sig11 } from './ui-extra8.js';
import { PANELS_13, TITLES_13, TABS_13, sig13, plusReady } from './ui-extra9.js';
import { PANELS_14, TITLES_14, TABS_14, KIND_14, sig14, delivOpen } from './ui-extra10.js';
import { PANELS_15, TITLES_15, TABS_15, KIND_15, sig15, apps15, games15, GAMES_15 } from './ui-extra11.js';
import { PANELS_16, TITLES_16, TABS_16, KIND_16, sig16, apps16 } from './ui-extra12.js';
import { PANELS_17, TITLES_17, TABS_17, KIND_17, sig17, apps17 } from './ui-extra13.js';
import { PANELS_19, TITLES_19, TABS_19, KIND_19, sig19, apps19, boat19 } from './ui-extra14.js';
import { PANELS_20, TITLES_20, KIND_20, sig20, apps20, turnip20 } from './ui-extra15.js';
import { PANELS_21, TITLES_21, KIND_21, sig21, apps21 } from './ui-extra16.js';
import { PANELS_28, TITLES_28, KIND_28, sig28, apps28 } from './ui-extra19.js';
import { PANELS_34, TITLES_34, KIND_34, sig34, apps34 } from './ui-extra20.js';
import { PANELS_35, TITLES_35, KIND_35, sig35, toys35 } from './ui-extra21.js';
import { PANELS_36, TITLES_36, KIND_36, sig36, museum36, wand36 } from './ui-extra22.js';
import { PANELS_39, TITLES_39, KIND_39, sig39, apps39 } from './ui-extra23.js';
import { PANELS_41, TITLES_41, KIND_41, sig41 } from './ui-extra24.js';
import * as E34 from './extras34.js';
import { SKELETONS, skelParts } from './items34.js';
import * as E22 from './extras22.js';
import { PANELS_22, TITLES_22, KIND_22, sig22 } from './ui-extra17.js';
import { PANELS_24, TITLES_24, KIND_24, sig24, apps24 } from './ui-extra18.js';
import { FURN_SETS, SET_MIN, SET_BONUS, ROOMS, roomOf, match } from './furni-data2.js';
import { PIRATE_LVL } from './extras6.js';
import { DEEPSEA_PRICE, DEEPSEA_LVL, ponyHappy } from './extras5.js';
import { VOLCANO_PRICE, VOLCANO_LVL } from './extras4.js';
import { TRIP_KINDS, TRIP_PRICE, tripLayout } from './trips.js';
import { guideList } from './guide.js';
import { grouped } from './groups.js';
import { RIDE_PRICE, SKY_GIFTS, GARDEN_BUGS, GRILL_OF, grillParty, C4_W, C4_H, PHOTO_THEMES, photoTheme, ECHO_SYMS } from './extras3.js';
import { REEF_DECO, reefScore, castleScore, CASTLE_MAX, SHELL_IDS, beachOpen, cableBuilt } from './extras2.js';
import { VISITORS, vhearts, MEL_NOTES, MEL_DEFAULT, WEATHER, WEEK_GOALS, catalogPrice, catalogOk, annivToday, cookDay, cookOpen, nightOpen, STALL_MAX } from './extras.js';
import {
  PROJECTS, ORDS, ORD_PRICE, ord, WARDROBE, SONGS, TOURS, MEDAL_SHOP, BOAT_PRICE, STREET_SHOPS, TROPIC_HUT, shopHours, shopOpen, concertNow,
  homeScore, hhaRank, HHA_RANKS, islandScore, buyPrice, fmt, hourOf,
} from './newleaf.js';

const $ = id => document.getElementById(id);
const lines = {}; // Sprüche/Briefe einmal würfeln, damit sie beim Neuzeichnen gleich bleiben
const money = n => `<span class="money">🪙 ${n.toLocaleString('de-DE')}</span>`;
const lvTag = l => `<span class="lv">ab Lv ${l}</span>`;
const pips = (l, max) => `<span class="pips">${'●'.repeat(l)}${'○'.repeat(Math.max(0, max - l))}</span>`;
const time = s => s >= 60 ? `${Math.round(s / 6) / 10} Min` : `${s} s`;

export const TABS = {
  shop: [['seeds', '🌷 Samen'], ['trees', '🌳 Bäume'], ['hof', '🐔 Hof'], ['food', '🥛 Zutaten'], ['furn', '🛋️ Möbel'], ['deco', '🏮 Deko'], ['farm', '🏡 Haus'], ['tools', '🛠️ Werkzeug'], ['goods', '💎 Preise']],
  orders: [['quests', '📜 Quests'], ['orders', '💬 Wünsche'], ['friends', '🏘️ Nachbarn'], ['album', '📖 Sammelbuch'], ['goals', '🏆 Erfolge'], ['stats', '📊 Insel']],
  mayor: [['projects', '🏗️ Projekte'], ['areas', '🗺️ Erweiterungen'], ['ords', '📜 Verordnungen'], ['house', '🏡 Haus & Kredit'], ['hha', '🛋️ Wohnwert'], ['stars', '⭐ Inselbewertung']],
  garden: [['seeds', '🌱 Samen'], ['plants', '🌳 Pflanzen']],
  settings: [['menu', '⚙️ Menü'], ['look', '📖 Anzeige'], ['options', '🎨 Grafik'], ['ctrl', '🎮 Steuerung'], ['sound', '🎵 Klang'], ['help', '❓ Hilfe']],
  chest: [['out', '📤 Aus der Kiste'], ['in', '📥 Einlagern']],
  piano: [['keys', '🎹 Klavier'], ['song', '🎶 Inselmelodie']],
  news: [['paper', '📰 Zeitung'], ['week', '🤝 Wochenziele']],
  book: [['pages', '📸 Momente'], ['photos', '🖼️ Fotos'], ['contest', '🏆 Wettbewerb'], ['anniv', '🎂 Jahrestage']],
};
const TITLES = { depthdoor: '🎵 Die singende Tür', guide: '📘 Inselführer', balloon: '🎈 Ballonplatz', grill: '🔥 Strandgrill', butterfly: '🦋 Schmetterlingshaus', wrecklock: '🔒 Kapitänskajüte', games: '🎲 Spieleabend', stars: '✨ Sternbilder', cable: '🚡 Seilbahn', reef: '🪸 Korallenriff', castle: '🏰 Sandburg', visitor: '💬 Besuch', piano: '🎹 Klavier & Inselmelodie', patterns: '🎨 Muster-Editor', night: '🏮 Nachtmarkt', stall: '🏪 Tauschstand', news: '📰 Inselbote', book: '📸 Fotobuch', catalog: '📦 Möbelkatalog', chest: '🧰 Lagerkiste', give: '🎁 Etwas schenken', mayor: '🏛️ Rathaus', fund: '🏗️ Baustelle', boat: '⛵ Käpt\'n Flossis Boot', boatback: '⛵ Käpt\'n Flossis Boot', tailor: '🧵 Schneiderei Wollknäuel', garden: '🌱 Gärtnerei Knolle', club: '🌙 Mondschein-Club', hut: '🦜 Kikis Tauschhütte', phone: '📱 Inselhandy', map: '🗺️ Inselkarte', turnip: '📈 Rübenbörse', designer: '🧱 Insel-Designer', recipes: '🔨 Rezepte', shop: '🛒 Krämerladen', sell: '🎒 Taschen & Verkauf', orders: '📋 Inselbuch', museum: '🏛️ Museum', friends: '👥 Freunde', emotes: '😊 Emotes', settings: '⚙️ Menü', craft: '🔨 Werkbank', cook: '🍳 Gartenküche', together: '💞 Zusammen', mail: '💌 Briefkasten', contest: '🏆 Turnierstand', diary: '📔 Kuschel-Tagebuch', fests: '🎉 Festkalender', letter: '✍️ Brief schreiben' };

// Kopfleisten-Farbe je Fenster: Rosa für alles zu zweit, Grün für Garten & Natur, Blau fürs Meer und die Technik, Flieder für Abend & Musik
const PANEL_KIND = Object.fromEntries(Object.entries({
  love: ['herz', 'bind10', 'wedding', 'give', 'mail', 'letter', 'friends', 'claw11', 'visitor', 'social', 'diary', 'book'],
  green: ['garden', 'butterfly', 'guide', 'farm', 'seeds', 'animals', 'oskar', 'hilde', 'collection', 'museum', 'balloon', 'grill'],
  blue: ['boat', 'boatback', 'reef', 'cable', 'wrecklock', 'depthdoor', 'settings', 'map', 'fish', 'castle', 'hut', 'weather'],
  lilac: ['club', 'night', 'piano', 'patterns', 'games', 'stars', 'dreamshop', 'grubi', 'tailor', 'duel'],
}).flatMap(([k, list]) => list.map(n => [n, k])));
function row(icon, title, sub, buttons, locked) {
  return `<div class="row${locked ? ' locked' : ''}"><div class="ic">${icon}</div><div class="tx"><b>${title}</b><small>${sub}</small></div><div class="bt">${buttons}</div></div>`;
}
// Gegenstand als Kachel mit eigenem Bild (wird von icons.js nachgeladen)
const itemCell = (id, n, buttons) => `<div class="icell" title="${esc(ITEMS[id].name)}">${itemIcon(id)}<b>${esc(ITEMS[id].name)}</b><span class="icn">${n}×</span><div class="ib">${buttons}</div></div>`;
const mi = id => itemIcon(id, 'mini'); // kleines Bild im Text (Zutaten, Wünsche)
const btn = (label, data, cls = '', dis = false, ask = '') => `<button class="btn small ${cls}" data-act='${JSON.stringify(data)}'${ask ? ` data-confirm="${esc(ask)}"` : ''} ${dis ? 'disabled' : ''}>${label}</button>`;
// Laden-Karte: Bild, Name, ein paar Infos als Chips, Knöpfe unten (übersichtlicher als lange Zeilen)
const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;
function pcard(icon, name, info, buttons, o = {}) {
  return `<div class="pcard${o.locked ? ' locked' : ''}${o.have ? ' owned' : ''}">${o.have ? `<span class="pc-have">${o.have}×</span>` : ''}<div class="pc-ic">${icon}</div><b class="pc-name">${name}</b>${o.locked ? `<span class="lv">🔒 ab Level ${o.lvl}</span>` : ''}<div class="pc-info">${info}</div><div class="pc-bt">${buttons}</div></div>`;
}
const grid = cards => `<div class="pgrid">${cards.join('')}</div>`;
const tip = txt => `<details class="tip"><summary>💡 So geht's</summary><p>${txt}</p></details>`;
// Gegenstand mit Preis-/Mengenzeile (Verkauf, Kiste, Schenken)
const cellX = (id, n, sub, buttons) => `<div class="icell">${itemIcon(id)}<b>${esc(ITEMS[id].name)}</b><span class="icn">${n}×</span>${sub ? `<small class="isub">${sub}</small>` : ''}<div class="ib">${buttons}</div></div>`;
const groupHead = (title, extra = '', button = '') => `<div class="ghead"><b>${title}</b>${extra ? `<span>${extra}</span>` : ''}${button}</div>`;

function upgradeRow(s, id) {
  const u = UPGRADES[id], i = upgradeInfo(s, id);
  const sub = `${pips(i.level, i.max)} Jetzt: ${u.desc(i.level)}` + (i.done ? '' : `<br>➜ ${u.desc(i.level + 1)}`);
  if (i.done) return row(u.icon, u.name, sub, '<span class="lv">MAX</span>');
  const locked = i.req > s.level;
  return row(u.icon, u.name + (locked ? lvTag(i.req) : ''), sub, btn(`🪙 ${i.cost}`, { t: 'upgrade', id, lvl: i.level }, 'pink', locked || s.money < i.cost), locked);
}

function placeRow(s, id) {
  const p = PLACE[id], locked = p.lvl > s.level, have = s.inv[id] || 0;
  const info = [p.glow ? chip('✨ leuchtet nachts') : '', p.sit ? chip('🪑 zum Sitzen') : '', p.kind === 'producer' ? chip('🍎 trägt Obst') : '', p.farm ? chip('🐾 Tiere') : ''].join('');
  return pcard(ITEMS[id] ? itemIcon(id) : p.icon, p.name, info || (p.desc ? `<small>${p.desc}</small>` : ''), btn(`🪙 ${p.buy.toLocaleString('de-DE')}`, { t: 'buy', id, n: 1 }, p.fence ? 'white' : 'pink', locked || s.money < p.buy) + (p.fence ? btn(`10× 🪙${(p.buy * 10).toLocaleString('de-DE')}`, { t: 'buy', id, n: 10 }, 'pink', locked || s.money < p.buy * 10) : ''), { have, locked, lvl: p.lvl });
}

const SHOP = {
  seeds(s) {
    const sea = seasonOf(s.day);
    let h = tip(`Samen kaufen ➜ unten in der Leiste wählen ➜ irgendwo auf den Rasen pflanzen ➜ gießen 💧 (gegossen wachsen sie dreimal so schnell). Blumen blühen nach dem Pflücken immer wieder nach.`);
    h += `<div class="note">Jetzt ist ${SEASONS[sea][1]} <b>${SEASONS[sea][0]}</b> – Samen mit <b style="color:#4a9a3a">✓ Saison</b> wachsen jetzt am besten.</div>`;
    const cards = { flower: [], veg: [] };
    for (const [k, c] of Object.entries(CROPS)) {
      if (c.garden || c.wild || c.rare) continue;
      const id = 's_' + k, locked = c.lvl > s.level, have = s.inv[id] || 0, ok = c.sea.includes(sea);
      const info = (ok ? chip('✓ Saison', 'ok') : chip(c.sea.map(x => SEASONS[x][1]).join(''))) + chip(`⏱ ${time(c.grow)}`) + (c.regrow ? chip(isFlower(k) ? '🔁 blüht wieder' : '🔁 trägt wieder') : '') + chip(`💰 ${price(s, k)}`);
      (isFlower(k) ? cards.flower : cards.veg).push(pcard(ITEMS[k] ? itemIcon(k) : c.icon, c.name, info,
        btn(`1× 🪙${c.seed}`, { t: 'buy', id, n: 1 }, 'white', locked || s.money < c.seed) + btn(`10× 🪙${c.seed * 10}`, { t: 'buy', id, n: 10 }, 'pink', locked || s.money < c.seed * 10), { have, locked, lvl: c.lvl }));
    }
    h += '<h3>🌷 Blumen</h3>' + grid(cards.flower) + (cards.veg.length ? '<h3>🥕 Gemüse</h3>' + grid(cards.veg) : '');
    return h;
  },
  trees(s) {
    return tip('Obstbäume tragen alle zwei Tage frisches Obst 🍎 – einfach davorstellen und pflücken. Kaufen ➜ in der Leiste wählen ➜ auf den Rasen setzen.')
      + grid(Object.entries(PLACE).filter(([, p]) => p.kind === 'producer' && p.buy && !p.farm).map(([id]) => placeRow(s, id)));
  },
  hof(s) { // Bauernhof-Ecke
    let h = tip('🐔 Hühnerstall und 🐄 Kuhweide aufstellen ➜ jeden Tag füttern (Weizen, Kartoffeln, Karotten oder Äpfel aus eurem Garten) ➜ streicheln. Gefütterte Tiere legen Eier und geben Milch für die Küche – glückliche Tiere (💗💗💗) geben sogar mehr, und manchmal gibt es eine Überraschung!');
    h += grid(Object.entries(PLACE).filter(([id, p]) => p.farm || id === 'futterautomat').map(([id]) => placeRow(s, id)));
    const farms = Object.values(s.obj || {}).filter(o => PLACE[o?.k]?.farm);
    if (farms.length) h += '<h3>🏡 Eure Tiere</h3>' + farms.map(o => row(ITEMS[o.k] ? itemIcon(o.k) : PLACE[o.k].icon, PLACE[o.k].name, `${o.fed === s.day ? '🌾 heute gefüttert' : '😋 hat Hunger'} · ${o.pet === s.day ? '🤗 gestreichelt' : 'möchte gestreichelt werden'} · ${'💗'.repeat(Math.ceil(Math.min(10, o.h || 0) / 2)) || '🤍'}`, '')).join('');
    return h;
  },
  food(s) {
    return tip('Zutaten für die Gartenküche 🍳 – zusammen mit eurem Obst, Gemüse und Fisch werden daraus leckere Gerichte.')
      + grid(['mehl', 'zucker', 'milch', 'ei'].map(id => { const it = ITEMS[id]; return pcard(itemIcon(id), it.name, chip('🍳 Zutat'), btn(`1× 🪙${it.buy}`, { t: 'buy', id, n: 1 }, 'white', s.money < it.buy) + btn(`5× 🪙${it.buy * 5}`, { t: 'buy', id, n: 5 }, 'pink', s.money < it.buy * 5), { have: s.inv[id] || 0 }); }));
  },
  farm(s) {
    const i = upgradeInfo(s, 'house');
    return `<div class="note">Mehr Platz für Möbel: Ein größeres Haus hat ein größeres Zimmer. Den Ausbau macht jetzt das 🏛️ <b>Rathaus</b> (Tab „Haus & Kredit“) – bezahlt wird bequem über den Hauskredit.</div>`
      + row('🏡', UPGRADES.house.desc(i.level), `${pips(i.level, i.max)}${s.loan ? ` · Hauskredit offen: ${money(s.loan)}` : ''}`, '');
  },
  tools(s) {
    let h = `<div class="note">Bessere Werkzeuge: Die Gießkanne gießt mehr Blumen auf einmal (${AREA_NAME.slice(1).join(' ➜ ')}), mit der besseren Angel beißen seltene Fische.</div>`;
    for (const [id, u] of Object.entries(UPGRADES)) if (u.tab === 'tools') h += upgradeRow(s, id);
    // Inselleben 33: Zubehör – mehr Beute, Seltenes öfter und Legenden, die es nur damit gibt
    h += '<h3>🧰 Zubehör</h3><div class="note">Macht eure Werkzeuge ergiebiger: mehr Beute, seltene Funde öfter – und ab Stufe 2 Legenden wie Königslachs, Mondspinner oder Riesenmuschel, die es nur mit Zubehör gibt. Gilt für alle auf der Insel – auch im Kiefernwald, in der Kristallhöhle, im Moor, auf der Tropeninsel und beim Hochsee-Angeln.</div>';
    for (const [id, u] of Object.entries(UPGRADES)) if (u.tab === 'kit') h += upgradeRow(s, id);
    h += '<h3>🎒 Ausrüstung</h3>';
    for (const id of ['leiter', 'sprungstab']) { const it = ITEMS[id], own = s.inv[id] > 0; h += row(itemIcon(id), `${it.name}${it.lvl > s.level ? ` <span class="lv">ab Level ${it.lvl}</span>` : ''}`, it.desc, own ? '<span class="lv">vorhanden</span>' : btn(money(buyPrice(s, it.buy)), { t: 'buy', id, n: 1 }, 'pink', s.money < buyPrice(s, it.buy) || it.lvl > s.level), it.lvl > s.level && !own); }
    const ws = s.inv.neopren > 0;
    h += row('🤿', 'Neoprenanzug' + (ws ? ' <span class="lv">✓ gekauft</span>' : ''), 'Damit könnt ihr alle im Meer schwimmen und bei Luftblasen 🫧 nach Meerestieren tauchen.', ws ? '' : btn('🪙 3000', { t: 'buy', id: 'neopren', n: 1 }, 'pink', s.money < 3000));
    for (const [id, price, lv, text] of [['fernglas', 2400, 1, 'In der Leiste wählen und Ausschau halten: 20 Vögel fürs Naturbuch.'], ['schlitten', 2200, 1, 'Im Winter über den Schnee sausen – in der Leiste auf- und absteigen.'], ['kanu', 6800, 3, 'An der Flussmündung einsteigen und flussaufwärts paddeln – bis zur Grotte hinter dem Wasserfall.'], ['drache', 1800, 1, 'Am Strand steigen lassen: Im richtigen Moment ziehen, wenn eine Böe kommt. Frühlings- und Herbst-Samstage: Drachenfest!'], ['fahrrad', 4500, 2, 'Fast doppelt so schnell über die Insel – in der Leiste wählen und auf- oder absteigen.']]) {
      const got = s.inv[id] > 0, lk = s.level < lv;
      h += row(itemIcon(id), ITEMS[id].name + (got ? ' <span class="lv">✓ gekauft</span>' : lk ? lvTag(lv) : ''), text, got ? '' : btn(`🪙 ${price}`, { t: 'buy', id, n: 1 }, 'pink', lk || s.money < price));
    }
    const bs = s.inv.baumschaufel > 0, bl = s.level < 2;
    h += row(itemIcon('baumschaufel'), 'Baumschaufel' + (bs ? ' <span class="lv">✓ gekauft</span>' : bl ? lvTag(2) : ''), 'Gräbt Bäume und Palmen samt Wurzelballen aus – in der Leiste wählen und woanders auf den Rasen (Palmen auch auf Sand) setzen.', bs ? '' : btn('🪙 2800', { t: 'buy', id: 'baumschaufel', n: 1 }, 'pink', bl || s.money < 2800), bl && !bs);
    // Inselleben 34: Kopfschmuck zum Verschenken (Nachbarn setzen ihn auf) und Medizin für kranke Nachbarn
    h += '<h3>🎁 Geschenke & Apotheke</h3>';
    for (const id of [...Object.keys(ITEMS).filter(k => ITEMS[k].hat), 'medizin']) { const it = ITEMS[id], lk = (it.lvl || 1) > s.level, c = buyPrice(s, it.buy); h += row(itemIcon(id), it.name + (s.inv[id] > 0 ? ` <span class="lv">${s.inv[id]}×</span>` : lk ? lvTag(it.lvl) : ''), it.hat ? 'Einem Nachbarn schenken – er setzt ihn gleich auf' : it.desc, btn(money(c), { t: 'buy', id, n: 1 }, 'pink', lk || s.money < c), lk); }
    // Inselleben 35: Sachen für die Hand (eins genügt) und Fallgruben
    h += '<h3>🎈 Spielzeug & Streiche</h3>';
    for (const id of [...Object.keys(ITEMS).filter(k => ITEMS[k].toy), 'fallgrube']) { const it = ITEMS[id], lk = (it.lvl || 1) > s.level, c = buyPrice(s, it.buy), n = s.inv[id] || 0; h += row(itemIcon(id), it.name + (n ? ` <span class="lv">${it.toy ? '✓ gekauft' : n + '×'}</span>` : lk ? lvTag(it.lvl) : ''), it.desc, it.toy && n ? '' : btn(money(c), { t: 'buy', id, n: 1 }, 'pink', lk || s.money < c), lk); }
    return h;
  },
  goods(s) {
    let h = '<div class="note">Gute Beziehungen zum Krämerladen: Er zahlt euch mehr für eure Sachen.</div>';
    for (const [id, u] of Object.entries(UPGRADES)) if (u.tab === 'goods') h += upgradeRow(s, id);
    return h;
  },
  furn(s, g) {
    const cats = { sitzen: '🪑 Sitzen', tische: '🍽️ Tische', betten: '🛏️ Schlafen & Schränke', licht: '💡 Licht', kueche: '🍳 Küche', bad: '🛁 Bad', teppiche: '🟫 Teppiche', pflanzen: '🪴 Pflanzen', deko: '🧸 Deko', wand: '🖼️ Wand', regale: '📚 Regale' };
    const q = g?.shopQ, flt = q ? '' : g?.furnCat || '', fchip = (v, l) => `<button class="btn small ${flt === v ? 'pink' : 'white'}" data-act='${JSON.stringify({ ui: 'f:furncat', c: v })}'>${l}</button>`;
    const tile = (v, ic, l, c, n) => `<button data-act='${JSON.stringify({ ui: 'f:furncat', c: v })}'><span class="ai" style="background:${c}">${ic}${n ? `<i>${n}</i>` : ''}</span><small class="fl">${l}</small></button>`;
    const shop = Object.entries(FURNITURE).filter(([, f]) => !f.rare);
    let h = '';
    if (!flt && !q) { // Startseite: ein Bild je Zimmer – antippen zeigt alles dafür
      const n = {}; for (const [id, f] of shop) n[roomOf(id, f)] = (n[roomOf(id, f)] || 0) + 1;
      return tip('Möbel fürs Haus: Zimmer antippen ➜ kaufen ➜ ins Haus gehen 🚪 ➜ 🔨 Baumodus ➜ Möbel wählen ➜ aufs Feld tippen. Kleine Deko lässt sich auf Tische, Kommoden, Regale und Betten stellen; Teppiche passen auch darunter. Oben könnt ihr auch einfach suchen 🔍')
        + `<h3>🏠 Nach Zimmern</h3><div class="apps rooms">${ROOMS.filter(([k]) => n[k]).map(([k, ic, l, c]) => tile('room:' + k, ic, l, c, n[k])).join('')}</div>`
        + `<h3>✨ Mehr</h3><div class="apps rooms">${tile('style', '🖌️', 'Tapete & Boden', '#f6e0c8')}${tile('use:small', '🫖', 'Zum Abstellen', '#e8f0d8')}${tile('use:top', '🗄️', 'Mit Abstellfläche', '#efe3d2')}${tile('sets', '📚', 'Serien', '#ffe9a8')}</div>`;
    }
    if (!q) h += `<div class="pattools chips">${fchip('', '⬅️ Alle Zimmer')}${ROOMS.map(([k, ic, l]) => fchip('room:' + k, `${ic} ${l}`)).join('')}</div>`;
    const sw = (kind, list) => `<div class="swatches">${list.map(([id, l, c]) => `<button title="${l}" style="background:${c};width:44px;height:44px;border-radius:12px" data-act='${JSON.stringify({ t: 'hstyle', kind, id })}' class="${s.home[kind] === id ? 'on' : ''}"></button>`).join('')}</div>`;
    if (flt === 'style') return h + `<div class="row"><div class="ic">🖌️</div><div class="tx"><b>Tapete <span class="lv">🪙 350</span></b><small>${styleDef('wall', s.home.wall)?.[1] || ''}</small>${sw('wall', WALLS.filter(w => E22.styleOk(s, 'wall', w[0])))}</div></div>`
      + `<div class="row"><div class="ic">🪵</div><div class="tx"><b>Boden <span class="lv">🪙 350</span></b><small>${styleDef('floor', s.home.floor)?.[1] || ''}</small>${sw('floor', FLOORS.filter(w => E22.styleOk(s, 'floor', w[0])))}</div></div>`;
    if (flt === 'sets' || flt.startsWith('set:')) h += `<div class="note" style="margin-bottom:2px">Serien: vier verschiedene Stücke im Haus = +${SET_BONUS.toLocaleString('de-DE')} Wohnwert-Punkte</div><div class="pattools chips">${Object.entries(FURN_SETS).filter(([k]) => shop.some(([, f]) => f.set === k)).map(([k, [ic, n]]) => fchip('set:' + k, `${ic} ${n}`)).join('')}</div>`;
    if (flt === 'sets') return h;
    const set = flt.startsWith('set:') ? flt.slice(4) : null, only = flt.startsWith('cat:') ? flt.slice(4) : null, room = flt.startsWith('room:') ? flt.slice(5) : null;
    if (set) {
      const mine = new Set([s.home, ...Object.values(s.xrooms || {})].flatMap(h => [h?.items, h?.rugs, h?.walls, h?.tops].flatMap(m => Object.values(m || {}))).map(o => o.k).filter(k => FURNITURE[k]?.set === set));
      h += `<div class="note">${FURN_SETS[set][0]} <b>${FURN_SETS[set][1]}</b>: ${mine.size} von ${SET_MIN} verschiedenen Stücken im Haus${mine.size >= SET_MIN ? ' – Serie vollständig! ✨' : ''}</div>`;
    }
    for (const [c, label] of Object.entries(cats)) {
      if (only && c !== only) continue;
      const list = shop.filter(([id, f]) => f.cat === c && (!set || f.set === set) && (!room || roomOf(id, f) === room) && (flt !== 'use:small' || f.small) && (flt !== 'use:top' || f.top) && (!q || match(f.name, q)));
      if (!list.length) continue;
      h += `<h3>${label}</h3>` + grid(list.map(([id, f]) => {
        const locked = f.lvl > s.level, have = s.inv[id] || 0;
        const info = chip(`${f.w}×${f.d}`) + (f.set && !set ? chip(`${FURN_SETS[f.set][0]} ${FURN_SETS[f.set][1]}`) : '') + (f.sit ? chip('🪑 Sitzen') : '') + (f.bed ? chip('😴 Schlafen') : '') + (f.store ? chip('🧰 Lager') : '') + (f.glow ? chip('✨ Licht') : '');
        return pcard(itemIcon(id), f.name, info, f.buy ? btn(`🪙 ${f.buy.toLocaleString('de-DE')}`, { t: 'buy', id, n: 1 }, 'pink', locked || s.money < f.buy) : `<span class="lv">🔨 ${f.craft ? 'Werkbank' : 'nicht im Laden'}</span>`, { have, locked, lvl: f.lvl });
      }));
    }
    return h;
  },
  deco(s) {
    return tip('Macht eure Insel schön! Kaufen ➜ 🔨 Baumodus ➜ aufstellen. Drehen: R oder im Baumodus den Dreh-Knopf. Aufheben im Baumodus mit ✋.')
      + '<h3>🚧 Zäune & Tore</h3>' + tip('Zäune verbinden sich von selbst mit ihren Nachbarn – einfach Stück für Stück nebeneinander setzen. Tore schwingen auf, wenn jemand kommt.')
      + grid(Object.entries(PLACE).filter(([, p]) => p.buy && (p.fence || p.gate)).map(([id]) => placeRow(s, id)))
      + '<h3>🏮 Deko</h3>' + grid(Object.entries(PLACE).filter(([, p]) => p.kind === 'deco' && p.buy && !p.garden && !p.fence && !p.gate && !p.excl).map(([id]) => placeRow(s, id)));
  },
};

// Handy-Apps mit Hinweispunkt (Zahl = wie viele, ! = etwas wartet). 🎪 Heute zählt alles zusammen, was gerade wartet.
export function phoneApps(s, g) {
  const ready = s.orders.filter(o => (s.inv[o.item] || 0) >= o.n).length + (s.quest.done ? 1 : 0) + s.daily.filter(d => d.done && !d.claimed).length;
  const canMuseum = MUSEUM_ALL.filter(id => !s.museum?.[id] && s.inv[id] > 0).length;
  const apps = [['map', '🗺️', 'Karte', '#7fd3a8'], ['shop', '🛍️', 'Bestellen', '#ffb36b'], ['sell', '🎒', 'Taschen', '#f7a8c4'], ['quests', '📜', 'Inselbuch', '#ffd66b', ready],
    ...apps20(s), ...apps21(s), ...apps24(s), ...apps28(s), ...apps34(s), ...apps39(s, g), ['album', '📖', 'Sammelbuch', '#9fd0ff'], ['museum', '🏛️', 'Museum', '#b8c8d8', canMuseum], ['recipes', '🔨', 'Rezepte', '#e3b47c'], ['turnip', '📈', 'Rübenkurs', '#c9b2ff', turnipSeller(s) ? '!' : 0],
    ['build', '🔨', 'Bauen', '#f4a582'], ...apps17(s), ...apps19(s), ['designer', '🧱', 'Wege', '#e8b896'], ['friends', '👥', 'Freunde', '#a8e2cf'], ['plus13', '⭐', 'Fleißkärtchen', '#ffe9a8', plusReady(s)], ...apps15(s, g), ...apps16(s, g), ['deliv14', '📦', 'Lieferdienst', '#ffe2b8', delivOpen(s)], ['scat14', '📖', 'Katalog', '#ffd9e3'], ['outfits14', '👗', 'Outfits', '#e9dcff'], ['ext14', '🏡', 'Fassade', '#d9ecff'], ['goals', '🏆', 'Erfolge', '#ffe08a'], ['emotes', '😊', 'Gefühle', '#ffc8dc'],
    ['camera', '📷', 'Kamera', '#c4ccd4'], ['sky', '🔭', 'Himmel', '#7f8fd8'], ['diary', '📔', 'Tagebuch', '#ffb7c8'], ['fests', '🎉', 'Feste', '#ffd09a', festOf(s.day) || softFestOf(s.day) || birthdayOf(s.day) ? '!' : 0],
    ['news', '📰', 'Zeitung', '#f2e6c9', s.paper?.day === s.day && g.readPaper !== s.day ? '1' : 0], ['book', '📸', 'Fotobuch', '#ffcfb8'], ['patterns', '🎨', 'Muster', '#e9c6ff'], ['piano', '🎹', 'Melodie', '#c9e4ff'], ['stars', '✨', 'Sternbilder', '#8f9ee8'], ['guide', '📘', 'Inselführer', '#9fd8c8', guideList(s).filter(x => !x.done).length > 25 ? '!' : 0], ['catalog', '📦', 'Katalog', '#cfe3c4'], ['settings', '⚙️', 'Optionen', '#d8cfc2'], ...APPS_W, ...APPS_V.map(a => (a[0] === 'hunt' && (s.hunts || []).some(h => !h.found && h.who !== myKey(g)) ? [...a, '!'] : a)), ...APPS_6, ...APPS_7, ...APPS_8, ...APPS_10];
  const h = apps.find(a => a[0] === 'heute20');
  if (h) h[4] = waitingOf(apps).length;
  return apps;
}
// Handy-Startseite: das Wichtigste oben, alles andere in Ordnern nach Zweck (Apps, die in keinem Ordner stehen, erscheinen unten)
const PINNED = ['heute20', 'map', 'shop', 'sell', 'quests', 'level21', 'build', 'news', 'settings'];
export const FOLDERS = [
  ['f_home', '🏡', 'Wohnen & Stil', '#ffe0d0', ['haus17', 'studio28', 'ext14', 'housing', 'catalog', 'scat14', 'recipes', 'designer', 'patterns', 'outfits14', 'fashion']],
  ['f_green', '🌿', 'Natur & Entdecken', '#d9f2e0', ['garden', 'florist', 'nature6', 'petschool', 'w16', 'hunt', 'pirate', 'sky', 'stars']],
  ['f_coll', '📚', 'Sammeln', '#cfe3ff', ['album', 'museum', 'nature', 'entdecker24', 'stamps', 'goals', 'guide']],
  ['f_trade', '💰', 'Handel & Aufträge', '#ffe9a8', ['turnip', 'geld19', 'deliv14', 'plus13']],
  ['f_love', '💞', 'Zu zweit', '#ffd0e0', ['friends', 'emotes', 'herz', 'diary', 'book', 'camera', 'capsule', 'review', 'penpal']],
  ['f_fun', '🎉', 'Feste & Spaß', '#ffd9a8', ['fests', 'calendar', 'party', 'cookie15', 'advent15', 'kostuem15', 'fairinfo', 'olympia', 'duel', 'band', 'piano', 'fwedit']],
];
const waitingOf = apps => apps.filter(a => a[4] && a[0] !== 'guide'); // der Inselführer ist ein Nachschlagebuch, kein Auftrag
export const waitingCount = (s, g) => phoneApps(s, g).find(a => a[0] === 'heute20')?.[4] || 0; // für den Punkt am Handy-Knopf
const beds = s => { // [erntereif, durstig]
  let ripe = 0, dry = 0;
  for (const t of Object.values(s.tiles || {})) { const C = t?.c && CROPS[t.c.k]; if (!C) continue; if (t.c.g >= C.grow) ripe++; else if (!(t.w > 0)) dry++; }
  return [ripe, dry];
};
// 🎪 Heute: was gerade wartet, mit einem Tipp dorthin – dazu reife und durstige Beete
function waitingHtml(s, g) {
  const list = waitingOf(phoneApps(s, g)).filter(a => a[0] !== 'heute20');
  const [ripe, dry] = beds(s);
  let h = '<h3>📋 Wartet auf euch</h3>' + (list.length ? `<div class="apps">${list.map(appBtn).join('')}</div>` : '<div class="note">Gerade wartet nichts – genießt den Tag! 💕</div>');
  if (ripe) h += `<div class="row"><div class="ic">🌾</div><div class="tx"><b>${ripe} Beet${ripe === 1 ? '' : 'e'} erntereif</b><small>Mit der Hand oder Sichel ernten</small></div></div>`;
  if (dry) h += `<div class="row"><div class="ic">💧</div><div class="tx"><b>${dry} Beet${dry === 1 ? '' : 'e'} durstig</b><small>Mit der Gießkanne wachsen sie wieder</small></div></div>`;
  return h;
}
const appBtn = ([id, ic, l, c, dot]) => `<button data-ui="app" data-app="${id}"><span class="ai" style="background:${c}">${ic}${dot ? `<i>${dot}</i>` : ''}</span><small>${l}</small></button>`;

const PANELS = {
  shop: (s, g, tab) => SHOP[tab](s, g),
  sell(s, g) {
    const ask = g.settings?.confirmSell !== false, fmtN = n => n.toLocaleString('de-DE');
    const all = Object.entries(s.inv).filter(([id, n]) => n > 0 && ITEMS[id]);
    const sellable = all.filter(([id]) => price(s, id) > 0), keep = all.filter(([id]) => !(price(s, id) > 0));
    const worth = list => list.filter(([id]) => !ITEMS[id].turnip).reduce((t, [id, n]) => t + price(s, id) * n, 0), total = worth(sellable);
    let h = `<div class="sumbar"><div class="sb-tx"><b>🎒 ${(n => `${n} ${n === 1 ? 'Sache' : 'Sachen'}`)(all.reduce((t, [, n]) => t + n, 0))} in deiner Tasche</b><small>Verkaufswert: <b>🪙 ${fmtN(total)}</b></small></div>${btn(`Alles verkaufen<br><b>+🪙 ${fmtN(total)}</b>`, { t: 'sellAll' }, 'pink', !total, ask && total >= 3000 ? `Wirklich ALLES für ${fmtN(total)} Taler verkaufen – auch Material, Edelsteine und Möbel?` : '')}</div>`;
    const kit = Object.entries(UPGRADES).filter(([id, u]) => u.tab === 'kit' && s.up[id] > 0).map(([id, u]) => `${u.icon} ${u.name} ${'★'.repeat(s.up[id])}`);
    if (kit.length) h += `<div class="note">🧰 <b>Zubehör:</b> ${kit.join(' · ')}</div>`; // Inselleben 33: was die Insel an Zubehör besitzt
    if (!sellable.length) h += '<div class="note">Noch nichts zu verkaufen. Schüttelt Bäume, sammelt Muscheln, angelt! 🍎🐚🎣</div>';
    for (const [k, title, list] of grouped(sellable)) {
      const sum = worth(list);
      h += groupHead(title, `🪙 ${fmtN(sum)}`, sum ? btn('Alle verkaufen', { t: 'sellAll', g: k }, 'white', false, ask && sum >= 3000 ? `${title.split(' ').slice(1).join(' ')} für ${fmtN(sum)} Taler verkaufen?` : '') : '');
      h += `<div class="itemgrid">${list.map(([id, n]) => { const p = price(s, id); return cellX(id, n, `je 🪙 ${fmtN(p)}${n > 1 ? ` · alle 🪙 ${fmtN(p * n)}` : ''}`, btn('1', { t: 'sell', id, n: 1 }, 'white', false, ask && p >= 5000 ? `${ITEMS[id].name} für ${fmtN(p)} Taler verkaufen?` : '') + (n > 1 ? btn('Alle', { t: 'sell', id, n }, 'pink', false, ask && p * n >= 5000 ? `${n}× ${ITEMS[id].name} für ${fmtN(p * n)} Taler verkaufen?` : '') : '')); }).join('')}</div>`;
    }
    if (keep.length) {
      const why = id => ITEMS[id].seed ? 'Samen' : ITEMS[id].place ? 'zum Aufstellen' : ITEMS[id].furn ? 'Möbel' : ITEMS[id].turnip ? 'heute nicht' : id === 'faule_ruebe' ? 'verfault' : ITEMS[id].gear ? 'Werkzeug' : 'behalten';
      h += `<details class="keep"><summary>🔒 Nicht verkäuflich (${keep.length} Sorten)</summary><div class="itemgrid">${keep.map(([id, n]) => cellX(id, n, why(id), '')).join('')}</div></details>`;
    }
    return h;
  },
  orders(s, g, tab) {
    if (tab === 'goals') {
      const done = ACHIEVEMENTS.filter(a => s.ach[a.id]).length;
      let h = `<div class="note">Gemeinsame Ziele – jedes bringt eine Belohnung. Geschafft: <b>${done}/${ACHIEVEMENTS.length}</b></div><div class="bar"><i style="width:${done / ACHIEVEMENTS.length * 100}%"></i></div><br>`;
      for (const a of ACHIEVEMENTS) {
        const ok = s.ach[a.id];
        h += `<div class="row${ok ? ' done' : ' locked'}"><div class="ic">${ok ? a.icon : '🔒'}</div><div class="tx"><b>${a.name}</b><small>${a.desc}${ok ? ` · geschafft an Tag ${ok}` : ''}</small></div><div class="bt">${money(a.reward)}</div></div>`;
      }
      return h;
    }
    if (tab === 'quests') {
      const q = STORY[s.quest.i], rw = x => [x.money ? money(x.money) : '', ...Object.entries(x.items || {}).map(([id, n]) => `${n}× ${ITEMS[id]?.icon || ''} ${ITEMS[id]?.name || id}`)].filter(Boolean).join(' · ');
      let h = `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">Kapitel ${Math.min(s.quest.i + 1, STORY.length)}/${STORY.length}</span><b>📜 Insel-Geschichte</b></div>`;
      h += q ? `<h3>${q.title}</h3><p>${q.desc}</p><div class="bar big"><i style="width:${Math.min(1, s.quest.p / q.n) * 100}%"></i><span>${Math.min(s.quest.p, q.n)}/${q.n}</span></div>
        <div class="qh-rw">🎁 ${rw(q)}</div>${s.quest.done ? btn('Belohnung abholen 🎁', { t: 'claim', q: 'story' }, 'pink glow') : ''}`
        : '<h3>🎉 Geschichte abgeschlossen!</h3><p>Ihr habt alle Kapitel geschafft. Ihr seid echte Insel-Stars!</p>';
      h += '</div><h3>☀️ Aufgaben für heute</h3><div class="note">Jeden Morgen gibt es drei neue Aufgaben.</div>';
      s.daily.forEach((d, i) => {
        const [title, , n, reward] = DAILY[d.i];
        h += `<div class="row${d.claimed ? ' done' : ''}"><div class="ic">${d.claimed ? '✅' : d.done ? '🎁' : '⭐'}</div><div class="tx"><b>${title}</b><small>Belohnung ${money(reward)} + 10 ⭐</small><div class="bar"><i style="width:${Math.min(1, d.p / n) * 100}%"></i></div></div>
          <div class="bt">${d.claimed ? '<span class="lv">erledigt</span>' : d.done ? btn('Abholen', { t: 'claim', q: i }, 'pink') : `<span class="lv">${Math.min(d.p, n)}/${n}</span>`}</div></div>`;
      });
      return h;
    }
    if (tab === 'friends') {
      let h = '<div class="note">Plaudert jeden Tag mit euren Nachbarn und macht ihnen Geschenke – je mehr Herzen, desto mehr verraten sie über sich (und schicken euch Briefe 💌).</div>';
      for (const [id, N] of Object.entries(NPCS)) {
        if (N.visitor) continue;
        const hh = hearts(s, id), n = s.npc[id] || {};
        const lk = hh >= 2 ? N.likes.map(i => ITEMS[i].icon).join(' ') : '❔❔', lv = hh >= 4 ? N.loves.map(i => ITEMS[i].icon).join(' ') : '❔';
        h += `<div class="row"><div class="ic">${N.icon}</div><div class="tx"><b>${N.name} <span class="lv">${N.role}</span></b><small>${N.bio}</small>
          <small>💕 ${'❤️'.repeat(hh)}${'🤍'.repeat(10 - hh)}</small><small>Mag: ${lk} · Liebt: ${lv}${n.talk === s.day ? ' · 💬 heute geplaudert' : ''}${n.gift === s.day ? ' · 🎁 beschenkt' : ''}</small></div></div>`;
      }
      return h;
    }
    if (tab === 'album') {
      const n = Object.keys(s.album).filter(k => !['flaschenpost', 'schatz', 'sternsplitter'].includes(k)).length, all = ALBUM.fish.length + ALBUM.sea.length + ALBUM.bug.length + ALBUM.fossil.length + ALBUM.shell.length + ALBUM.gem.length + ALBUM.mush.length;
      const where = { river: '🏞️ Fluss', sea: '🌊 Meer', pond: '🪷 Teich', bach: '🌼 Wiesenbach' };
      const info = { ...Object.fromEntries(FISH.map(f => [f[0], `${where[f[6]]} ${(f[5] || []).map(x => SEASONS[x][1]).join('') || ''}${f[9] ? '· 🪱 Köderdose' : ''}`])), ...Object.fromEntries(SHELLS.map(f => [f[0], '🏖️ Strand'])), ...Object.fromEntries(SEA.map(f => [f[0], f[5] ? '🤿 Tauchen · 🔦 Taucherlampe' : '🤿 Tauchen'])),
        ...Object.fromEntries(BUGS.map(b => [b[0], b[5] === 'tropic' ? '🏝️ Tropeninsel' : b[5] === 'moor' ? '🪷 Seerosenmoor' : b[4].map(x => SEASONS[x][1]).join('') + (b[5] === 'night' ? ' 🌙' : b[5] === 'day' ? ' ☀️' : '') + (b[9] === 'lure' ? ' · 🍯 Lockstoff' : b[9] === 'danger' ? ' · ⚠️ jagt euch nachts' : '')])),
        ...Object.fromEntries(FOSSILS.map(f => [f[0], 'Ausgraben'])), ...Object.fromEntries(ALBUM.gem.map(k => [k, k === 'diamant' ? '⛏️ Felsen mit der Spitzhacke' : k === 'goldnugget' ? 'Felsen & Höhle' : ['mondstein', 'topas', 'smaragd', 'regenbogenkristall'].includes(k) ? '🏮 Höhlen-Tiefen' : '💎 Kristallhöhle'])), ...Object.fromEntries(ALBUM.mush.map(k => [k, '🌲 Kiefernwald'])) };
      const sec = (t, ids) => `<h3>${t}</h3><div class="album">${ids.map(id => s.album[id]
        ? `<div class="got" title="${ITEMS[id].name}"><span>${itemIcon(id)}</span><small>${ITEMS[id].name}</small><i>${s.album[id]}×</i></div>`
        : `<div title="${info[id] || ''}"><span>❔</span><small>${info[id] || '???'}</small></div>`).join('')}</div>`;
      return `<div class="note">Alles, was ihr fangt und ausgrabt, wird hier eingetragen. Gesammelt: <b>${n}/${all}</b></div><div class="bar"><i style="width:${n / all * 100}%"></i></div>` +
        sec('🎣 Fische', ALBUM.fish) + sec('🤿 Meerestiere', ALBUM.sea) + sec('🦋 Insekten', ALBUM.bug) + sec('🦴 Funde', ALBUM.fossil) + sec('🐚 Muscheln', ALBUM.shell) + sec('💎 Edelsteine', ALBUM.gem) + sec('🍄 Pilze', ALBUM.mush);
    }
    if (tab === 'stats') {
      const st = s.stats, pct = Math.round(s.xp / needXp(s.level) * 100);
      const line = (i, l, v) => row(i, l, '', `<b>${v}</b>`);
      return line('🏝️', esc(s.name), `Tag ${s.day}`) + line('⭐', 'Insel-Level', `${s.level} (${pct}%)`) + line('🍎', 'Obst gepflückt', st.fruit || 0) + line('🌷', 'Blumen & Gemüse geerntet', st.harvested) + line('🎣', 'Fische gefangen', st.fish) +
        line('🐚', 'Muscheln gesammelt', st.shells || 0) + line('🏛️', 'Im Museum', `${Object.keys(s.museum || {}).length}/${MUSEUM_ALL.length}`) + line('💬', 'Wünsche erfüllt', st.orders) + line('💰', 'Taler verdient', st.earned.toLocaleString('de-DE')) + line('🏮', 'Aufgestellte Dinge', Object.keys(s.obj).length);
    }
    let h = '<div class="note">Eure Nachbarn wünschen sich Dinge von der Insel – sie zahlen extra und mögen euch danach noch mehr! Alle 3 Tage kommen neue Wünsche.</div>';
    s.orders.forEach((o, i) => {
      const have = s.inv[o.item] || 0, it = ITEMS[o.item], N = NPCS[o.npc];
      const say = N ? (lines[o.day + o.item + o.npc] ||= requestLine(o.npc, it.name, o.n)) : '';
      h += row(itemIcon(o.item), `${N ? N.icon + ' ' + N.name + ': ' : ''}${o.n}× ${it.name}`, (say ? `„${esc(say)}“<br>` : '') + `Ihr habt ${Math.min(have, o.n)}/${o.n} · Lohn ${money(o.reward)} + ${o.xp} ⭐<div class="bar"><i style="width:${Math.min(1, have / o.n) * 100}%"></i></div>`, btn('Abgeben', { t: 'order', i, item: o.item, n: o.n }, 'pink', have < o.n));
    });
    return h;
  },
  friends(s, g) {
    const link = g.server ? `${location.origin}${location.pathname}#welt=${g.server.key}` : g.code ? `${location.origin}${location.pathname}?join=${g.code}` : '';
    let h = g.server
      ? `<div class="row"><div class="ic">🌍</div><div class="tx"><b>Serverwelt</b><small>Diese Insel liegt auf eurem Server. Dein Lieblingsmensch kommt einfach über „🌍 Serverwelt“ im Hauptmenü dazu – kein Code nötig. Wer zuletzt geht, speichert für beide.</small></div>
         <div class="bt"><button class="btn small white" data-ui="copy">Link kopieren</button></div></div>`
      : g.code
      ? `<div class="row"><div class="ic">💌</div><div class="tx"><b style="font-size:28px;letter-spacing:5px">${esc(g.code)}</b><small>Schick diesen Code (oder den Link) an deinen Lieblingsmenschen. Sie öffnet das Spiel und gibt ihn bei „Mit Code beitreten“ ein.</small></div>
         <div class="bt"><button class="btn small pink" data-ui="share">Link teilen</button><button class="btn small white" data-ui="copy">Kopieren</button></div></div>`
      : `<div class="note">${g.role === 'host' ? '⏳ Einladen gerade nicht möglich (keine Verbindung zum Vermittlungs-Server). Spielen geht trotzdem!' : ''}</div>`;
    h += `<input type="hidden" id="invlink" value="${esc(link)}">`;
    for (const p of Object.values(g.players)) {
      const kick = (p.id !== g.me ? btn('🎁 Geben', { ui: 'give', id: p.id }, 'pink') + btn('Hinbeamen ✨', { ui: 'goto', id: p.id }) : '') + (g.role === 'host' && p.id !== g.me ? btn('Entfernen', { ui: 'kick', id: p.id }, 'white') : '');
      h += row(`<span style="display:inline-block;width:28px;height:28px;border-radius:50%;background:${esc(p.look?.topColor || '#ccc')};border:3px solid ${esc(p.look?.hairColor || '#fff')}"></span>`, esc(p.name) + (p.id === 'h' ? ' 👑' : '') + (p.id === g.me ? ' (du)' : ''), p.id === 'h' ? (g.server ? 'Hat die Insel gerade offen – gespeichert wird auf dem Server' : 'Host – die Insel wird auf diesem Gerät gespeichert') : g.server ? 'Ist mit auf der Serverwelt' : 'Gast – bekommt automatisch eine Kopie der Insel', kick);
    }
    h += '<div class="note">Jede/r hat eine eigene Tasche – mit „🎁 Geben“ schenkt ihr euch Sachen, oder ihr legt sie in die 🧰 Lagerkiste im Haus. Geteilt sind Taler, Museum und Fortschritt. Jede/r bekommt eine Sicherheitskopie und kann die Insel später auch selbst hosten.</div>';
    return h;
  },
  chest(s, g, tab) {
    const cap = boxCap(s), used = Object.keys(s.box || {}).length, fmtN = n => n.toLocaleString('de-DE');
    let h = `<div class="sumbar"><div class="sb-tx"><b>🧰 ${used} von ${cap} Sorten belegt</b><div class="bar"><i style="width:${cap ? Math.min(100, used / cap * 100) : 0}%"></i></div><small>Die Kiste gehört allen auf der Insel – jede Lagerkiste im Haus = 40 Sorten mehr, eine 🧰 Große Vorratstruhe (Krämerladen ➜ Möbel ➜ Deko, ab Level 8) sogar 250.</small></div></div>`;
    if (!cap) return h + '<div class="note">Stellt erst eine Lagerkiste ins Haus (Krämerladen ➜ Möbel ➜ 🧰).</div>';
    if (tab === 'in') {
      const mine = Object.entries(s.inv).filter(([id, n]) => n > 0 && ITEMS[id]);
      if (!mine.length) return h + '<div class="note">Deine Tasche ist leer.</div>';
      for (const [k, title, list] of grouped(mine)) {
        h += groupHead(title, `${list.length} ${list.length === 1 ? 'Sorte' : 'Sorten'}`, k === 'gear' ? '' : btn('📥 Alle einlagern', { t: 'stashAll', g: k }, 'white'));
        h += `<div class="itemgrid">${list.map(([id, n]) => cellX(id, n, s.box?.[id] ? `${fmtN(s.box[id])}× schon in der Kiste` : '', btn('1', { t: 'stash', item: id, n: 1 }, 'white') + (n > 1 ? btn('Alle', { t: 'stash', item: id, n }, 'pink') : ''))).join('')}</div>`;
      }
      return h;
    }
    const inBox = Object.entries(s.box || {}).filter(([id, n]) => n > 0 && ITEMS[id]);
    if (!inBox.length) return h + '<div class="note">Die Kiste ist noch leer. Oben bei „📥 Einlagern“ legst du Sachen hinein.</div>';
    for (const [k, title, list] of grouped(inBox)) {
      h += groupHead(title, `${list.length} ${list.length === 1 ? 'Sorte' : 'Sorten'}`, btn('📤 Alle nehmen', { t: 'unstashAll', g: k }, 'white'));
      h += `<div class="itemgrid">${list.map(([id, n]) => cellX(id, n, s.inv[id] ? `${fmtN(s.inv[id])}× in deiner Tasche` : '', btn('1', { t: 'unstash', item: id, n: 1 }, 'white') + (n > 1 ? btn('Alle', { t: 'unstash', item: id, n }, 'pink') : ''))).join('')}</div>`;
    }
    return h;
  },
  give(s, g) {
    const p = g.players[g.giveTo], others = Object.values(g.players).filter(q => q.id !== g.me);
    if (!p) return '<div class="note">Dein Lieblingsmensch ist gerade nicht auf der Insel.</div>';
    let h = `<div class="sumbar giveto"><span class="av" style="background:${esc(p.look?.topColor || '#ffb7c8')};border-color:${esc(p.look?.hairColor || '#fff')}"></span><div class="sb-tx"><b>Geschenk für ${esc(p.name)}</b><small>Landet sofort in ihrer/seiner Tasche – tippe auf die Menge.</small></div></div>`;
    if (others.length > 1) h += `<div class="pattools chips">${others.map(q => `<button class="btn small ${q.id === p.id ? 'pink' : 'white'}" data-act='${JSON.stringify({ ui: 'give', id: q.id })}'>${esc(q.name)}</button>`).join('')}</div>`;
    const mine = Object.entries(s.inv).filter(([id, n]) => n > 0 && ITEMS[id]);
    if (!mine.length) return h + '<div class="note">Deine Tasche ist leer.</div>';
    for (const [, title, list] of grouped(mine)) {
      h += groupHead(title);
      h += `<div class="itemgrid">${list.map(([id, n]) => cellX(id, n, '', btn('1', { t: 'give', to: p.id, item: id, n: 1 }, 'white') + (n >= 5 ? btn('5', { t: 'give', to: p.id, item: id, n: 5 }, 'white') : '') + (n > 1 ? btn('Alle', { t: 'give', to: p.id, item: id, n }, 'pink') : ''))).join('')}</div>`;
    }
    return h;
  },
  emotes(s, g) {
    return `<div class="emogrid">${EMOTE_LIST.filter(([e]) => E34.knowsEmote(s, e)).map(([e, l]) => `<button data-ui="emote" data-e="${e}"><span>${e}</span><small>${l}</small></button>`).join('')}</div>` + toys35(s, g) + wand36(s, g);
  },
  together(s, g) {
    const p = g.players[g.together];
    if (!p) return '<div class="note">Dein Lieblingsmensch ist gerade nicht in der Nähe.</div>';
    return `<div class="note">Was möchtest du mit <b>${esc(p.name)}</b> machen?</div><div class="emogrid">${Object.entries(SOCIAL).filter(([k]) => k !== 'found').map(([k, [e, l]]) => `<button data-ui="soc" data-k="${k}"><span>${e}</span><small>${l}</small></button>`).join('')}</div>`;
  },
  phone(s, g) {
    const by = Object.fromEntries(phoneApps(s, g).map(a => [a[0], a]));
    const hour = 6 + s.dayTime * 18, hh = Math.floor(hour), mm = Math.floor((hour % 1) * 60);
    const top = `<div class="phone-top"><b>${s.real ? new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }) : `${hh}:${String(mm).padStart(2, '0')}`}</b><span>${WEEKDAYS[weekday(s.day)]} · ${esc(s.name)}</span></div>`;
    const dir = FOLDERS.find(f => f[0] === g.phoneDir);
    if (dir) return `${top}<div class="phone-dir"><button class="back" data-ui="phonedir" data-dir="" title="Zurück">←</button><b>${dir[1]} ${dir[2]}</b></div>
      <div class="apps">${dir[4].map(id => by[id]).filter(Boolean).map(appBtn).join('')}</div>`;
    const inDir = new Set([...PINNED, ...FOLDERS.flatMap(f => f[4])]);
    const folders = FOLDERS.map(([id, ic, l, c, ids]) => { const list = ids.map(i => by[i]).filter(Boolean); return list.length && `<button data-ui="phonedir" data-dir="${id}" title="${l}: ${list.map(a => a[2]).join(', ')}"><span class="ai fold" style="background:${c}">${list.slice(0, 4).map(a => `<em>${a[1]}</em>`).join('')}${waitingOf(list).length ? `<i>${waitingOf(list).length}</i>` : ''}</span><small class="fl">${l}</small></button>`; });
    return `${top}<div class="apps">${PINNED.map(id => by[id]).filter(Boolean).map(appBtn).join('')}${folders.filter(Boolean).join('')}${Object.values(by).filter(a => !inDir.has(a[0])).map(appBtn).join('')}</div>`;
  },
  map(s) {
    return `<div class="mapwrap"><canvas id="mapcv" width="480" height="480"></canvas></div>
      <div class="note">Tippe auf die Karte – deine Figur läuft dorthin. 🔴 du · 🟣 Mitspieler · Tiere = Nachbarn</div>`;
  },
  designer(s, g) {
    const cur = g.pathType || 'erde';
    return `<div class="note">Verlegt eigene Wege auf der Insel! Wegart wählen ➜ unten das Designer-Werkzeug 🧱 nehmen ➜ auf Rasen oder Sand tippen. Nochmal auf dieselbe Stelle = Weg entfernen. Auf Wegen wachsen keine Blumen und kein Unkraut.</div>
      <div class="emogrid">${Object.entries(PAVE).map(([k, P]) => `<button data-ui="pave" data-k="${k}" class="${cur === k ? 'on' : ''}"><span style="display:block;width:46px;height:46px;margin:0 auto 4px;border-radius:10px;background:${P.col};box-shadow:inset 0 -4px 0 rgba(0,0,0,.12)"></span><small>${P.name}</small></button>`).join('')}
      <button data-ui="pave" data-k="none" class="${cur === 'none' ? 'on' : ''}"><span>🧹</span><small>Nur entfernen</small></button></div>
      <div class="note">Verlegt: <b>${Object.keys(s.paths || {}).length}</b> Wegstücke</div>`;
  },
  turnip(s) {
    const wd = weekday(s.day), T = s.turnip, have = s.inv.ruebe || 0, now = turnipPrice(s);
    let h = '';
    if (turnipSeller(s) && T) {
      h += `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">Sonntag bis 12 Uhr</span><b>🐰 Hoppel</b></div><h3>„Frische Rüben! Heute nur ${T.buy} Taler das Stück!“</h3>
        <p>Kauft Rüben und verkauft sie diese Woche im Krämerladen. Die Preise ändern sich zweimal am Tag – mit Glück zahlt er ein Vielfaches! Aber Achtung: Am nächsten Sonntag sind übrige Rüben verfault.</p>
        <div class="bt" style="display:flex;gap:6px;flex-wrap:wrap">${[10, 50, 100].map(n => btn(`${n}× 🪙${(T.buy * n).toLocaleString('de-DE')}`, { t: 'buyTurnip', n }, 'pink', s.money < T.buy * n)).join('')}</div></div>`;
    } else h += `<div class="note">🐰 Hoppel verkauft jeden <b>Sonntag von 6 bis 12 Uhr</b> am Dorfplatz Rüben. Heute ist ${WEEKDAYS[wd]}.</div>`;
    if (T) {
      const cur = wd === 0 ? -1 : halfDay(s), max = Math.max(T.buy, ...T.p.filter((v, i) => i <= cur)) * 1.15;
      const bars = T.p.map((v, i) => { const known = i <= cur, hgt = known ? Math.max(6, v / max * 100) : 18;
        return `<div class="tb${i === cur ? ' now' : ''}${known && v > T.buy ? ' up' : ''}"><i style="height:${hgt}%">${known ? v : '?'}</i><small>${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][Math.floor(i / 2)]}${i % 2 ? ' ☾' : ' ☀'}</small></div>`; }).join('');
      h += `<h3>📈 Kurs dieser Woche <span class="lv">Einkauf ${T.buy}</span></h3><div class="tchart"><div class="tline" style="bottom:${T.buy / max * 100}%"></div>${bars}</div>`;
    }
    h += row('🍠', `Eure Rüben <span class="lv">${have}×</span>`, have ? (now ? `Jetzt zahlt der Laden ${money(now)} pro Rübe = ${money(now * have)} (${now >= (T?.buy || 0) ? 'Gewinn' : 'Verlust'})` : 'Heute kauft der Laden keine Rüben.') : 'Ihr habt gerade keine Rüben.', have && now ? btn(`Alle verkaufen +${now * have}`, { t: 'sell', id: 'ruebe', n: have }, 'pink') : '');
    return h + turnip20(s); // Gerücht, Rekorde, Treuekarte (Inselleben 20)
  },
  recipes(s) {
    const known = DIY_IDS.filter(k => s.recipes?.[k]).length;
    let h = `<div class="note">Bauen könnt ihr an der 🔨 Werkbank neben eurem Haus, kochen in der 🍳 Gartenküche. Baupläne gelernt: <b>${known}/${DIY_IDS.length}</b> – neue findet ihr in der 🍾 Flaschenpost am Strand, in 🎈 Geschenkballons oder bekommt sie von Nachbarn.</div><div class="bar"><i style="width:${known / DIY_IDS.length * 100}%"></i></div>`;
    for (const [st, t] of [['craft', '🔨 Werkbank'], ['cook', '🍳 Gartenküche']]) {
      h += `<h3>${t}</h3>`;
      for (const [rid, r] of Object.entries(RECIPES)) {
        if (r.st !== st) continue;
        if (st === 'craft' && !s.recipes?.[rid]) continue;
        const it = ITEMS[r.out], can = Object.entries(r.in).every(([k, n]) => (s.inv[k] || 0) >= n);
        h += row(itemIcon(r.out), `${r.n > 1 ? r.n + '× ' : ''}${it.name}${(r.lvl || 1) > s.level ? lvTag(r.lvl) : ''}`, Object.entries(r.in).map(([k, n]) => `<span style="color:${(s.inv[k] || 0) >= n ? '#5aa84a' : '#a08a76'}">${mi(k)} ${s.inv[k] || 0}/${n}</span>`).join(' · '), can ? '<span class="lv">✓ bereit</span>' : '');
      }
    }
    return h;
  },
  museum(s) {
    const n = Object.keys(s.museum || {}).length;
    let h = `<div class="note">Hier stellt ihr eure Fische 🐟, Meerestiere 🤿, Insekten 🦋, Fossilien 🦴, Edelsteine 💎 und Kunst 🖼️ aus – jedes Stück einmal. Ausgestellt: <b>${n}/${MUSEUM_ALL.length}</b></div><div class="bar"><i style="width:${n / MUSEUM_ALL.length * 100}%"></i></div>`;
    const can = [...MUSEUM_ALL.filter(id => !s.museum?.[id]), ...MUSEUM.art.map(id => id + '_f')].filter(id => s.inv[id] > 0); // auch Fälschungen lassen sich vorzeigen – das Museum merkt es
    h += museum36(s); // Inselleben 36: unbestimmte Fossilien
    if (can.length) {
      h += '<h3>🎁 Kann ausgestellt werden</h3>';
      for (const id of can) h += row(itemIcon(id), ITEMS[id].name, `${s.inv[id]}× in der Tasche · Wert ${money(price(s, id))}`, btn('Ausstellen', { t: 'donate', id }, 'pink'));
    } else h += '<div class="note">Gerade habt ihr nichts Neues dabei. Angelt, fangt Insekten oder grabt an den Stern-Rissen ✨!</div>';
    const sec = (t, ids) => `<h3>${t} <span class="lv">${ids.filter(id => s.museum?.[id]).length}/${ids.length}</span></h3><div class="album">${ids.map(id => s.museum?.[id]
      ? `<div class="got" title="${ITEMS[id].name}"><span>${itemIcon(id)}</span><small>${ITEMS[id].name}</small></div>`
      : `<div><span>❔</span><small>???</small></div>`).join('')}</div>`;
    return h + sec('🐟 Aquarium', MUSEUM.fish) + sec('🤿 Meeresbecken', MUSEUM.sea) + sec('🦋 Insektenhaus', MUSEUM.bug) + sec('🦴 Fossilienhalle', MUSEUM.fossil.filter(id => !id.startsWith('fx_')))
      + Object.entries(SKELETONS).map(([id, [name, icon]]) => sec(`${icon} ${name}${s.u34?.skel?.[id] ? ' ✅' : ''}`, skelParts(id))).join('')
      + sec('💎 Edelsteinhalle', MUSEUM.gem) + sec('🖼️ Kunstflügel', MUSEUM.art);
  },
  craft: (s, g) => recipes(s, 'craft'),
  cook: (s, g) => cookContest(s, g) + recipes(s, 'cook'),
  mail(s, g) {
    const write = `<button class="big" data-ui="write"><span class="i">✍️</span><span>Brief schreiben<small>An deinen Lieblingsmenschen – kommt am nächsten Morgen an, auch wenn ihr gerade nicht zusammen spielt</small></span></button>`;
    const mine = m => m.kind !== 'letter' || ((!m.to || m.to === g.myName) && s.day >= (m.arrive || 0));
    const away = s.mail.filter(m => m.kind === 'letter' && m.from === g.myName && s.day < m.arrive).map(m => `<div class="note">📮 Dein Brief an <b>${esc(m.to)}</b> ist unterwegs und kommt morgen früh an.</div>`).join('');
    if (!s.mail.some(mine)) return write + away + '<div class="note">📭 Der Briefkasten ist leer. Freundet euch mit den Nachbarn an – manchmal schreiben sie euch!</div>';
    return write + away + s.mail.map((m, i) => { if (!mine(m)) return ''; if (m.kind === 'letter') return `<div class="letter paper${m.paper || 0}"><h3>💌 Von ${esc(m.from)}</h3><p>${esc(m.text).replace(/\n/g, '<br>')}</p>
      ${m.item ? `<div class="row"><div class="ic">${ITEMS[m.item] ? itemIcon(m.item) : '🎁'}</div><div class="tx"><b>Beigelegt: ${ITEMS[m.item]?.name || m.item}</b></div><div class="bt">${btn('Annehmen', { t: 'mail', i, from: m.from })}</div></div>` : `<div class="bt">${btn('Gelesen ✓', { t: 'mail', i, from: m.from }, 'white')}</div>`}</div>`;
      const L = m.kind ? { title: m.title, text: m.text } : (lines['mail' + i + m.from + m.hearts] ||= letter(m.from, m.hearts, g.myName)); return `<div class="letter"><h3>${m.kind ? '' : NPCS[m.from]?.icon || '💌'} ${esc(L.title)}</h3><p>${esc(L.text).replace(/\n/g, '<br>')}</p>
      ${m.item ? `<div class="row"><div class="ic">${ITEMS[m.item] ? itemIcon(m.item) : '🎁'}</div><div class="tx"><b>Geschenk: ${m.n || 1}× ${ITEMS[m.item]?.name || m.item}</b></div><div class="bt">${btn('Annehmen', { t: 'mail', i, from: m.from, hearts: m.hearts })}</div></div>` : `<div class="bt">${btn('Gelesen ✓', { t: 'mail', i, from: m.from, hearts: m.hearts }, 'white')}</div>`}</div>`; }).join('');
  },
  letter(s, g) {
    const others = Object.values(g.players).filter(p => p.id !== g.me).map(p => p.name), known = [...new Set([...others, ...(s.friends || []).filter(n => n !== g.myName)])];
    const items = Object.entries(s.inv).filter(([id, n]) => n > 0 && ITEMS[id] && !ITEMS[id].seed && !['hand', 'axe', 'shovel', 'can', 'net', 'rod', 'sling'].includes(id)).slice(0, 60);
    return `<div class="note">Schreib einen Brief! Er liegt morgen früh im Briefkasten – auch wenn ihr gerade nicht zusammen spielt.</div>
      <label class="field">An:<input id="ltto" maxlength="16" list="ltnames" value="${esc(known[0] || '')}" placeholder="Name"></label><datalist id="ltnames">${known.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      <label class="field">Briefpapier:<span class="papers">${['🌸', '🌊', '🍂', '❄️', '💗', '🩷', '🌙', '🐱'].map((e, i) => `<button class="chip${i ? '' : ' on'}" data-paper="${i}">${e}</button>`).join('')}</span></label>
      <textarea id="lttext" maxlength="400" rows="6" placeholder="Liebe/r …"></textarea>
      <label class="field">Geschenk beilegen:<select id="ltitem"><option value="">– nichts –</option>${items.map(([id, n]) => `<option value="${id}">${ITEMS[id].icon} ${esc(ITEMS[id].name)} (${n})</option>`).join('')}</select></label>
      <button class="btn pink" data-ui="sendletter">💌 Abschicken</button>`;
  },
  contest(s, g) {
    const c = s.contest, f = FESTS[festOf(s.day)];
    if (!c || !f) return '<div class="note">Heute ist kein Turnier. Schau in den 🎉 Festkalender im Inselhandy!</div>';
    const what = c.k === 'fish' ? 'Fische' : 'Insekten', run = c.runs[g.me];
    const best = Object.entries(c.best).sort((a, b) => b[1] - a[1]).map(([id, n]) => row(id === g.me ? '⭐' : '🏅', esc(g.players[id]?.name || c.res.find(r => r.by === id)?.name || 'Jemand'), `${n} ${what}`, '')).join('');
    return `<div class="note"><b>${f.icon} ${f.name}</b><br>${esc(f.desc)}<br>${c.k === 'fish' ? '🎣 Nimm die Angel mit!' : '🦋 Nimm den Kescher mit!'} 🥉 ab 3 · 🥈 ab 6 · 🥇 ab 9 ${what}. Gold bringt einen Pokal für den Garten!</div>
      ${run ? `<div class="note">⏱️ Deine Runde läuft noch ${Math.max(0, Math.ceil(run.until - s.time))} Sekunden – schon ${run.n} ${what}!</div>` : contestOpen(s) ? `<div class="bt">${btn(`${f.icon} Anmelden & los! (3 Minuten)`, { t: 'contest' }, 'pink')}</div>` : '<div class="note">🕘 Der Stand ist von 9 bis 18 Uhr geöffnet.</div>'}
      ${best ? `<h3>Bestenliste heute</h3>${best}` : ''}`;
  },
  diary(s, g) {
    const d = [...(s.diary || [])].reverse();
    const add = `<div class="diaryadd"><input id="dytext" maxlength="120" placeholder="Was war heute schön? ✍️"><button class="btn small pink" data-ui="diaryadd">Eintragen</button></div>`;
    if (!d.length) return add + '<div class="note">📔 Hier sammeln sich eure schönsten Momente: Umarmungen, Feste, Turniere, Briefe … und alles, was ihr selbst hineinschreibt.</div>';
    let last = 0;
    return add + d.slice(0, 80).map(e => { const head = e.day !== last ? `<h3>Tag ${e.day} · ${WEEKDAYS[weekday(e.day)]}</h3>` : ''; last = e.day; return head + `<div class="dyline"><span>${e.icon || '💗'}</span>${esc(e.text)}</div>`; }).join('');
  },
  news(s, g, tab) {
    g.readPaper = s.day;
    if (tab === 'week') {
      const w = s.week;
      let h = `<div class="note">🤝 <b>Wochenziele</b> – gemeinsam für alle! Jedes Ziel bringt 1.500 Taler, alle drei zusammen etwas Seltenes: <b>${ITEMS[w?.prize]?.icon || '🎁'} ${ITEMS[w?.prize]?.name || ''}</b>. Neue Ziele gibt es jeden Sonntag.</div>`;
      for (const q of w?.goals || []) { const G = WEEK_GOALS[q.i]; if (G) h += row(G[3], G[2] + (q.done ? ' <span class="lv">✓ geschafft</span>' : ''), `${q.p.toLocaleString('de-DE')} / ${G[1].toLocaleString('de-DE')}<div class="bar"><i style="width:${Math.min(100, q.p / G[1] * 100)}%"></i></div>`, ''); }
      return h;
    }
    const P = s.paper;
    if (!P) return '<div class="note">Die erste Ausgabe erscheint morgen früh.</div>';
    const wx = w => WEATHER[w] || WEATHER.sun, sec = (t, list) => list?.length ? `<h3>${t}</h3>${list.map(x => `<div class="dyline">${esc(x)}</div>`).join('')}` : '';
    return `<div class="paper"><div class="mast">Der Inselbote</div><div class="pdate">${WEEKDAYS[weekday(P.day)]}, Tag ${P.day} · ${esc(s.name)}</div>
      <div class="phead">${esc(P.head)}</div>
      <div class="pcols"><div><b>Wetter</b><br>Heute: ${wx(P.wx)[0]} ${wx(P.wx)[1]}<br>Morgen: ${wx(P.wxNext)[0]} ${wx(P.wxNext)[1]}</div><div><b>Rübenbörse</b><br>${esc(P.turnip)}</div></div>
      ${sec('🏆 Gestern auf der Insel', [...P.done, ...P.diary])}${sec('💬 Inselgeflüster', P.gossip)}${sec('🤝 Wochenziele', P.week)}
      <div class="pad">${esc(P.ad)}</div></div>`;
  },
  book(s, g, tab) {
    if (tab === 'contest') {
      const P = s.photoc || {}, T = PHOTO_THEMES[P.theme || photoTheme(s)], mine = P.entries?.[myKey(g)], days = 7 - ((s.day - 1) % 7);
      let h = hero('📸 Fotowettbewerb', `${T[0]} Thema der Woche: ${T[1]}`, `${T[2]}<br><small>Im 📷 Fotomodus auf 🏆 tippen, um dein Foto einzureichen (du kannst es jederzeit austauschen). Bewertet wird ${days === 7 ? 'heute in einer Woche' : `in ${days} Tag${days === 1 ? '' : 'en'}`}, sonntags früh.</small>`);
      h += `<div class="pattools">${btn('📷 Zum Fotomodus', { ui: 'photocam' }, 'pink')}</div>`;
      const list = Object.entries(P.entries || {});
      h += '<h3>🖼️ Eingereicht</h3>' + (list.length ? `<div class="pgrid">${list.map(([k, e]) => `<figure class="pcard${k === myKey(g) ? ' mine' : ''}"><img src="${e.img}" alt=""><figcaption>${esc(e.name)}</figcaption></figure>`).join('')}</div>` : '<div class="note">Noch keine Fotos diese Woche.</div>');
      if (mine) h += '<div class="note">✅ Dein Foto ist dabei.</div>';
      if (P.last?.list?.length) {
        const L = P.last, W = L.list[0], LT = PHOTO_THEMES[L.theme];
        h += `<h3>🏆 Letzte Woche: ${LT[0]} ${LT[1]}</h3><figure class="pcard win">${W.img ? `<img src="${W.img}" alt="">` : ''}<figcaption>${esc(W.name)} – ${W.stars}/15 ⭐</figcaption></figure>`;
        h += L.list.map(r => row('📷', `${esc(r.name)} <span class="lv">${r.stars}/15 ⭐</span>`, r.votes.map(v => `${NPCS[v[0]].icon} „${esc(v[2])}“`).join('<br>'), '')).join('');
      }
      return h;
    }
    if (tab === 'photos') return `<div class="note">📷 Fotos aus dem Fotomodus landen hier (nur auf diesem Gerät). Als 📮 Postkarte kannst du sie an Mitspieler schicken oder teilen.</div><div id="photogrid" class="photogrid"><div class="note">Lade Fotos …</div></div>`;
    if (tab === 'anniv') {
      const a = s.anniv || {}, A = annivToday(s), d = a.founded ? new Date(a.founded + 'T12:00') : null;
      let h = `<div class="note">🎂 Die Insel merkt sich ihren Gründungstag und eure besonderen Tage. An einem Jahrestag gibt es Geschenke, eine Seite im Fotobuch und abends ab 19 Uhr ein Feuerwerk.${A ? `<br><b>Heute: ${A.icon} ${esc(A.name)}!</b>` : ''}</div>`;
      h += row('🏝️', 'Gründungstag', `${d ? d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }) : '–'}${a.guess ? ' · (geschätzt – stimmt das?)' : ''}<div class="diaryadd"><input type="date" id="anfounded" value="${a.founded || ''}"><button class="btn small white" data-ui="annivfounded">Ändern</button></div>`, '');
      h += '<h3>💕 Eure Jahrestage</h3>';
      (a.dates || []).forEach((x, i) => { h += row('💕', esc(x.name), `jedes Jahr am ${new Date('2000-' + x.md + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}${x.y ? ` · seit ${x.y}` : ''}`, `<button class="btn small white" data-act='${JSON.stringify({ t: 'anniv', op: 'del', i })}'>🗑️</button>`); });
      h += `<div class="diaryadd"><input id="anname" maxlength="30" placeholder="z. B. Unser Jahrestag"><input type="date" id="andate"><button class="btn small pink" data-ui="annivadd">Merken</button></div>`;
      return h;
    }
    const pages = [...(s.book || [])].reverse();
    if (!pages.length) return '<div class="note">Noch leer – das Fotobuch füllt sich von selbst mit euren besonderen Momenten.</div>';
    return `<div class="note">📸 ${pages.length} Seite${pages.length === 1 ? '' : 'n'} voller Erinnerungen. Neue Seiten kommen von ganz allein dazu.</div><div class="bookgrid">${pages.map(p => `<div class="bpage" data-bk="${esc(p.k)}"><div class="bpic" data-bpic="${esc(p.k)}"><span>${p.icon}</span></div><b>${esc(p.title)}</b><small>Tag ${p.day}</small><p>${esc(p.text)}</p></div>`).join('')}</div>`;
  },
  catalog(s) {
    const ids = Object.keys(s.catalog || {}).filter(id => ITEMS[id] && catalogOk(id));
    if (!ids.length) return '<div class="note">📦 Alles, was ihr je an Möbeln und Deko besessen habt, landet hier – und kann jederzeit nachbestellt werden.</div>';
    const furn = ids.filter(id => FURNITURE[id]), deco = ids.filter(id => !FURNITURE[id]);
    const list = arr => arr.sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name)).map(id => { const c = catalogPrice(id); return row(itemIcon(id), ITEMS[id].name, `${s.inv[id] ? `${s.inv[id]}× in der Tasche · ` : ''}sofort nachbestellbar`, btn(`🪙 ${c.toLocaleString('de-DE')}`, { t: 'catbuy', id }, '', s.money < c)); }).join('');
    return `<div class="note">📦 Alles, was ihr je besessen habt (${ids.length} Sachen) – hier könnt ihr es nachbestellen.</div>${furn.length ? '<h3>🛋️ Möbel</h3>' + list(furn) : ''}${deco.length ? '<h3>🏮 Garten & Deko</h3>' + list(deco) : ''}`;
  },
  guide(s) {
    const L = guideList(s), n = L.filter(x => x.done).length;
    let h = `<div class="note">📘 ${n} von ${L.length} Dingen habt ihr schon entdeckt. Was noch fehlt, steht oben – mit einem Tipp, wie es losgeht.</div>`;
    let area = null;
    for (const x of [...L.filter(x => !x.done), ...L.filter(x => x.done)]) {
      const sec = x.done ? '✅ Schon entdeckt' : `✨ Noch zu entdecken · ${x.area}`;
      if (sec !== area) { h += `<h3>${sec}</h3>`; area = sec; }
      h += row(x.icon, x.name, x.done ? `<span style="opacity:.75">${x.how}</span>` : x.how, '');
    }
    return h;
  },
  balloon(s, g) {
    const left = SKY_GIFTS - (s.skyg?.day === s.day ? s.skyg.who?.[myKey(g)] || 0 : 0);
    return hero('🎈 Ballonplatz', 'Einmal über die ganze Insel schweben', `Eine Rundfahrt dauert gut 45 Sekunden. Unterwegs schweben Geschenkballons am Himmel – fliegt einfach hindurch! Heute noch ${Math.max(0, left)} Himmelsgeschenk${left === 1 ? '' : 'e'} für dich.`)
      + `<div class="pattools">${btn(`🎈 Abheben · 🪙 ${RIDE_PRICE}`, { t: 'ride' }, 'pink', s.money < RIDE_PRICE)}</div>`;
  },
  grill(s, g) {
    const items = Object.entries(s.inv).filter(([id, n]) => n > 0 && GRILL_OF(id)), party = grillParty(s), hr = 6 + s.dayTime * 18;
    const [gx, gz] = (g?.grillK || Object.keys(s.obj).find(k => s.obj[k]?.k === 'strandgrill') || '0,0').split(',').map(Number); // der Grill, an dem man steht (sonst irgendeiner)
    let h = hero('🔥 Strandgrill', party ? '🎶 Grillabend mit allen Nachbarn!' : 'Fisch, Mais, Kartoffeln, Gemüse, Äpfel oder Mehl für Stockbrot', party ? 'Alle sitzen um den Grill und singen. Gebt den Nachbarn etwas vom Grill – sie lieben es!' : `Ab 17:30 Uhr lockt der Duft die Nachbarn an: Grillt abends drei Sachen, dann wird es ein Grillabend.${hr >= 17.5 && s.grill?.day === s.day ? ` (heute Abend schon ${s.grill.n}/3)` : ''}`);
    h += items.length ? `<div class="itemgrid">${items.map(([id, n]) => itemCell(id, n, btn(`➜ ${ITEMS[GRILL_OF(id)].icon}`, { t: 'grill', x: gx, z: gz, item: id }, 'pink'))).join('')}</div>` : '<div class="note">Nichts zum Grillen dabei. Angelt einen Fisch, erntet Mais oder Kartoffeln!</div>';
    return h;
  },
  butterfly(s) {
    let h = '<div class="note">🦋 Seltene Falter kommen nur ans Schmetterlingshaus – und nur, wenn rundherum (bis 5 Felder) mindestens zwei ihrer Lieblingsblumen blühen. Dann mit dem Kescher in der Nähe auf Fang gehen!</div>';
    for (const b of GARDEN_BUGS) h += row(itemIcon(b[0]), `${b[1]}${s.album?.[b[0]] ? ' <span class="lv">✓ gefangen</span>' : ''}`, `Liebt ${CROPS[b[8]]?.icon || ''} ${CROPS[b[8]]?.name || b[8]} · ${b[4].map(x => SEASONS[x][1]).join('')}`, '');
    return h;
  },
  depthdoor(s, g) {
    const seq = g.echo || [];
    if (s.depth?.open?.[1]) return '<div class="note">🚪 Die singende Tür steht offen – dahinter geht es hinab zum 💎 Kristallsee.</div>';
    let h = hero('🎵 Die singende Tür', 'Vier Töne öffnen sie', 'Hör genau hin: Die Tür summt ihre Melodie. Spielt sie auf den vier Klangsteinen nach – links der tiefste, rechts der höchste Ton.');
    h += `<div class="lockcode">${[0, 1, 2, 3].map(i => `<span>${seq[i] != null ? ECHO_SYMS[seq[i]] : '·'}</span>`).join('')}</div>`;
    h += `<div class="pattools">${ECHO_SYMS.map((sym, i) => btn(sym, { ui: 'echoadd', i }, 'white')).join('')}</div>`;
    h += `<div class="pattools">${btn('▶️ Anhören', { ui: 'echoplay' }, 'white')}${btn('↩️ Neu', { ui: 'echoreset' }, 'white')}${btn('🎶 Vorspielen', { ui: 'echoopen' }, 'pink', seq.length !== 4)}</div>`;
    return h;
  },
  wrecklock(s, g) {
    const code = g.lock || [];
    let h = hero('🔒 Kapitänskajüte', 'Vier Zeichen öffnen die Tür', s.inv.seekarte > 0 || s.wreck?.chart ? 'Die Seekarte sagt: „Lies die Bullaugen vom Bug bis zum Heck.“ Der Bug ist vorne bei der Galionsfigur (Westen).' : 'Vielleicht steckt in einer der Truhen ein Hinweis …');
    h += `<div class="lockcode">${[0, 1, 2, 3].map(i => `<span>${code[i] || '·'}</span>`).join('')}</div>`;
    h += `<div class="pattools">${['⚓', '🐚', '⭐', '🐟'].map(sym => btn(sym, { ui: 'lockadd', sym }, 'white')).join('')}</div>`;
    h += `<div class="pattools">${btn('↩️ Neu', { ui: 'lockreset' }, 'white')}${btn('🔑 Öffnen', { ui: 'lockopen' }, 'pink', code.length !== 4)}</div>`;
    return h;
  },
  games(s, g) {
    const G2 = s.game, me = myKey(g);
    if (!G2 || G2.win != null) {
      let h = G2?.win != null ? `<div class="note">🏆 ${G2.win === 'draw' ? 'Unentschieden!' : `${esc(G2.p[G2.win].name)} hat gewonnen!`}</div>` : '';
      h += '<div class="note">🎲 Wer spielt mit? Nachbarn sagen nie nein – und Mitspieler müssen auch an den Spieltisch kommen.</div>';
      const others = Object.values(g.players).filter(p => p.key && p.key !== me);
      for (const [k, name] of [['c4', '🔴 Vier gewinnt'], ['mem', '🃏 Memory'], ...GAMES_15]) {
        h += `<h3>${name}</h3><div class="pattools">${NPC_IDS.map(id => btn(`${NPCS[id].icon} ${NPCS[id].name}`, { ui: 'gamestart', k, vs: 'npc:' + id }, 'white')).join('')}${others.map(p => btn(`👤 ${esc(p.name)}`, { ui: 'gamestart', k, vs: p.key, vsName: p.name }, 'pink')).join('')}</div>`;
      }
      return h;
    }
    const cur = G2.p[G2.turn], mine = cur.who === me, inGame = G2.p.some(p => p.who === me);
    if (G2.k === 'muehle' || G2.k === 'dice') return games15(G2, g, mine) + (inGame ? `<div class="pattools">${btn('🏳️ Aufhören', { t: 'game', op: 'quit' }, 'white')}</div>` : '');
    let h = `<div class="note">${G2.k === 'c4' ? '🔴 Vier gewinnt' : '🃏 Memory'}: ${G2.p.map((p, i) => `${G2.k === 'c4' ? (i ? '🟡' : '🔴') : ''} ${esc(p.name)}${G2.k === 'mem' ? ` (${G2.score[i]})` : ''}`).join(' gegen ')}<br><b>${mine ? 'Du bist dran!' : `${esc(cur.name)} ist dran …`}</b></div>`;
    if (G2.k === 'c4') {
      h += '<div class="c4">';
      for (let c = 0; c < C4_W; c++) h += `<button class="c4col" data-act='${JSON.stringify({ t: 'game', op: 'move', col: c })}' ${mine && G2.b[c] < 0 ? '' : 'disabled'}>${Array.from({ length: C4_H }, (_, r) => { const v = G2.b[r * C4_W + c]; return `<i class="${v === 0 ? 'r' : v === 1 ? 'y' : ''}${G2.last === r * C4_W + c ? ' last' : ''}"></i>`; }).join('')}</button>`;
      h += '</div>';
    } else {
      h += `<div class="memgrid">${G2.b.map((id, i) => { const up = G2.found[i] !== undefined || G2.open.includes(i) || G2.miss?.includes(i); return `<button class="mem${up ? ' up' : ''}${G2.found[i] !== undefined ? ' got' : ''}" data-act='${JSON.stringify({ t: 'game', op: 'flip', i })}' ${mine && !up ? '' : 'disabled'}>${up ? itemIcon(id) : '❓'}</button>`; }).join('')}</div>`;
    }
    if (inGame) h += `<div class="pattools">${btn('🏳️ Aufhören', { t: 'game', op: 'quit' }, 'white')}</div>`;
    return h;
  },
  stars(s, g) {
    const c = g.cst || { sec: 0, lines: [] }, dirs = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'];
    let h = '<div class="note">✨ Tippe einen Stern an, dann den nächsten – so ziehst du Linien. Gib deinem Sternbild einen Namen: Ab dann leuchtet es jede Nacht am Himmel (🔭 Himmel).</div>';
    h += `<div class="pattools">${btn('◀', { ui: 'cstsec', dir: -1 }, 'white')}<b style="align-self:center">Himmel im ${dirs[c.sec]}</b>${btn('▶', { ui: 'cstsec', dir: 1 }, 'white')}</div>`;
    h += '<div style="text-align:center"><canvas id="cstcv" width="420" height="260"></canvas></div>';
    h += `<div class="pattools"><input id="cstname" maxlength="24" placeholder="Name, z. B. Die Kuschelkatze">${btn('↩️', { ui: 'cstundo' }, 'white')}${btn('💾 Speichern', { ui: 'cstsave' }, 'pink')}</div>`;
    const list = s.consts || [];
    if (list.length) h += '<h3>🌌 Eure Sternbilder</h3>' + list.map((k, i) => row('✨', esc(k.n), `${dirs[k.sec]} · von ${esc(k.by)}`, k.who === myKey(g) || g.role === 'host' ? btn('🗑️', { ui: 'cstdel', i }, 'white') : '')).join('');
    return h;
  },
  cable(s) { // Seilbahn: schwebend zu den Gebieten
    if (!cableBuilt(s)) return '<div class="note">Die Seilbahn muss erst im Rathaus gebaut werden.</div>';
    let h = '<div class="note">🚡 Einsteigen und hinschweben! Jede Haltestelle bringt euch auch wieder zurück zur Station auf der Insel.</div>';
    h += row('🏝️', 'Insel – Station', 'Die Talstation bei euch', btn('Hinschweben', { ui: 'cablego', to: 'island' }, 'pink'));
    for (const [id, A] of Object.entries(AREAS)) h += row(A.icon, A.name + (s.areas?.[id] ? '' : ' 🔒'), s.areas?.[id] ? 'Haltestelle am Rand' : 'Erst im Rathaus freischalten', btn('Hinschweben', { ui: 'cablego', to: id }, 'pink', !s.areas?.[id]));
    return h;
  },
  reef(s, g) { // Riff gestalten: ein Platz
    const i = g.reefSlot, cur = s.reef?.slots?.[i], sc = reefScore(s);
    if (!Number.isInteger(i)) return '';
    let h = hero('🪸 Korallenriff', `Platz ${i + 1} von 14 · ${'⭐'.repeat(sc.stars) || 'noch keine Sterne'}`, cur ? `Hier steht: ${ITEMS[cur].icon} ${ITEMS[cur].name}` : 'Ein leerer Platz. Korallen, Muscheln, Seesterne, Anemonen und Seeglas machen das Riff bunt – je mehr verschiedene, desto mehr Fische kommen!');
    if (cur) h += `<div class="pattools">${btn(`↩️ ${ITEMS[cur].name} zurücknehmen`, { t: 'reef', op: 'set', i, item: null }, 'white')}</div>`;
    const have = REEF_DECO.filter(id => s.inv[id] > 0);
    h += '<h3>Aus der Tasche hinsetzen</h3>' + (have.length ? `<div class="itemgrid">${have.map(id => itemCell(id, s.inv[id], btn('Hinsetzen', { t: 'reef', op: 'set', i, item: id }, 'pink'))).join('')}</div>` : '<div class="note">Nichts Passendes dabei. Sucht die ✨ Fundstellen im Riff ab oder sammelt Muscheln am Strand!</div>');
    h += `<div class="note">⭐ ${sc.n}/14 Plätze · ${sc.kinds} verschiedene Sachen · Bei 5 Sternen schreibt euch Wanda.</div>`;
    return h;
  },
  castle(s, g) { // Sandburg ansehen, Muscheln draufsetzen
    const k = g.castleK, c = s.castles?.[k];
    if (!c) return '<div class="note">Die Flut hat die Burg geholt … 🌊</div>';
    const [x, z] = k.split(',').map(Number), b = s.beach, contest = b?.kind === 'sand' && beachOpen(s);
    let h = hero('🏰 Sandburg', `von ${esc(c.name)} · Stufe ${c.lv}/${CASTLE_MAX}`, `${(c.sh || []).map(id => ITEMS[id].icon).join(' ') || 'Noch ohne Muscheln.'}<br><small>Burg-Punkte: ${castleScore(c)} · Mit der Schaufel höher bauen, mit Muscheln schmücken (bis zu 10, verschiedene zählen extra).</small>`);
    const have = SHELL_IDS.filter(id => s.inv[id] > 0);
    if ((c.sh || []).length < 10) h += '<h3>Muschel draufsetzen</h3>' + (have.length ? `<div class="itemgrid">${have.map(id => itemCell(id, s.inv[id], btn('Draufsetzen', { t: 'castle', op: 'shell', x, z, item: id }, 'pink'))).join('')}</div>` : '<div class="note">Keine Muscheln in der Tasche – am Strand liegen jeden Tag neue!</div>');
    if (contest) {
      const list = Object.entries(s.castles).filter(([, q]) => q.by).map(([, q]) => [q.name, castleScore(q)]).sort((a, b2) => b2[1] - a[1]);
      h += `<div class="note">🏆 <b>Sandburgen-Wettbewerb</b> bis 17 Uhr! Jury: ${b.judges.map(id => NPCS[id].icon + ' ' + NPCS[id].name).join(', ')}.<br>${list.map(([n, p], j) => `${j + 1}. ${esc(n)} – ${p} Punkte`).join('<br>')}</div>`;
    }
    h += row('⭐', 'Was sagen die Nachbarn?', c.rate === s.day ? 'Heute schon bewertet – morgen wieder.' : 'Drei Nachbarn schauen vorbei und vergeben Sterne (bis zu 200 Taler).', btn('⭐ Nachbarn fragen', { t: 'rate14', kind: 'castle', k }, 'pink', c.rate === s.day));
    h += `<div class="pattools">${btn('🌊 Einebnen (Muscheln zurück)', { t: 'castle', op: 'flat', x, z }, 'white')}</div>`;
    return h;
  },
  visitor(s, g) {
    const id = g.visitor, N = NPCS[id], V = VISITORS[id];
    if (!N || !V) return '';
    const r = s.residents?.[id], camp = s.camper?.id === id ? s.camper : null, rec = r || camp;
    if (!rec) return '<div class="note">Nicht mehr da.</div>';
    const h = vhearts(rec.f), line = g.vline?.[0] === id ? g.vline[1] : (g.vline = [id, npcLine(id, { hour: 6 + s.dayTime * 18, player: g.myName, hearts: h * 1 })])[1];
    let out = hero(`${N.icon} ${N.name}`, `${N.species} · ${N.role}${r ? ' · wohnt hier' : ' · zeltet auf dem Campingplatz'}`, `„${esc(line)}“<br><small>${esc(N.bio)}</small><br>${'💗'.repeat(Math.ceil(h / 2))}${'🤍'.repeat(5 - Math.ceil(h / 2))}`);
    if (r?.ask) out += `<div class="note">💭 <b>${N.name} überlegt umzuziehen.</b> Was meint ihr?</div><div class="pattools"><button class="btn small pink" data-act='${JSON.stringify({ t: 'vmove', id, ok: false })}'>💕 Bitte bleib!</button><button class="btn small white" data-act='${JSON.stringify({ t: 'vmove', id, ok: true })}'>🧳 Alles Gute, zieh ruhig</button></div>`;
    if (r?.leave) out += `<div class="note">🧳 ${N.name} reist morgen früh weiter.</div>`;
    if (camp && !(s.pending || []).includes(id)) out += `<div class="note">🏡 Gefällt es ${N.name} hier? Ladet ${N.name} ein zu bleiben – ihr bekommt ein Grundstück zum Aufstellen.</div><div class="pattools"><button class="btn small pink" data-act='${JSON.stringify({ t: 'vinvite', id })}'>🏡 Zum Bleiben einladen</button></div>`;
    if ((s.pending || []).includes(id)) out += `<div class="note">🪧 ${N.name} wartet darauf, dass ihr das Grundstück aufstellt (🔨 Baumodus).</div>`;
    const gifts = Object.keys(s.inv).filter(k => s.inv[k] > 0 && ITEMS[k] && !ITEMS[k].gear && !ITEMS[k].seed && k !== 'grundstueck').slice(0, 30);
    if (gifts.length) out += `<h3>🎁 Etwas schenken</h3>${gifts.map(k => row(itemIcon(k), ITEMS[k].name + (V.loves.includes(k) ? ' 💖' : V.likes.includes(k) ? ' 💗' : ''), `${s.inv[k]}× in der Tasche`, btn('Schenken', { t: 'vgift', id, item: k }))).join('')}`;
    return out;
  },
  piano(s, g, tab) {
    if (tab === 'song') {
      const notes = g.melEdit ||= (s.melody?.notes || MEL_DEFAULT).slice(), names = ['Pause', 'C', 'D', 'E', 'G', 'A', 'c', 'd', 'e', 'g', 'a'];
      let grid = '';
      for (let r = MEL_NOTES.length - 1; r >= 1; r--) grid += `<div class="melrow"><span>${names[r]}</span>${notes.map((n, i) => `<button data-ui="melset" data-i="${i}" data-n="${r}" class="${n === r ? 'on' : ''}${i % 4 === 0 ? ' beat' : ''}"></button>`).join('')}</div>`;
      return `<div class="note">🎶 Komponiert eure eigene <b>Inselmelodie</b>: 16 Schritte, tippe in jeder Spalte einen Ton an (nochmal = Pause). Sie erklingt, wenn jemand auf der Insel ankommt, und jeden Mittag am Rathaus.${s.melody?.by ? ` Aktuell von ${esc(s.melody.by)}.` : ''}</div>
        <div class="melgrid">${grid}</div><div class="pattools"><button class="btn small" data-ui="melplay">▶️ Anhören</button><button class="btn small pink" data-ui="melsave">💾 Als Inselmelodie speichern</button><button class="btn small white" data-ui="melreset">↩️ Zurücksetzen</button></div>`;
    }
    const keys = [];
    for (let m = 60; m <= 84; m++) keys.push(m);
    const black = m => [1, 3, 6, 8, 10].includes(m % 12);
    return `<div class="note">🎹 Spiel Klavier! Mitspieler in der Nähe hören mit. PC: Tasten <b>A S D F G H J K L</b> (weiß) und <b>W E T Z U O P</b> (schwarz).</div>
      <div class="piano">${keys.filter(m => !black(m)).map(m => `<div class="pk w" data-m="${m}">${black(m + 1) && m < 84 ? `<i class="pk b" data-m="${m + 1}"></i>` : ''}</div>`).join('')}</div>`;
  },
  patterns(s, g) {
    const pats = s.patterns || [], cur = g.patEdit;
    let h = '<div class="note">🎨 Malt eigene 16×16-Muster! Tragt sie als <b>Kleidung</b>, hisst sie auf der <b>🚩 Inselfahne</b> (im Laden), legt <b>🎨 Muster-Wege</b> oder hängt sie im Haus in einen <b>🖼️ Musterrahmen</b> (antippen = nächstes Muster).</div>';
    h += `<div class="patslots">${Array.from({ length: 8 }, (_, i) => `<button class="patslot${cur?.i === i ? ' on' : ''}" data-ui="patpick" data-i="${i}"><canvas width="48" height="48" data-pat="${i}"></canvas><small>${pats[i] ? esc(pats[i].name) : 'leer'}</small></button>`).join('')}</div>`;
    if (!cur) return h + '<div class="note">Tippe auf ein Feld, um zu malen.</div>';
    const p = pats[cur.i];
    h += `<div class="pated"><canvas id="patcv" width="320" height="320"></canvas><div class="patpal">${['transparent', '#ffffff', '#2b2321', '#ff6b6b', '#ff9a3c', '#ffd23f', '#8fd694', '#3fa66a', '#6cc4ff', '#3f6fd8', '#b39cff', '#ff8fab', '#f5c9a8', '#a0693f', '#9aa0a8', '#fff1c9'].map((c, i) => `<button data-ui="patcol" data-c="${i}" class="${cur.c === i ? 'on' : ''}" style="background:${i ? c : 'repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 50% / 10px 10px'}"></button>`).join('')}</div>
      <div class="pattools"><button class="btn small white${cur.tool === 'pen' ? ' on' : ''}" data-ui="pattool" data-t="pen">✏️ Stift</button><button class="btn small white${cur.tool === 'fill' ? ' on' : ''}" data-ui="pattool" data-t="fill">🪣 Füllen</button><button class="btn small white" data-ui="patclear">🧽 Leeren</button></div>
      <div class="diaryadd"><input id="patname" maxlength="20" placeholder="Name" value="${esc(p?.name || '')}"><button class="btn small pink" data-ui="patsave">💾 Speichern</button></div>
      <div class="pattools">${p ? `<button class="btn small" data-ui="patwear">👕 Anziehen</button><button class="btn small" data-act='${JSON.stringify({ t: 'patuse', i: cur.i, as: 'flag' })}'>🚩 Als Inselfahne${s.flagPat === cur.i ? ' ✓' : ''}</button><button class="btn small" data-act='${JSON.stringify({ t: 'patuse', i: cur.i, as: 'path' })}'>🎨 Als Weg${s.pathPat === cur.i ? ' ✓' : ''}</button>` : '<small>Erst speichern, dann anziehen oder als Fahne/Weg benutzen.</small>'}</div></div>`;
    return h;
  },
  night(s) {
    let h = hero('🦋 Mottilda', 'Der Nachtmarkt', 'Psst … Ich bin nur freitagabends hier. Seltene Schätze, die es nirgends sonst gibt! Aber Vorsicht: Es sind Fälschungen im Umlauf. <b>Echte Ware trägt mein Siegel – eine silberne Motte mit VIER Punkten.</b>');
    if (!nightOpen(s) || s.night?.day !== s.day) return h + '<div class="note">🌙 Der Nachtmarkt öffnet freitags ab 18 Uhr auf dem Dorfplatz.</div>';
    s.night.offers.forEach((o, i) => {
      h += row(itemIcon(o.id), ITEMS[o.id].name + (o.sold ? ' <span class="lv">verkauft</span>' : ''), `🔍 Siegel: <b>${o.seal}</b>`, o.sold ? '' : btn(`🪙 ${o.price.toLocaleString('de-DE')}`, { t: 'nightbuy', i }, 'pink', s.money < o.price), o.sold);
    });
    return h;
  },
  stall(s, g) {
    const st = s.stall || { offers: [] }, me = g.players?.[g.me]?.key || 'host';
    let h = '<div class="note">🏪 Legt Sachen mit einem Preis aus – Nachbarn und Besuch kaufen sie im Laufe des Tages (je fairer der Preis, desto schneller). Oder bietet einen <b>Tausch</b> an: Mitspieler geben euch dafür das Gewünschte.</div>';
    st.offers.forEach((o, i) => {
      const own = o.key === me, it = ITEMS[o.id];
      const what = o.price ? `für 🪙 ${o.price.toLocaleString('de-DE')}` : `Tausch gegen ${o.wn}× ${ITEMS[o.want].icon} ${ITEMS[o.want].name}`;
      h += row(itemIcon(o.id), `${o.n}× ${it.name}`, `${what} · von ${esc(o.by)}`, (own || me === 'host' ? btn('Zurück', { t: 'stalltake', i }, 'white') : '') + (!own && o.want ? btn('🤝 Tauschen', { t: 'stallswap', i }, 'pink', !(s.inv[o.want] >= o.wn)) : ''));
    });
    if (!st.offers.length) h += '<div class="note">Noch liegt nichts aus.</div>';
    const mine = Object.keys(s.inv).filter(id => s.inv[id] > 0 && ITEMS[id] && !ITEMS[id].gear && !ITEMS[id].seed?.length && id !== 'ruebe');
    const wants = Object.keys(ITEMS).filter(id => ['fruit', 'fish', 'bug', 'mat', 'dish', 'veg', 'misc'].includes(ITEMS[id].cat) || ITEMS[id].furn).sort((a, b) => ITEMS[a].name.localeCompare(ITEMS[b].name));
    if (st.offers.length < STALL_MAX && mine.length) {
      h += `<h3>➕ Etwas anbieten</h3><div class="stallform"><select id="stid">${mine.map(id => `<option value="${id}">${ITEMS[id].icon} ${esc(ITEMS[id].name)} (${s.inv[id]})</option>`).join('')}</select>
        <input id="stn" type="number" min="1" max="99" value="1" title="Anzahl">
        <select id="stmode"><option value="price">für Taler</option><option value="swap">als Tausch</option></select>
        <input id="stprice" type="number" min="1" max="999999" placeholder="Preis">
        <select id="stwant" class="hidden">${wants.map(id => `<option value="${id}">${ITEMS[id].icon} ${esc(ITEMS[id].name)}</option>`).join('')}</select>
        <input id="stwn" type="number" min="1" max="99" value="1" class="hidden" title="Wie viele?">
        <button class="btn small pink" data-ui="stalladd">Auslegen</button></div>`;
    }
    if (st.log?.length) h += `<h3>📒 Verkauft & getauscht</h3>${[...st.log].reverse().map(l => `<div class="dyline">${esc(l.txt)}</div>`).join('')}`;
    return h;
  },
  fests(s) {
    let h = '<div class="note">Was steht an? Feste, Turniere und Geburtstage der nächsten vier Wochen.</div>';
    for (let d = s.day; d < s.day + 28; d++) {
      const f = FESTS[festOf(d)], b = birthdayOf(d), when = d === s.day ? '<b>Heute</b>' : d === s.day + 1 ? 'Morgen' : `in ${d - s.day} Tagen`;
      if (f) h += row(f.icon, `${f.name}`, `${when} · ${WEEKDAYS[weekday(d)]}, Tag ${d} · ${esc(f.desc)}`, '');
      if (b) h += row('🎂', `${NPC_DATA[b].name}s Geburtstag ${NPC_DATA[b].icon}`, `${when} · ${WEEKDAYS[weekday(d)]}, Tag ${d} · Ein Geschenk zählt doppelt!`, '');
    }
    return h;
  },
  settings(s, g, tab) {
    if (['look', 'options', 'ctrl', 'sound'].includes(tab)) return (tab === 'ctrl' ? walkSpeedHtml(s, g) : '') + settingsHtml(g.settings, g.touch, tab === 'options' ? 'gfx' : tab);
    if (tab === 'help') {
      const sec = (title, body, open) => `<details class="help"${open ? ' open' : ''}><summary>${title}</summary><div>${body}</div></details>`;
      return sec('🎮 Steuerung', `💻 <b>PC:</b> WASD/Pfeiltasten laufen · Klick = hinlaufen & benutzen · E/Leertaste = Aktion · 1–9 Werkzeug · Mausrad Zoom · rechte Maustaste ziehen oder Z/C = Kamera drehen · Enter Chat · B Laden · I Taschen · O Inselbuch · Q Emotes · P Fotomodus<br><br>
        📱 <b>Handy:</b> links wischen = laufen · auf etwas tippen = benutzen (nah dran) oder hinlaufen & benutzen · großer Knopf = Aktion · zwei Finger = zoomen & drehen · 🔄 Kamera drehen<br><br>
        🎮 <b>Controller:</b> linker Stick laufen · rechter Stick Kamera · A Aktion · B zurück · X Tasche · Y Handy · LB/RB Werkzeug · RT rennen · LT Karte · Back Baumodus · Start Menü · in Fenstern Steuerkreuz + A`, true)
        + sec('🌱 Grundlagen', `🍎 Bäume schütteln: Obst fällt herunter (wächst in 3 Tagen nach). Mit der Axt 🪓 gibt's Holz.<br>🌷 Samen auf den Rasen pflanzen ➜ Gießkanne 💧 ➜ pflücken. Blumen blühen immer wieder.<br>🐚 Muscheln am Strand aufheben, 🌿 Unkraut zupfen, ✨ Stern-Risse mit der Schaufel ausgraben.<br>🎣 Am Fluss, Teich, Meer oder vom Steg angeln: warten bis ❗ erscheint, dann schnell nochmal drücken.<br>🏛️ Fische, Insekten und Fossilien im Museum ausstellen.<br>⭐ Mit Erfahrung steigt eure Insel im Level und schaltet Neues frei.`)
        + sec('💰 Kaufen, Verkaufen & Teilen', `🛒 Im Krämerladen (oder 📱 Bestellen) gibt es Samen, Bäume, Möbel, Deko und Werkzeug – Karten mit 🔒 gibt es erst ab einem höheren Level.<br>🎒 In den Taschen verkaufst du einzeln, eine ganze Gruppe (z. B. alle Fische) oder alles auf einmal. Bei wertvollen Sachen fragt das Spiel vorher nach (abschaltbar unter 📖 Anzeige).<br>🧰 Die Lagerkiste im Haus gehört allen: „📥 Einlagern“ und „📤 Aus der Kiste“, auch gleich ganze Gruppen.<br>🎁 Unter 👥 Freunde ➜ „Geben“ schenkst du deinem Lieblingsmenschen Sachen direkt in die Tasche.`)
        + sec('🗺️ Orte', `🏛️ <b>Rathaus:</b> Inselprojekte, Verordnungen, Hauskredit, Wohnwert, Inselbewertung, Erweiterungen.<br>🌲🌼💎 <b>Gebiete:</b> Kiefernwald, Blütenwiese, Kristallhöhle – mit Fundstücken, Bewohnern und Ereignissen.<br>🛍️ <b>Bummelgasse:</b> Durchs Tor im Norden – Schneiderei, Gärtnerei, Mondschein-Club.<br>⛵ <b>Käpt'n Flossi:</b> Tropeninsel, Ausflüge, Hochsee-Angeln, Vulkaninsel.`)
        + sec('🎉 Feste & zu zweit', `🎉 Eiersuche, Sommerfeuerwerk, Kürbisfest, Lichterfest, Turniere und Geburtstage – alles im 🎉 Festkalender im Inselhandy.<br>💞 Tippt euch an für 🤝 Händchen halten oder 🙈 Verstecken. Am Briefkasten ✍️ Briefe schreiben. Schöne Momente landen im 📔 Tagebuch und 📸 Fotobuch.<br>🌅 Klippenbank, 💒 Hochzeit, 🏆 Duell der Woche, 🌙 Traumwelt und 🏄 Surfen – siehe 📘 Inselführer.`)
        + sec('💾 Speichern', `Die Insel speichert sich laufend. Im ⚙️ Menü: „Insel als Datei sichern“ – im Hauptmenü wieder ladbar (auch auf einem anderen Gerät). Mit der 🌍 Serverwelt liegt eure Insel auf dem Server.`);
    }
    const n = Object.keys(g.players || {}).length, where = g.server ? '🌍 Serverwelt' : g.role === 'host' ? '🏠 auf diesem Gerät' : '💞 zu Besuch';
    return `<div class="sumbar"><div class="sb-tx"><b>🏝️ ${esc(s.name)}</b><small>Tag ${s.day} · Level ${s.level} · ${n} ${n === 1 ? 'Person' : 'Personen'} auf der Insel · ${where}</small></div></div>
      <div class="menugrid">
      <button class="big" data-ui="editlook"><span class="i">👗</span><span>Aussehen ändern<small>Frisur, Outfit, Hut, Haustier</small></span></button>
      <button class="big" data-ui="photo"><span class="i">📷</span><span>Fotomodus<small>Erinnerungsfotos</small></span></button>
      <button class="big" data-ui="app" data-app="guide"><span class="i">📘</span><span>Inselführer<small>Was gibt es noch zu entdecken?</small></span></button>
      <button class="big" data-ui="backup"><span class="i">💾</span><span>Insel als Datei sichern<small>Im Hauptmenü wieder ladbar</small></span></button>
      </div>
      <div class="note">Einstellungen findest du oben in den Reitern: 📖 Anzeige & Lesbarkeit · 🎨 Grafik · 🎮 Steuerung · 🎵 Klang.</div>
      <button class="big pink" data-ui="leave"><span class="i">🏠</span><span>Zurück zum Hauptmenü<small>Die Insel wird gespeichert</small></span></button>`;
  },
};
Object.assign(PANELS, PANELS_W, PANELS_V, PANELS_6, PANELS_7, PANELS_8, PANELS_9, PANELS_10, PANELS_11, PANELS_13, PANELS_14, PANELS_15, PANELS_16, PANELS_17, PANELS_19, PANELS_20, PANELS_21, PANELS_22, PANELS_24, PANELS_28, PANELS_34, PANELS_35, PANELS_36, PANELS_39, PANELS_41); // Inselleben 4–7 (ui-extra.js … ui-extra4.js)
Object.assign(TITLES, TITLES_W, TITLES_V, TITLES_6, TITLES_7, TITLES_8, TITLES_9, TITLES_10, TITLES_11, TITLES_13);
Object.assign(TABS, TABS_13, TABS_14, TABS_15, TABS_16, TABS_17, TABS_19);
Object.assign(TITLES, TITLES_14, TITLES_15, TITLES_16, TITLES_17, TITLES_19, TITLES_20, TITLES_21, TITLES_22, TITLES_24, TITLES_28, TITLES_34, TITLES_35, TITLES_36, TITLES_39, TITLES_41);
for (const [k, list] of Object.entries(KIND_14)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_15)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_16)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_17)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_19)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_20)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_21)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_22)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_24)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_28)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_34)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_35)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_36)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_39)) for (const n of list) PANEL_KIND[n] = k;
for (const [k, list] of Object.entries(KIND_41)) for (const n of list) PANEL_KIND[n] = k;
Object.assign(TABS, TABS_W);
PANELS.heute20 = (s, g) => PANELS_20.heute20(s, g, null, waitingHtml(s, g)); // 🎪 Heute sammelt, was wartet

// ---------- Bürgermeister-Update: Rathaus, Baustelle, Bummelgasse, Tropeninsel ----------
const myKey = g => g.players?.[g.me]?.key || 'host';
const hero = (who, title, text) => `<div class="quest-hero"><div class="qh-top"><span class="qh-chap">${who}</span><b>${title}</b></div><p>${text}</p></div>`;
const hrs = ([a, b]) => `${a}–${b} Uhr`;
const siteOf = s => Object.entries(s.obj).find(([, o]) => o.k === 'baustelle');
const closed = (s, id) => `<div class="note">🔒 Gerade geschlossen. Öffnungszeiten: <b>${hrs(shopHours(s, id))}</b>${ord(s) === 'none' && id !== 'club' ? ' – mit einer Verordnung im Rathaus könnt ihr das ändern.' : ''}</div>`;
Object.assign(PANELS, {
  mayor(s, g, tab) {
    let h = '';
    if (tab === 'areas') {
      h += hero('🦌 Rosi, Rathaus', 'Insel-Erweiterungen', 'Hinter der Klippe, am Strand und tief im Fels gibt es noch viel zu entdecken! Schaltet neue Gebiete frei – die Taler kommen aus der Inselkasse, das Material aus deiner Tasche. Jedes Gebiet hat ein Tor auf der Insel (siehe Karte).');
      for (const [id, A] of Object.entries(AREAS)) {
        const open = s.areas?.[id], locked = A.lvl > s.level;
        const mats = Object.entries(A.mats).map(([m, n]) => `${(s.inv[m] || 0) >= n ? '✅' : '▫️'} ${n}× ${ITEMS[m].icon} ${ITEMS[m].name}`).join(' · ');
        const can = !open && !locked && s.money >= A.cost && Object.entries(A.mats).every(([m, n]) => (s.inv[m] || 0) >= n);
        h += `<div class="row${open ? ' done' : locked ? ' locked' : ''}"><div class="ic">${A.icon}</div><div class="tx"><b>${A.name}${locked ? lvTag(A.lvl) : ''}</b><small>${A.desc}</small>${open ? `<small>✅ Offen seit Tag ${open.open} · Eingang: ${A.gateName}</small>` : `<small>${money(A.cost)} · ${mats}</small>`}</div>
          <div class="bt">${open ? '<span class="lv">offen</span>' : btn('Freischalten', { t: 'expand', id }, 'pink', !can)}</div></div>`;
      }
      return h;
    }
    if (tab === 'projects') {
      const site = siteOf(s);
      h += hero('🦌 Rosi, Rathaus', 'Inselprojekte', 'Als Bürgermeister bestimmt ihr, was auf der Insel gebaut wird! Projekt aussuchen ➜ 🔨 Baumodus ➜ „Projekte“ ➜ Bauplatz-Pflock 🚩 auf freien Rasen stecken (mit einer Kachel Platz drumherum) ➜ am Schild Taler spenden ➜ am nächsten Morgen wird eingeweiht. Fertige Projekte könnt ihr im Baumodus unter „Abbauen“ wieder einpacken und woanders aufstellen.');
      if (site) {
        const [, o] = site, P = PROJECTS[o.p], paid = o.paid || 0;
        h += row(P.icon, `Baustelle: ${P.name}`, `${money(paid)} von ${money(P.cost)}<div class="bar"><i style="width:${Math.min(1, paid / P.cost) * 100}%"></i></div>${paid >= P.cost ? '✅ Bezahlt – morgen früh steht es!' : 'Spenden könnt ihr direkt am Bauschild.'}`, btn('Abbrechen', { t: 'unplan' }, 'white'));
      } else if (s.mayor.plan) {
        const P = PROJECTS[s.mayor.plan];
        h += row('🚩', `Geplant: ${P.icon} ${P.name}`, 'Nehmt den Bauplatz-Pflock aus der Leiste und steckt ihn auf freien Rasen.', btn('Absagen', { t: 'unplan' }, 'white'));
      }
      h += '<h3>🏗️ Mögliche Projekte</h3>';
      const busy = !!(site || s.mayor.plan);
      for (const [id, P] of Object.entries(PROJECTS)) {
        const n = Object.values(s.obj).filter(o => o.k === id).length, locked = P.lvl > s.level;
        h += row(P.icon, P.name + (locked ? lvTag(P.lvl) : '') + (n ? ` <span class="lv">${n}× gebaut</span>` : ''), `Kosten ${money(P.cost)} – gesammelt wird an der Baustelle`, btn('Planen', { t: 'plan', id }, 'pink', locked || busy), locked);
      }
      return h;
    }
    if (tab === 'ords') {
      const cur = ord(s);
      h += hero('🦌 Rosi, Rathaus', `Aktuell: ${ORDS[cur].icon} ${ORDS[cur].name}`, `Mit einer Verordnung verändert ihr das Leben auf der Insel. Es gilt immer nur eine. ${s.mayor.free ? 'Die erste ist <b>gratis</b>!' : `Eine neue kostet ${money(ORD_PRICE)}.`}`);
      for (const [id, O] of Object.entries(ORDS)) h += row(O.icon, O.name + (id === cur ? ' <span class="lv">✓ gilt</span>' : ''), O.desc, id === cur ? '' : btn(s.mayor.free ? 'Gratis einführen' : `🪙 ${fmt(ORD_PRICE)}`, { t: 'ordinance', id }, 'pink', !s.mayor.free && s.money < ORD_PRICE));
      return h;
    }
    if (tab === 'house') {
      const u = UPGRADES.house, i = upgradeInfo(s, 'house');
      h += hero('🦝 Bauberater Fridolin', `${u.desc(i.level)}`, 'Euer Haus wird sofort größer – bezahlt wird später über den Hauskredit, ganz ohne Zinsen. Erst wenn der Kredit abbezahlt ist, geht der nächste Ausbau.');
      h += row('💳', 'Hauskredit', s.loan ? `Noch offen: ${money(s.loan)}` : 'Keine Schulden 🎉',
        s.loan ? btn('1.000', { t: 'repay', n: 1000 }, 'white', s.money < 1) + btn('10.000', { t: 'repay', n: 10000 }, 'white', s.money < 1) + btn('Alles', { t: 'repay', n: 'all' }, 'pink', s.money < 1) : '');
      if (i.done) h += row('🏰', 'Voll ausgebaut!', 'Größer geht es nicht mehr.', '');
      else {
        const locked = i.req > s.level;
        h += row('🏡', `Nächster Ausbau${locked ? lvTag(i.req) : ''}`, `${pips(i.level, i.max)} ➜ ${u.desc(i.level + 1)} · Kredit ${money(i.cost)}`, btn('Ausbauen', { t: 'upgrade', id: 'house', lvl: i.level }, 'pink', locked || s.loan > 0), locked);
      }
      return h;
    }
    if (tab === 'hha') {
      const sc = homeScore(s), r = hhaRank(sc.pts);
      h += hero('🛋️ Wohnwert-Verein', `${r[2]} ${fmt(sc.pts)} Punkte – „${r[1]}“`, `Jeden <b>Samstagmorgen</b> bewertet der Wohnwert-Verein euer Zuhause und schreibt euch einen Brief. Neue Rekorde bringen Taler, ab 20.000 Punkten gibt es einen Pokal für den Garten. Bester Wert bisher: <b>${fmt(s.hha?.best || 0)}</b>`);
      h += row('🪑', 'Möbelstücke', `${sc.pieces} Stück, ${sc.kinds} verschiedene`, '') + row('🖌️', 'Tapete & Boden', 'Eigene Tapete und eigener Boden geben Extrapunkte (im Krämerladen unter Möbel).', '') + row('🏡', 'Hausgröße', 'Ein größeres Haus zählt auch mit.', '');
      h += '<h3>🏅 Auszeichnungen</h3>' + HHA_RANKS.map(([p, n, ic]) => row(ic, n, `ab ${fmt(p)} Punkten`, sc.pts >= p ? '<span class="lv">✓</span>' : '')).join('');
      return h;
    }
    const sc = islandScore(s);
    h += hero('🦌 Rosi, Rathaus', `Inselbewertung: ${'⭐'.repeat(sc.stars)}${'☆'.repeat(5 - sc.stars)}`, `Wie schön finden die Nachbarn ihre Insel? Blumen, Deko, Inselprojekte und Wege machen sie glücklich – Unkraut nicht. Bei 5 Sternen gibt's eine Überraschung!`);
    h += row('🌷', 'Blumen', sc.flowers, '') + row('🏮', 'Deko & Obstbäume', sc.decos, '') + row('🏗️', 'Inselprojekte', sc.projects, '') + row('🌿', 'Unkraut', sc.weeds, '');
    h += sc.tips.length ? `<h3>💡 Rosis Tipps</h3><div class="note">${sc.tips.join('<br>')}</div>` : '<div class="note">🌟 Perfekt! Rosi ist sprachlos vor Glück.</div>';
    return h;
  },
  fund(s) {
    const site = siteOf(s);
    if (!site) return '<div class="note">Hier wird gerade nichts gebaut.</div>';
    const [k, o] = site, P = PROJECTS[o.p], paid = o.paid || 0, left = Math.max(0, P.cost - paid), [x, z] = k.split(',').map(Number);
    let h = hero('🚧 Bauschild', `${P.icon} ${P.name}`, paid >= P.cost ? '✅ Komplett bezahlt! Morgen früh wird es eingeweiht.' : 'Jede Spende hilft – alle auf der Insel können etwas geben.');
    h += `<div class="bar big"><i style="width:${Math.min(1, paid / P.cost) * 100}%"></i><span>${fmt(paid)} / ${fmt(P.cost)}</span></div><br>`;
    if (left) h += `<div class="bt" style="display:flex;gap:6px;flex-wrap:wrap">${[1000, 5000, 10000].filter(n => n < left).map(n => btn(`🪙 ${fmt(n)}`, { t: 'fund', x, z, n }, '', s.money < n)).join('')}${btn(`Rest: 🪙 ${fmt(left)}`, { t: 'fund', x, z, n: 'rest' }, 'pink', s.money < 1)}</div>`;
    return h;
  },
  boat(s) {
    return hero('🦭 Käpt\'n Flossi', 'Ahoi! Zur Tropeninsel?', `Hinter dem Horizont liegt eine kleine Tropeninsel: immer Sommer, seltene Käfer, süße Früchte und Kikis Tauschhütte mit Touren. Die Überfahrt kostet ${money(BOAT_PRICE)} – zurück ist gratis.`)
      + `<button class="big pink" data-ui="sail"${s.money < BOAT_PRICE ? ' disabled' : ''}><span class="i">⛵</span><span>Zur Tropeninsel<small>${fmt(BOAT_PRICE)} Taler</small></span></button>`
      + `<div class="note" style="margin-top:10px">🎲 <b>Ausflug ins Blaue:</b> Jeden Tag fahre ich zu einer anderen kleinen Insel – mal Bambus, mal ein Wasserfall mit seltenen Fischen, mal Kristalle, Blüten, Obst oder ganz viele Krabbeltiere!${s.trip?.day === s.day ? ' Heute: <b>' + TRIP_KINDS[tripLayout(s.trip.seed).kind].icon + ' ' + TRIP_KINDS[tripLayout(s.trip.seed).kind].name + '</b>.' : ''}</div>`
      + `<button class="big" data-ui="trip"${s.money < TRIP_PRICE ? ' disabled' : ''}><span class="i">🎲</span><span>Ausflug zur Zufallsinsel<small>${fmt(TRIP_PRICE)} Taler</small></span></button>`
      + boat19(s) // Sonnenbucht & Sonnenhang (Inselleben 19)
      + `<div class="note" style="margin-top:10px">🎣 <b>Hochsee-Angeln:</b> Raus aufs offene Meer, wo Thunfisch, Schwertfisch und Segelfisch beißen.${s.level < DEEPSEA_LVL ? ` Ab Insel-Level ${DEEPSEA_LVL}.` : ''}</div>`
      + `<button class="big" data-act='${JSON.stringify({ ui: 'v:deepsea' })}'${s.money < DEEPSEA_PRICE || s.level < DEEPSEA_LVL ? ' disabled' : ''}><span class="i">🎣</span><span>Hochsee-Angeln<small>${fmt(DEEPSEA_PRICE)} Taler</small></span></button>`
      + `<div class="note" style="margin-top:10px">🌋 <b>Vulkaninsel:</b> heiße Quellen zum Baden mit den Nachbarn, schwarzer Obsidian und Feuerfalter.${s.level < VOLCANO_LVL ? ` Ab Insel-Level ${VOLCANO_LVL}.` : ''}</div>`
      + (s.pirate?.on || s.pirate?.done ? '' : `<div class="note" style="margin-top:10px">🗺️ <b>Eine alte Seekarte:</b> „Die hab ich vor Jahren aus dem Meer gefischt – fünf Zeichen, fünf Orte. Wollt ihr sie?“${s.level < PIRATE_LVL ? ` Ab Insel-Level ${PIRATE_LVL}.` : ''}</div><button class="big" data-act='${JSON.stringify({ t: 'pirate', op: 'start' })}'${s.level < PIRATE_LVL ? ' disabled' : ''}><span class="i">🗺️</span><span>Seekarte nehmen<small>ein Abenteuer über fünf Tage</small></span></button>`)
      + `<button class="big" data-act='${JSON.stringify({ ui: 'w:volcano' })}'${s.money < VOLCANO_PRICE || s.level < VOLCANO_LVL ? ' disabled' : ''}><span class="i">🌋</span><span>Zur Vulkaninsel<small>${fmt(VOLCANO_PRICE)} Taler</small></span></button>`;
  },
  boatback(s) {
    return hero('🦭 Käpt\'n Flossi', 'Schon genug Sonne?', s.tour ? 'Achtung: Eure Tour läuft noch!' : 'Ich bringe dich zurück zum Steg auf eurer Insel.')
      + '<button class="big pink" data-ui="sailhome"><span class="i">⛵</span><span>Nach Hause<small>gratis</small></span></button>';
  },
  tailor(s) {
    let h = hero(STREET_SHOPS.tailor.who, 'Schneiderei Wollknäuel', 'Määäh, willkommen! Hier gibt es Hüte und Kleider, die man sonst nirgends bekommt. Einmal gekauft, kann sie jede/r auf eurer Insel tragen.');
    if (!shopOpen(s, 'tailor')) return h + closed(s, 'tailor');
    for (const [id, W] of Object.entries(WARDROBE)) {
      if (W.medals || W.knit) continue;
      const own = s.wardrobe?.[id], c = buyPrice(s, W.price);
      h += row(W.icon, W.name + (own ? ' <span class="lv">✓ gehört euch</span>' : ''), own ? `Unter Aussehen ändern ➜ ${W.top ? 'Outfit' : 'Extras'}` : W.top ? 'Bodenlanges Kleid mit Tüll und Glitzer – für alle auf der Insel' : 'Neuer Hut für alle auf der Insel', own ? '' : btn(`🪙 ${fmt(c)}`, { t: 'wear', id }, 'pink', s.money < c));
    }
    return h + '<br><button class="big" data-ui="editlook"><span class="i">🪞</span><span>Umziehen<small>Frisur, Outfit, Hüte …</small></span></button>';
  },
  garden(s, g, tab) {
    let h = hero(STREET_SHOPS.garden.who, 'Gärtnerei Knolle', 'Grüß dich! Bei mir gibt\'s Blumen, die der Krämerladen nicht hat, und schöne Büsche. Gieß sie gut!');
    if (!shopOpen(s, 'garden')) return h + closed(s, 'garden');
    if (tab === 'plants') {
      return h + grid(Object.entries(PLACE).filter(([, p]) => p.garden && p.buy).map(([id]) => placeRow(s, id)));
    }
    return h + grid(Object.entries(CROPS).filter(([, c]) => c.garden).map(([k, c]) => {
      const id = 's_' + k, ok = c.sea.includes(seasonOf(s.day));
      return pcard(ITEMS[k] ? itemIcon(k) : c.icon, c.name, (ok ? chip('✓ Saison', 'ok') : chip(c.sea.map(x => SEASONS[x][1]).join(''))) + chip('🔁 blüht wieder') + chip(`💰 ${price(s, k)}`),
        btn(`1× 🪙${c.seed}`, { t: 'buy', id, n: 1 }, 'white', s.money < c.seed) + btn(`10× 🪙${c.seed * 10}`, { t: 'buy', id, n: 10 }, 'pink', s.money < c.seed * 10), { have: s.inv[id] || 0 });
    }));
  },
  club(s) {
    let h = hero(STREET_SHOPS.club.who, 'Mondschein-Club', 'Quak! Abends ab 18 Uhr legt DJ Quak auf. Und jeden <b>Samstag ab 20 Uhr</b> spielt Lotte Laute live – dann dürft ihr euch ein Lied wünschen!');
    if (!shopOpen(s, 'club')) return h + closed(s, 'club');
    h += '<button class="big pink" data-ui="dance"><span class="i">💃</span><span>Tanzen!<small>Auf die Tanzfläche</small></span></button><br>';
    h += `<button class="big" data-act='${JSON.stringify({ ui: 'w:dancepanel' })}'><span class="i">🎶</span><span>Tanzabend<small>Rhythmus-Spiel mit den Nachbarn</small></span></button><br>`;
    if (concertNow(s)) h += `<button class="big" data-act='${JSON.stringify({ t: 'song' })}' ${s.concert === s.day ? 'disabled' : ''}><span class="i">🎸</span><span>Lied wünschen<small>${s.concert === s.day ? 'Heute schon gewünscht' : 'Lotte spielt für euch'}</small></span></button><br>`;
    const have = SONGS.filter(([id]) => s.songs?.[id]).length;
    h += `<h3>🎵 Liederbuch <span class="lv">${have}/${SONGS.length}</span></h3><div class="album">${SONGS.map(([id, n]) => s.songs?.[id] ? `<div class="got"><span>💿</span><small>${n}</small></div>` : '<div><span>❔</span><small>???</small></div>').join('')}</div>`;
    return h;
  },
  hut(s) {
    let h = hero(TROPIC_HUT.who, `Kikis Tauschhütte · 🏅 ${s.medals || 0} Medaillen`, 'Kraaa! Macht eine Tour über die Insel und sammelt Medaillen. Die könnt ihr bei mir gegen Sachen tauschen, die es nur hier gibt!');
    h += '<h3>🗺️ Touren</h3>';
    if (s.tour) { const T = TOURS[s.tour.k], left = s.tour.targets.filter(t => !t.got).length; h += row(T.icon, `${T.name} läuft!`, `Noch ${left} von ${T.n} · ${Math.max(0, Math.ceil(s.tour.end - s.time))} Sekunden`, ''); }
    for (const [k, T] of Object.entries(TOURS)) h += row(T.icon, T.name, `${T.desc} · Belohnung: 🏅 ${T.medals}`, btn('Starten', { t: 'tour', k }, 'pink', !!s.tour));
    h += '<h3>🏅 Tauschen</h3>';
    for (const id of MEDAL_SHOP) { const p = PLACE[id]; h += row(ITEMS[id] ? itemIcon(id) : p.icon, p.name, (p.desc || 'Deko aus den Tropen') + (s.inv[id] ? ` · <b>${s.inv[id]}× im Lager</b>` : ''), btn(`🏅 ${p.medals}`, { t: 'mbuy', id }, '', (s.medals || 0) < p.medals)); }
    const W = WARDROBE.sunhat, own = s.wardrobe?.sunhat;
    h += row(W.icon, W.name + (own ? ' <span class="lv">✓ gehört euch</span>' : ''), 'Ein Hut für Sonnentage', own ? '' : btn(`🏅 ${W.medals}`, { t: 'wear', id: 'sunhat' }, '', (s.medals || 0) < W.medals));
    return h;
  },
});

// Kochwettbewerb: sonntags oben in der Gartenküche
function cookContest(s, g) {
  if (!cookDay(s)) return '<div class="note">🏆 Jeden <b>Sonntag</b> von 9 bis 18 Uhr ist hier <b>Kochwettbewerb</b>: Drei Nachbarn probieren eure Gerichte. Wer gewinnt, bekommt ein geheimes Rezept!</div>';
  const c = s.cook;
  if (!c) return '';
  const jury = c.judges.map(id => NPCS[id] ? `${NPCS[id].icon} ${NPCS[id].name}` : id).join(' · ');
  const board = Object.values(c.entries).sort((a, b) => b.total - a.total).map((e, i) => `<div class="dyline"><span>${['🥇', '🥈', '🥉'][i] || '🍽️'}</span>${esc(e.name)}: ${ITEMS[e.dish].icon} ${ITEMS[e.dish].name} – <b>${e.total}</b>/30</div>`).join('');
  if (c.done) return `<div class="note">🏆 Der Kochwettbewerb ist vorbei${c.winner ? ` – gewonnen hat <b>${esc(c.winner)}</b>!` : '.'} Nächsten Sonntag wieder!</div>${board}`;
  let h = `<div class="note">🏆 <b>Heute ist Kochwettbewerb!</b> Jury: ${jury}. Jede und jeder darf bis 18 Uhr zwei Gerichte einreichen – Lieblingsessen der Jury geben Extrapunkte. Der Sieg bringt ein <b>geheimes Rezept</b>.</div>`;
  if (!cookOpen(s)) h += '<div class="note">🕘 Abgabe ist von 9 bis 18 Uhr.</div>';
  const dishes = Object.keys(s.inv).filter(id => ITEMS[id]?.cat === 'dish' && s.inv[id] > 0);
  h += dishes.length ? dishes.map(id => row(itemIcon(id), ITEMS[id].name, `${s.inv[id]}× in der Tasche`, btn('🍽️ Einreichen', { t: 'cookin', id }, 'pink', !cookOpen(s)))).join('') : '<div class="note">Kocht erst etwas – unten stehen die Rezepte.</div>';
  return h + (board ? `<h3>📋 Punkte bisher</h3>${board}` : '') + '<h3>🍳 Rezepte</h3>';
}

function recipes(s, st) {
  let h = st === 'cook' ? '<div class="note">Aus Obst, Gemüse, Fisch und Zutaten aus dem Laden werden leckere Gerichte – die bringen viel mehr Taler und sind tolle Geschenke für die Nachbarn.</div>'
    : `<div class="note">Heimwerken: Holz 🪵 (Axt an Bäumen), Äste 🥢 (Bäume schütteln), Steine 🪨, Lehm 🧱 und Eisen 🔩 (Schaufel an Felsen). Ihr kennt <b>${DIY_IDS.filter(k => s.recipes?.[k]).length}/${DIY_IDS.length}</b> Baupläne – neue gibt's in der 🍾 Flaschenpost am Strand!</div>`;
  for (const [id, r] of Object.entries(RECIPES)) {
    if (r.st !== st || (st === 'craft' && !s.recipes?.[id] && !r.gem) || (r.excl && !s.recipes?.[id])) continue;
    const it = ITEMS[r.out], locked = (r.lvl || 1) > s.level, can = Object.entries(r.in).every(([k, n]) => (s.inv[k] || 0) >= n);
    const need = Object.entries(r.in).map(([k, n]) => `<span style="color:${(s.inv[k] || 0) >= n ? '#5aa84a' : '#d64545'}">${mi(k)} ${s.inv[k] || 0}/${n}</span>`).join(' · ');
    h += row(itemIcon(r.out), `${r.n > 1 ? r.n + '× ' : ''}${it.name}${locked ? lvTag(r.lvl) : ''}`, need + (it.sell ? ` · Wert ${money(price(s, r.out))}` : ''), btn(st === 'cook' ? 'Kochen' : 'Bauen', { t: 'craft', id }, 'pink', locked || !can), locked);
  }
  return h;
}

// Suche im Fenster: nur passende Karten behalten, leere Überschriften und Hilfetexte weg
const FIND = '.pcard, .icell, .row';
export function sieve(root, q) {
  let hits = 0;
  for (const el of root.querySelectorAll(FIND)) {
    if (el.parentElement?.closest(FIND)) continue;
    if (match((el.querySelector('.pc-name, .tx > b, b') || el).textContent, q)) hits++; else el.remove();
  }
  for (const el of root.querySelectorAll('.tip, .note, .pattools, details.keep:not(:has(.icell))')) el.remove();
  for (const el of root.querySelectorAll('.pgrid, .itemgrid, .apps')) if (!el.querySelector(FIND)) el.remove();
  for (const [sel, stop] of [['h3, .ghead', 'h2, h3, .ghead'], ['h2.sres', 'h2']]) for (const h of root.querySelectorAll(sel)) {
    const nx = h.nextElementSibling;
    if (!nx || nx.matches(stop)) h.remove();
  }
  if (!hits) root.prepend(Object.assign(document.createElement('div'), { className: 'note', textContent: `Nichts gefunden für „${q}“ – vielleicht anders schreiben?` }));
  return hits;
}

export class Panels {
  has(name) { return !!PANELS[name]; } // gibt es so ein Fenster? (Handy-Apps ohne eigene Zuordnung)
  constructor(cb) {
    this.cb = cb;
    this.open = null;
    this.tab = 'seeds';
    $('pclose').onclick = () => this.close();
    $('panel').addEventListener('pointerdown', e => { if (e.target.id === 'panel') this.close(); });
    $('pbody').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.confirm && !confirm(b.dataset.confirm)) return; // z. B. wertvolle Sachen verkaufen
      if (b.dataset.act) {
        const a = JSON.parse(b.dataset.act);
        if (a.ui) cb.ui(a.ui, a); else cb.act(a);
      } else if (b.dataset.ui) cb.ui(b.dataset.ui, b.dataset);
    });
    const sq = $('psearch').querySelector('input');
    sq.addEventListener('input', () => this.search(sq.value));
    $('psearch').querySelector('button').onclick = () => { this.search(''); sq.focus(); };
    $('ptabs').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (this.q) this.search(''); // Reiter antippen = Suche beenden
      this.tab = b.dataset.tab;
      this.sig = null;
      $('pbody').scrollTop = 0;
    });
  }
  search(v) {
    this.q = v.trim();
    const box = $('psearch'), inp = box.querySelector('input');
    if (inp.value !== v) inp.value = v;
    box.classList.toggle('q', !!this.q);
    this.sig = null;
    $('pbody').scrollTop = 0;
  }
  show(kind, tab) {
    if (kind !== this.open && this.q) this.search(''); // jedes Fenster startet ohne Suche
    if (kind !== this.open) this.back = kind !== 'phone' && (this.open === 'phone' || !!(this.open && this.back)); // aus dem Handy geöffnet: ← führt zurück
    $('pback').classList.toggle('hidden', !this.back);
    this.open = kind;
    if (tab) this.tab = tab;
    if (TABS[kind] && !TABS[kind].some(t => t[0] === this.tab)) this.tab = TABS[kind][0][0];
    this.sig = null;
    $('panel').classList.remove('hidden');
    $('panel').classList.toggle('phone', kind === 'phone');
    $('panel').dataset.k = PANEL_KIND[kind] || 'sun'; // Farbe der Kopfleiste (index.html: Insel-Look 2)
    $('ptitle').textContent = (TITLES[kind] || '').replace(' ', '\u00A0'); // Emoji und erstes Wort bleiben zusammen
    $('ptitle').style.fontSize = ''; this.fit = true;
    $('ptabs').innerHTML = (TABS[kind] || []).map(([id, l]) => `<button data-tab="${id}">${l}</button>`).join('');
    $('ptabs').classList.toggle('hidden', !TABS[kind]);
    $('pbody').scrollTop = 0;
  }
  close() {
    this.open = null;
    this.back = false;
    $('panel').classList.add('hidden');
  }
  // Nur neu zeichnen, wenn sich etwas Sichtbares geändert hat (Scroll-Position bleibt erhalten).
  update(s, g) {
    if (!this.open) return;
    const now = performance.now(); // höchstens 5× pro Sekunde prüfen (sig = null erzwingt sofort)
    if (this.sig && now - (this.checked || 0) < 200) return;
    this.checked = now;
    const sig = JSON.stringify([this.open, this.tab, s.money, s.inv, s.up, s.level, s.orders, s.museum, s.recipes, g.pathType, Object.keys(s.paths || {}).length, s.turnip, this.open === 'phone' || this.open === 'turnip' ? Math.floor(s.dayTime * 36) : 0, this.open === 'phone' || this.open === 'heute20' ? [phoneApps(s, g).map(a => a[4] || 0).join(), beds(s), g.phoneDir] : 0, Object.keys(g.players), g.code, g.settings, s.ach, s.album, s.mail.length, g.together, s.day, s.npc, s.home.wall, s.home.floor, s.quest, s.daily, s.mayor, s.loan, s.medals, s.wardrobe, s.songs, s.concert, s.tour && [s.tour.k, s.tour.targets.filter(t => t.got).length, Math.ceil(s.tour.end - s.time)], s.diary?.length, s.cook, s.night, s.stall, s.patterns, s.flagPat, s.pathPat, s.melody, g.visitor, s.residents, s.camper, s.pending, g.melEdit?.join(), g.patEdit && [g.patEdit.i, g.patEdit.c, g.patEdit.tool], s.paper?.day, s.week, s.book?.length, s.anniv, Object.keys(s.catalog || {}).length, s.reef, s.castles, s.beach, g.reefSlot, g.castleK, s.tales, s.game, g.lock, g.cst && [g.cst.sec, Object.keys(s.consts || {}).length], s.consts?.length, s.photoc && [s.photoc.week, Object.keys(s.photoc.entries || {}), s.photoc.last?.week], s.grill, s.skyg, s.wreck, s.depth, g.echo, s.birds?.n, s.tidebook, s.stamps, s.capsules, g.capSel, s.golf, s.dance, s.cafe, s.library, s.radio, s.guestbook?.length, g.gbPx, g.gbSt, s.fashion, s.gardenc, s.giant, s.xrooms && Object.keys(s.xrooms), s.compost, s.kiln?.length, g.pot, s.florist, s.pony, s.petschool, s.olymp, s.hunts, g.huntItem, s.cinema, s.theater, s.lighthouse, s.penpal?.out?.length, g.ppItem, s.party, g.partyGuests, s.fair, s.resto, s.pirate, s.honeys, s.wild, s.hybrids, s.picnic, s.band, g.woolCol, g.uiAt, this.open === 'tank' ? [s.home.items, s.xrooms] : 0, s.areas, s.obj && Object.values(s.obj).filter(o => PLACE[o?.k]?.farm).map(o => [o.fed, o.pet, o.h]), s.contest && [Object.keys(s.contest.runs), s.contest.res.length, this.open === 'contest' ? Math.ceil(s.time / 5) : 0], siteOf(s)?.[1].paid, ['tailor', 'garden', 'club', 'hut'].includes(this.open) ? Math.floor(hourOf(s)) : 0, sig7(s, g, this.open), sig8(s, g, this.open), sig9(s, g, this.open), sig10(s, g, this.open), sig11(s, g, this.open), sig13(s, g, this.open), sig14(s, g, this.open), sig15(s, g, this.open), sig16(s, g, this.open), sig17(s, g, this.open), sig19(s, g, this.open), sig20(s, g, this.open), sig21(s, g, this.open), sig22(s, g, this.open), sig24(s, g, this.open), sig28(s, g, this.open), sig34(s, g, this.open), sig35(s, g, this.open), sig36(s, g, this.open), sig39(s, g, this.open), sig41(s, g, this.open)]);
    if (sig === this.sig) return;
    // Während man schreibt (Brief, Tagebuch), nicht neu zeichnen – sonst wäre der Text weg
    if (this.sig && this.open === this.sigOpen && [...$('pbody').querySelectorAll('input:not([type=range]):not([type=file]), textarea')].some(i => i.value || i === document.activeElement)) return;
    this.sig = sig;
    this.sigOpen = this.open;
    const body = $('pbody'), y = body.scrollTop;
    g.shopQ = this.q || '';
    const tpl = document.createElement('template'); // erst unsichtbar bauen und sieben: ausgeblendete Bilder laden gar nicht erst
    tpl.innerHTML = this.q && this.open === 'shop' ? TABS.shop.map(([t, l]) => `<h2 class="sres">${l}</h2>` + SHOP[t](s, g)).join('') : PANELS[this.open](s, g, this.tab);
    const n = tpl.content.querySelectorAll(FIND).length;
    $('psearch').classList.toggle('hidden', !this.q && !(n >= 10 && /🪙|🏅/.test(tpl.innerHTML)) && this.open !== 'shop'); // Suche nur bei Läden und langen Listen mit Preisen
    if (this.q) sieve(tpl.content, this.q);
    body.replaceChildren(tpl.content);
    fillIcons(body);
    body.scrollTop = y;
    $('pmoney').textContent = s.money.toLocaleString('de-DE');
    if (this.fit) { // Titel passt nicht neben Geld und Knöpfe: Schrift schrittweise kleiner statt Umbruch mitten im Kopf
      this.fit = false;
      const h = $('ptitle'), head = h.parentElement;
      for (let f = parseFloat(getComputedStyle(h).fontSize); f > 13 && head.scrollWidth > head.clientWidth; ) h.style.fontSize = --f + 'px';
    }
    for (const b of $('ptabs').children) b.classList.toggle('on', b.dataset.tab === this.tab);
  }
}

// ---------- Hotbar ----------
// Werkzeug-Symbole: in Blender gebaut (blender/icons.py → assets/ui)
export const icon = (n, c = '') => `<img class="ico${c ? ' ' + c : ''}" src="assets/ui/${n}.webp" alt="" draggable="false">`;
const TOOLS = {
  hand: [icon('hand'), 'Hand: pflücken, schütteln, aufheben'],
  net: [icon('net'), 'Kescher: Insekten fangen'],
  shovel: [icon('shovel'), 'Schaufel: ausgraben & auf Felsen hauen'],
  axe: [icon('axe'), 'Axt: Holz hacken'],
  can: [icon('can'), 'Gießkanne'],
  sling: [icon('sling'), 'Schleuder: Geschenkballons abschießen'],
  pave: [icon('pave'), 'Insel-Designer: Wege legen (nochmal antippen = Wegart wählen)'],
};
// Werkzeuge ohne eigenes Blender-Bild bekommen das gerenderte Item-Bild
const TOOL_ITEM = { spade: ['baumschaufel', 'Baumschaufel: Bäume & Palmen ausgraben und woanders einpflanzen'], kite: ['drache', 'Drachen steigen lassen'], bike: ['fahrrad', 'Fahrrad: auf- und absteigen'], bino: ['fernglas', 'Fernglas: nach Vögeln Ausschau halten'], detect: ['detektor', 'Metalldetektor: piept, je näher ein vergrabener Schatz ist – wo es glitzert, graben'], pony: ['ponystall', 'Pony: auf- und absteigen'], graft: ['veredelmesser', 'Veredelungsmesser: eine zweite Obstsorte aufpfropfen'], tandem: ['tandem', 'Tandem: auf- und absteigen, Freunde sitzen hinten auf'], sled: ['schlitten', 'Schlitten: im Winter auf- und absteigen'] };
export function walkSpeedHtml(s, g) {
  const B = s.up?.boots || 1;
  if (B < 2) return '';
  const cur = walkLevel(s, g.settings), btn = l => `<button data-set="walk" data-v="${l === B ? 0 : l}" class="${l === cur ? 'on' : ''}">${Math.round(SPEED[l] / SPEED[1] * 100)} %</button>`;
  return `<section class="setbox"><h3 class="sethead">👟 Lauftempo</h3><div class="set"><b>Wie schnell läufst du?<br><small>Gilt nur für dich auf diesem Gerät – höchstens so schnell, wie eure 👟 Laufschuhe erlauben</small></b><div class="seg">${Array.from({ length: B }, (_, i) => btn(i + 1)).join('')}</div></div></section>`;
}
let SAPLINGS = null;
export function hotbarItems(s) {
  // Aufstellen, Einrichten und Wege legen geht jetzt im 🔨 Baumodus
  const items = ['hand', 'net', 'shovel', 'axe', 'can', 'sling'];
  if (s.inv.baumschaufel > 0) items.push('spade');
  if (s.inv.drache > 0) items.push('kite');
  if (s.inv.fahrrad > 0) items.push('bike');
  if (s.inv.tandem > 0) items.push('tandem');
  if (s.inv.veredelmesser > 0) items.push('graft');
  if (s.inv.fernglas > 0) items.push('bino');
  if (s.inv.detektor > 0) items.push('detect'); // Metalldetektor (Inselleben 21)
  if (s.inv.schlitten > 0) items.push('sled');
  if (s.inv.surfbrett > 0) items.push('surfbrett'); // Surfen (Inselleben 8)
  if (s.inv.duenger > 0) items.push('duenger');
  if (s.inv.kompost > 0) items.push('kompost');
  if (ponyHappy(s) && Object.values(s.obj || {}).some(o => o?.k === 'ponystall')) items.push('pony');
  for (const k of Object.keys(CROPS)) if (s.inv['s_' + k] > 0) items.push('s_' + k);
  SAPLINGS ||= Object.keys(ITEMS).filter(id => ITEMS[id].sapling); // einmal statt bei jedem Aufruf über alle Items
  for (const id of SAPLINGS) if (s.inv[id] > 0) items.push(id);
  return items;
}
export function slotHtml(s, id, i, sel) {
  const ti = TOOL_ITEM[id], tool = TOOLS[id] || (ti && [itemIcon(ti[0]), ti[1]]);
  const icon = tool ? tool[0] : itemIcon(id), title = tool ? tool[1] : ITEMS[id].name;
  const n = tool ? '' : `<span class="n">${s.inv[id]}</span>`;
  const gem = { net: 'saphirkescher', shovel: 'rubinschaufel', axe: 'kristallaxt', can: 'opalkanne' }[id], hasGem = gem && s.inv[gem] > 0;
  return `<button class="slot${id === sel ? ' sel' : ''}${hasGem ? ' gem' : ''}" data-id="${id}" title="${hasGem ? ITEMS[gem].name + ': ' + ITEMS[gem].desc : title}">${i < 9 ? `<span class="k">${i + 1}</span>` : ''}${icon}${ITEMS[id]?.seed ? '<span class="seed">🫘</span>' : ''}${n}</button>`;
}
