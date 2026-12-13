// Modelle für Inselleben 22 „Rund ums Haus“: Gartenschmuck aus dem Gartenhof Rosenbogen (Deko auf der Insel), die Türen zu
// vier neuen Zimmern und die Blüten von der Blüteninsel. Format wie models-18.js (Platzhalter aus Grundformen, bis der
// nächste Blender-Lauf sie nachbaut – siehe ART.md). Zweites Feld einer Liste = leuchtende Teile.
import * as THREE from '../vendor/three.module.min.js';
import { door } from './models-17.js';

const PI = Math.PI, H = PI / 2, TAU = PI * 2;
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
const K = (r, h, c, x = 0, y = 0, z = 0, seg = 12, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.ConeGeometry(r, h, seg)), c, x, y, z, rx, ry, rz);
const X = (w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.BoxGeometry(w, h, d)), c, x, y, z, rx, ry, rz);
const T = (R, t, c, x, y, z, rx = H, arc = TAU, rz = 0) => put(plain(new THREE.TorusGeometry(R, t, 6, 20, arc)), c, x, y, z, rx, 0, rz);
const ring = (n, r, fn, off = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + off; return fn(Math.cos(a) * r, Math.sin(a) * r, i, a); }).flat();
const WHITE = 0xffffff, CREAM = 0xfff3e0, WOOD = 0xc99260, WOODD = 0x8f603c, LEAF = 0x6cc06a, DLEAF = 0x4f9a52, ROSE = 0xff8fab, RED = 0xe8404a, PINK = 0xffc4d6,
  STONE = 0xd8d2c8, STONED = 0xb8b0a4, GOLD = 0xe0b862, IRON = 0x4a4a52, WATER = 0x9ad8f0, BUTTER = 0xffe39a, LILA = 0xb39cff, GLOWY = 0xfff0a8, MARBLE = 0xf2efea, MOON = 0xfff3b0;
const rose = (x, y, z, c = ROSE, r = 0.06) => [B(r, c, x, y, z, 1, 0.85, 1, 8, 6), B(r * 0.55, LEAF, x + r, y - r * 0.6, z, 1, 0.5, 1, 6, 4)];
let seed = 22;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const roses = (n, fn) => { seed = 22 + n; return Array.from({ length: n }, (_, i) => fn(i, rnd())).flat(); };

