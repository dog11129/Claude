// Teil von extras5.js – Dachboden & Keller, Baumhaus (Extra-Zimmer), Möbel lackieren, Töpferei, Kompost.
import { ITEMS, CROPS } from '../data.js';
import { FURNITURE, POT_FORMS, POT_GLAZES } from '../furni-data.js';
import * as S from '../state.js';
import { note, fmt } from './util.js';

// Extra-Zimmer liegen wie das Haus bei x = 300, aber nördlich (z < -30)
export const XROOMS = {
  attic: { name: 'Dachboden', art: 'Der', icon: '🪜', z0: -50, size: [7, 5], wall: 'holz', floor: 'dielen', price: 60000, house: 3, lvl: 5, item: 'treppe_hoch', go: '🪜 Hinauf zum Dachboden' },
  cellar: { name: 'Keller', art: 'Der', icon: '🕯️', z0: -90, size: [7, 5], wall: 'ziegel', floor: 'stein', price: 60000, house: 3, lvl: 5, item: 'treppe_runter', go: '🪜 Hinab in den Keller' },
  tree: { name: 'Baumhaus', icon: '🌳', z0: -130, size: [5, 5], wall: 'holz', floor: 'parkett' },
  // Inselleben 17 „Traumhaus“: Anbauten, erreichbar durch eine Tür im Haus
  bed: { name: 'Schlafzimmer', art: 'Das', icon: '🛏️', z0: -170, size: [7, 5], wall: 'rosa', floor: 'teppich', price: 25000, house: 2, item: 'tuer_schlafzimmer', go: '🚪 Ins Schlafzimmer',
    gift: ['nachttisch', 'Neben jedes Bett gehört ein Plätzchen für das Buch vor dem Einschlafen – und für ein Glas Wasser, falls man nachts die Sterne zählt.', 'Eure Wanda'] },
  kitchen: { name: 'Wohnküche', art: 'Die', icon: '🍳', z0: -210, size: [7, 5], wall: 'karo', floor: 'schach', price: 35000, house: 2, item: 'tuer_kueche', go: '🚪 In die Wohnküche',
    gift: ['kraeutertoepfe', 'Eine Küche ohne frische Kräuter ist nur ein halbes Vergnügen. Die hier habe ich selbst gezogen!', 'Eure Mira'] },
  bath: { name: 'Badezimmer', art: 'Das', icon: '🛁', z0: -250, size: [7, 5], wall: 'mint', floor: 'fliesen', price: 30000, house: 3, item: 'tuer_bad', go: '🚪 Ins Badezimmer',
    gift: ['badvorleger', 'Damit ihr nach dem Baden keine kalten Füße bekommt. Ich weiß, wovon ich rede – ich stehe ja ständig im Wasser.', 'Eure Pippa'] },
  garden: { name: 'Wintergarten', art: 'Der', icon: '🌿', z0: -290, size: [9, 7], wall: 'vanille', floor: 'moos', price: 80000, house: 4, item: 'tuer_wintergarten', go: '🚪 In den Wintergarten',
    gift: ['farntopf', 'Ein Wintergarten will grün sein! Dieser Farn mag es hell und freut sich über einen Schluck Wasser am Morgen.', 'Euer Kalle'] },
  // Inselleben 18 „Wohnglück“
  library: { name: 'Bibliothek', art: 'Die', icon: '📚', z0: -330, size: [7, 5], wall: 'holz', floor: 'parkett', price: 45000, house: 3, item: 'tuer_bibliothek', go: '🚪 In die Bibliothek',
    gift: ['leselampe', 'Zu jedem guten Buch gehört gutes Licht. Die Lampe hat mir schon durch viele Malnächte geholfen.', 'Euer Lio'] },
  dress: { name: 'Ankleidezimmer', art: 'Das', icon: '👗', z0: -370, size: [7, 5], wall: 'herzchen', floor: 'flieder', price: 30000, house: 2, item: 'tuer_ankleide', go: '🚪 Ins Ankleidezimmer',
    gift: ['standspiegel', 'Ohne Spiegel ist ein Ankleidezimmer nur ein Zimmer mit Schränken. Dreht euch ruhig einmal davor!', 'Eure Mira'] },
  play: { name: 'Spielzimmer', art: 'Das', icon: '🎲', z0: -410, size: [7, 5], wall: 'wolken', floor: 'teppich', price: 40000, house: 3, item: 'tuer_spielzimmer', go: '🚪 Ins Spielzimmer',
    gift: ['spielzeugkiste', 'Die Kiste habe ich selbst gezimmert – es passt mehr hinein, als man denkt.', 'Euer Bruno'] },
  guest: { name: 'Gästezimmer', art: 'Das', icon: '🛎️', z0: -450, size: [7, 5], wall: 'bluemchen', floor: 'dielen', price: 50000, house: 3, item: 'tuer_gaestezimmer', go: '🚪 Ins Gästezimmer',
    gift: ['blumenvase', 'Frische Blumen im Zimmer – dann fühlt sich jeder Gast gleich willkommen.', 'Eure Pippa'] },
  // Inselleben 19: Ferienhäuser in der Sonnenbucht (cot = Baupreis; betreten wird von dort, nicht durch eine Tür im Haus)
  cot1: { name: 'Ferienhaus Muschel', art: 'Das', icon: '🐚', z0: -490, size: [7, 5], wall: 'karo', floor: 'dielen', cot: 45000 },
  cot2: { name: 'Ferienhaus Seestern', art: 'Das', icon: '⭐', z0: -530, size: [7, 5], wall: 'wolken', floor: 'teppich', cot: 65000 },
  cot3: { name: 'Ferienhaus Leuchtturm', art: 'Das', icon: '🗼', z0: -570, size: [7, 5], wall: 'rosa', floor: 'parkett', cot: 90000 },
  // Inselleben 22 „Rund ums Haus“: Anbauten, die erst ab einem Insel-Level gehen (need)
  atelier: { name: 'Atelier', art: 'Das', icon: '🎨', z0: -610, size: [7, 5], wall: 'vanille', floor: 'dielen', price: 55000, house: 3, need: 12, item: 'tuer_atelier', go: '🚪 Ins Atelier',
    gift: ['staffelei', 'Ein Atelier braucht eine Staffelei! Malt euch gegenseitig – ich will das Bild sehen.', 'Euer Lio'] },
  musik: { name: 'Musikzimmer', art: 'Das', icon: '🎹', z0: -650, size: [7, 5], wall: 'wolken', floor: 'parkett', price: 65000, house: 3, need: 15, item: 'tuer_musik', go: '🚪 Ins Musikzimmer',
    gift: ['notenpult', 'Für eure Lieblingslieder – damit ihr die Noten nicht mehr auswendig lernen müsst.', 'Eure Lotte'] },
  spa: { name: 'Wellness-Oase', art: 'Die', icon: '🧖', z0: -690, size: [7, 5], wall: 'mint', floor: 'fliesen', price: 85000, house: 4, need: 19, item: 'tuer_spa', go: '🚪 In die Wellness-Oase',
    gift: ['badezuber', 'Ein warmes Bad nach einem langen Inseltag – ihr habt es euch verdient.', 'Eure Pippa'] },
  sternwarte: { name: 'Sternwarte', art: 'Die', icon: '🔭', z0: -730, size: [7, 7], wall: 'sterne', floor: 'teppich', price: 120000, house: 4, need: 24, item: 'tuer_sternwarte', go: '🪜 Hinauf zur Sternwarte',
    gift: ['sternkarte', 'Damit ihr wisst, wohin ihr schaut, wenn ihr gemeinsam die Sterne zählt.', 'Eure Wanda'] },
  // Inselleben 23 „Gipfelglück“
  kino: { name: 'Heimkino', art: 'Das', icon: '🎬', z0: -770, size: [7, 5], wall: 'sterne', floor: 'teppich', price: 160000, house: 5, need: 33, item: 'tuer_kino', go: '🚪 Ins Heimkino',
    gift: ['roehrenfernseher', 'Für eure Filmabende! Popcorn müsst ihr selbst machen – aber ich komme gern vorbei.', 'Euer Bruno'] },
  ballsaal: { name: 'Ballsaal', art: 'Der', icon: '💃', z0: -810, size: [9, 7], wall: 'pfingstrosen', floor: 'parkett', price: 250000, house: 5, need: 41, item: 'tuer_ballsaal', go: '🚪 In den Ballsaal',
    gift: ['grammophon', 'Ein Ballsaal braucht Musik! Legt eine Platte auf und tanzt – ich habe es mir genau so vorgestellt.', 'Eure Lotte'] },
  // Inselleben 28 „Wohnzauber“: das Wohnstudio hinter dem Möbelhaus (Einrichtung in s.u28.room, Möbel aus dem Katalog – extras28.js)
  studio: { name: 'Wohnstudio', art: 'Das', icon: '🎨', z0: -850, size: [9, 7], wall: 'vanille', floor: 'dielen' },
  // Inselleben 35: das Museum zum Durchlaufen – richtet sich aus den Spenden selbst ein (features/museum35.js), gehört niemandem
  museum: { name: 'Museum', art: 'Das', icon: '🏛️', z0: -900, size: [15, 33], wall: 'vanille', floor: 'fliesen' },
  // Inselleben 36: eigener Ausstellungsraum über dem Museum (extras36.gal36) und der Irrgarten, der an seinem Festtag neu wächst
  galerie: { name: 'Ausstellungsraum', art: 'Der', icon: '🖼️', z0: -950, size: [9, 9], wall: 'vanille', floor: 'parkett' },
  irrgarten: { name: 'Irrgarten', art: 'Der', icon: '🌿', z0: -990, size: [15, 15], wall: 'vanille', floor: 'moos' },
};
// Zimmer vergrößern: zwei Stufen, jede macht das Zimmer rundherum eine Kachel größer (das Baumhaus bleibt, wie es ist)
export const XGROW = [30000, 60000, 120000, 240000];
export const XGROW_LVL = [0, 0, 22, 43]; // die dritte Vergrößerung ab Insel-Level 22, die vierte ab 43 (Inselleben 22/23)
export const xsize = (id, h) => XROOMS[id].size.map(n => n + 2 * Math.min(XGROW.length, Math.max(0, XROOMS[id].price || XROOMS[id].cot ? h?.lv | 0 : 0)));
export const xroomAt = z => (z > -30 ? null : Object.keys(XROOMS).reduce((b, id) => (Math.abs(XROOMS[id].z0 - z) < Math.abs(XROOMS[b].z0 - z) ? id : b), 'attic'));
export const xroomOpen = (s, id) => id === 'studio' ? (s.level | 0) >= 5 : id === 'tree' ? Object.values(s.obj || {}).some(o => o?.k === 'baumhaus') : !!s.xrooms?.[id];
export const xroomBlank = id => ({ wall: XROOMS[id].wall, floor: XROOMS[id].floor, items: {}, rugs: {}, walls: {} });
export function xroom(s, a, out) {
  const X = XROOMS[a.id];
  if (a.op !== 'build' || !X?.price || s.xrooms[a.id]) return false;
  if (s.up.house < X.house) { out.msg = `Erst braucht ihr ein größeres Haus (Ausbau-Stufe ${X.house}).`; return false; }
  if (X.need && (s.level | 0) < X.need) { out.msg = `${X.icon} ${X.name}: erst ab Insel-Level ${X.need}.`; return false; }
  if (s.money < X.price) { out.msg = `${X.icon} ${X.name}: ${fmt(X.price)} Taler aus der Inselkasse.`; return false; }
  s.money -= X.price;
  s.xrooms[a.id] = xroomBlank(a.id);
  S.addInvX(s, X.item, 1);
  out.msg = `${X.icon} ${X.art} ${X.name} ist fertig! ${FURNITURE[X.item].door ? 'Hängt' : 'Stellt'} die ${FURNITURE[X.item].name} (in eurer Tasche) im Haus ${FURNITURE[X.item].door ? 'an eine Wand' : 'auf'} – dann geht es hinein.`;
  if (X.gift) note(s, `🎁 Zur Einweihung: ${X.name}`, `Ihr Lieben,\nes hat sich herumgesprochen: Ihr habt angebaut! ${X.gift[1]}\n\n${X.gift[2]}`, X.gift[0]); // die Nachbarn schenken etwas zum neuen Zimmer
  out.snd = 'level';
  return true;
}

