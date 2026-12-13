// Inselleben 42 „Raumklang“: Was rauscht wo? Reine Daten für audio.js emitters() – Wasserfall, Fluss und Brandung auf der
// Insel, Wasserfall und Bach auf der Blütenwiese. Je Bild neu, weil Fluss und Meer immer an der Stelle rauschen, die am nächsten liegt.
import { riverX } from './island.js';
import { AREAS, BACH, bachX } from './areas.js';

export function sources42(me, zone, area, fallAt) {
  if (zone === 'island') {
    const z = Math.max(-26, Math.min(24, me.z)), d = Math.hypot(me.x, me.z) || 1;
    return [...(fallAt ? [{ id: 'fall', kind: 'fall', x: fallAt.x, z: fallAt.z }] : []), { id: 'river', kind: 'river', x: riverX(z), z }, { id: 'sea', kind: 'sea', x: me.x / d * 37, z: me.z / d * 37 }];
  }
  if (area === 'wiese') {
    const A = AREAS.wiese, lz = Math.max(BACH.z0, Math.min(BACH.z1, me.z - A.z));
    return [{ id: 'bachfall', kind: 'fall', x: A.x + BACH.fall[0], z: A.z + BACH.fall[1] }, { id: 'bach', kind: 'river', x: A.x + bachX(lz), z: A.z + lz }];
  }
  return [];
}
// Geräusch zu einem Effekt, den jemand anderes ausgelöst hat (world.burst-Art ➜ Klang)
export const FX_SOUND = { dirt: 'till', water: 'water', leaf: 'chop', fruit: 'plopp', splash: 'splash', plop: 'plopp', drop: 'plopp' };
