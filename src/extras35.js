// Inselleben 35 „Wie im Original“ – Regeln (laufen beim Host; ohne Grafik):
//  · Gespräche mit Auswahl: Frage des Tages, Tausch- und Kaufangebote, Spitzname, eigene Floskel (talkPlan + talk35)
//  · Nachbarn untereinander: Streit und Versöhnung mit Vermitteln (feud); das Plaudern selbst macht world.js
//  · Fundsachen (lost35) und der Gestrandete Jonte (cast35)
//  · Kleinkram: Müll an der Angel, Fallgruben (pit35), Geldbaum (tree35), Versteckspiel (hide35)
//  · Klangfiguren nach Regentagen (figDig) und Wahrsagerin Fenja (tell35)
// Zustand: s.u35 – alte Spielstände bekommen nur dieses Feld dazu.
import { ITEMS, NPC_IDS, ALBUM, weekday } from './data.js';
import { FURNITURE } from './furni-data.js';
import { PLAZA, MAP, sand, grass } from './island.js';
import { tidePoolAt } from './features/nature2.js';
import * as S from './state.js';
import * as X from './extras.js';
import { who, note } from './features/util.js';
import { PERSONA, HOBBIES, hobbyOf, phraseOf } from './features/persona.js';
import { LUCKS } from './features/pure15.js';
import { sickId } from './extras34.js';
import { exhibitAt, CURATOR } from './features/museum35.js';
import { QUESTIONS, TONE, REPLY, NICKS, FEUD, LOST, TRADE_WANT, TRADE_GIVE } from './talk35.js';
import { LUCKY } from './talk36.js';

const need = s => (s.u35 ||= { ask: {}, req: null, nick: {}, phrase: {}, feud: null, lost: null, cast: null, castLast: 0, pit: {}, glow: null, tree: null, hide: null, hideDay: 0, fig: 0, figs: {}, wx: null, tell: 0 });
export const hash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const hourOf = s => 6 + s.dayTime * 18;
export const everyone = s => [...NPC_IDS, ...Object.keys(s.residents || {})].filter(id => PERSONA[id]);
const key = (x, z) => `${x},${z}`, xz = k => k.split(',').map(Number);
const fmt = n => n.toLocaleString('de-DE');
export function freeTile(s, ok = (x, z) => grass(x, z) && S.canPlace(s, x, z)) { // ein freier Fleck irgendwo auf der Insel
  for (let t = 0; t < 400; t++) { const x = Math.round((Math.random() * 2 - 1) * MAP), z = Math.round((Math.random() * 2 - 1) * MAP); if (ok(x, z)) return key(x, z); }
  return null;
}

// ---------- Museum: Schild am Ausstellungsstück, Spenden beim Professor ----------
export function resolveMuseum(lx, lz) {
  if (Math.hypot(lx - CURATOR[0], lz - CURATOR[1]) < 1.4) return { ui: 'museum', label: '🧐 Professor Grabowski · Spenden', tiles: [] };
  const x = Math.round(lx), z = Math.max(-16, Math.round(lz)), q = exhibitAt(x, z);
  return q ? { ui: 'mus35', uid: { x, z }, label: '🔎 Ansehen', tiles: [] } : null;
}

