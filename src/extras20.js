// Inselleben 20 „Inseltrubel“: Auf der Insel ist jeden Tag etwas los.
//  · Tagesereignis: an den meisten Tagen eine gemeinsame Aufgabe (Angelfieber, Erntetag, Strandtag …) mit Belohnung,
//    an manchen ein Treffen der Nachbarn (Straßenmusik am Dorfplatz, Picknick am Teich) zum Dazukommen
//  · Rübenbörse: jeden Tag ein Gerücht zum Kurs (vier von fünf stimmen), Rekorde, Hoppels Treuekarte; faule Rüben taugen als Kompost
//  · Treibgut: jeden Morgen spült das Meer Kisten an den Strand
//  · Die Nachbarn reden darüber (gossip) – und die App 🎪 Heute zeigt, was heute und morgen los ist
// Zustand: s.t20 = { snap: { day, n }, paid, join: { day, who }, drift: { day, list, got }, rec: { best, day, n }, loyal: { n, last }, hello }
import { ITEMS, SHELLS, NPC_IDS, NPC_DATA, WEEKDAYS, weekday } from './data.js';
import { sand, MAP, PLAZA, POND } from './island.js';
import * as S from './state.js';
import { note, fmt, hour, who } from './features/util.js';
import { addLove } from './features/love.js';
import * as E21 from './extras21.js';

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const need = s => { if (!s.t20?.rec) migrate20(s); return s.t20; }; // Inseln, die nie geladen wurden (Tests)
const h32 = (a, b) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; return (Math.imul(h, 0x27d4eb2f) ^ (h >>> 16)) >>> 0; };
const key = (x, z) => `${x},${z}`;

