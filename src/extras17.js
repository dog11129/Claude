// Inselleben 17 „Traumhaus“: vier Anbauten (Schlafzimmer, Wohnküche, Badezimmer, Wintergarten – Daten in features/home2.js),
// Zimmer vergrößern, Tapete und Boden in jedem Zimmer samt Musterwerkstatt, zwölf Wohnideen mit Belohnung und
// gemütliche Momente zu Hause – allein schön, zu zweit schöner. Alles kommt nur dazu; Zustand in
// s.h17 = { ideen: { id: Tag }, mom: { day, done }, n, duo, seen, ms, welcome }, die Zimmergröße in s.xrooms[id].lv.
import { FURNITURE, styleDef } from './furni-data.js';
import * as S from './state.js';
import * as E22 from './extras22.js';
import * as X from './extras.js';
import { XROOMS, XGROW, XGROW_LVL, xsize, xroomOpen, xroom as buildRoom } from './features/home2.js';
import { note, fmt, hour } from './features/util.js';
import { addLove } from './features/love.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const need = s => { if (!s.h17?.mom?.done) migrate17(s); return s.h17; }; // Inseln, die nie geladen wurden (Tests)
export const ownRoom = (s, id) => id === null || (typeof id === 'string' && id !== 'studio' && Object.hasOwn(XROOMS, id) && xroomOpen(s, id)); // null = das Haus selbst
export const roomIds = s => [null, ...Object.keys(XROOMS).filter(id => id !== 'studio' && xroomOpen(s, id))]; // das Wohnstudio gehört Bruno
export const roomName = id => (id ? `${XROOMS[id].icon} ${XROOMS[id].name}` : '🏡 Haus');
// alles, was in einem Zimmer steht, liegt und hängt
export const stuff = R => [R.items, R.rugs, R.walls, R.tops].flatMap(m => Object.values(m || {})).filter(o => FURNITURE[o?.k]);

// ---------- Schutz vor älteren Spielfassungen ----------
// Wer die Seite seit Tagen offen hat, spielt noch mit altem Code – der kennt die Anbauten nicht und räumt sie beim Laden aus
// s.xrooms. Deshalb hängt jeder Anbau zusätzlich in s.h17.safe (dasselbe Objekt, also immer aktuell; h17 lässt alter Code in
// Ruhe). Fehlt ein Anbau in s.xrooms, kommt er samt Einrichtung von dort zurück.
const ANBAU = Object.keys(XROOMS).filter(id => !['attic', 'cellar', 'tree', 'studio', 'museum', 'irrgarten'].includes(id)); // die kennt eine alte Fassung nicht
export function keep(s) {
  const safe = s.h17.safe = obj(s.h17.safe), rooms = s.xrooms = obj(s.xrooms);
  for (const id of ANBAU) {
    const isRoom = h => !!h && typeof h === 'object' && !!h.items && typeof h.items === 'object', h = isRoom(rooms[id]) ? rooms[id] : isRoom(safe[id]) ? safe[id] : null;
    if (!h) { delete safe[id]; continue; }
    for (const m of ['items', 'rugs', 'walls']) h[m] = obj(h[m]);
    h.wall ||= XROOMS[id].wall; h.floor ||= XROOMS[id].floor;
    rooms[id] = safe[id] = h;
  }
}
function xroom(s, a, out) { // Zimmer bauen (features/home2.js) – und den Anbau gleich sichern
  if (!buildRoom(s, a, out)) return false;
  need(s); keep(s);
  return true;
}

// ---------- Zimmer vergrößern ----------
export function grow17(s, a, out) {
  const R = typeof a.id === 'string' && Object.hasOwn(XROOMS, a.id) ? XROOMS[a.id] : null, h = s.xrooms?.[a.id];
  if (!(R?.price || R?.cot) || !h) return false; // Anbauten und Ferienhäuser
  const lv = h.lv | 0, cost = XGROW[lv];
  if (!cost) { out.msg = `${R.icon} Größer geht es nicht mehr.`; return false; }
  if ((s.level | 0) < (XGROW_LVL[lv] || 0)) { out.msg = `${R.icon} Noch größer geht es ab Insel-Level ${XGROW_LVL[lv]}.`; return false; }
  if (s.money < cost) { out.msg = `${R.icon} ${R.name} vergrößern: ${fmt(cost)} Taler aus der Inselkasse.`; return false; }
  s.money -= cost;
  h.lv = lv + 1;
  S.rehangWalls(s, a.id); // Wandschmuck rückt an die neue Wand
  const [w, d] = xsize(a.id, h);
  out.msg = `🔨 ${R.art} ${R.name} ist gewachsen – jetzt ${w} × ${d} Felder. Platz für neue Ideen!`;
  out.snd = 'level';
  return true;
}

