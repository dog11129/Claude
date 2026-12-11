// Inselleben 35: das Museum zum Durchlaufen. Ein langes Extra-Zimmer (XROOMS.museum), das sich aus den Spenden selbst einrichtet:
// vom Eingang (Süden) nach hinten Fossilien & Edelsteine, Insekten, Fische & Meerestiere, ganz hinten die Kunst.
// Reine Daten und Rechnungen (keine Grafik) – die Tiere in Becken und auf Sockeln zeichnet world-35.js (museumDecor).
import { MUSEUM } from '../data.js';
import { FISH41 } from '../data41.js';
import { FURNITURE } from '../furni-data.js';
import { SKELETONS, skelParts, skelOf } from '../items34.js';

export const MUS = 'museum', MUS_SIZE = [15, 33];
export const MUS_DOOR = [13, -5.9]; // vor der Museumstür auf der Insel
export const CURATOR = [2, 14]; // Professor Grabowski steht gleich am Eingang (Zimmer-Koordinaten)
const BACH_IDS = FISH41.map(f => f[0]);
const COLS = [-6, -4, -2, 2, 4, 6]; // in der Mitte bleibt ein breiter Gang
const grid = rows => rows.flatMap(z => COLS.map(x => [x, z]));
const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

// Feste Plätze: { x, z, k: Möbel, ids: was dort hingehört } – leere Becken und Sockel zeigen, was noch fehlt
function build() {
  const out = [], fill = (cells, k, groups) => groups.forEach((ids, i) => { if (cells[i]) out.push({ x: cells[i][0], z: cells[i][1], k, ids }); });
  // Inselleben 41: die drei Bachfische bekommen ein eigenes Becken (bei den Terrarien war noch ein Platz frei) – alle anderen bleiben, wo sie waren
  const bach = MUSEUM.fish.filter(id => BACH_IDS.includes(id));
  fill([...grid([-11, -9, -7, -5]), [6, 4]], 'aquarium', [...chunk([...MUSEUM.fish.filter(id => !BACH_IDS.includes(id)), ...MUSEUM.sea], 5), bach]);
  fill(grid([-2, 0, 2, 4]), 'terrarium', chunk(MUSEUM.bug, 4));
  fill([...grid([7, 9, 11]), [-6, 13], [-4, 13], [-6, 15], [-4, 15], [4, 13], [6, 13], [4, 15], [6, 15]], 'mus_sockel',
    [...Object.keys(SKELETONS).map(skelParts), ...MUSEUM.fossil.filter(id => !skelOf(id)).map(id => [id]), ...MUSEUM.gem.map(id => [id])]);
  const pics = MUSEUM.art.filter(id => FURNITURE[id]?.wall), stat = MUSEUM.art.filter(id => !FURNITURE[id]?.wall);
  [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].forEach((x, i) => { if (pics[i]) out.push({ x, z: -16, k: pics[i], ids: [pics[i]], wall: true }); });
  [-3, -1, 1, 3].forEach((x, i) => { if (stat[i]) out.push({ x, z: -14, k: stat[i], ids: [stat[i]], art: true }); });
  return out;
}
export const SLOTS = build();
export const exhibitAt = (x, z) => SLOTS.find(q => q.x === x && q.z === z) || null;

const cache = new WeakMap(); // je Spendenliste einmal einrichten (Spenden kommen nur dazu)
export function museumRoom(s) {
  const M = s.museum || {}, n = Object.keys(M).length, c = cache.get(M);
  if (c && c.n === n) return c.room;
  const items = {}, walls = {};
  for (const q of SLOTS) {
    const have = q.ids.filter(id => M[id]), k = `${q.x},${q.z}`;
    if (q.wall) { if (have.length) walls[k] = { k: q.k, r: 0 }; continue; }
    if (q.art) { if (have.length) items[k] = { k: q.k, r: 0 }; continue; }
    const whole = q.ids.length === 4 && have.length === 4 && skelOf(q.ids[0]); // alle vier Teile: das Skelett steht
    items[k] = { k: q.k, r: 0, mus: 1, ...(have.length ? { a: whole ? ['skelett_' + whole] : have } : {}) };
  }
  for (const [x, z] of [[-6, 6], [6, 6], [-6, -3], [6, -3], [-6, -13], [6, -13]]) items[`${x},${z}`] ||= { k: 'zimmerpalme', r: 0 }; // etwas Grün zwischen den Sälen
  const room = { wall: 'vanille', floor: 'fliesen', items, rugs: {}, walls, tops: {} };
  if (s.museum) cache.set(M, { n, room });
  return room;
}