// ---------- Gespräche mit Auswahl ----------
export const nickOf = (s, w, id) => s.u35?.nick?.[w]?.[id] || '';
export const phraseNow = (s, id) => s.u35?.phrase?.[id] || phraseOf(id);
const nickOffer = (s, w, id) => { // Spitznamen sprechen sich herum: jeder Zweite übernimmt einen, den ihr schon habt (Inselleben 36)
  if (!(S.hearts(s, id) >= 5) || s.u35.nick?.[w]?.[id] !== undefined) return null;
  const heard = Object.values(s.u35.nick?.[w] || {}).find(Boolean);
  return heard && hash('n' + w + id) % 2 === 0 ? heard : NICKS[PERSONA[id][0]][hash(w + id) % 2];
};
export const PLAN_MORE = []; // weitere Gesprächsanlässe (extras36.js hängt sich hier ein)
export const qOf = (s, id) => QUESTIONS[hash(`${s.day}:${id}`) % QUESTIONS.length];
const askNow = (s, id) => S.hearts(s, id) >= 1 && s.u35.ask[id] !== s.day && hash(`q${s.day}${id}`) % 2 === 0;
export const feudNow = s => { const f = s.u35?.feud; return f && s.day - f.day < 3 ? f : null; };
const feudOther = (s, id) => { const f = feudNow(s); return f ? (f.a === id ? f.b : f.b === id ? f.a : null) : null; };
export const reqNow = (s, id) => { const r = s.u35?.req; return r && r.id === id && r.day === s.day && !r.done ? r : null; };
// Was der Nachbar abkaufen würde: der wertvollste Fang in der Tasche, zum 1,6-fachen Preis
export function buyOffer(s) {
  const id = [...ALBUM.fish, ...ALBUM.bug, ...ALBUM.sea].filter(k => s.inv[k] > 0).sort((a, b) => (ITEMS[b].sell || 0) - (ITEMS[a].sell || 0))[0];
  return id ? { id, pay: Math.max(10, Math.round((ITEMS[id].sell || 0) * 1.6 / 10) * 10) } : null;
}
// Was sagt der Nachbar gleich – und was kann man antworten? Liefert { text, choices: [[Aufschrift, Aktion | null]], extras: [[Aufschrift, Aktion]] }.
// Läuft beim Spieler (für die Anzeige) und beim Host (dieselben Regeln prüfen die Antwort).
export function talkPlan(s, w, id) {
  if (!s.u35 || !PERSONA[id]) return null;
  const u = s.u35, h = S.hearts(s, id), T = (op, more) => ({ t: 'talk35', op, id, ...more }), extras = [], P = { extras };
  if (u.lost?.held === w) extras.push(['🎒 Gehört das dir?', { t: 'lost35', op: 'ask', id }]);
  if (hideOk(s, id)) extras.push(['🙈 Verstecken spielen', { t: 'hide35', op: 'start', id }]);
  if (h >= 7 && u.phrase[id] !== undefined) extras.push(['✏️ Floskel', { ui: 'phrase35' }]);
  const other = feudOther(s, id), f = feudNow(s);
  if (other) {
    const on = X.pname(other);
    if (!f.told) return { ...P, text: `Ich hab mich mit ${on} gestritten – es ging um ${FEUD[f.r % FEUD.length]}. Jetzt tut es mir leid … Sagst du ${on}, dass ich es nicht so gemeint habe?`, choices: [['Mach ich', T('feud')], ['Später', null]] };
    if (f.told === id) return { ...P, text: `Hast du schon mit ${on} gesprochen? Allein trau ich mich nicht.`, choices: [] };
    return { ...P, text: `${on} schickt dich? Hmpf … Na gut. Mir tut es ja auch leid!`, choices: [['Dann vertragt euch!', T('feud')]] };
  }
  for (const more of PLAN_MORE) { const p = more(s, w, id, P); if (p) return p; }
  const nick = nickOffer(s, w, id);
  if (nick) return { ...P, text: `Weißt du was? Wir kennen uns jetzt so gut – darf ich dich „${nick}“ nennen?`, choices: [['😊 Gern!', T('nick', { yes: true })], ['Lieber nicht', T('nick', { yes: false })]] };
  if (h >= 7 && u.phrase[id] === undefined) return { ...P, text: `Meine Floskel „${phraseOf(id)}“ wird langsam langweilig. Fällt dir eine neue ein?`, choices: [['✏️ Vorschlagen', { ui: 'phrase35' }], ['Die alte ist prima', T('phrase', { text: '' })]] };
  const r = reqNow(s, id);
  if (r?.kind === 'trade') {
    const W = ITEMS[r.want], G = FURNITURE[r.give], have = s.inv[r.want] || 0;
    return { ...P, text: `Ich bräuchte dringend drei ${W.icon} ${W.name}. Tauschen wir? Du bekommst dafür ${G.icon} ${G.name} von mir.`, choices: [[have >= 3 ? '🔄 Tauschen' : `Ich habe erst ${have}`, have >= 3 ? T('req') : null], ['Heute nicht', null]] };
  }
  if (r?.kind === 'buy') {
    const o = buyOffer(s);
    if (!o) return { ...P, text: 'Hast du heute etwas Schönes gefangen? Zeig es mir – ich kaufe es dir ab, und zwar über Preis!', choices: [] };
    return { ...P, text: `Oh, du hast ${ITEMS[o.id].icon} ${ITEMS[o.id].name} dabei! Verkaufst du mir ein Stück? Ich gebe dir ${fmt(o.pay)} Taler.`, choices: [[`💰 Für ${fmt(o.pay)} Taler`, T('req')], ['Den behalte ich', null]] };
  }
  if (askNow(s, id)) { const [q, ans] = qOf(s, id); return { ...P, text: q, ask: true, choices: ans.map(([t], i) => [t, T('answer', { i })]) }; }
  return P;
}
function talk35(s, a, out) {
  const u = need(s), w = who(s), id = a.id;
  if (typeof id !== 'string' || !PERSONA[id] || !everyone(s).includes(id)) return false;
  const plan = talkPlan(s, w, id), allowed = (plan?.choices || []).some(([, c]) => c && c.t === 'talk35' && c.op === a.op);
  if (a.op === 'phrase' && S.hearts(s, id) >= 7) { // auch später noch änderbar (Knopf „Floskel“)
    const text = String(a.text ?? '').replace(/[^\p{L}\p{N} !?\-]/gu, '').trim().slice(0, 14);
    u.phrase[id] = text;
    out.taleSay = text ? `„${text}“ … das gefällt mir! Ab heute sag ich das, ${text}!` : 'Stimmt, die alte ist eigentlich ganz gut.';
    if (text) out.msg = `✏️ ${X.pname(id)} sagt jetzt gern „${text}“.`;
    return true;
  }
  if (!allowed) return false;
  if (a.op === 'answer') {
    const ans = Number.isInteger(a.i) ? qOf(s, id)[1][a.i] : null;
    if (!ans) return false;
    const liked = TONE[PERSONA[id][0]] === ans[1];
    u.ask[id] = s.day;
    X.befriend(s, id, liked ? 12 : 4);
    out.taleSay = liked ? REPLY[ans[1]] : REPLY.no;
    return true;
  }
  if (a.op === 'nick') {
    const n = nickOffer(s, w, id);
    (u.nick[w] ||= {})[id] = a.yes ? n : '';
    out.taleSay = a.yes ? `Wunderbar! Dann bist du ab jetzt mein ${n}.` : 'Auch gut. Dann bleibt es beim Namen.';
    return true;
  }
  if (a.op === 'feud') {
    const f = feudNow(s), other = feudOther(s, id);
    if (!f.told) { f.told = id; out.taleSay = 'Danke! Du bist ein Schatz.'; return true; }
    X.befriend(s, id, 20); X.befriend(s, other, 20);
    s.money += 800; u.feud = null; s.stats.peace = (s.stats.peace || 0) + 1;
    out.taleSay = 'Gut. Ich gehe gleich rüber und entschuldige mich. Danke, dass du vermittelt hast!';
    out.msg = `🤝 ${X.pname(other)} und ${X.pname(id)} haben sich vertragen! +800 Taler`; out.snd = 'fanfare';
    return true;
  }
  if (a.op === 'req') {
    const r = reqNow(s, id);
    if (r.kind === 'trade') { S.takeInvX(s, r.want, 3); S.addInvX(s, r.give, 1); X.befriend(s, id, 10); out.msg = `🔄 Getauscht: ${FURNITURE[r.give].icon} ${FURNITURE[r.give].name}`; }
    else { const o = buyOffer(s); S.takeInvX(s, o.id, 1); s.money += o.pay; X.befriend(s, id, 6); out.msg = `💰 +${fmt(o.pay)} Taler für ${ITEMS[o.id].name}`; }
    r.done = true; out.snd = 'coin'; out.taleSay = 'Abgemacht! Mit dir macht man gern Geschäfte.';
    return true;
  }
  return false;
}

