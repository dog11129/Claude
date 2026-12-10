// Inselleben 41: worauf läuft die Figur gerade? Danach klingen die Schritte (audio.js) – reine Rechnung, in Node testbar.
import { isBeach, onPier, onBridge, onPlaza } from './island.js';
import { zoneOf } from './newleaf.js';

// 'boden' (drinnen) · 'holz' (Steg, Brücke, Baumkronenpfad) · 'stein' (Wege, Pflaster, Höhle, Gasse) · 'sand' · 'schnee' · 'gras'
// null: unter Wasser und beim Schwimmen (keine Schritte)
export function groundKind(s, p, season) {
  if (p.sw) return null;
  const z = zoneOf(p);
  if (z === 'home') return 'boden';
  if (p.fh > 1) return 'holz'; // oben auf dem Baumkronenpfad
  if (z === 'island') {
    if (onPier(p.x, p.z) || onBridge(p.x, p.z)) return 'holz';
    if (s?.paths?.[Math.round(p.x) + ',' + Math.round(p.z)] || onPlaza(p.x, p.z)) return 'stein'; // gelegte Wege, Dorfplatz
    if (isBeach(p.x, p.z)) return 'sand';
    return season === 'winter' ? 'schnee' : 'gras';
  }
  if (z === 'hoehle' || z === 'depths' || z === 'street' || z === 'grotto' || z === 'volcano') return 'stein';
  if (z === 'reef' || z === 'wreck') return null;
  if (z === 'tropic' || z === 'trip' || z === 'bucht') return 'sand';
  if (z === 'deepsea') return 'holz';
  return 'gras';
}
