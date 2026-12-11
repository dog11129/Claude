// Inselleben 44: Haare, Zöpfe, Röcke und hohe Hutspitzen schwingen nach – eine kleine Feder je Figur.
// Der Kopf (bzw. das Kleid) bekommt ein eigenes Material; im Vertex-Shader wird alles, was unter der Schnittlinie
// hängt (bzw. über der oberen Linie aufragt), um den Federweg verschoben – je weiter weg, desto mehr. Keine Nähte.
import * as THREE from '../vendor/three.module.min.js';
import { MAT, cozy } from './models.js';

// lo/len: ab welcher Höhe (im Teil) es hängt und auf welcher Länge es voll mitschwingt; up/upLen: dasselbe nach oben
export function swayMat(lo, len, up = 9, upLen = 0.3) {
  const m = MAT.clone(), U = { sway44: { value: new THREE.Vector3() }, cut44: { value: new THREE.Vector4(lo, len, up, upLen) } };
  m.onBeforeCompile = sh => {
    cozy(sh);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform vec3 sway44; uniform vec4 cut44;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float w44 = smoothstep(cut44.x, cut44.x - cut44.y, transformed.y), u44 = smoothstep(cut44.z, cut44.z + cut44.w, transformed.y);
      transformed += sway44 * (w44 * w44 + u44 * 0.7);`);
  };
  m.customProgramCacheKey = () => 'cozy-sway44';
  m.userData.sway = U.sway44.value;
  return m;
}

// Feder: hängt hinterher, wenn die Figur anläuft, bremst oder sich dreht; im Wind ein leichtes Wehen.
// Zustand in st (je Figur). Ergebnis: Auslenkung im Raum der Figur (x seitlich, z vorne), höchstens 9 cm.
const LIM = 0.09;
export function springStep(st, x, z, ry, dt, wind = 0, t = 0) {
  if (!(dt > 0)) return st.o;
  st.o ||= new THREE.Vector3(); st.v ||= new THREE.Vector3();
  const h = Math.min(dt, 0.05);
  if (st.x === undefined || Math.hypot(x - st.x, z - st.z) > 2) { st.x = x; st.z = z; st.ry = ry; st.vx = st.vz = 0; return st.o; } // Ortswechsel: nicht ausschlagen
  const wx = (x - st.x) / h, wz = (z - st.z) / h, c = Math.cos(ry), s = Math.sin(ry);
  // Geschwindigkeit im Raum der Figur (vorne = +z)
  const lx = wx * c - wz * s, lz = wx * s + wz * c;
  const ax = (lx - st.vx) / h, az = (lz - st.vz) / h;
  let dr = ry - st.ry; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  const turn = dr / h;
  st.x = x; st.z = z; st.ry = ry; st.vx = lx; st.vz = lz;
  // Ziel: gegen die Beschleunigung, etwas gegen die Laufrichtung, gegen die Drehung, dazu Wind
  const tx = -ax * 0.004 - lx * 0.012 + turn * 0.02 + wind * Math.sin(t * 2.1) * 0.025;
  const tz = -az * 0.004 - lz * 0.012 + wind * Math.sin(t * 1.7) * 0.015;
  st.v.x += ((tx - st.o.x) * 90 - st.v.x * 7) * h;
  st.v.z += ((tz - st.o.z) * 90 - st.v.z * 7) * h;
  st.o.x = Math.max(-LIM, Math.min(LIM, st.o.x + st.v.x * h));
  st.o.z = Math.max(-LIM, Math.min(LIM, st.o.z + st.v.z * h));
  st.o.y = -0.3 * (st.o.x * st.o.x + st.o.z * st.o.z) / LIM; // beim Ausschwingen etwas höher (Länge bleibt ungefähr)
  return st.o;
}

// Wind draußen (world.js setzt ihn je Bild): 0 drinnen, leicht bei Sonne, kräftig bei Sturm
export const wind44 = { v: 0 };

// Auslenkung (Raum der Figur) in den Raum eines Teils umrechnen und ins Material schreiben
const Q = new THREE.Quaternion(), QR = new THREE.Quaternion(), V = new THREE.Vector3();
export function applySway(root, part, o) {
  if (!part?.material?.userData?.sway) return;
  root.getWorldQuaternion(QR);
  part.getWorldQuaternion(Q);
  V.copy(o).applyQuaternion(QR).applyQuaternion(Q.invert());
  part.material.userData.sway.copy(V);
}
