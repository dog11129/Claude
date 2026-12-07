// Inselleben 36 in der Welt: Federn am Federfest, Tänzerin, Koch und Irrgarten-Eingang auf dem Dorfplatz, Treppe und
// Stempelpulte im Museum, Besuch im eigenen Zimmer, Zeichen über Nachbarn, Spuk an gefälschter Kunst.
import { itemModel } from './itemmodels.js';
import { makeFurniture } from './furniture.js';
import { HOME_X, roomIdAt, softFestOf } from './state.js';
import { zoneOf } from './newleaf.js';
import { XROOMS } from './extras5.js';
import { isFake } from './furni-data34.js';
import { figure, thing, xz } from './world-35.js';
import { NPCS } from './npc.js';
import * as E from './extras36.js';

let night = false;
// Fälschungen haben nachts ein Eigenleben: sie schweben ein Stück und schaukeln (nur Statuen – Bilder hängen fest an der Wand)
export const spook36 = (m, o) => (isFake(o.k) ? t => { const k = night ? 1 : 0; m.rotation.z = Math.sin(t * 1.3 + m.position.x) * 0.07 * k; m.position.y = (m.userData.y36 ??= m.position.y) + (1 + Math.sin(t * 0.9)) * 0.05 * k; } : null);
// Zeichen über dem Kopf: 🐜 es juckt, 🔨 bastelt gerade (bis man den Plan hat), 🍵 lädt ein
export const mark36 = (s, id, me) => (E.fleaNow(s)?.id === id ? '🐜' : E.craftNow(s)?.id === id && !E.craftNow(s).got[me] ? '🔨' : E.inviteNow(s)?.id === id && !E.inviteNow(s).done[me] ? '🍵' : '');

const head = m => (m.userData.headTop || 1.3) + 0.3;
export function sync36(w, s, dt) {
  const u = s.u36, t = w.target, here = zoneOf(t) === 'island', home = t.x > 150, room = home ? roomIdAt(t.z) : undefined, f = softFestOf(s.day), h = 6 + s.dayTime * 18, me = w.key35;
  night = h >= 21 || h < 5;
  const [fx, fz] = E.FEST_AT;
  // Federfest: Federn tanzen über der Wiese, Rosalie tauscht
  const fe = here && u ? Object.entries(E.feathers(s)).filter(([k]) => { const [x, z] = xz(k); return Math.hypot(x - t.x, z - t.z) < 20; }) : [];
  for (let i = 0; i < 14; i++) {
    const q = fe[i], m = thing(w, 'fe36' + i, q ? q[0] + q[1] : '', () => { const g = itemModel(q[1]); g.scale.setScalar(2.2); return g; });
    if (m) { const [x, z] = xz(q[0]), y = 0.8 + Math.sin(w.time * 1.7 + i * 2) * 0.22; m.position.set(x + Math.sin(w.time * 0.9 + i) * 0.25, y, z); m.rotation.set(0.5, w.time * 1.2 + i, 0.4); w.tag('fe36' + i, '🪶', x, y + 0.75, z, 'bubble'); }
  }
  const ro = figure(w, 'rosalie', 'rosalie', here && f === 'federn', fx, fz, -0.2, dt);
  if (ro) w.tag('ro36', '💃 Rosalie', fx, head(ro), fz, 'name npc');
  // Erntefest: Bertram und seine Tafel
  const be = figure(w, 'bertram', 'bertram', here && f === 'ernte', fx, fz, -0.2, dt), ta = thing(w, 'tafel36', here && f === 'ernte' ? 't' : '', () => makeFurniture('festtafel'));
  if (be) w.tag('be36', '👨‍🍳 Bertram', fx, head(be), fz, 'name npc');
  if (ta) ta.position.set(fx + 1.15, 0, fz - 0.2);
  // Irrgartentag: zwei Hecken rahmen den Eingang
  for (const sd of [-1, 1]) { const m = thing(w, 'irr36' + sd, here && f === 'irrgarten' ? 'i' : '', () => makeFurniture('irr_hecke')); if (m) m.position.set(fx + sd * 0.95, 0, fz - 0.4); }
  if (here && f === 'irrgarten') w.tag('irr36', '🌿 Irrgarten', fx, 1.5, fz - 0.4, 'name npc');
  // Museum: Treppe zum Ausstellungsraum, am Museumstag drei Stempelpulte
  const R = XROOMS.museum, inMus = home && room === 'museum', st = thing(w, 'gal36', inMus ? 'g' : '', () => makeFurniture('treppe_hoch'));
  if (st) { st.position.set(HOME_X + E.GAL_AT[0], 0, R.z0 + E.GAL_AT[1] - 0.6); w.tag('gal36', s.xrooms?.galerie ? '🖼️ Ausstellungsraum' : '🖼️ Zu vermieten', HOME_X + E.GAL_AT[0], 1.5, R.z0 + E.GAL_AT[1] - 0.6, 'name npc'); }
  const got = E.stampsOf(s, me);
  E.STAMP_AT.forEach(([x, z], i) => {
    const m = thing(w, 'stamp36' + i, inMus && f === 'museumstag' ? 's' : '', () => { const g = makeFurniture('mus_sockel'); g.scale.set(0.6, 0.8, 0.6); return g; });
    if (m) { m.position.set(HOME_X + x, 0, R.z0 + z); w.tag('stamp36' + i, got.includes(i) ? '✔' : '📮', HOME_X + x, 0.85, R.z0 + z, 'bubble'); }
  });
  // Besuch im eigenen Zimmer
  const v = home && room === null && u ? E.visitNow(s) : null, at = v ? E.visitAt(s) : [0, 0], vm = figure(w, 'visit36', v ? v.id : 'mira', !!v, HOME_X + at[0], at[1], Math.PI * 0.9, dt);
  if (vm) w.tag('visit36', `🚪 ${NPCS[v.id]?.name || ''}`, HOME_X + at[0], head(vm), at[1], 'name npc');
}
