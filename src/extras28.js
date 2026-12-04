// Inselleben 28 „Wohnzauber“ – für alle, die am liebsten einrichten.
//  · 🎨 Wohnstudio im Möbelhaus (ab Level 5): Jeden Tag wünschen sich drei Nachbarn ein Zimmer zu einem Thema. Im Studio steht
//    der ganze Möbelkatalog bereit – nichts davon muss man besitzen, nichts landet in der Tasche. Fertig ➜ abgeben: Sterne,
//    Taler, Herzen und Designpunkte. Designpunkte schalten die Designer-Kollektion frei (acht Stücke, nur hier).
//    Was im Studio gefällt, lässt sich gleich nachkaufen. Zu zweit richtet ihr dasselbe Studio gemeinsam ein.
// Zustand: s.u28 = { day, jobs: [Thema], cur: Thema | null, done: { Thema: Sterne }, pts, n, log: [{ day, th, who, stars }], got: { Schwelle: 1 }, room }
import { NPC_DATA, NPC_IDS } from './data.js';
import { FURNITURE, WALLS, FLOORS } from './furni-data.js';
import { buyPrice } from './newleaf.js';
import * as S from './state.js';
import * as X from './extras.js';
import * as E21 from './extras21.js';
import { fmt, note } from './features/util.js';

export const STUDIO_LVL = 5; // so früh wie das Möbelhaus
export const STUDIO = 'studio';
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const need = s => { if (!s.u28?.room) migrate28(s); return s.u28; }; // Inseln, die nie geladen wurden (Tests)
export const studioOpen = s => (s.level | 0) >= STUDIO_LVL;
export const blankStudio = () => ({ wall: 'vanille', floor: 'dielen', items: {}, rugs: {}, walls: {}, tops: {} });
export const studioRoom = s => need(s).room;

// ---------- Katalog: alles Kaufbare bis zum eigenen Level (keine Türen, keine Belohnungen) ----------
const NO_STUDIO = /^(tuer_|treppe_)/;
export const inCatalog = (s, id) => { const f = Object.hasOwn(FURNITURE, id) && FURNITURE[id]; return !!f && f.buy > 0 && !f.excl && (f.lvl || 1) <= (s.level | 0) && !NO_STUDIO.test(id); };

