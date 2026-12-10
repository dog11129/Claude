// Misst alle Inselprojekte (PLACE mit kind 'project': Kapelle, Inselcafé, Pavillon …) und das Nachbarhaus an ihren Modellen aus und schreibt
// src/place-wide.js: Projekte, deren Modell auf Körperhöhe (0,45–1,1 m) über das eigene Feld hinausragt,
// sperren ein Stück vom Nachbarfeld mit – höchstens 0,2 m, damit jedes Nachbarfeld begehbar bleibt (state.js blocked).
//   node tools/place-wide.mjs
// Neu laufen lassen, wenn Inselprojekte dazukommen oder sich ihre Modelle ändern.
import { writeFileSync } from 'node:fs';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
const D = await import('../src/data.js'), P = await import('../src/plants.js'), THREE = await import('../vendor/three.module.min.js');
const CAP = 0.7, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), out = {};
for (const [k, d] of Object.entries(D.PLACE)) {
  if (!d.solid || (d.kind !== 'project' && k !== 'nachbarhaus')) continue; // Bäume, Bänke und kleine Deko bleiben bei ihrem Feld: zwischen ihnen soll man weiter durchkommen
  const m = P.placeable(k, false); m.updateMatrixWorld(true); let hx = 0, hz = 0;
  m.traverse(o => { if (!o.isMesh) return; const g = o.geometry, p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count;
    for (let t = 0; t < n; t += 3) { a.fromBufferAttribute(p, ix ? ix.getX(t) : t).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, ix ? ix.getX(t + 1) : t + 1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, ix ? ix.getX(t + 2) : t + 2).applyMatrix4(o.matrixWorld);
      const q = Math.min(40, Math.max(1, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.05)));
      for (let i = 0; i <= q; i++) for (let j = 0; j <= q - i; j++) { const u = i / q, v = j / q, w = 1 - u - v, x = Math.abs(a.x * w + b.x * u + c.x * v), y = a.y * w + b.y * u + c.y * v, z = Math.abs(a.z * w + b.z * u + c.z * v);
        if (y < 0.45 || y > 1.1) continue;
        if (x > hx && z <= CAP) hx = x; if (z > hz && x <= CAP) hz = z; } } });
  if (hx > 0.58 || hz > 0.58) out[k] = [hx > 0.58 ? Math.min(CAP, +hx.toFixed(2)) : 0.5, hz > 0.58 ? Math.min(CAP, +hz.toFixed(2)) : 0.5];
}
writeFileSync(new URL('../src/place-wide.js', import.meta.url), `// Erzeugt von tools/place-wide.mjs (misst die Modelle aus) – nicht von Hand ändern, sondern neu erzeugen.
// Inselprojekte, die breiter sind als ihr Feld: [halbe Breite, halbe Tiefe] des gesperrten Kastens (sonst 0,5), unverdreht.
export const PLACE_WIDE = ${JSON.stringify(out).replace(/],/g, '], ').replace(/:/g, ': ')};
`);
console.log(Object.keys(out).length, 'breite Stücke:', Object.entries(out).map(([k, v]) => `${k} ${v}`).join(' · '));
