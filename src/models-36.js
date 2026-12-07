// Modelle für Inselleben 36: zwölf Sternzeichen-Leuchten, Feststücke (Federfest, Erntefest), Irrgarten-Hecke und Heckenfigur,
// dazu der Grashügel für draußen. Format wie models-35.js (Grundformen, die blender/remaster.py nachbaut). Alles eigene Entwürfe.
import * as THREE from '../vendor/three.module.min.js';

const PI = Math.PI;
function put(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return { g, c };
}
const plain = g => { const p = new THREE.BufferGeometry().copy(g); p.userData = { ...g.userData, src: [g.type, g.parameters] }; return p; }; // src: für den Blender-Nachbau
const B = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => put(plain(new THREE.SphereGeometry(r, 12, 9).scale(sx, sy, sz)), c, x, y, z);
const C = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 14, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.CylinderGeometry(rt, rb, h, seg)), c, x, y, z, rx, ry, rz);
const K = (r, h, c, x = 0, y = 0, z = 0, seg = 12, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.ConeGeometry(r, h, seg)), c, x, y, z, rx, ry, rz);
const X = (w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.BoxGeometry(w, h, d)), c, x, y, z, rx, ry, rz);
const T = (R, t, c, x = 0, y = 0, z = 0, rx = 0) => put(plain(new THREE.TorusGeometry(R, t, 8, 18)), c, x, y, z, rx);
const GOLD = 0xf2c84a, NIGHT = 0x2f3a6a, WOOD = 0xc99260, WOODD = 0x8f603c, LEAF = 0x5aa83a, LEAFD = 0x3f8a34, CREAM = 0xfff4dc;

// Sternzeichen-Leuchte: nachtblauer Sockel, goldener Stab, leuchtende Kugel in der Farbe des Zeichens – obenauf sein Sinnbild
const lamp = (glow, top) => [C(0.2, 0.22, 0.06, NIGHT, 0, 0.03, 0), C(0.02, 0.02, 0.32, GOLD, 0, 0.22, 0, 8), B(0.13, glow, 0, 0.49, 0), ...top];
const pair = fn => [-1, 1].flatMap(s => fn(s));
const ZEICHEN = {
  widder: () => lamp(0xffb0a0, pair(s => [T(0.06, 0.018, GOLD, s * 0.13, 0.6, 0)])),
  stier: () => lamp(0xc8e89a, pair(s => [K(0.03, 0.15, GOLD, s * 0.11, 0.67, 0, 8, 0, 0, -s * 0.5)])),
  zwillinge: () => lamp(0xfff0a0, pair(s => [B(0.06, 0xfff8d0, s * 0.1, 0.69, 0)])),
  krebs: () => lamp(0xffc0d0, pair(s => [B(0.05, 0xe8607a, s * 0.15, 0.6, 0.02), K(0.025, 0.08, 0xe8607a, s * 0.17, 0.68, 0.02, 6)])),
  loewe: () => lamp(0xffd070, [T(0.16, 0.03, 0xf29a3a, 0, 0.49, 0)]),
  jungfrau: () => lamp(0xd8f0c0, [K(0.04, 0.1, GOLD, 0, 0.69, 0, 6), ...pair(s => [B(0.045, LEAF, s * 0.08, 0.64, 0, 1.4, 0.5, 0.6)])]),
  waage: () => lamp(0xe0d0ff, [X(0.36, 0.02, 0.02, GOLD, 0, 0.7, 0), C(0.01, 0.01, 0.1, GOLD, 0, 0.65, 0, 6), ...pair(s => [C(0.06, 0.04, 0.025, GOLD, s * 0.16, 0.64, 0, 10)])]),
  skorpion: () => lamp(0xd0a0e8, [T(0.09, 0.02, 0x8a5ac8, 0.1, 0.63, 0), K(0.025, 0.07, 0x8a5ac8, 0.19, 0.74, 0, 6)]),
  schuetze: () => lamp(0xa0d8ff, [C(0.01, 0.01, 0.34, GOLD, 0, 0.7, 0, 6, 0, 0, PI / 2), K(0.03, 0.07, GOLD, 0.2, 0.7, 0, 8, 0, 0, -PI / 2), X(0.05, 0.05, 0.01, 0xe8607a, -0.17, 0.7, 0)]),
  steinbock: () => lamp(0xc8d0d8, pair(s => [C(0.012, 0.025, 0.22, GOLD, s * 0.07, 0.7, -0.04, 6, -0.5)])),
  wassermann: () => lamp(0x90e0f0, [0, 1, 2].map(i => T(0.085 - i * 0.02, 0.012, 0x4aa8d8, 0, 0.65 + i * 0.045, 0, PI / 2))),
  fische: () => lamp(0xa8c8ff, pair(s => [B(0.06, 0x5a8fd8, s * 0.09, 0.68 + s * 0.02, 0, 1.5, 0.7, 0.5), K(0.035, 0.06, 0x5a8fd8, s * 0.2, 0.68 + s * 0.02, 0, 6, 0, 0, s * PI / 2)])),
};
const feather = (c, x, y, z, rz) => K(0.045, 0.3, c, x, y, z, 6, 0, 0, rz); // schmale Feder, Spitze nach außen

