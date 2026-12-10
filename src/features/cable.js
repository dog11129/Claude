// Teil von extras2.js (siehe dort für den Ablauf: Aktionen, Laden, Morgen).
import '../data.js';
import * as S from '../state.js';
import * as X from '../extras.js';
import { AREAS, nodeAt, sizeMid } from '../areas.js';
import './util.js';

// =====================================================================
// Seilbahn (Rathaus-Projekt): Station auf der Insel, Haltestellen in den freigeschalteten Gebieten.
// =====================================================================
export const cableBuilt = s => Object.entries(s.obj || {}).find(([, o]) => o?.k === 'seilbahn') || null;
const stops = {};
export function cableStop(id) { // Haltestelle im Gebiet: freier Platz vorne links (nicht auf Bäumen oder Erz)
  if (stops[id]) return stops[id];
  const A = AREAS[id], [w, d] = sizeMid(id); // gesucht wird im Gebiet, wie es vor Inselleben 41 war – die Haltestelle bleibt an ihrem Platz
  for (let lz = d - 2; lz > 0; lz--) for (let lx = -w + 2; lx < 0; lx++) {
    let free = true;
    for (let i = -1; i <= 1 && free; i++) for (let j = -1; j <= 1; j++) if (nodeAt(id, lx + i, lz + j) || Math.abs(lx + i) > w + 0.4 || Math.abs(lz + j) > d + 0.4) { free = false; break; }
    if (free) return (stops[id] = [A.x + lx, A.z + lz]);
  }
  return (stops[id] = [A.x - w + 2, A.z + d - 2]);
}