// ---------- Fundsachen ----------
export const lostNow = s => { const l = s.u35?.lost; return l && s.day - l.day < 3 ? l : null; };
function lost35(s, a, out) {
  const u = need(s), l = lostNow(s), w = who(s);
  if (!l) return false;
  if (a.op === 'take' && !l.held) { l.held = w; out.msg = `🔎 Du hast ${LOST[l.what][0]} gefunden. Wem das wohl gehört? Frag die Nachbarn.`; out.snd = 'found'; return true; }
  if (a.op === 'ask' && l.held === w && PERSONA[a.id] && everyone(s).includes(a.id)) {
    if (a.id !== l.owner) { out.taleSay = `Nein, das gehört mir nicht. Aber ich glaube, es gehört jemandem, der gern ${HOBBIES[hobbyOf(l.owner)][1]}.`; return true; }
    X.befriend(s, a.id, 25); s.money += 600; u.lost = null; s.stats.found35 = (s.stats.found35 || 0) + 1;
    out.taleSay = `${LOST[l.what][1]} Das ist ja meins! Ich habe schon überall gesucht. Tausend Dank – hier, für deine Mühe.`;
    out.msg = '🎒 Fundsache zurückgebracht! +600 Taler'; out.snd = 'fanfare';
    return true;
  }
  return false;
}