// ---------- Themen ----------
// Bedingungen: cat (Kategorie), set (Serien), glow (Licht), sit (Sitzplätze), bed, top (Deko auf Möbeln), tint (lackiert)
const SETS = { sterne: ['sterne', 'stern', 'mond'], garten: ['garten', 'wintergarten', 'wiese'], herz: ['herzchen', 'pfingstrose', 'sakura'], suess: ['bonbon', 'eis', 'einhorn'] };
export const TH28 = {
  lese:     { icon: '📚', name: 'Gemütliche Leseecke', wish: 'Ich möchte mich mit einem Buch verkriechen – weich sitzen, warmes Licht und ein bisschen Krimskrams.', req: [{ sit: 2 }, { glow: 2 }, { cat: 'deko', n: 3 }], min: 8 },
  strand:   { icon: '🐚', name: 'Strandhaus-Wohnzimmer', wish: 'Ein Zimmer, das nach Urlaub riecht! Strandmöbel, etwas Grünes und ein Teppich für sandige Füße.', req: [{ set: ['strand', 'koralle'], n: 3 }, { cat: 'pflanzen', n: 2 }, { cat: 'teppiche', n: 1 }], min: 8 },
  rosa:     { icon: '🎀', name: 'Rosa Traumzimmer', wish: 'Alles in Rosa, bitte! Ein Bett zum Träumen und rosa lackierte Möbel – mit dem Pinsel geht das ganz leicht.', req: [{ cat: 'betten', n: 1 }, { tint: 1, n: 3 }, { glow: 1 }], min: 7 },
  kueche:   { icon: '🍳', name: 'Traumküche', wish: 'Ich koche so gern für alle! Eine richtige Küche, ein Tisch und genug Stühle für Besuch.', req: [{ cat: 'kueche', n: 4 }, { cat: 'tische', n: 1 }, { sit: 2 }], min: 9 },
  bad:      { icon: '🛁', name: 'Wellness-Bad', wish: 'Ein Bad zum Entspannen – mit Pflanzen und sanftem Licht. Ach, herrlich!', req: [{ cat: 'bad', n: 3 }, { cat: 'pflanzen', n: 2 }, { glow: 1 }], min: 7 },
  dschungel:{ icon: '🌿', name: 'Kleiner Dschungel', wish: 'Pflanzen, Pflanzen, Pflanzen! Und irgendwo dazwischen ein Platz zum Sitzen.', req: [{ cat: 'pflanzen', n: 6 }, { sit: 1 }, { cat: 'teppiche', n: 1 }], min: 9 },
  sterne:   { icon: '🌙', name: 'Sternenzimmer', wish: 'Ich schlafe so gern unter Sternen. Ein Zimmer wie eine klare Nacht – mit vielen kleinen Lichtern.', req: [{ set: SETS.sterne, n: 3 }, { glow: 3 }, { cat: 'betten', n: 1 }], min: 8 },
  cafe:     { icon: '☕', name: 'Kleines Café', wish: 'Wie wäre ein Café nur für Freunde? Zwei Tische, viele Stühle und etwas für die Küche.', req: [{ cat: 'tische', n: 2 }, { sit: 4 }, { cat: 'kueche', n: 1 }], min: 10 },
  kinder:   { icon: '🧸', name: 'Kinderzimmer', wish: 'Für meine kleine Nichte, wenn sie zu Besuch kommt: ein Bett, Spielsachen und ein weicher Teppich.', req: [{ cat: 'betten', n: 1 }, { cat: 'deko', n: 4 }, { cat: 'teppiche', n: 1 }], min: 8 },
  galerie:  { icon: '🖼️', name: 'Galerie', wish: 'Meine Wände sollen erzählen! Viele Bilder, gutes Licht und eine Bank zum Schauen.', req: [{ cat: 'wand', n: 5 }, { glow: 2 }, { sit: 1 }], min: 9 },
  herz:     { icon: '💞', name: 'Romantisches Schlafzimmer', wish: 'Für zwei Verliebte: ein großes Bett, Kerzenlicht und etwas mit Herzen oder Blüten.', req: [{ cat: 'betten', n: 1 }, { glow: 2 }, { set: SETS.herz, n: 2 }], min: 8 },
  garten:   { icon: '🪴', name: 'Wintergarten', wish: 'Drinnen sitzen und trotzdem im Grünen sein – mit Gartenmöbeln und ganz viel Grün.', req: [{ cat: 'pflanzen', n: 5 }, { sit: 2 }, { set: SETS.garten, n: 2 }], min: 9 },
  deko:     { icon: '🫖', name: 'Liebevoll dekoriert', wish: 'Ich liebe es, wenn auf jedem Tisch etwas Schönes steht. Kleine Dinge auf Tischen, Kommoden und Regalen!', req: [{ top: 5 }, { cat: 'tische', n: 2 }, { glow: 1 }], min: 9 },
  suess:    { icon: '🍬', name: 'Zuckersüßes Zimmer', wish: 'Bonbonfarben, Eiscreme-Möbel, vielleicht ein Einhorn … je süßer, desto besser!', req: [{ set: SETS.suess, n: 4 }, { sit: 1 }, { cat: 'teppiche', n: 1 }], min: 8 },
  musik:    { icon: '🎻', name: 'Musikzimmer', wish: 'Ein Zimmer zum Musizieren mit Freunden – Instrumente, Sitzplätze und ein Teppich für den Klang.', req: [{ set: ['musik'], n: 2 }, { sit: 2 }, { cat: 'teppiche', n: 1 }], min: 8 },
  atelier:  { icon: '🎨', name: 'Künstleratelier', wish: 'Licht, Licht, Licht! Und Platz für meine Bilder an den Wänden.', req: [{ set: ['atelier'], n: 2 }, { cat: 'wand', n: 2 }, { glow: 2 }], min: 8 },
  winter:   { icon: '❄️', name: 'Winterhütte', wish: 'Draußen schneit es, drinnen ist es warm: Wintermöbel, viele Lichter und ein dicker Teppich.', req: [{ set: ['winter', 'nord'], n: 2 }, { glow: 2 }, { cat: 'teppiche', n: 1 }], min: 8 },
  landhaus: { icon: '🌾', name: 'Landhaus-Stube', wish: 'So wie bei Oma auf dem Land: Landhausmöbel, ein Teppich und frische Blumen.', req: [{ set: ['landhaus', 'honig'], n: 3 }, { cat: 'teppiche', n: 1 }, { cat: 'pflanzen', n: 1 }], min: 8 },
};
export const TH_IDS = Object.keys(TH28);
const CAT_NAME = { sitzen: 'Sitzmöbel', tische: 'Tische', betten: 'Bett', licht: 'Lampen', kueche: 'Küchenmöbel', teppiche: 'Teppich', pflanzen: 'Pflanzen', deko: 'Deko-Stücke', wand: 'Wandschmuck', bad: 'Badmöbel' };
const SET_NAME = { strand: 'Strand', koralle: 'Koralle', sterne: 'Sterne', stern: 'Sternenglanz', mond: 'Mondschein', garten: 'Garten', wintergarten: 'Wintergarten', wiese: 'Wiese', herzchen: 'Herzchen', pfingstrose: 'Pfingstrose', sakura: 'Kirschblüte', bonbon: 'Bonbon', eis: 'Eiscafé', einhorn: 'Einhorn', musik: 'Musik', atelier: 'Atelier', winter: 'Winter', nord: 'Nordlicht', landhaus: 'Landhaus', honig: 'Honig' };
export function reqLabel(r) {
  const n = r.n || r.sit || r.glow || r.top || 1;
  if (r.cat) return `${n}× ${CAT_NAME[r.cat] || r.cat}`;
  if (r.set) return `${n} Stücke aus ${r.set.map(k => SET_NAME[k] || k).join(' / ')}`;
  if (r.sit) return `${n} Sitzplätze`;
  if (r.glow) return `${n} Lampen oder Lichter`;
  if (r.top) return `${n} Dinge auf Möbeln`;
  if (r.tint) return `${n} rosa lackierte Möbel`;
  return '';
}
// was im Studio steht (Teppiche, Wandschmuck und Deko auf Möbeln zählen mit)
const pieces = R => [['items', R.items], ['rugs', R.rugs], ['walls', R.walls], ['tops', R.tops]].flatMap(([m, map]) => Object.values(map || {}).filter(o => FURNITURE[o?.k]).map(o => ({ ...o, m })));
function reqHave(R, list, r) {
  if (r.top) return list.filter(o => o.m === 'tops').length;
  if (r.tint) return list.filter(o => o.c === r.tint).length;
  return list.filter(o => { const f = FURNITURE[o.k]; return r.cat ? f.cat === r.cat : r.set ? r.set.includes(f.set) : r.sit ? f.sit : r.glow ? f.glow : false; }).length;
}
// Bewertung: je erfüllte Bedingung ein Stern, einer für genug Stücke, einer für Stil (Serie mit vier Stücken oder eigene Tapete/Boden)
export function rate(s, th, R = studioRoom(s)) {
  const T = TH28[th];
  if (!T) return null;
  const list = pieces(R), reqs = T.req.map(r => { const have = reqHave(R, list, r), n = r.n || r.sit || r.glow || r.top || 1; return { label: reqLabel(r), have, n, ok: have >= n }; });
  const bySet = {};
  for (const o of list) { const k = FURNITURE[o.k].set; if (k) (bySet[k] ||= new Set()).add(o.k); }
  const style = Object.values(bySet).some(v => v.size >= 4) || R.wall !== 'vanille' || R.floor !== 'dielen', full = list.length >= T.min;
  const stars = reqs.filter(r => r.ok).length + (full ? 1 : 0) + (reqs.some(r => r.ok) && style ? 1 : 0);
  return { reqs, total: list.length, min: T.min, full, style, stars };
}

