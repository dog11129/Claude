// Modelle für Inselleben 35: Museumssockel, acht Klangfiguren, drei Basteleien aus geangeltem Müll.
// Format wie models-34.js (Grundformen, die blender/remaster.py in Blender nachbaut – siehe ART.md). Alles eigene Entwürfe.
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
const WOOD = 0xc99260, WOODD = 0x8f603c, MARBLE = 0xece8e0, STONE = 0xd8d2c8, DARK = 0x2a2a32, LEAF = 0x6ab83a;

// Klangfigur: rundlicher Tonkörper mit staunendem Gesicht, kurzen Ärmchen und Sockel; oben je Figur etwas anderes
const klang = (c, c2, h, top) => [C(0.2, 0.22, 0.05, c2, 0, 0.025, 0), B(0.2, c, 0, 0.24, 0, 1, 1.05 + h, 1), B(0.135, c, 0, 0.5 + h * 0.2, 0),
  ...[-1, 1].map(s => B(0.022, DARK, s * 0.05, 0.535 + h * 0.2, 0.118)), B(0.034, DARK, 0, 0.465 + h * 0.2, 0.122, 1, 1.25, 0.5),
  ...[-1, 1].map(s => C(0.03, 0.03, 0.16, c2, s * 0.22, 0.27, 0, 8, 0, 0, s * 0.9)), T(0.14, 0.014, c2, 0, 0.16, 0, PI / 2), ...top(0.63 + h * 0.2)];
const KLANG = {
  brummel: () => klang(0xb07848, 0x8a5a3a, 0.1, y => [K(0.05, 0.14, 0x8a5a3a, 0, y + 0.05, 0, 8)]),
  klimper: () => klang(0x7cc6e8, 0x4a9ac8, 0, y => [-1, 0, 1].map(i => B(0.035, 0xffd23f, i * 0.07, y + 0.01 - Math.abs(i) * 0.02, 0))),
  troet: () => klang(0xff9a5a, 0xd8703a, 0.15, y => [C(0.03, 0.09, 0.12, 0xffd23f, 0, y + 0.05, 0, 10, PI)]),
  pling: () => klang(0xb8e0a0, 0x7ab868, -0.05, y => [C(0.008, 0.008, 0.12, 0x7ab868, 0, y + 0.04, 0, 5), B(0.04, 0xfff4b0, 0, y + 0.12, 0)]),
  dong: () => klang(0x9a8ac8, 0x6a5aa0, 0.2, y => [B(0.07, 0x6a5aa0, 0, y + 0.03, 0, 1, 0.7, 1)]),
  wippel: () => klang(0xffb8d0, 0xe07a9a, -0.02, y => [-1, 1].map(s => B(0.05, 0xe07a9a, s * 0.08, y + 0.02, 0, 0.5, 1.3, 0.5))),
  summs: () => klang(0xffe07a, 0xd8a83a, 0.05, y => [C(0.006, 0.006, 0.1, DARK, -0.04, y + 0.03, 0, 4, 0, 0, 0.3), C(0.006, 0.006, 0.1, DARK, 0.04, y + 0.03, 0, 4, 0, 0, -0.3), B(0.018, DARK, -0.055, y + 0.08, 0), B(0.018, DARK, 0.055, y + 0.08, 0)]),
  rassel: () => klang(0xa8d8d0, 0x5aa8a0, 0.12, y => [T(0.06, 0.016, 0x5aa8a0, 0, y + 0.06, 0), B(0.02, 0xffd23f, 0, y + 0.06, 0)]),
};
export const FURN_35 = {
  mus_sockel: () => [X(0.74, 0.1, 0.74, MARBLE, 0, 0.05, 0), X(0.6, 0.4, 0.6, STONE, 0, 0.3, 0), X(0.72, 0.08, 0.72, MARBLE, 0, 0.54, 0)],
  ...Object.fromEntries(Object.entries(KLANG).map(([id, fn]) => ['klang_' + id, fn])),
  stiefeltopf: () => [C(0.11, 0.12, 0.28, 0x8a5a3a, 0, 0.2, -0.05, 10), B(0.13, 0x7a4e30, 0, 0.08, 0.07, 0.9, 0.6, 1.5), X(0.22, 0.03, 0.4, 0x4a3424, 0, 0.015, 0.04), C(0.1, 0.1, 0.02, 0x5a3c26, 0, 0.33, -0.05, 10),
    C(0.012, 0.012, 0.2, LEAF, 0, 0.44, -0.05, 5), B(0.07, 0xff7ab8, 0, 0.56, -0.05), B(0.03, 0xffd23f, 0, 0.56, 0.01), B(0.06, LEAF, 0.07, 0.42, -0.05, 1.4, 0.3, 0.7), B(0.06, LEAF, -0.07, 0.4, -0.05, 1.4, 0.3, 0.7)],
  dosenlaterne: () => [C(0.12, 0.12, 0.28, 0xb8c0c8, 0, 0.14, 0, 14), C(0.123, 0.123, 0.03, 0x8a9098, 0, 0.27, 0, 14), C(0.123, 0.123, 0.03, 0x8a9098, 0, 0.015, 0, 14),
    ...[0, 1, 2, 3, 4, 5].map(i => B(0.028, 0xffe066, Math.cos(i * 1.05) * 0.115, 0.1 + (i % 2) * 0.08, Math.sin(i * 1.05) * 0.115)), T(0.09, 0.008, 0x6a7078, 0, 0.34, 0)],
  reifenschaukel: () => [...[-1, 1].map(s => X(0.07, 1.5, 0.07, WOOD, s * 0.4, 0.75, 0)), X(0.94, 0.07, 0.09, WOODD, 0, 1.5, 0), ...[-1, 1].map(s => X(0.3, 0.05, 0.3, WOODD, s * 0.4, 0.025, 0)),
    ...[-1, 1].map(s => C(0.012, 0.012, 0.8, 0xe8d8b0, s * 0.12, 1.08, 0, 5)), T(0.2, 0.075, 0x2e2e34, 0, 0.6, 0)],
};