// ---------- Der Gestrandete: Jonte, die Möwe, liegt am Strand – wecken, fünf Funkteile suchen, am nächsten Tag kommt Post ----------
export const CAST_PARTS = 5, SOUVENIRS = ['tikifigur', 'kokoswindspiel', 'muschelhorn'];
export const castNow = s => s.u35?.cast || null;
const castGot = c => c.got.length; // got = Nummern der gefundenen Teile
function cast35(s, a, out) {
  const c = castNow(s);
  if (!c) return false;
  if (a.op === 'part') {
    if (c.woke < 3 || !Number.isInteger(a.i) || !c.parts[a.i] || c.got.includes(a.i)) return false;
    c.got.push(a.i); out.msg = `📻 Funkteil gefunden (${castGot(c)}/${CAST_PARTS})`; out.snd = 'found';
    return true;
  }
  if (a.op !== 'talk') return false;
  out.snd = 'chat';
  if (c.woke < 3) {
    c.woke++;
    out.msg = ['💤 Zzz … noch fünf Minuten, Käpt’n …', '💤 Mmh … Möwen … so viele Möwen …', '😵 Huch! Wo bin ich? Ich bin Jonte – mein Boot ist gekentert und mein Funkgerät zerschellt! Fünf Teile müssen hier am Strand liegen. Hilfst du mir suchen?'][c.woke - 1];
  } else if (castGot(c) < CAST_PARTS) out.msg = `📻 Jonte: „Noch ${CAST_PARTS - castGot(c)} Teile fehlen. Sie glitzern irgendwo im Sand.“`;
  else if (!c.done) { c.done = s.day; s.stats.rescued = (s.stats.rescued || 0) + 1; out.msg = '📻 Es rauscht … es funkt! Jonte: „Danke, ihr Lieben. Morgen holt mich ein Kutter ab – und ich schicke euch etwas von unterwegs.“'; out.snd = 'fanfare'; }
  else out.msg = '⚓ Jonte: „Ahoi! Morgen bin ich weg. Vergesst mich nicht!“';
  return true;
}
function castMorning(s, u) {
  const c = u.cast;
  if (c) {
    if (c.done) note(s, '📦 Gruß von Jonte', 'Ahoi, ihr Retter!\nDer Kutter hat mich sicher heimgebracht. Dieses Andenken habe ich unterwegs für euch aufgetrieben – stellt es an einen schönen Platz.\n\nEuer Jonte', pick(SOUVENIRS), 1, 'rosi');
    u.cast = null; u.castLast = s.day; // ohne Hilfe zieht er am nächsten Morgen allein weiter
    return;
  }
  if (s.day - (u.castLast || 0) < 5 || s.intro?.on || Math.random() > 0.15) return;
  // begehbarer Sand (der Strand-Test allein gilt auch weit draußen im Meer), jeder Fleck nur einmal
  const used = new Set(), beach = () => { const k = freeTile(s, (x, z) => sand(x, z) && tidePoolAt(x, z) < 0 && tidePoolAt(x, z + 1) < 0 && !used.has(key(x, z)) && !s.shells?.[key(x, z)] && !s.obj[key(x, z)]); used.add(k); return k; }, at = beach();
  const parts = Array.from({ length: CAST_PARTS }, beach);
  if (at && parts.every(Boolean)) u.cast = { day: s.day, k: at, woke: 0, parts, got: [] };
}