export const FURN_36 = {
  ...Object.fromEntries(Object.entries(ZEICHEN).map(([id, fn]) => ['zeichen_' + id, fn])),
  federlampe: () => [C(0.16, 0.18, 0.05, WOODD, 0, 0.025, 0), C(0.02, 0.02, 0.3, WOOD, 0, 0.2, 0, 8), B(0.15, 0xffe6a0, 0, 0.46, 0, 1, 0.9, 1),
    ...[[0xe8404a, -0.6], [0x4a8fe8, 0], [0xf2c84a, 0.6]].map(([c, a]) => feather(c, Math.sin(a) * 0.16, 0.66 + Math.cos(a) * 0.12, 0, -a))],
  federfaecher: () => [C(0.1, 0.12, 0.05, WOODD, 0, 0.025, 0), C(0.02, 0.02, 0.12, WOOD, 0, 0.11, 0, 8),
    ...[[0xe8404a, -1], [0xf29a3a, -0.5], [0xf2c84a, 0], [0x5ab86a, 0.5], [0x4a8fe8, 1]].map(([c, a]) => feather(c, Math.sin(a) * 0.2, 0.2 + Math.cos(a) * 0.2, 0, -a))],
  festtrommel: () => [C(0.22, 0.2, 0.3, 0xd8503a, 0, 0.19, 0), C(0.23, 0.23, 0.03, CREAM, 0, 0.35, 0), T(0.225, 0.015, GOLD, 0, 0.33, 0, PI / 2), T(0.205, 0.015, GOLD, 0, 0.05, 0, PI / 2),
    C(0.012, 0.012, 0.3, WOOD, 0.08, 0.42, 0.03, 6, 0, 0, 1.1), C(0.012, 0.012, 0.3, WOOD, -0.08, 0.42, -0.03, 6, 0, 0, -1.1)],
  festtafel: () => [X(0.92, 0.06, 0.62, WOOD, 0, 0.42, 0), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => X(0.07, 0.4, 0.07, WOODD, a * 0.38, 0.2, b * 0.24)),
    X(0.96, 0.012, 0.3, 0xe8404a, 0, 0.456, 0), C(0.15, 0.13, 0.05, 0xf2b86a, -0.22, 0.49, 0.02), C(0.13, 0.13, 0.015, 0xd8843a, -0.22, 0.52, 0.02),
    B(0.1, 0xf29a3a, 0.2, 0.5, -0.04, 1, 0.75, 1), C(0.012, 0.016, 0.05, 0x6a8a3a, 0.2, 0.59, -0.04, 6), C(0.022, 0.022, 0.14, CREAM, 0, 0.53, 0.14, 8), B(0.022, 0xffd23f, 0, 0.62, 0.14, 1, 1.4, 1)],
  irr_hecke: () => [X(0.98, 0.86, 0.98, LEAFD, 0, 0.43, 0), B(0.3, LEAF, -0.2, 0.84, 0.15, 1, 0.5, 1), B(0.26, LEAF, 0.22, 0.86, -0.16, 1, 0.5, 1)],
  heckenfigur: () => [C(0.18, 0.14, 0.2, 0xc87a5a, 0, 0.1, 0), B(0.22, LEAF, 0, 0.38, 0, 1, 0.95, 1.15), B(0.14, LEAF, 0, 0.62, 0.12), ...pair(s => [B(0.045, LEAFD, s * 0.06, 0.82, 0.1, 0.7, 2.2, 0.6)]), B(0.06, LEAFD, 0, 0.36, -0.24)],
};

// Für draußen (plants.js PLACE)
export const PLACE_36 = {
  grashuegel: () => [B(0.6, 0x7cc65a, 0, 0.02, 0, 1, 0.6, 1), B(0.3, 0x8fd66a, 0.18, 0.2, 0.12, 1, 0.6, 1), B(0.035, 0xffffff, -0.2, 0.33, 0.2), B(0.035, 0xffd23f, 0.1, 0.36, -0.15), B(0.035, 0xff9ab8, 0.3, 0.26, 0.3)],
};