export const PLACE_22 = {
  // ---------- Stufe I ----------
  rosenpergola: () => [...[-0.48, 0.48].flatMap(x => [C(0.05, 0.05, 2.1, WHITE, x, 1.05, -0.3, 8), C(0.05, 0.05, 2.1, WHITE, x, 1.05, 0.3, 8)]), ...[-0.3, 0, 0.3].map(z => X(1.2, 0.06, 0.08, WHITE, 0, 2.1, z)),
    ...[-0.6, -0.2, 0.2, 0.6].map(x => X(0.06, 0.05, 0.9, WHITE, x, 2.16, 0)), ...roses(16, (i, r) => rose(-0.5 + (i % 8) * 0.14, 1.95 + r * 0.25, i < 8 ? -0.32 : 0.32, r < 0.5 ? ROSE : RED)),
    ...roses(10, (i, r) => [B(0.09, LEAF, i < 5 ? -0.5 : 0.5, 0.4 + (i % 5) * 0.35, (r - 0.5) * 0.5, 1, 1.2, 1, 8, 6), ...rose(i < 5 ? -0.52 : 0.52, 0.5 + (i % 5) * 0.35, (r - 0.5) * 0.5 + 0.08, r < 0.5 ? ROSE : PINK, 0.045)])],
  gartenzwerge: () => [...[[-0.17, 0xe8404a, 0x5a8fd8], [0.17, 0x8fd694, 0xf2a84a]].flatMap(([x, hat, coat], i) => [B(0.12, coat, x, 0.2, 0, 1, 1.2, 0.9), B(0.09, 0xffd8c0, x, 0.4, 0.02), B(0.07, WHITE, x, 0.33, 0.07, 1, 1.2, 0.6),
    K(0.09, 0.26, hat, x, 0.6, 0, 10, 0, 0, i ? -0.2 : 0.2), B(0.02, 0x2b2222, x - 0.03, 0.42, 0.1), B(0.02, 0x2b2222, x + 0.03, 0.42, 0.1), B(0.03, 0xff9a8a, x, 0.39, 0.11), C(0.05, 0.05, 0.08, 0x6a4a3a, x - 0.05, 0.04, 0, 8), C(0.05, 0.05, 0.08, 0x6a4a3a, x + 0.05, 0.04, 0, 8)]),
    B(0.035, 0xffd8c0, 0, 0.24, 0.04), C(0.3, 0.32, 0.03, 0x8fc870, 0, 0.015, 0, 18)],
  blumenkarren: () => [X(0.8, 0.28, 0.5, WOOD, 0, 0.46, 0), X(0.84, 0.04, 0.54, WOODD, 0, 0.6, 0), ...[-0.3, 0.3].map(x => T(0.2, 0.03, WOODD, x, 0.2, 0.28, 0)), C(0.02, 0.02, 0.6, WOODD, 0, 0.2, 0.28, 6, 0, 0, H),
    X(0.04, 0.04, 0.6, WOODD, 0.5, 0.42, -0.15, 0, 0, -0.5), X(0.04, 0.04, 0.6, WOODD, 0.5, 0.42, 0.15, 0, 0, -0.5),
    ...[[-0.25, -0.1, ROSE], [0, 0.1, BUTTER], [0.25, -0.08, LILA], [-0.1, 0.12, WHITE], [0.15, -0.14, RED]].flatMap(([x, z, c]) => [C(0.09, 0.07, 0.14, 0xe08a62, x, 0.68, z, 10), B(0.1, LEAF, x, 0.8, z, 1, 0.7, 1, 8, 6), B(0.045, c, x + 0.04, 0.86, z + 0.04, 1, 1, 1, 6, 4), B(0.04, c, x - 0.05, 0.85, z - 0.02, 1, 1, 1, 6, 4)])],
  hasenpaar: () => [X(0.7, 0.12, 0.42, STONED, 0, 0.06, 0), ...[[-0.15, 0.25], [0.15, -0.25]].flatMap(([x, r]) => [B(0.13, STONE, x, 0.27, 0, 1, 1.15, 0.9), B(0.09, STONE, x, 0.47, 0.03), B(0.035, STONE, x - 0.04, 0.63, 0, 0.8, 2.2, 0.6), B(0.035, STONE, x + 0.04, 0.63, 0, 0.8, 2.2, 0.6), B(0.04, WHITE, x - r * 0.6, 0.2, -0.12)]),
    B(0.06, ROSE, -0.04, 0.42, 0.13, 1, 1, 0.5), B(0.06, ROSE, 0.04, 0.42, 0.13, 1, 1, 0.5), X(0.08, 0.08, 0.04, ROSE, 0, 0.38, 0.13, 0, 0, PI / 4)],
  // ---------- Stufe II ----------
  gartenpavillon: () => [C(0.62, 0.64, 0.1, STONE, 0, 0.05, 0, 8), ...ring(6, 0.56, (x, z) => [C(0.035, 0.035, 1.8, WHITE, x, 0.98, z, 6)]), K(0.78, 0.55, 0x8fc4ea, 0, 2.15, 0, 8), C(0.74, 0.7, 0.08, WHITE, 0, 1.86, 0, 8), B(0.06, GOLD, 0, 2.48, 0),
    X(0.8, 0.06, 0.32, WOOD, 0, 0.42, -0.2), X(0.8, 0.3, 0.06, WOOD, 0, 0.6, -0.36), ...[-0.35, 0.35].map(x => X(0.06, 0.4, 0.3, WOOD, x, 0.25, -0.2)), ...ring(6, 0.66, (x, z, i) => rose(x, 1.75, z, i % 2 ? ROSE : WHITE, 0.05))],
  laternenbaum: () => [[C(0.26, 0.2, 0.3, 0xe08a62, 0, 0.15, 0, 12), C(0.06, 0.08, 1.2, 0x7a5040, 0, 0.85, 0, 7), ...[[-0.3, 1.25, 0.6], [0.32, 1.35, -0.6], [0, 1.45, 0], [-0.15, 1.05, 1.2]].map(([x, y, rz]) => C(0.025, 0.035, 0.6, 0x7a5040, x * 0.5, y, 0, 5, 0, 0, rz)),
    ...[[0, 1.75, 0, 0.4], [-0.32, 1.55, 0.1, 0.3], [0.34, 1.6, -0.08, 0.3]].map(([x, y, z, r]) => B(r, LEAF, x, y, z, 1, 0.8, 1, 10, 8))],
    [[-0.42, 1.3, 0.12], [0.45, 1.38, 0.05], [0.12, 1.25, 0.32], [-0.18, 1.5, -0.3], [0.3, 1.7, 0.25], [-0.35, 1.75, 0.2]].map(([x, y, z]) => B(0.07, GLOWY, x, y, z, 1, 1.2, 1, 8, 6))],
  kraeuterhochbeet: () => [X(0.9, 0.5, 0.6, WOOD, 0, 0.3, 0), ...[-0.42, 0.42].flatMap(x => [X(0.06, 0.55, 0.06, WOODD, x, 0.28, -0.28), X(0.06, 0.55, 0.06, WOODD, x, 0.28, 0.28)]), X(0.84, 0.04, 0.54, 0x6a4a3a, 0, 0.55, 0),
    ...[[-0.28, 0], [0, 0], [0.28, 0]].flatMap(([x], i) => Array.from({ length: 5 }, (_, j) => i === 0 ? K(0.03, 0.22, LILA, x + (j - 2) * 0.05, 0.68, (j % 2 - 0.5) * 0.2, 5) : i === 1 ? B(0.06, 0x8fb88a, x + (j - 2) * 0.04, 0.62, (j % 2 - 0.5) * 0.2, 1, 0.7, 1, 6, 4) : C(0.008, 0.008, 0.25, DLEAF, x + (j - 2) * 0.04, 0.68, (j % 2 - 0.5) * 0.2, 4)))],
  schwanenteich: () => [C(0.62, 0.66, 0.1, STONED, 0, 0.05, 0, 18), C(0.56, 0.56, 0.02, WATER, 0, 0.1, 0, 18), ...[-1, 1].flatMap(s => [B(0.14, WHITE, s * 0.2, 0.2, 0, 1.4, 0.8, 1), B(0.08, WHITE, s * 0.27, 0.24, -0.04, 1, 0.6, 1.4), C(0.035, 0.04, 0.3, WHITE, s * 0.1, 0.36, 0, 6, 0, 0, s * -0.5), B(0.055, WHITE, s * 0.04, 0.52, 0), K(0.02, 0.07, 0xf2903a, s * 0.0, 0.51, 0.06, 5, H)]),
    ...ring(6, 0.6, (x, z, i) => B(0.07, i % 2 ? LEAF : DLEAF, x, 0.12, z, 1, 0.6, 1, 6, 4)), B(0.06, 0xf6f0ff, 0.3, 0.11, 0.25, 1, 0.3, 1, 6, 4)],
  // ---------- Stufe III ----------
  marmorbrunnen: () => [[C(0.55, 0.6, 0.3, MARBLE, 0, 0.15, 0, 20), C(0.5, 0.5, 0.02, WATER, 0, 0.29, 0, 20), C(0.08, 0.1, 0.8, MARBLE, 0, 0.6, 0, 10), C(0.32, 0.18, 0.1, MARBLE, 0, 0.95, 0, 16), C(0.28, 0.28, 0.02, WATER, 0, 1.0, 0, 16),
    C(0.05, 0.06, 0.35, MARBLE, 0, 1.17, 0, 8), C(0.16, 0.1, 0.07, MARBLE, 0, 1.35, 0, 14), B(0.06, GOLD, 0, 1.46, 0), ...ring(8, 0.24, (x, z) => B(0.02, 0xcfefff, x, 0.7, z, 0.6, 3, 0.6, 5, 4))],
    ring(4, 0.42, (x, z) => B(0.04, 0xcfefff, x, 0.31, z, 1, 0.4, 1, 6, 4))],
  rosenlaube: () => [...[-0.5, 0.5].flatMap(x => [X(0.08, 1.9, 0.08, WHITE, x, 0.95, -0.35), X(0.08, 1.9, 0.08, WHITE, x, 0.95, 0.35)]), T(0.52, 0.05, WHITE, 0, 1.9, -0.35, 0, PI), T(0.52, 0.05, WHITE, 0, 1.9, 0.35, 0, PI),
    ...roses(22, (i, r) => { const a = (i % 11) / 10 * PI; return rose(Math.cos(a) * 0.54, 1.9 + Math.sin(a) * 0.54, i < 11 ? -0.37 : 0.37, r < 0.5 ? ROSE : RED, 0.055); }),
    X(0.9, 0.06, 0.34, WHITE, 0, 0.44, -0.12), X(0.9, 0.36, 0.05, WHITE, 0, 0.66, -0.3), B(0.13, ROSE, -0.09, 0.76, -0.27, 1, 1, 0.4), B(0.13, ROSE, 0.09, 0.76, -0.27, 1, 1, 0.4), X(0.18, 0.18, 0.08, ROSE, 0, 0.66, -0.27, 0, 0, PI / 4),
    ...[-0.4, 0.4].map(x => X(0.06, 0.42, 0.3, WHITE, x, 0.23, -0.12))],
  mondschaukel: () => [[X(1.0, 0.06, 0.6, STONED, 0, 0.03, 0), ...[-0.48, 0.48].map(x => C(0.035, 0.035, 2.1, IRON, x, 1.08, 0, 6)), C(0.035, 0.035, 1.0, IRON, 0, 2.12, 0, 6, 0, 0, H),
    ...[-0.2, 0.2].map(x => C(0.006, 0.006, 1.2, CREAM, x, 1.5, 0, 4)), X(0.5, 0.05, 0.28, WOOD, 0, 0.88, 0), ...ring(5, 0.08, (x, z) => B(0.02, WHITE, x - 0.4, 2.05, z, 1, 1, 1, 5, 4))],
    [T(0.42, 0.07, MOON, 0, 1.25, -0.02, 0, PI * 1.2, 1.5), B(0.03, GLOWY, 0.3, 1.8, 0), B(0.025, GLOWY, -0.35, 1.65, 0)]],
  sternenbogen: () => [[...[-0.52, 0.52].map(x => C(0.04, 0.05, 1.6, WOODD, x, 0.8, 0, 6)), T(0.52, 0.04, WOODD, 0, 1.6, 0, 0, PI), C(0.12, 0.14, 0.06, STONED, -0.52, 0.03, 0, 8), C(0.12, 0.14, 0.06, STONED, 0.52, 0.03, 0, 8)],
    [...Array.from({ length: 13 }, (_, i) => { const a = i / 12 * PI; return B(0.035, GLOWY, Math.cos(a) * 0.52, 1.6 + Math.sin(a) * 0.52, 0.05); }), ...Array.from({ length: 8 }, (_, i) => B(0.03, GLOWY, i < 4 ? -0.52 : 0.52, 0.3 + (i % 4) * 0.35, 0.05)),
      ...[[0, 2.25], [-0.3, 2.05], [0.3, 2.05]].map(([x, y]) => K(0.07, 0.05, MOON, x, y, 0, 5, H))]],
};