// ---------- Fallgruben ----------
export const PIT_MAX = 6;
function pit35(s, a, out) {
  const u = need(s), k = Number.isInteger(a.x) && Number.isInteger(a.z) ? key(a.x, a.z) : '';
  if (a.op === 'set') {
    if (!(s.inv.fallgrube > 0) || !k || u.pit[k] || !S.canPlace(s, a.x, a.z)) { out.msg = 'Hier lässt sich keine Fallgrube vergraben.'; return false; }
    if (Object.keys(u.pit).length >= PIT_MAX) { out.msg = `Mehr als ${PIT_MAX} Fallgruben verträgt die Insel nicht.`; return false; }
    S.takeInvX(s, 'fallgrube', 1); u.pit[k] = who(s);
    out.msg = '🕳️ Fallgrube vergraben. Pssst!'; out.snd = 'till';
    return true;
  }
  if (a.op === 'fall' && u.pit[k]) {
    const own = u.pit[k] === who(s);
    delete u.pit[k]; s.stats.pit = (s.stats.pit || 0) + 1;
    out.msg = own ? '🕳️ Plumps! In die eigene Fallgrube gefallen.' : '🕳️ Plumps! Jemand hat dich reingelegt.'; out.snd = 'fail';
    return true;
  }
  return false;
}

// ---------- Geldbaum: an der glitzernden Stelle 1.000 Taler vergraben, nach drei Tagen hängen 3.000 am Baum ----------
export const TREE_COST = 1000, TREE_DAYS = 3, TREE_GAIN = 3000;
export const treeRipe = s => !!s.u35?.tree && s.day - s.u35.tree.day >= TREE_DAYS;
export const busy35 = (s, k) => s.u35?.tree?.k === k;
function tree35(s, a, out) {
  const u = need(s);
  if (a.op === 'plant' && u.glow?.day === s.day && !u.tree) {
    if (s.money < TREE_COST) { out.msg = `Dafür braucht ihr ${fmt(TREE_COST)} Taler.`; return false; }
    s.money -= TREE_COST; u.tree = { k: u.glow.k, day: s.day }; u.glow = null;
    out.msg = `🌱 ${fmt(TREE_COST)} Taler vergraben. In ${TREE_DAYS} Tagen wächst daraus ein Geldbaum!`; out.snd = 'plant';
    return true;
  }
  if (a.op === 'shake' && treeRipe(s)) {
    s.money += TREE_GAIN; u.tree = null; s.stats.talerbaum = (s.stats.talerbaum || 0) + 1;
    out.msg = `🌳 Es regnet Taler! +${fmt(TREE_GAIN)} Taler – der Geldbaum zerfällt zu Blättern.`; out.snd = 'coin';
    return true;
  }
  return false;
}

// ---------- Versteckspiel: drei Nachbarn verstecken sich hinter Bäumen ----------
export const HIDE_GAIN = 1500, HIDE_SECS = 300; // fünf Minuten echte Zeit – egal, wie schnell die Inseluhr läuft
export const hideNow = s => { const h = s.u35?.hide; return h && h.day === s.day && h.left > 0 ? h : null; };
export function tick35(s, dt) { // beim Gastgeber: die Suchzeit läuft ab
  const h = s.u35?.hide;
  if (!h) return false;
  h.left -= dt;
  if (h.left > 0) return false;
  s.u35.hide = null;
  return true;
}
const trees = s => Object.entries(S.spots(s)).filter(([k, kind]) => kind === 'tree' && !S.blocked(s, xz(k)[0], xz(k)[1] - 0.9)).map(([k]) => k);
export function hideOk(s, id) {
  const u = s.u35, h = hourOf(s);
  return !!u && NPC_IDS.includes(id) && S.hearts(s, id) >= 3 && u.hideDay !== s.day && h >= 8 && h < 18 && !['rain', 'storm', 'snow'].includes(s.weather) && sickId(s) !== id && trees(s).length >= 3;
}
function hide35(s, a, out) {
  const u = need(s);
  if (a.op === 'start' && hideOk(s, a.id)) {
    const ids = [a.id, ...NPC_IDS.filter(id => id !== a.id && sickId(s) !== id).sort(() => Math.random() - 0.5).slice(0, 2)], T = trees(s).sort(() => Math.random() - 0.5);
    u.hide = { day: s.day, left: HIDE_SECS, spots: Object.fromEntries(ids.map((id, i) => { const [x, z] = xz(T[i]); return [id, [x, z - 0.9]]; })), found: [] }; // hinter dem Baum (von vorn nicht zu sehen)
    u.hideDay = s.day;
    out.msg = '🙈 „Zähl bis zehn!“ – drei Nachbarn stecken jetzt hinter Bäumen. Such sie!'; out.snd = 'chat';
    return true;
  }
  const h = hideNow(s);
  if (a.op === 'find' && h && Object.hasOwn(h.spots, a.id) && !h.found.includes(a.id)) {
    h.found.push(a.id);
    const all = h.found.length >= Object.keys(h.spots).length;
    if (all) { for (const id of h.found) X.befriend(s, id, 10); s.money += HIDE_GAIN; u.hide = null; s.stats.hide35 = (s.stats.hide35 || 0) + 1; }
    out.msg = all ? `🙈 Alle gefunden! +${fmt(HIDE_GAIN)} Taler` : `🙈 ${X.pname(a.id)} gefunden! (${h.found.length}/${Object.keys(h.spots).length})`;
    out.snd = all ? 'fanfare' : 'found';
    return true;
  }
  return false;
}