// ---------- Tapete & Boden in jedem Zimmer, auch selbst gemischt ----------
export const STYLE17 = 350;
export function style17(s, a, out) {
  const kind = a.kind === 'wall' || a.kind === 'floor' ? a.kind : null, id = a.room || null;
  if (!kind || !ownRoom(s, id) || !styleDef(kind, a.id)) return false;
  if (!E22.styleOk(s, kind, a.id)) { out.msg = '🦚 Das gibt es im Farbenladen Pinselstrich in der Neuen Gasse.'; return false; }
  if (id) S.roomOf(s, id); // legt das Baumhaus-Zimmer an, falls noch niemand oben war
  const store = id ? s.xrooms[id] : s.home;
  // Tapete: ohne Seite alle Wände; 'n' nur die Rückwand, 'w'/'e' die linke bzw. rechte Wand (Inselleben 18)
  const side = kind === 'wall' && ['n', 'w', 'e'].includes(a.side) ? a.side : null, field = side === 'w' ? 'wallW' : side === 'e' ? 'wallE' : kind;
  if ((kind === 'floor' ? store.floor : store[field] || store.wall) === a.id && (side || kind !== 'wall' || (!store.wallW && !store.wallE))) return false;
  if (s.money < STYLE17) { out.msg = 'Nicht genug Taler.'; return false; }
  s.money -= STYLE17;
  if (side === 'n') { store.wallW ||= store.wall; store.wallE ||= store.wall; } // die Seitenwände behalten, was sie hatten
  store[field] = a.id;
  if (kind === 'wall' && !side) { delete store.wallW; delete store.wallE; }
  for (const k of ['wallW', 'wallE']) if (store[k] === store.wall) delete store[k];
  if (a.id[0] === '~') s.stats.mixes = (s.stats.mixes || 0) + 1;
  out.msg = `${kind === 'wall' ? '🖌️ Neue Tapete' : '🪵 Neuer Boden'} – ${roomName(id)}!`;
  out.snd = 'coin';
  return true;
}