const DOOR = (c, p, sign) => door(c, p, sign);
export const FURN_22 = {
  tuer_atelier: DOOR(0xf2e6d0, 0xfffaf2, [B(0.12, 0xf2d6a8, 0, 1.4, 0.05, 1.2, 1, 0.3), ...[[-0.06, 0.04, RED], [0.05, 0.06, 0x5a8fd8], [0.07, -0.04, BUTTER], [-0.03, -0.05, LEAF]].map(([x, y, c]) => B(0.025, c, x, 1.4 + y, 0.07, 1, 1, 0.5))]),
  tuer_musik: DOOR(0x3f4b80, 0x5a6aa8, [B(0.05, GOLD, -0.05, 1.32, 0.05, 1.2, 0.9, 0.5), C(0.012, 0.012, 0.24, GOLD, 0, 1.45, 0.05, 5), X(0.08, 0.03, 0.03, GOLD, 0.04, 1.56, 0.05, 0, 0, -0.4)]),
  tuer_spa: DOOR(0xcdeee0, 0xeefaf4, [B(0.09, WHITE, 0, 1.38, 0.05, 1.3, 0.5, 0.4), ...[-0.06, 0, 0.06].map(x => C(0.008, 0.008, 0.14, 0xbfe0f7, x, 1.52, 0.05, 4, 0, 0, x * 3))]),
  tuer_sternwarte: DOOR(0x2a2f55, 0x3f4b80, [B(0.08, MOON, 0, 1.42, 0.05, 1, 1, 0.4), B(0.07, 0x2a2f55, 0.04, 1.45, 0.07, 1, 1, 0.4), B(0.025, GLOWY, -0.15, 1.55, 0.05), B(0.02, GLOWY, 0.15, 1.3, 0.05)]),
};
export const ITEMS_22 = {
  bluetenblatt: () => [...ring(5, 0.09, (x, z) => B(0.08, PINK, x, 0.05, z, 1, 0.25, 1.3, 8, 6)), B(0.04, BUTTER, 0, 0.07, 0, 1, 0.6, 1), B(0.06, ROSE, 0.2, 0.03, 0.12, 1, 0.25, 1.4, 6, 4)],
  goldbluete: () => [[C(0.012, 0.015, 0.3, DLEAF, 0, 0.15, 0, 5), B(0.06, LEAF, 0.06, 0.12, 0, 1.4, 0.4, 0.8, 6, 4), ...ring(8, 0.09, (x, z) => B(0.07, 0xffc83a, x, 0.32, z, 1, 0.3, 1.4, 8, 6))], [B(0.05, 0xfff0a8, 0, 0.34, 0)]],
};