// ---------- Aufträge des Tages: drei Themen, je von einem Nachbarn ----------
const hash = n => { let h = (n | 0) * 2654435761 >>> 0; h ^= h >>> 15; return Math.imul(h, 2246822519) >>> 0; };
export function jobsFor(day) {
  const out = [];
  for (let i = 0; out.length < 3; i++) { const th = TH_IDS[hash(day * 7 + i) % TH_IDS.length]; if (!out.includes(th)) out.push(th); }
  return out;
}
export const clientOf = (day, th) => NPC_IDS[hash(day * 13 + TH_IDS.indexOf(th)) % NPC_IDS.length];
function refresh(s) {
  const U = need(s);
  if (U.day === s.day) return U;
  U.day = s.day; U.jobs = jobsFor(s.day); U.done = {};
  if (U.cur && !U.jobs.includes(U.cur)) U.cur = null; // der alte Auftrag ist vorbei – das Studio bleibt eingerichtet, bis ihr einen neuen nehmt
  return U;
}
export const jobsToday = s => (need(s).day === s.day ? s.u28.jobs : jobsFor(s.day));
export const openJobs = s => (studioOpen(s) ? jobsToday(s).filter(th => !(s.u28?.day === s.day && s.u28.done?.[th])).length : 0);

// passt ein Möbelstück zum laufenden Auftrag? (für „⭐ Passend“ im Baumodus)
export function fits(s, id) {
  const T = TH28[s.u28?.cur], f = FURNITURE[id];
  return !!T && !!f && T.req.some(r => (r.cat ? f.cat === r.cat : r.set ? r.set.includes(f.set) : r.sit ? f.sit : r.glow ? f.glow : r.top ? f.small : r.tint ? !f.rug && !f.small : false));
}