// ---------- 💡 Wohnideen: Einrichtungsziele mit Belohnung ----------
const cnt = (L, fn) => L.filter(o => fn(FURNITURE[o.k], o)).length;
const cat = (L, c) => cnt(L, f => f.cat === c);
const sits = L => cnt(L, f => f.sit), lights = L => cat(L, 'licht'), rugs = L => cnt(L, f => f.rug && !f.ceil); // Deckenlampen liegen in der Teppich-Ebene, sind aber keine Teppiche
const BOOKS = /regal|buecher/;
const sameSet = L => Math.max(0, ...Object.values(L.reduce((m, o) => { const k = FURNITURE[o.k].set; if (k) (m[k] ||= new Set()).add(o.k); return m; }, {})).map(v => v.size));
// [id, Icon, Name, Aufgabe, Prüfung, Taler, Möbelstück, ganzes Haus?] – ohne „ganzes Haus“ muss ein einzelnes Zimmer die Aufgabe erfüllen
export const IDEEN = [
  ['lese', '📚', 'Leseecke', 'Ein Sitzplatz, ein Licht und ein Regal in einem Zimmer', L => sits(L) >= 1 && lights(L) >= 1 && cnt(L, (f, o) => BOOKS.test(o.k)) >= 1, 1500, 'buecherwand'],
  ['essen', '🍽️', 'Esszimmer', 'Ein Tisch und vier Sitzplätze in einem Zimmer', L => cat(L, 'tische') >= 1 && sits(L) >= 4, 2000, 'servierwagen'],
  ['schlaf', '🛏️', 'Schlafgemach', 'Bett, Schrank oder Kommode, Teppich und ein Licht in einem Zimmer', L => cnt(L, f => f.bed) >= 1 && cnt(L, f => f.cat === 'betten' && !f.bed) >= 1 && rugs(L) >= 1 && lights(L) >= 1, 2000, 'standuhr'],
  ['kuschel', '🧸', 'Kuschelecke', 'Ein Sofa, ein Teppich und zwei Lichter in einem Zimmer', L => cnt(L, f => f.sit && f.w > 1) >= 1 && rugs(L) >= 1 && lights(L) >= 2, 2000, 'deckenburg'],
  ['kueche', '🍳', 'Traumküche', 'Vier Küchenmöbel und ein Tisch in einem Zimmer', L => cat(L, 'kueche') >= 4 && cat(L, 'tische') >= 1, 2500, 'kuecheninsel'],
  ['bad', '🛁', 'Wellness-Bad', 'Vier Badmöbel in einem Zimmer', L => cat(L, 'bad') >= 4, 2500, 'waschmaschine'],
  ['oase', '🪴', 'Grüne Oase', 'Sechs Pflanzen in einem Zimmer', L => cat(L, 'pflanzen') >= 6, 2000, 'gruenewand'],
  ['galerie', '🖼️', 'Galerie', 'Sechs Wand-Dekos in einem Zimmer', L => cnt(L, f => f.wall) >= 6, 2000, 'goldrahmen'],
  ['serie', '✨', 'Aus einem Guss', 'Sechs verschiedene Stücke derselben Serie in einem Zimmer', L => sameSet(L) >= 6, 3000, 'kristallluester'],
  ['bunt', '🎨', 'Farbenfroh', 'Fünf lackierte Möbel im ganzen Haus', L => cnt(L, (f, o) => o.c > 0) >= 5, 1500, null, 1],
  ['zimmer', '🚪', 'Jedes Zimmer bewohnt', 'Vier Zimmer mit je mindestens fünf Möbeln', (L, rooms) => rooms.filter(r => r.length >= 5).length >= 4, 5000, null, 1],
  ['villa', '🏡', 'Traumhaus', 'Sechzig Möbel im ganzen Haus', L => L.length >= 60, 8000, 'hausmodell', 1],
];
export function ideeOk(s, id) {
  const I = IDEEN.find(i => i[0] === id);
  if (!I) return false;
  const rooms = roomIds(s).map(r => stuff(S.roomOf(s, r)));
  return I[7] ? I[4](rooms.flat(), rooms) : rooms.some(L => I[4](L, rooms));
}
export function idee17(s, a, out) {
  const I = IDEEN.find(i => i[0] === a.id), H = need(s);
  if (!I || H.ideen[I[0]]) return false;
  if (!ideeOk(s, I[0])) { out.msg = `${I[1]} ${I[2]}: ${I[3]} – da fehlt noch etwas.`; return false; }
  H.ideen[I[0]] = s.day;
  s.money += I[5];
  if (I[6]) S.addInvX(s, I[6], 1);
  S.addXpX(s, 20, out);
  out.msg = `${I[1]} Wohnidee „${I[2]}“ umgesetzt! +${fmt(I[5])} Taler${I[6] ? ` und ${FURNITURE[I[6]].icon} ${FURNITURE[I[6]].name}` : ''}.`;
  out.snd = 'fanfare';
  if (Object.keys(H.ideen).length === IDEEN.length) X.moment(s, 'ideen17', '💡', 'Alle Wohnideen umgesetzt', 'Zwölf Ideen, ein Zuhause – jedes Zimmer erzählt jetzt seine eigene Geschichte.', out);
  return true;
}