// ---------- 🎪 Tagesereignis ----------
// Aufgabe: [id, Icon, Name, Text, Zähler in s.stats (einer oder mehrere), Ziel, Taler]
// Treffen: [id, Icon, Name, Text, null, 0, Taler, [von, bis (Uhr), x, z]]
export const EVENTS = [
  ['angel', '🎣', 'Angelfieber', 'Die Fische beißen heute besonders gut. Fangt zusammen acht Stück!', ['fish'], 8, 1500],
  ['krabbel', '🦋', 'Krabbeltag', 'Überall summt und flattert es. Fangt zusammen acht Insekten!', ['bugs'], 8, 1500],
  ['ernte', '🧺', 'Erntetag', 'Heute wird geerntet: fünfzehn Feldfrüchte oder Früchte von den Bäumen.', ['harvested', 'fruit'], 15, 1200],
  ['koch', '🍲', 'Schlemmertag', 'Die ganze Insel hat Hunger – kocht drei Gerichte.', ['cooked'], 3, 1500],
  ['strand', '🐚', 'Strandtag', 'Die Flut hat viel angespült: Sammelt zehn Muscheln – und am Strand liegt doppelt so viel Treibgut.', ['shells'], 10, 1200],
  ['holz', '🪓', 'Holztag', 'Für das große Lagerfeuer braucht es Brennholz: hackt zwanzig Holz.', ['wood'], 20, 1000],
  ['garten', '🌱', 'Gartentag', 'Zeit für die Beete: pflanzt acht Samen oder zupft acht Unkraut.', ['planted', 'weeds'], 8, 1000],
  ['schatz', '⛏️', 'Schatzsuchertag', 'Heute lohnt sich das Buddeln: grabt fünf Fundstellen aus.', ['dug'], 5, 1200],
  ['musik', '🎶', 'Straßenmusik', 'Von 16 bis 19 Uhr musizieren die Nachbarn am Dorfplatz. Kommt dazu und klatscht mit!', null, 0, 800, [16, 19, PLAZA.x, PLAZA.z]], // rund um den Dorfbaum
  ['picknick', '🥪', 'Inselpicknick', 'Von 12 bis 14 Uhr picknicken die Nachbarn am Teich. Setzt euch dazu!', null, 0, 800, [12, 14, POND.cx + 1, POND.cz + 5]], // auf der Wiese südlich vom Teich
];
// An den meisten Tagen ist etwas los – an Festtagen nicht, da gehört der Tag dem Fest. Für alle gleich, fest je Tag.
export function eventOf(day) {
  if (!(day > 1) || S.festOf(day)) return null;
  const h = h32(day, 20);
  return h % 8 === 0 ? null : EVENTS[(h >>> 3) % EVENTS.length];
}
const count = (s, E) => E[4].reduce((n, k) => n + (s.stats[k] || 0), 0);
function snap(s) { // Zählerstände vom Tagesbeginn: gezählt wird, was heute dazukommt
  const T = need(s);
  if (T.snap?.day !== s.day) T.snap = { day: s.day, n: Object.fromEntries(['fish', 'bugs', 'harvested', 'fruit', 'cooked', 'shells', 'wood', 'planted', 'weeds', 'dug'].map(k => [k, s.stats[k] || 0])) };
  return T.snap;
}
export function progress(s) {
  const E = eventOf(s.day), T = s.t20;
  if (!E) return null;
  if (!E[4]) return { n: T?.join?.day === s.day ? Object.keys(T.join.who).length : 0, max: 1 };
  const base = T?.snap?.day === s.day ? E[4].reduce((n, k) => n + (T.snap.n[k] || 0), 0) : count(s, E);
  return { n: Math.min(E[5], Math.max(0, count(s, E) - base)), max: E[5] };
}
export const eventDone = s => { const p = progress(s); return !!p && p.n >= p.max; };
export const eventPaid = s => s.t20?.paid === s.day;
// Treffen: wo steht dieser Nachbar gerade? (null = kein Treffen) – im Kreis um den Treffpunkt
export function gatherSpot(s, id) {
  const G = eventOf(s.day)?.[7], i = NPC_IDS.indexOf(id), h = hour(s);
  if (!G || i < 0 || h < G[0] || h >= G[1]) return null;
  const a = i / NPC_IDS.length * Math.PI * 2 + 0.4;
  return { x: G[2] + Math.cos(a) * 1.9, z: G[3] + Math.sin(a) * 1.9, walking: false };
}
export const gatherNow = s => { const G = eventOf(s.day)?.[7], h = hour(s); return G && h >= G[0] && h < G[1] ? G : null; };
export function event20(s, a, out) {
  const E = eventOf(s.day), T = need(s), me = who(s);
  if (!E) return false;
  if (a.op === 'join') { // beim Treffen mitmachen: jede:r einmal am Tag
    if (!gatherNow(s)) { out.msg = `${E[1]} ${E[2]}: von ${E[7]?.[0]} bis ${E[7]?.[1]} Uhr.`; return false; }
    if (T.join?.day !== s.day) T.join = { day: s.day, who: {} };
    if (T.join.who[me]) { out.msg = `${E[1]} Du warst schon dabei – schön war's!`; return false; }
    T.join.who[me] = 1;
    S.addXpX(s, 10, out);
    const both = Object.keys(T.join.who).length === 2;
    if (both) addLove(s, 3, out);
    out.msg = E[0] === 'musik' ? `🎶 Du klatschst mit – die Nachbarn spielen gleich noch ein Lied!${both ? ' Zu zweit macht es doppelt Spaß. 💕 (+3 Herzpunkte)' : ''}` : `🥪 Ein Platz auf der Decke, ein belegtes Brot – herrlich!${both ? ' Zu zweit schmeckt es am besten. 💕 (+3 Herzpunkte)' : ''}`;
    out.fx.push({ x: E[7][2], z: E[7][3], txt: E[1], k: 'heart' });
    out.snd = 'love';
    return true;
  }
  if (a.op !== 'claim' || T.paid === s.day) return false;
  if (!eventDone(s)) { out.msg = `${E[1]} ${E[2]}: noch nicht geschafft.`; return false; }
  T.paid = s.day;
  s.money += E[6];
  s.stats.events = (s.stats.events || 0) + 1;
  S.addXpX(s, 15, out);
  out.msg = `${E[1]} ${E[2]} geschafft! +${fmt(E[6])} Taler für die Inselkasse.`;
  out.snd = 'fanfare';
  return true;
}