// ---------- Designer-Kollektion: Designpunkte (Sterne) schalten Stücke frei ----------
export const REWARDS28 = [[5, 'ds_bluetenwand'], [15, 'ds_lichtervorhang'], [30, 'ds_traumkommode'], [50, 'ds_kuschelnest'], [75, 'ds_mondschaukel'], [105, 'ds_baumbank'], [140, 'ds_rosenhimmelbett'], [180, 'ds_goldfeder']];
const pay = (s, stars) => stars * (300 + 30 * Math.min(50, s.level | 0));

function studio28(s, a, out) {
  if (!studioOpen(s)) { out.msg = `🎨 Das Wohnstudio öffnet ab Level ${STUDIO_LVL}.`; return false; }
  const U = refresh(s), R = U.room;
  if (a.op === 'take') {
    if (!U.jobs.includes(a.th) || U.done[a.th] || U.cur === a.th) return false;
    U.cur = a.th;
    U.room = blankStudio(); // frisch anfangen
    out.msg = `🎨 Auftrag angenommen: ${TH28[a.th].icon} ${TH28[a.th].name} für ${X.pname(clientOf(s.day, a.th))}. Ab ins Studio – im 🔨 Baumodus stehen alle Möbel bereit!`;
    out.snd = 'click';
    return true;
  }
  if (a.op === 'clear') {
    U.room = blankStudio();
    out.msg = '🧹 Das Studio ist wieder leer.';
    out.snd = 'place';
    return true;
  }
  if (a.op === 'style') {
    const list = a.kind === 'wall' ? WALLS : a.kind === 'floor' ? FLOORS : null;
    if (!list?.some(w => w[0] === a.id) || R[a.kind] === a.id) return false;
    R[a.kind] = a.id;
    out.snd = 'plopp';
    return true;
  }
  if (a.op === 'done') {
    const th = U.cur, r = th && rate(s, th, R);
    if (!r || U.done[th]) return false;
    if (!r.stars || r.total < 3) { out.msg = `🎨 Da fehlt noch einiges: ${r.reqs.filter(q => !q.ok).map(q => q.label).join(', ')}.`; return false; }
    const who = clientOf(s.day, th), taler = pay(s, r.stars), before = U.pts | 0;
    U.done[th] = r.stars; U.cur = null; U.n = (U.n | 0) + 1; U.pts = before + r.stars;
    U.log = [{ day: s.day, th, who, stars: r.stars }, ...(U.log || [])].slice(0, 30);
    s.money += taler; s.stats.earned = (s.stats.earned || 0) + taler;
    X.befriend(s, who, 8 * r.stars);
    S.addXpX(s, 4 * r.stars, out);
    for (const [p, id] of REWARDS28) if (before < p && U.pts >= p && !U.got[p]) {
      U.got[p] = 1;
      note(s, '🎨 Aus der Designer-Kollektion', `Ihr Lieben,\n${U.pts} Designpunkte – ihr habt wirklich ein Händchen fürs Einrichten! Dieses Stück habe ich extra für euch gebaut. Es gibt es nirgendwo sonst.\n\nEuer Biber Bruno`, id);
    }
    const said = r.stars >= 5 ? 'Das ist ja noch schöner, als ich es mir erträumt habe!' : r.stars >= 4 ? 'Wunderschön – genau so habe ich es mir gewünscht!' : r.stars >= 3 ? 'Oh, wie gemütlich! Vielen Dank!' : 'Danke schön! Ein guter Anfang.';
    out.msg = `🎨 ${'⭐'.repeat(r.stars)} ${X.pname(who)}: „${said}“ +${fmt(taler)} Taler, +${r.stars} Designpunkte`;
    out.snd = r.stars >= 4 ? 'fanfare' : 'love';
    if (U.n === 1) (s.diary ||= []).push({ day: s.day, icon: '🎨', text: 'Unser erstes Zimmer im Wohnstudio eingerichtet' });
    return true;
  }
  if (a.op === 'buyall') { // alles, was im Studio steht, einmal kaufen (wie aufgestellt)
    const ids = pieces(R).map(o => o.k).filter(id => inCatalog(s, id)), cost = ids.reduce((t, id) => t + buyPrice(s, FURNITURE[id].buy), 0);
    if (!ids.length) return false;
    if (s.money < cost) { out.msg = `🛒 Alles zusammen kostet ${fmt(cost)} Taler.`; return false; }
    s.money -= cost;
    for (const id of ids) { S.addInvX(s, id, 1); E21.bought(s, id); }
    out.msg = `🛒 ${ids.length} Möbel gekauft (${fmt(cost)} Taler) – sie liegen in deiner Tasche.`;
    out.snd = 'coin';
    return true;
  }
  return false;
}

