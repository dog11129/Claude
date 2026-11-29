// Modelle für Inselleben 16 „Wohlfühlzeit“: das Badefass. Format wie models-14.js
// (Platzhalter aus Grundformen, bis der nächste Blender-Lauf sie nachbaut – siehe ART.md).
import * as THREE from '../vendor/three.module.min.js';

const H = Math.PI / 2;
function put(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return { g, c };
}
const plain = g => { const p = new THREE.BufferGeometry().copy(g); p.userData = { ...g.userData, src: [g.type, g.parameters] }; return p; }; // src: für den Blender-Nachbau
const B = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, w = 12, h = 9) => put(plain(new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz)), c, x, y, z);
const C = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 14, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.CylinderGeometry(rt, rb, h, seg)), c, x, y, z, rx, ry, rz);
const X = (w, h, d, c, x = 0, y = 0, z = 0) => put(plain(new THREE.BoxGeometry(w, h, d)), c, x, y, z);
const T = (R, t, c, x, y, z) => put(plain(new THREE.TorusGeometry(R, t, 6, 20)), c, x, y, z, H);

const WOOD = 0xb07a48, WOODL = 0xd2a26c, IRON = 0x6f7684, WATER = 0xa8def2, YELLOW = 0xffd23f;

export const PLACE_16 = {
  // Hölzerner Zuber mit Eisenreifen, dampfendem Wasser, Quietsche-Ente und Eimer
  badefass: () => [C(0.44, 0.4, 0.5, WOOD, 0, 0.25, 0, 18), T(0.425, 0.022, IRON, 0, 0.14, 0), T(0.44, 0.022, IRON, 0, 0.38, 0), T(0.42, 0.035, WOODL, 0, 0.5, 0),
    C(0.39, 0.39, 0.03, WATER, 0, 0.5, 0, 18), B(0.06, YELLOW, 0.12, 0.55, 0.08, 1.15, 0.8, 1, 8, 6), B(0.04, YELLOW, 0.16, 0.61, 0.08, 1, 1, 1, 8, 6), X(0.035, 0.014, 0.024, 0xff8a2a, 0.205, 0.605, 0.08),
    C(0.07, 0.055, 0.12, WOODL, -0.36, 0.06, 0.36, 8), T(0.066, 0.008, IRON, -0.36, 0.1, 0.36)],
};