// ---------- Möbel lackieren (Farbpinsel, Baumodus im Haus) ----------
export const TINTS = ['#ffffff', '#ffc4d0', '#c4dcff', '#cdf0c4', '#fff0a8', '#e0ccff', '#b8b8c0', '#ffd0a8'];
export function hpaint(s, a, out) {
  if (!(s.inv.farbpinsel > 0 || a.room === 'studio') || !Number.isInteger(a.x) || !Number.isInteger(a.z) || !Number.isInteger(a.c) || a.c < 0 || a.c >= TINTS.length) return false;
  const R = a.room ? S.roomOf(s, a.room) : S.roomOf(s), h = S.homeAt(s, ...S.pointOf(a), 'tops', R) || S.homeAt(s, ...S.pointOf(a), false, R) || S.rugAt(s, a, R); // zuerst, was obenauf steht
  if (!h) return false;
  if (a.c) h.o.c = a.c; else delete h.o.c;
  out.snd = 'plopp';
  return true;
}

// ---------- Töpferei: Lehm formen, über Nacht im Ofen ----------
export function pottery(s, a, out) {
  const f = POT_FORMS.find(x => x[0] === a.form), g = POT_GLAZES.find(x => x[0] === a.glaze);
  if (a.op !== 'make' || !f || !g || !Object.values(s.obj || {}).some(o => o?.k === 'toepferscheibe')) return false;
  if ((s.inv.lehm || 0) < 2) { out.msg = '🏺 Dafür braucht es 2 Lehm (mit der Schaufel auf Felsen klopfen).'; return false; }
  if (s.kiln.length >= 6) { out.msg = '🏺 Der Ofen ist voll – morgen ist Platz.'; return false; }
  S.takeInvX(s, 'lehm', 2);
  s.kiln.push({ id: `topf_${f[0]}_${g[0]}`, day: s.day });
  out.msg = `🏺 ${f[1]} (${g[1]}) geformt und in den Ofen gestellt – morgen früh ist sie im Briefkasten!`;
  out.snd = 'till';
  return true;
}
export function kilnMorning(s) {
  const done = s.kiln.filter(k => k.day < s.day && FURNITURE[k.id]);
  if (!done.length) return;
  s.kiln = s.kiln.filter(k => !done.includes(k));
  for (const k of done) note(s, '🏺 Frisch aus dem Ofen', `Eure ${FURNITURE[k.id].name} ist fertig gebrannt und glänzt wunderschön!`, k.id, 1);
}