// ---------- 🕯️ Gemütliche Momente: jeden Tag einmal, im Zimmer mit den passenden Möbeln ----------
const has = (L, ...ids) => L.some(o => ids.includes(o.k));
const MUSIC = ['klavier', 'fluegel', 'harfe', 'cello', 'gitarrenstaender', 'xylophon', 'akkordeon', 'schlagzeug'];
// [id, Icon, Name, was es braucht, Prüfung, von, bis (Uhr), allein, zu zweit]
export const MOMENTE = [
  ['fruehstueck', '🥐', 'Frühstück', 'Tisch und zwei Sitzplätze · bis 11 Uhr', L => cat(L, 'tische') >= 1 && sits(L) >= 2, 6, 11, 'Frische Brötchen und warmer Kakao – so fängt ein guter Tag an.', 'Frühstück zu zweit: Brötchen, Kakao und noch ganz verschlafene Gesichter.'],
  ['giessen', '🌿', 'Pflanzen pflegen', 'Vier Pflanzen · bis 12 Uhr', L => cat(L, 'pflanzen') >= 4, 6, 12, 'Alle Pflanzen gegossen und abgestaubt – sie strecken sich richtig.', 'Zusammen alle Pflanzen gegossen – und ein bisschen mit Wasser gespritzt.'],
  ['lesen', '📚', 'Lesestunde', 'Sitzplatz, Licht und ein Regal', L => sits(L) >= 1 && lights(L) >= 1 && cnt(L, (f, o) => BOOKS.test(o.k)) >= 1, 6, 24, 'Ein Kapitel noch … na gut, zwei.', 'Lesestunde zu zweit: Jede:r ein Buch, die Füße aneinander.'],
  ['musik', '🎹', 'Hauskonzert', 'Ein Instrument', L => has(L, ...MUSIC), 6, 24, 'Ein kleines Konzert nur für dich – die Töne tanzen durchs Zimmer.', 'Hauskonzert zu zweit: Eine:r spielt, eine:r summt mit.'],
  ['tee', '🫖', 'Teestunde', 'Tisch und zwei Sitzplätze · 14 bis 18 Uhr', L => cat(L, 'tische') >= 1 && sits(L) >= 2, 14, 18, 'Eine Tasse Tee und ein Keks – kurz die Welt anhalten.', 'Teestunde zu zweit: zwei Tassen, ein Teller Kekse und viel zu erzählen.'],
  ['bad', '🛁', 'Schaumbad', 'Badewanne oder Badezuber', L => has(L, 'badewanne', 'badezuber') || L.some(o => FURNITURE[o.k]?.bath), 6, 24, 'Schaum bis zur Nasenspitze – herrlich!', 'Schaumbad-Zeit: Eine:r badet, eine:r pustet Schaumflocken durchs Bad.'],
  ['kamin', '🔥', 'Kaminabend', 'Kamin oder Ofen und ein Sitzplatz · ab 17 Uhr', L => has(L, 'kamin', 'kachelofen', 'kaminofen') && sits(L) >= 1, 17, 24, 'Das Feuer knistert, die Füße sind warm.', 'Kaminabend zu zweit: unter einer Decke, das Feuer knistert.'],
  ['film', '🎬', 'Filmabend', 'Fernseher und ein Sofa · ab 18 Uhr', L => has(L, 'roehrenfernseher') && cnt(L, f => f.sit && f.w > 1) >= 1, 18, 24, 'Popcorn, Decke, Lieblingsfilm.', 'Filmabend zu zweit: Popcorn teilen und beim Abspann schon halb eingeschlafen.'],
  ['tanz', '💃', 'Tanzabend', 'Plattenspieler, Jukebox, Grammophon oder Radio · ab 18 Uhr', L => has(L, 'plattenspieler', 'dinerjukebox', 'grammophon', 'inselradio'), 18, 24, 'Musik an und einmal quer durchs Zimmer getanzt.', 'Tanzabend zu zweit: Musik an, Möbel beiseite – und nicht auf die Füße treten!'],
  ['sterne', '🔭', 'Sternegucken', 'Sternteleskop oder Sternprojektor · ab 20 Uhr', L => has(L, 'sternteleskop', 'sternprojektor'), 20, 24, 'So viele Sterne – und einer blinkt extra für dich.', 'Sternegucken zu zweit: Wer zuerst eine Sternschnuppe sieht, darf sich etwas wünschen.'],
];
const MILE = [[5, 'momenteglas'], [15, 'luemmelsofa'], [30, 'sternprojektor']];
export const momentToday = (s, id) => s.h17?.mom?.day === s.day && !!s.h17.mom.done[id];
export const momentFits = (s, room, id) => { const M = MOMENTE.find(m => m[0] === id); return !!M && ownRoom(s, room) && M[4](stuff(S.roomOf(s, room))); };
// a.names und a.room trägt der Gastgeber ein (er sieht, wer gerade in welchem Zimmer steht)
export function moment17(s, a, out) {
  const M = MOMENTE.find(m => m[0] === a.id), room = a.room || null;
  if (!M || !ownRoom(s, room)) return false;
  const H = need(s), D = H.mom, h = hour(s);
  if (D.day !== s.day) { D.day = s.day; D.done = {}; }
  if (D.done[M[0]]) { out.msg = `${M[1]} Das habt ihr heute schon genossen – morgen wieder.`; return false; }
  if (h < M[5] || h >= M[6]) { out.msg = `${M[1]} ${M[2]}: ${M[3]}.`; return false; }
  if (!M[4](stuff(S.roomOf(s, room)))) { out.msg = `${M[1]} Dafür fehlt in diesem Zimmer noch etwas: ${M[3]}.`; return false; }
  const names = Array.isArray(a.names) ? a.names.map(n => String(n || '').trim().slice(0, 16)).filter(Boolean) : [], duo = names.length >= 2;
  D.done[M[0]] = 1;
  H.n = (H.n || 0) + 1;
  H.seen[M[0]] = (H.seen[M[0]] || 0) + 1;
  if (duo) H.duo = (H.duo || 0) + 1;
  s.stats.homemoments = H.n;
  S.addXpX(s, 5, out);
  if (duo) addLove(s, 2, out);
  out.msg = `${M[1]} ${duo ? M[8] + ' 💕 (+2 Herzpunkte)' : M[7]}`;
  out.snd = duo ? 'love' : 'plopp';
  if (Number.isFinite(a.x) && Number.isFinite(a.z)) (out.fx ||= []).push({ x: a.x, z: a.z, txt: duo ? M[1] + '💕' : M[1], k: 'heart' });
  for (const [n, item] of MILE) if (H.n >= n && !H.ms[n]) {
    H.ms[n] = 1;
    note(s, '🏡 Am schönsten ist es daheim', `Ihr Lieben,\n${n} gemütliche Momente in eurem Zuhause – man sieht richtig, wie wohl ihr euch fühlt. Dafür habe ich etwas für euch gefunden.\n\nEure Rosi`, item);
  }
  if (duo) X.moment(s, 'home17', '🏡', 'Gemütlich zu Hause', `${names.slice(0, 2).join(' & ')} – ${M[2]} in den eigenen vier Wänden.`, out);
  return true;
}