// ---------- Alte Spielstände ----------
export function migrate28(s) {
  const U = s.u28 = obj(s.u28);
  U.done = obj(U.done); U.got = obj(U.got);
  U.jobs = Array.isArray(U.jobs) ? U.jobs.filter(t => TH28[t]).slice(0, 3) : [];
  if (!TH28[U.cur]) U.cur = null;
  U.pts = Math.max(0, U.pts | 0); U.n = Math.max(0, U.n | 0);
  U.log = Array.isArray(U.log) ? U.log.filter(e => e && TH28[e.th]).slice(0, 30) : [];
  const R = U.room = obj(U.room);
  for (const m of ['items', 'rugs', 'walls', 'tops']) R[m] = obj(R[m]);
  R.wall ||= 'vanille'; R.floor ||= 'dielen';
}
export function morning28(s) {
  if (!studioOpen(s)) return;
  const U = need(s);
  if (!U.hello) { U.hello = 1; note(s, '🎨 Neu im Möbelhaus: das Wohnstudio', 'Ihr Lieben,\nhinter meinem Laden gibt es jetzt ein Wohnstudio! Jeden Tag wünschen sich drei Nachbarn ein Zimmer zu einem Thema – und ihr dürft mit ALLEN Möbeln aus meinem Katalog einrichten, ohne etwas zu kaufen.\n\nDie Aufträge findet ihr bei mir im Laden und im Handy unter Wohnen & Stil ➜ Wohnstudio. Für jeden Stern gibt es Designpunkte – und dafür baue ich euch Stücke, die es sonst nirgends gibt.\n\nEuer Biber Bruno', null, 1); }
  refresh(s);
}

export const E28_ACTIONS = { studio28 };