// ---------- Müll an der Angel und Klangfiguren nach Regen ----------
export const TRASH = { alterstiefel: 'f_stiefeltopf', blechdose: 'f_dosenlaterne', altreifen: 'f_reifenschaukel' }; // Fund ➜ Bauplan dazu
export function trash(s, size) { // aus state.fish: mit etwas Pech hängt Müll am Haken – dafür lernt man, was sich daraus basteln lässt
  if (size >= 4 || Math.random() < 0.94) return null; // etwa jeder siebzehnte Wurf; große Schatten und Flossen sind immer Fische
  const id = pick(Object.keys(TRASH));
  S.addInvX(s, id, 1); s.recipes[TRASH[id]] ||= s.day; s.stats.trash = (s.stats.trash || 0) + 1;
  return id;
}
export const KLANG = ['brummel', 'klimper', 'troet', 'pling', 'dong', 'wippel', 'summs', 'rassel'].map(n => 'klang_' + n);
export function figDig(s) { // aus state.dig: am Tag nach Regen steckt in der ersten Grabestelle eine Klangfigur
  const u = need(s);
  if (u.fig !== s.day) return null;
  u.fig = 0;
  const id = pick(KLANG.filter(k => !u.figs[k]).length ? KLANG.filter(k => !u.figs[k]) : KLANG);
  u.figs[id] = s.day; S.addInvX(s, id, 1);
  return id;
}

// ---------- Wahrsagerin Fenja: freitags auf dem Dorfplatz, drei verdeckte Karten, eine gilt als Tagesglück ----------
export const TELL_AT = [PLAZA.x + 1.2, PLAZA.z + 2.7], TELL_PRICE = 500; // auf dem Pflaster, mit Abstand zum Stempelpfosten (2.6, 3.2)
export const tellDay = s => weekday(s.day) === 5;
export const tellOpen = s => tellDay(s) && hourOf(s) >= 12 && hourOf(s) < 22 && !s.intro?.on;
export function tellCards(s) { // für alle gleich und erst nach dem Aufdecken bekannt
  const ks = Object.keys(LUCKS), a = hash('tell' + s.day) % ks.length;
  return [ks[a], ks[(a + 1 + hash('t2' + s.day) % (ks.length - 1)) % ks.length], ks[(a + ks.length - 1) % ks.length]].filter((k, i, l) => l.indexOf(k) === i);
}
function tell35(s, a, out) {
  const u = need(s), k = Number.isInteger(a.i) ? tellCards(s)[a.i] : null;
  if (!tellOpen(s) || u.tell === s.day || !k) return false;
  if (s.money < TELL_PRICE) { out.msg = `Fenja nimmt ${TELL_PRICE} Taler.`; return false; }
  s.money -= TELL_PRICE; u.tell = s.day; s.luck = { day: s.day, k };
  u.color = { day: s.day, c: hash('farbe' + s.day) % 6 }; // Glücksfarbe des Tages (Inselleben 36: wer sie trägt, bekommt einen Glücksgroschen)
  out.msg = `🔮 ${LUCKS[k][0]} ${LUCKS[k][1]}: ${LUCKS[k][2]} Glücksfarbe heute: ${LUCKY[u.color.c]} – tragt sie!`; out.snd = 'fanfare';
  return true;
}