// ---------- 📦 Treibgut am Strand ----------
export const DRIFT_N = 2;
const DRIFT_DECO = ['windlicht', 'buecherstapel', 'kristallvase', 'duftkerze', 'wecker', 'obstschale'];
function driftMorning(s) {
  const T = need(s), n = eventOf(s.day)?.[0] === 'strand' ? DRIFT_N * 2 : DRIFT_N, list = [];
  for (let t = 0; list.length < n && t < 800; t++) {
    const x = Math.floor(Math.random() * (2 * MAP + 1)) - MAP, z = Math.floor(Math.random() * (2 * MAP + 1)) - MAP;
    if (!sand(x, z) || S.blocked(s, x, z) || s.obj?.[key(x, z)] || s.shells?.[key(x, z)] || list.some(p => Math.hypot(p[0] - x, p[1] - z) < 4)) continue;
    let r; // nur wo sonst nichts zu tun ist (Felsbecken, Strandgut …) – sonst käme man nicht an die Kiste
    try { r = S.resolve(s, { x, z: z + 1, ry: Math.PI }, 'hand', { x, z }); } catch { continue; } // der Tagesbeginn darf daran nie scheitern
    if (r && !r.a && !r.ui && !r.go && !r.label) list.push([x, z]);
  }
  T.drift = { day: s.day, list, got: {} };
}
export const driftAt = (s, x, z) => { const D = s.t20?.drift; return D?.day === s.day ? D.list.findIndex((p, i) => !D.got[i] && p[0] === x && p[1] === z) : -1; };
export function drift20(s, a, out) {
  const D = need(s).drift, p = D?.day === s.day && Number.isInteger(a.i) ? D.list[a.i] : null;
  if (!p || D.got[a.i]) return false;
  D.got[a.i] = 1;
  s.stats.drift = (s.stats.drift || 0) + 1;
  const r = Math.random();
  let text;
  if (r < 0.22) { const m = 150 + Math.floor(Math.random() * 10) * 50; s.money += m; text = `🪙 ${fmt(m)} Taler`; }
  else {
    const [id, n] = r < 0.45 ? ['holz', 3] : r < 0.6 ? [SHELLS[Math.floor(Math.random() * SHELLS.length)][0], 2] : r < 0.72 ? ['stein', 4] : r < 0.82 ? ['eisen', 2] : r < 0.9 ? ['sternsplitter', 1] : [DRIFT_DECO[Math.floor(Math.random() * DRIFT_DECO.length)], 1];
    S.addInvX(s, id, n);
    text = `${n}× ${ITEMS[id].icon} ${ITEMS[id].name}`;
  }
  if (Math.random() < 0.15) { const f = E21.giveFind(s, E21.findPick(s)); text += ` – und ${ITEMS[f].icon} ${ITEMS[f].name}`; } // Fundstück (Inselleben 21)
  S.addXpX(s, 3, out);
  out.msg = `📦 Treibgut! Darin: ${text}.`;
  out.fx.push({ x: p[0], z: p[1], txt: '📦', k: 'dust' });
  out.snd = 'harvest';
  return true;
}
// Treibgut auf dem Feld – erst, wenn dort sonst nichts zu tun ist (state.js prüft das ganz am Ende)
export function resolveDrift20(s, x, z) {
  const i = driftAt(s, x, z);
  return i >= 0 ? { a: { t: 'drift20', i }, label: '📦 Treibgut öffnen', tiles: [[x, z]] } : null;
}
// Auf der Insel (früh geprüft): Treffen der Nachbarn in der Nähe
export function resolveIsland20(s, me, sel, at, x, z) {
  const G = gatherNow(s), px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9;
  if (G && Math.hypot(px - G[2], pz - G[3]) < 2.6 && !s.obj?.[key(x, z)]) { // im Kreis der Nachbarn
    const E = eventOf(s.day), was = s.t20?.join?.day === s.day && s.t20.join.who[me.key || who(s)];
    return was ? { label: `${E[1]} ${E[2]} – schön, dass du da warst!`, tiles: [] } : { a: { t: 'event20', op: 'join' }, label: E[0] === 'musik' ? '🎶 Mitklatschen' : '🥪 Dazusetzen', tiles: [] };
  }
  return null;
}

// ---------- 🍠 Rübenbörse: Gerücht, Rekorde, Treuekarte ----------
const HALF = i => `${WEEKDAYS[Math.floor(i / 2) + 1]}${i % 2 ? 'nachmittag' : 'vormittag'}`;
// Was man sich über den Kurs erzählt: vier von fünf Gerüchten stimmen (welches nicht, steht fest je Tag)
export function rumor(s) {
  const T = s.turnip;
  if (!T?.p || weekday(s.day) === 0) return null;
  const i = S.halfDay(s), rest = T.p.slice(i + 1), name = NPC_DATA[NPC_IDS[h32(s.day, 5) % NPC_IDS.length]].name;
  if (!rest.length) return { who: name, text: 'Letzte Gelegenheit! Am Sonntag sind die Rüben faul.' };
  const best = Math.max(...rest), when = HALF(i + 1 + rest.indexOf(best)), now = T.p[i] || 0;
  const real = best > T.buy * 1.4 && best > now ? 'hoch' : best > now * 1.08 ? 'besser' : 'fallend', said = h32(s.day, 31) % 5 ? real : real === 'fallend' ? 'besser' : 'fallend';
  return { who: name, text: said === 'hoch' ? `Ich hab läuten hören, dass der Rübenkurs am ${when} richtig abhebt!` : said === 'besser' ? `Wartet noch ein bisschen – am ${when} soll der Laden mehr zahlen.` : 'Besser wird es diese Woche wohl nicht mehr. Ich würde verkaufen.' };
}
// aus der Verkaufs-Aktion (state.js): bester Preis je Rübe und verkaufte Menge
export function turnipSold(s, each, n) {
  const R = need(s).rec;
  R.n += n;
  if (each > R.best) { R.best = each; R.day = s.day; }
}
// aus der Kauf-Aktion (state.js): jeden vierten Sonntag legt Hoppel 20 Rüben obendrauf
export const LOYAL_EVERY = 4, LOYAL_GIFT = 20;
export function turnipBought(s, out) {
  const L = need(s).loyal;
  if (L.last === s.day) return;
  L.last = s.day; L.n++;
  if (L.n % LOYAL_EVERY) return;
  S.addInvX(s, 'ruebe', LOYAL_GIFT);
  out.msg += ` 🐰 Treuekarte voll: Hoppel legt ${LOYAL_GIFT} Rüben obendrauf!`;
}