// ---------- Laden, Begrüßung ----------
export function migrate17(s) {
  const H = s.h17 = obj(s.h17);
  H.ideen = obj(H.ideen); H.mom = obj(H.mom); H.mom.done = obj(H.mom.done); H.seen = obj(H.seen); H.ms = obj(H.ms);
  keep(s);
  for (const h of Object.values(obj(s.xrooms))) if (h && typeof h === 'object') h.lv = Math.min(XGROW.length, Math.max(0, h.lv | 0));
}
// nur beim Gastgeber (tickX): der Brief kommt genau einmal
export function tick17(s) {
  const H = need(s);
  if (H.welcome) return false;
  H.welcome = 1;
  note(s, '🏡 Neu: Traumhaus', 'Ihr Lieben,\nder Zimmermann war da! Ab jetzt könnt ihr anbauen: Schlafzimmer, Wohnküche, Badezimmer und Wintergarten – und jedes Zimmer lässt sich vergrößern, neu tapezieren und mit eigenen Mustern gestalten.\nSchaut im Inselhandy unter 🏡 Traumhaus: Dort warten auch zwölf Wohnideen und gemütliche Momente für euch zwei.\nZum Start schenke ich euch einen Paravent.\n\nEure Rosi', 'paravent');
  return true;
}
export const E17_ACTIONS = { xroom, grow17, style17, idee17, moment17 };