// ---------- Was liegt auf der Insel vor mir? ----------
export function resolve35(s, me, at) {
  const u = s.u35;
  if (!u || S.zoneOf(me) !== 'island') return null;
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, near = (k, r) => { const [x, z] = typeof k === 'string' ? xz(k) : k; return Math.hypot(px - x, pz - z) < r; };
  const l = lostNow(s), c = castNow(s);
  if (l && !l.held && near(l.k, 1.2)) return { a: { t: 'lost35', op: 'take' }, label: '🔎 Da liegt etwas …', tiles: [] };
  if (c) {
    const i = c.woke >= 3 ? c.parts.findIndex((k, j) => !c.got.includes(j) && near(k, 1.1)) : -1;
    if (i >= 0) return { a: { t: 'cast35', op: 'part', i }, label: '📻 Funkteil aufheben', tiles: [] };
    if (near(c.k, 1.5)) return { a: { t: 'cast35', op: 'talk' }, label: c.woke < 3 ? '💤 Aufwecken' : '🕊️ Jonte', tiles: [] };
  }
  if (u.tree && near(u.tree.k, 1.2)) return treeRipe(s) ? { a: { t: 'tree35', op: 'shake' }, label: '🌳 Geldbaum schütteln', tiles: [] } : { label: `🌱 Geldbaum · noch ${TREE_DAYS - (s.day - u.tree.day)} Tage`, tiles: [] };
  if (u.glow?.day === s.day && !u.tree && near(u.glow.k, 1.1)) return { a: { t: 'tree35', op: 'plant' }, label: `✨ ${fmt(TREE_COST)} Taler vergraben`, tiles: [] };
  if (tellOpen(s) && near(TELL_AT, 1.4)) return { ui: 'tell35', label: '🔮 Wahrsagerin Fenja', tiles: [] };
  return null;
}

// ---------- Morgen ----------
export function morning35(s) {
  const u = need(s), all = everyone(s).filter(id => sickId(s) !== id);
  const y = u.wx; u.wx = s.weather;
  if (y === 'rain' || y === 'storm') u.fig = s.day; // nach einem Regentag: eine Klangfigur in der Erde
  if (s.intro?.on) return;
  u.req = all.length && Math.random() < 0.55 ? (Math.random() < 0.5 ? { id: pick(all), kind: 'trade', want: pick(TRADE_WANT), give: pick(TRADE_GIVE), day: s.day } : { id: pick(all), kind: 'buy', day: s.day }) : null;
  if (!feudNow(s)) { u.feud = null; if (all.length >= 2 && Math.random() < 0.1) { const a = pick(all), b = pick(all.filter(id => id !== a)); u.feud = { a, b, r: Math.floor(Math.random() * FEUD.length), day: s.day, told: null }; } }
  if (!lostNow(s)) { u.lost = null; const k = Math.random() < 0.35 && all.length ? freeTile(s) : null; if (k) u.lost = { k, owner: pick(all), what: Math.floor(Math.random() * LOST.length), day: s.day, held: null }; }
  castMorning(s, u);
  u.hide = null;
  if (!u.tree) { const k = freeTile(s); u.glow = k ? { k, day: s.day } : null; }
}
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export function migrate35(s) {
  const u = need(s);
  for (const k of ['ask', 'nick', 'phrase', 'pit', 'figs']) u[k] = obj(u[k]);
  for (const k of ['req', 'feud', 'lost', 'cast', 'glow', 'tree', 'hide']) if (!u[k] || typeof u[k] !== 'object') u[k] = null;
  if (u.cast && (!Array.isArray(u.cast.parts) || !Array.isArray(u.cast.got))) u.cast = null;
  if (u.hide && !(u.hide.left > 0 && obj(u.hide.spots) === u.hide.spots && Array.isArray(u.hide.found))) u.hide = null;
  for (const k of Object.keys(u.pit)) if (!/^-?\d+,-?\d+$/.test(k)) delete u.pit[k];
  for (const [id, t] of Object.entries(u.phrase)) if (typeof t !== 'string') delete u.phrase[id];
}
export const E35_ACTIONS = { talk35, lost35, cast35, pit35, tree35, hide35, tell35 };