// ---------- 💬 Worüber die Nachbarn reden ----------
export function gossip(s) {
  const E = eventOf(s.day), lines = [], T = s.turnip, wd = weekday(s.day), D = s.t20?.drift;
  if (E) lines.push(E[7] ? `Heute ist ${E[2]}! Von ${E[7][0]} bis ${E[7][1]} Uhr – kommst du auch?` : `Heute ist ${E[2]}! Ich mach auf jeden Fall mit.`, `${E[1]} ${E[2]} … das wird ein schöner Tag.`);
  if (wd !== 0 && T?.p) { const p = S.turnipPrice(s); if (p) lines.push(p >= T.buy * 1.3 ? `Hast du den Rübenkurs gesehen? ${p} Taler! Das ist richtig gut.` : p < T.buy * 0.8 ? `Rüben für ${p} Taler … da warte ich lieber noch.` : `Der Laden zahlt gerade ${p} Taler für Rüben.`); }
  if (wd === 0 && hour(s) < 12) lines.push('Hoppel ist da! Rüben gibt es nur bis zwölf Uhr.');
  if (wd === 6) lines.push('Morgen früh kommt Hoppel mit den Rüben.');
  if (wd === 5) lines.push(hour(s) < 18 ? 'Heute Abend ist Nachtmarkt! Ab sechs am Dorfplatz.' : 'Der Nachtmarkt hat auf – hast du schon geschaut?');
  if (D?.day === s.day && D.list.some((_, i) => !D.got[i])) lines.push('Am Strand ist heute Nacht etwas angespült worden. Schau mal nach!');
  const M = eventOf(s.day + 1);
  if (M) lines.push(`Morgen ist ${M[2]} – ich freu mich schon.`);
  return lines.length ? lines[Math.floor(Math.random() * lines.length)] : null;
}
// Wochenplan: was an festen Wochentagen los ist (0 = Sonntag)
export const WEEKLY = { 0: '🐰 Hoppel verkauft Rüben (6–12 Uhr) · 📸 Fotowettbewerb wird ausgewertet', 3: '🎟️ Ziehung der Tombola', 5: '🏮 Nachtmarkt ab 18 Uhr', 6: '🏡 Der Wohnwert-Verein schreibt' };

// ---------- Laden, Morgen, Begrüßung ----------
export function migrate20(s) {
  const T = s.t20 = obj(s.t20), R = T.rec = obj(T.rec), L = T.loyal = obj(T.loyal);
  for (const k of ['best', 'day', 'n']) R[k] = Number.isFinite(R[k]) && R[k] > 0 ? Math.floor(R[k]) : 0;
  L.n = Number.isInteger(L.n) && L.n > 0 ? L.n : 0; L.last = Number.isInteger(L.last) ? L.last : 0;
  if (T.snap && (typeof T.snap !== 'object' || !T.snap.n || typeof T.snap.n !== 'object')) delete T.snap;
  if (T.join && (typeof T.join !== 'object' || !T.join.who || typeof T.join.who !== 'object')) delete T.join;
  const D = T.drift;
  if (D && (typeof D !== 'object' || !Array.isArray(D.list) || !D.got || typeof D.got !== 'object' || D.list.some(p => !Array.isArray(p) || !Number.isInteger(p[0]) || !Number.isInteger(p[1])))) delete T.drift;
}
export function morning20(s) {
  snap(s);
  driftMorning(s);
}
// nur beim Gastgeber (tickX): Zählerstände und Treibgut für den laufenden Tag, einmal der Begrüßungsbrief
export function tick20(s) {
  const T = need(s);
  let changed = false;
  if (T.snap?.day !== s.day) { snap(s); changed = true; }
  if (T.drift?.day !== s.day) { driftMorning(s); changed = true; }
  if (!T.hello) {
    T.hello = 1; changed = true;
    note(s, '🎪 Neu: Inseltrubel', 'Ihr Lieben,\nauf der Insel ist jetzt jeden Tag etwas los: Angelfieber, Erntetag, Strandtag, Straßenmusik am Dorfplatz … Wer mitmacht, bekommt Taler – und zu zweit Herzpunkte.\nJeden Morgen spült das Meer Treibgut an den Strand, und über den Rübenkurs kursieren Gerüchte (die meisten stimmen sogar). Was heute und morgen los ist, steht im Inselhandy unter 🎪 Heute.\n\nEure Rosi');
  }
  return changed;
}
export const E20_ACTIONS = { event20, drift20 };