// ---------- Kompost: Unkraut & Ernte-Reste hinein, morgens Kompost und Regenwürmer ----------
export const COMPOST_IN = id => id === 'unkraut' || id === 'ast' || id === 'faule_ruebe' || ITEMS[id]?.cat === 'fruit' || !!CROPS[id];
export function compost(s, a, out) {
  const C = s.compost;
  if (!Object.values(s.obj || {}).some(o => o?.k === 'komposter')) return false;
  if (a.op === 'add') {
    if (!COMPOST_IN(a.id) || !Number.isInteger(a.n) || a.n < 1 || a.n > 99 || (s.inv[a.id] || 0) < a.n) return false;
    S.takeInvX(s, a.id, a.n);
    C.pts = (C.pts || 0) + a.n;
    out.msg = `🟫 ${a.n}× ${ITEMS[a.id].name} im Komposter (${C.pts} Teile – je 4 werden über Nacht zu Kompost).`;
    out.snd = 'plopp';
    return true;
  }
  if (a.op === 'take') {
    if (!(C.ready > 0) && !(C.worms > 0)) { out.msg = '🟫 Noch nichts fertig – morgen früh schauen.'; return false; }
    if (C.ready) S.addInvX(s, 'kompost', C.ready);
    if (C.worms) S.addInvX(s, 'regenwurm', C.worms);
    out.msg = `🟫 ${C.ready || 0}× Kompost${C.worms ? ` und ${C.worms}× Regenwurm` : ''} geholt!`;
    C.ready = 0; C.worms = 0;
    out.snd = 'harvest';
    S.questEventX(s, 'compost', 1, out);
    return true;
  }
  return false;
}
export function compostMorning(s) {
  const C = s.compost, n = Math.floor((C.pts || 0) / 4);
  if (!n) return;
  C.pts -= n * 4; C.ready = Math.min(40, (C.ready || 0) + n); C.worms = Math.min(20, (C.worms || 0) + Math.ceil(n / 2));
}
// Kompost aufs Beet: wächst sofort ein gutes Stück
export function feedCompost(s, a, out) {
  const t = s.tiles?.[`${a.x},${a.z}`];
  if (!t?.c || S.stage(t.c) === 3 || !(s.inv.kompost > 0) || t.c.kd === s.day) { if (t?.c?.kd === s.day) out.msg = '🟫 Hier ist heute schon Kompost drauf.'; return false; }
  S.takeInvX(s, 'kompost', 1);
  t.c.kd = s.day;
  t.c.g = Math.min(CROPS[t.c.k].grow, t.c.g + CROPS[t.c.k].grow * 0.5);
  out.fx.push({ x: a.x, z: a.z, txt: '🟫✨', k: 'leaf' });
  out.snd = 'plopp';
  return true;
}
