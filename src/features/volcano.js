// Teil von extras4.js – die Vulkaninsel: heiße Quellen, Obsidian und Feuerfalter. Mit Käpt'n Flossi erreichbar.
// Inselleben 30: drei Geysire (Schwefelkristalle), Eier kochen in der Quelle und die Lavaschmiede.
import { ITEMS, NPC_IDS, NPC_DATA } from '../data.js';
import * as S from '../state.js';
import * as X from '../extras.js';
import './util.js';

export const VOLCANO = { x: 0, z: 3200, r: 15 };
export const VOLCANO_PRICE = 1500;
export const VOLCANO_LVL = 4;
export const VOLC_DOCK = [0, VOLCANO.r - 1.5];
export const VOLC_SPRINGS = [[-6, 1.5, 1.7], [5.5, 0.5, 1.6]]; // [x, z, Radius]
export const VOLC_ROCKS = [[-9, -4], [9, -5], [-6.4, -6.2], [3.5, 6.5]]; // der dritte lag bis Inselleben 41 bei [-3, -7] – unsichtbar im Berg
export const VOLC_BUSHES = [[-7.5, 7], [8.5, 4.5], [0, 3]];
export const VOLC_CONE = [0, -9, 4.2]; // Krater im Norden (fest)
// Geysire: reihum sprudelt immer einer vier Sekunden lang – wer dann draufsteht, wird hochgetragen (einmal am Tag je Geysir)
export const VOLC_GEYSERS = [[-2.5, -3.2], [10.5, 0], [-10.8, -0.8]], GEYSER_T = 12, GEYSER_ON = 4;
export const geyserOn = (s, i) => ((s.time || 0) + i * GEYSER_T / VOLC_GEYSERS.length) % GEYSER_T < GEYSER_ON;
export const VOLC_EGGS = [7.4, 1.2], EGG_MAX = 6; // Kochkorb an der östlichen Quelle: der Pfosten steht am Rand, der Korb hängt 0,6 weiter westlich überm Wasser
export const VOLC_BASALT = [5.2, -6.8, 0.95]; // Basaltsäulen am Fuß des Vulkans
export const VOLC_FORGE = { x: -10.5, z: 4.6, w: 1.2, d: 0.9 };
// Lavaschmiede: [Stück, was es kostet] – endlich etwas zu tun mit Obsidian und Lavastein
export const FORGE = [
  ['vulkanglasvase', { obsidian: 2 }],
  ['glutlampe', { lavastein: 2, schwefel: 1 }],
  ['obsidianlaterne', { obsidian: 2, schwefel: 1 }],
  ['zimmervulkan', { lavastein: 3, schwefel: 2 }],
  ['obsidianspiegel', { obsidian: 3, schwefel: 2 }],
  ['glutbrunnen', { lavastein: 4, schwefel: 3, opal: 1 }],
];
export function volcBlocked(s, x, z) {
  const lx = x - VOLCANO.x, lz = z - VOLCANO.z;
  if (Math.hypot(lx, lz) > VOLCANO.r - 0.4) return !(Math.abs(lx) < 0.8 && lz > 0 && lz < VOLCANO.r + 1.2); // Steg im Süden
  if (Math.hypot(lx - VOLC_CONE[0], lz - VOLC_CONE[1]) < VOLC_CONE[2]) return true;
  if (Math.abs(lx - VOLC_FORGE.x) < VOLC_FORGE.w + 0.8 && Math.abs(lz - VOLC_FORGE.z) < VOLC_FORGE.d) return true; // Hütte samt Amboss und Löschtrog daneben
  if (Math.hypot(lx - VOLC_BASALT[0], lz - VOLC_BASALT[1]) < VOLC_BASALT[2]) return true;
  return VOLC_ROCKS.some(([rx, rz]) => Math.hypot(lx - rx, lz - rz) < 0.6) || VOLC_BUSHES.some(([bx, bz]) => Math.hypot(lx - bx, lz - bz) < 0.45);
}
export const inSpring = (x, z) => VOLC_SPRINGS.findIndex(([sx, sz, r]) => Math.hypot(x - VOLCANO.x - sx, z - VOLCANO.z - sz) < r);
// Wer badet heute in den Quellen? (zwei Nachbarn, für alle gleich)
export const bathers = s => { const r = (s.day * 7919) % 97, ids = NPC_IDS.slice(); return [ids[r % ids.length], ids[(r + 3) % ids.length]].filter((v, i, a) => a.indexOf(v) === i); };
export function resolveVolcano(s, me, sel, at) {
  const px = at ? at.x : me.x + Math.sin(me.ry) * 0.9, pz = at ? at.z : me.z + Math.cos(me.ry) * 0.9, lx = px - VOLCANO.x, lz = pz - VOLCANO.z, V = s.volcano;
  if (Math.hypot(me.x - VOLCANO.x - VOLC_DOCK[0], me.z - VOLCANO.z - VOLC_DOCK[1]) < 1.8) return { ui: 'boatback', label: '⛵ Käpt\'n Flossi: zurück nach Hause', tiles: [] };
  if (inSpring(me.x, me.z) < 0 && Math.hypot(lx - (VOLC_EGGS[0] - 0.3), lz - VOLC_EGGS[1]) < 1.0) { // Kochkorb (vor dem Bad: er hängt über dem Wasser)
    const n = Math.min(EGG_MAX - (V.eggs | 0), s.inv.ei | 0);
    return n > 0 ? { a: { t: 'volc', op: 'egg' }, label: `🥚 ${n} ${n > 1 ? 'Eier' : 'Ei'} in der Quelle kochen`, tiles: [] } : { label: (V.eggs | 0) >= EGG_MAX ? '🥚 Der Kochkorb ist für heute voll' : '🥚 Kochkorb – Eier gibt es im Laden', tiles: [] };
  }
  const sp = inSpring(me.x, me.z) >= 0 ? inSpring(me.x, me.z) : inSpring(px, pz);
  if (sp >= 0) return { bath: true, sit: { x: me.x, z: me.z, r: 2 }, label: '♨️ In die heiße Quelle setzen', tiles: [] };
  if (Math.abs(lx - VOLC_FORGE.x) < VOLC_FORGE.w + 1.6 && Math.abs(lz - VOLC_FORGE.z) < VOLC_FORGE.d + 0.9) return { ui: 'forge', label: '⚒️ Lavaschmiede', tiles: [] };
  const gy = VOLC_GEYSERS.findIndex(([x, z]) => Math.min(Math.hypot(lx - x, lz - z), Math.hypot(me.x - VOLCANO.x - x, me.z - VOLCANO.z - z)) < 1.1);
  if (gy >= 0) return V.gey?.[gy] === s.day ? { label: '💨 Geysir – heute schon erwischt', tiles: [] } : geyserOn(s, gy) ? { a: { t: 'volc', op: 'geyser', i: gy }, label: '💦 Jetzt! Vom Geysir hochtragen lassen', tiles: [] } : { label: '💨 Geysir – gleich sprudelt er wieder …', tiles: [] };
  const r = VOLC_ROCKS.findIndex(([x, z]) => Math.hypot(lx - x, lz - z) < 1.1);
  if (r >= 0) return V.rock?.[r] === s.day ? { label: '⬛ Für heute abgebaut', tiles: [] } : sel === 'shovel' ? { a: { t: 'volc', op: 'mine', i: r }, label: '⛏️ Obsidianfels abbauen', tiles: [] } : { label: '⬛ Obsidianfels · mit der Schaufel draufhauen', tiles: [] };
  const b = VOLC_BUSHES.findIndex(([x, z]) => Math.hypot(lx - x, lz - z) < 1.2);
  if (b >= 0) return V.bush?.[b] === s.day ? { label: '🔥 Hier flattert heute nichts mehr', tiles: [] } : sel === 'net' ? { a: { t: 'volc', op: 'bug', i: b }, label: '🦋 Mit dem Kescher fangen', tiles: [] } : { label: '🔥 Glutblumen – hier flattert etwas! (Kescher)', tiles: [] };
  return { label: '', tiles: [] };
}
export function volc(s, a, out) {
  const V = s.volcano;
  if (a.op === 'boat') {
    if (s.level < VOLCANO_LVL) { out.msg = `🌋 Die Vulkaninsel gibt es ab Insel-Level ${VOLCANO_LVL}.`; return false; }
    if (s.money < VOLCANO_PRICE) { out.msg = `🌋 Die Überfahrt kostet ${VOLCANO_PRICE} Taler.`; return false; }
    s.money -= VOLCANO_PRICE;
    if (!V.found) { V.found = s.day; X.moment(s, 'volcano', '🌋', 'Die Vulkaninsel', 'Dampfende Quellen, schwarzer Obsidian und Falter, die wie Funken leuchten.', out); }
    out.snd = 'splash';
    return true;
  }
  if (a.op === 'bath') {
    if (V.bath === s.day) return true; // schon gebadet: einfach sitzen
    V.bath = s.day;
    const who = bathers(s);
    for (const id of who) S.friendX(s, id).f += 6;
    out.msg = `♨️ Herrlich warm! ${who.map(id => NPC_DATA[id]?.name || id).join(' und ')} ${who.length > 1 ? 'baden' : 'badet'} mit – ihr plaudert und lacht.`;
    out.snd = 'splash';
    S.questEventX(s, 'bath', 1, out);
    return true;
  }
  if (a.op === 'mine') {
    const i = a.i;
    if (!Number.isInteger(i) || !VOLC_ROCKS[i] || V.rock[i] === s.day) return false;
    V.rock[i] = s.day;
    const r = Math.random(), id = r < 0.48 ? 'obsidian' : r < 0.9 ? 'lavastein' : 'opal';
    S.addInvX(s, id, 1); S.collectX(s, id, out);
    out.got = id; out.msg = `⛏️ ${ITEMS[id].icon} ${ITEMS[id].name}!`; out.snd = 'found';
    S.questEventX(s, 'gem', id === 'opal' ? 1 : 0, out);
    return true;
  }
  if (a.op === 'bug') {
    const i = a.i;
    if (!Number.isInteger(i) || !VOLC_BUSHES[i] || V.bush[i] === s.day) return false;
    V.bush[i] = s.day;
    const id = Math.random() < 0.6 ? 'feuerfalter' : 'glutkaefer';
    S.addInvX(s, id, 1); S.collectX(s, id, out);
    s.tidebook[id] ||= s.day;
    out.got = id; out.msg = `🦋 ${ITEMS[id].icon} ${ITEMS[id].name} gefangen!`; out.snd = 'found';
    S.questEventX(s, 'bug', 1, out);
    return true;
  }
  if (a.op === 'geyser') {
    const i = a.i;
    if (!Number.isInteger(i) || !VOLC_GEYSERS[i] || V.gey[i] === s.day || ![0, -0.7, 0.7].some(d => geyserOn({ time: (s.time || 0) + d }, i))) return false; // die Uhr eines Mitspielers geht ein paar Zehntel anders
    V.gey[i] = s.day;
    const n = Math.random() < 0.25 ? 2 : 1;
    S.addInvX(s, 'schwefel', n);
    out.got = 'schwefel'; out.msg = `💦 Huiii – der Geysir trägt dich hoch! Oben glitzer${n > 1 ? 'n zwei' : 't ein'} ${ITEMS.schwefel.icon} Schwefelkristall${n > 1 ? 'e' : ''}.`; out.snd = 'splash';
    out.fx.push({ x: VOLCANO.x + VOLC_GEYSERS[i][0], z: VOLCANO.z + VOLC_GEYSERS[i][1], txt: '💦', k: 'splash' });
    return true;
  }
  if (a.op === 'egg') {
    const n = Math.min(EGG_MAX - (V.eggs | 0), s.inv.ei | 0);
    if (n <= 0 || !S.takeInvX(s, 'ei', n)) return false;
    V.eggs = (V.eggs | 0) + n;
    S.addInvX(s, 'quellenei', n);
    out.got = 'quellenei'; out.msg = `♨️ ${n} ${n > 1 ? 'Eier' : 'Ei'} im Korb ins heiße Wasser gehängt – nach einem Moment sind ${n > 1 ? 'sie' : 'es'} fertig: ${n}× ${ITEMS.quellenei.icon} ${ITEMS.quellenei.name}.`; out.snd = 'splash';
    return true;
  }
  if (a.op === 'forge') {
    const R = Number.isInteger(a.i) ? FORGE[a.i] : null;
    if (!R) return false;
    const miss = Object.entries(R[1]).filter(([id, n]) => (s.inv[id] | 0) < n);
    if (miss.length) { out.msg = `⚒️ Es fehlt noch: ${miss.map(([id, n]) => `${n - (s.inv[id] | 0)}× ${ITEMS[id].icon} ${ITEMS[id].name}`).join(', ')}.`; return false; }
    for (const [id, n] of Object.entries(R[1])) S.takeInvX(s, id, n);
    S.addInvX(s, R[0], 1);
    V.forged = (V.forged | 0) + 1;
    out.got = R[0]; out.msg = `⚒️ Zisch! ${ITEMS[R[0]].icon} ${ITEMS[R[0]].name} ist fertig geschmiedet und liegt in deiner Tasche.`; out.snd = 'found';
    return true;
  }
  return false;
}
