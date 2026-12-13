// Möbel und Innenraum fürs Bauernhaus: gemütlich, rund, pastellig.
// Raster: 1 Einheit = 1 Kachel. Möbel-Ursprung = Mitte der Grundfläche auf dem Boden (y = 0), Vorderseite zeigt nach +z.
// Wandsachen (wall: true) hängen an der Rückseite ihrer Kachel (z ≈ -0.47), gedreht also an jeder Wand.
// Jedes Modell wird einmal gebaut und zwischengespeichert; Kopien teilen sich die Geometrie.
import * as THREE from '../vendor/three.module.min.js';
import { MAT, GLOW, merge, box, ball, cyl, cone, flat } from './models.js';
import { FURNITURE, WALLS, FLOORS, styleDef, CURTAINS } from './furni-data.js';
import { tex, model } from './assets.js';
import { FURN_X } from './models-extra.js';
import { FURN_2 } from './models-furn2.js';
import { FURN_12 } from './models-12.js';
import { FURN_14 } from './models-14.js';
import { FURN_15 } from './models-15.js';
import { FURN_17 } from './models-17.js';
import { FURN_18 } from './models-18.js';
import { FURN_21 } from './models-21.js';
import { FURN_22 } from './models-22.js';
import { FURN_23 } from './models-23.js';
import { FURN_24 } from './models-24.js';
import { FURN_28 } from './models-28.js';
import { FURN_30 } from './models-29.js';
import { FURN_25 } from './models-25.js';
import { FURN_31 } from './models-31.js';
import { FURN_34 } from './models-34.js';
import { FURN_35 } from './models-35.js';
import { FURN_36 } from './models-36.js';
import { FURN_39 } from './models-39.js';
import { FURN_41 } from './models-41.js';
import { FURN_43 } from './models-43.js';
import { itemModel } from './itemmodels.js';
export { FURNITURE, WALLS, FLOORS };

const PI = Math.PI, H = PI / 2;
const WOOD = 0xd9a86c, WOODL = 0xeac894, WOODD = 0xa87449, CREAM = 0xfff3e0, WHITE = 0xffffff, PINK = 0xffb7c8, ROSE = 0xff8fab,
  MINT = 0xa8e2cf, SKY = 0xaed6f5, LILA = 0xcdb8f5, BUTTER = 0xffe39a, PEACH = 0xffc9a8, LEAF = 0x6cc06a, DLEAF = 0x4fa156,
  DARK = 0x4a3a3a, BRASS = 0xe0b862, TERRA = 0xe58e66, STONE = 0xd9cfc3, BEAR = 0xc8925e, BEARL = 0xf2d6b0;

let seed = 1;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const shade = (c, l) => new THREE.Color(c).offsetHSL(0, 0, l);

// Feinere Grundformen (models.js nutzt sehr wenige Segmente)
const B = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => ball(r, c, x, y, z, sx, sy, sz, 12);
const C = (rt, rb, h, c, x, y, z, seg = 14, rx = 0, ry = 0, rz = 0) => cyl(rt, rb, h, c, x, y, z, seg, rx, ry, rz);
function place(g, c, x, y, z, rx, ry, rz) {
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return { g, c };
}
// Weicher Klotz: eine Kugel, zum Würfel mit runden Kanten gedrückt (e: 1 = Kugel, 0.2 = fast eckig).
function soft(w, h, d, c, x = 0, y = 0, z = 0, e = 0.3, ry = 0, rx = 0, rz = 0) {
  const g = new THREE.SphereGeometry(1, 12, 8), a = g.attributes.position.array;
  for (let i = 0; i < a.length; i++) a[i] = Math.sign(a[i]) * Math.abs(a[i]) ** e;
  g.userData.soft = e; // für den Blender-Export
  g.scale(w / 2, h / 2, d / 2);
  return place(g, c, x, y, z, rx, ry, rz);
}
const ell = (sx, sy, sz, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => place(new THREE.SphereGeometry(1, 10, 8).scale(sx, sy, sz), c, x, y, z, rx, ry, rz);
const ring = (R, r, c, x, y, z, rx = H) => place(new THREE.TorusGeometry(R, r, 6, 24), c, x, y, z, rx);
const torus_ = (R, r, c, x, y, z) => place(new THREE.TorusGeometry(R, r, 8, 24), c, x, y, z);
// Stab von Punkt a nach Punkt b
function stick(a, b, r, c) {
  const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.CylinderGeometry(r, r, v.length(), 6);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return { g, c };
}
// Halbe Scheibe, flache Seite unten, schaut nach +z
const semi = (r, c, x, y, z) => place(new THREE.CylinderGeometry(r, r, 0.01, 16, 1, false, H, PI), c, x, y, z, H);
// Herz, schaut nach +z (Breite s, Dicke dz)
const heart = (s, c, x, y, z, dz = 0.05) => [
  B(s * 0.27, c, x - s * 0.22, y + s * 0.08, z, 1, 1, dz / s / 0.54), B(s * 0.27, c, x + s * 0.22, y + s * 0.08, z, 1, 1, dz / s / 0.54),
  soft(s * 0.5, s * 0.5, dz, c, x, y - s * 0.12, z, 0.6, 0, 0, PI / 4)];
// Flaches Herz auf dem Boden, Spitze nach +z
const flatHeart = (k, c, y, h) => [C(0.24 * k, 0.24 * k, h, c, -0.17 * k, y, -0.12 * k, 20), C(0.24 * k, 0.24 * k, h, c, 0.17 * k, y, -0.12 * k, 20), box(0.48 * k, h, 0.48 * k, c, 0, y, 0.05 * k, PI / 4)];
const legs4 = (x, z, h, c, r = 0.035) => [[-x, z], [x, z], [-x, -z], [x, -z]].map(([a, b]) => C(r, r * 0.8, h, c, a, h / 2, b, 10));
const flower = (c, x, y, z) => [C(0.008, 0.008, 0.1, DLEAF, x, y - 0.05, z, 5), B(0.035, c, x, y + 0.01, z), B(0.015, BUTTER, x, y + 0.04, z)];

const MAKE = {
  stuhl: () => [
    soft(0.5, 0.08, 0.46, WOOD, 0, 0.44, 0.02, 0.25), soft(0.42, 0.07, 0.38, PINK, 0, 0.5, 0.04, 0.45),
    ...legs4(0.19, 0.17, 0.42, WOOD, 0.032),
    C(0.03, 0.03, 0.5, WOOD, -0.19, 0.7, -0.19, 10), C(0.03, 0.03, 0.5, WOOD, 0.19, 0.7, -0.19, 10),
    B(0.04, WOOD, -0.19, 0.96, -0.19), B(0.04, WOOD, 0.19, 0.96, -0.19),
    soft(0.44, 0.15, 0.05, WOOD, 0, 0.86, -0.19, 0.3), ...heart(0.1, ROSE, 0, 0.86, -0.155, 0.03),
  ],
  hocker: () => [
    C(0.12, 0.15, 0.36, CREAM, 0, 0.18, 0, 14), ball(0.3, 0xff7b8f, 0, 0.4, 0, 1, 0.45, 1, 14),
    ...[[0, 0.52, 0], [0.16, 0.47, 0.1], [-0.15, 0.47, 0.12], [0.05, 0.46, -0.2], [-0.18, 0.45, -0.1], [0.2, 0.44, -0.08]].map(([x, y, z]) => B(0.04, WHITE, x, y, z, 1, 0.5, 1)),
  ],
  sessel: () => {
    const c = 0xf4a7b9, cl = 0xffd3dd;
    return [
      soft(0.84, 0.3, 0.78, c, 0, 0.25, 0.02, 0.35), soft(0.58, 0.14, 0.6, cl, 0, 0.45, 0.08, 0.4),
      soft(0.84, 0.62, 0.22, c, 0, 0.66, -0.28, 0.4),
      soft(0.18, 0.34, 0.76, c, -0.36, 0.5, 0.03, 0.45), soft(0.18, 0.34, 0.76, c, 0.36, 0.5, 0.03, 0.45),
      ...[[-0.3, 0.3], [0.3, 0.3], [-0.3, -0.3], [0.3, -0.3]].map(([x, z]) => B(0.05, WOODD, x, 0.06, z)),
      soft(0.3, 0.28, 0.1, BUTTER, 0.06, 0.66, -0.13, 0.5, 0.2, -0.25),
    ];
  },
  sofa: () => {
    const c = 0x8fcfbf, cl = 0xb5e3d6;
    return [
      soft(1.9, 0.3, 0.8, c, 0, 0.25, 0.02, 0.35),
      soft(0.76, 0.14, 0.6, cl, -0.39, 0.46, 0.08, 0.4), soft(0.76, 0.14, 0.6, cl, 0.39, 0.46, 0.08, 0.4),
      soft(1.9, 0.62, 0.24, c, 0, 0.66, -0.29, 0.4),
      soft(0.2, 0.36, 0.78, c, -0.86, 0.5, 0.03, 0.45), soft(0.2, 0.36, 0.78, c, 0.86, 0.5, 0.03, 0.45),
      ...[[-0.8, 0.3], [0.8, 0.3], [-0.8, -0.3], [0.8, -0.3]].map(([x, z]) => B(0.05, WOODD, x, 0.06, z)),
      soft(0.32, 0.3, 0.1, PINK, -0.55, 0.67, -0.13, 0.5, 0.25, -0.25), soft(0.3, 0.28, 0.1, BUTTER, 0.58, 0.66, -0.13, 0.5, -0.2, -0.25),
      ...heart(0.12, ROSE, -0.55, 0.68, -0.07, 0.03),
    ];
  },
  esstisch: () => [
    soft(1.86, 0.09, 0.86, WOOD, 0, 0.74, 0, 0.2), ...legs4(0.8, 0.32, 0.72, WOOD, 0.045),
    box(1.5, 0.012, 0.34, 0xffd6df, 0, 0.79, 0), box(1.5, 0.014, 0.04, ROSE, 0, 0.79, 0.15), box(1.5, 0.014, 0.04, ROSE, 0, 0.79, -0.15),
    C(0.13, 0.13, 0.015, WHITE, -0.55, 0.8, 0.12, 16), C(0.13, 0.13, 0.015, WHITE, 0.55, 0.8, 0.12, 16),
    B(0.06, 0xff6b6b, -0.55, 0.83, 0.12, 1, 0.8, 1), B(0.05, BUTTER, 0.55, 0.83, 0.12, 1, 0.7, 1),
    B(0.07, SKY, 0, 0.86, -0.02, 1, 1.1, 1), C(0.03, 0.04, 0.06, SKY, 0, 0.93, -0.02, 10),
    ...flower(ROSE, -0.03, 1.02, -0.02), ...flower(WHITE, 0.04, 1.0, 0.01),
  ],
  rundtisch: () => [
    C(0.42, 0.42, 0.06, WOOD, 0, 0.72, 0, 22), C(0.06, 0.07, 0.7, WOOD, 0, 0.36, 0, 10), C(0.24, 0.28, 0.05, WOOD, 0, 0.025, 0, 18),
    C(0.36, 0.36, 0.008, 0xfff0f4, 0, 0.754, 0, 22),
    B(0.1, MINT, 0, 0.84, -0.05, 1, 0.85, 1), B(0.03, WHITE, 0, 0.93, -0.05), cone(0.03, 0.12, MINT, 0.12, 0.86, -0.05, 8, 0, 0, -1),
    ring(0.045, 0.012, MINT, -0.11, 0.85, -0.05, 0),
    C(0.045, 0.035, 0.06, WHITE, 0.18, 0.79, 0.18, 12), C(0.045, 0.035, 0.06, WHITE, -0.2, 0.79, 0.15, 12),
    B(0.03, 0xe0a060, 0.0, 0.775, 0.22, 1.3, 0.5, 1), B(0.03, 0xe0a060, 0.07, 0.775, 0.2, 1.3, 0.5, 1),
  ],
  couchtisch: () => [
    soft(0.9, 0.08, 0.66, WOOD, 0, 0.4, 0, 0.2), ...legs4(0.36, 0.24, 0.38, WOODD, 0.035), box(0.78, 0.03, 0.52, WOODL, 0, 0.12, 0),
    box(0.3, 0.05, 0.22, SKY, -0.18, 0.47, -0.08, 0.2), box(0.26, 0.045, 0.2, PINK, -0.18, 0.52, -0.08, 0.05),
    C(0.05, 0.045, 0.1, CREAM, 0.18, 0.49, 0.06, 12), C(0.04, 0.04, 0.01, 0x8a5a3a, 0.18, 0.537, 0.06, 12), ring(0.03, 0.01, CREAM, 0.235, 0.49, 0.06, 0),
    box(0.25, 0.02, 0.2, LILA, -0.05, 0.14, 0.05, 0.4),
  ],
  schreibtisch: () => [
    soft(0.95, 0.06, 0.62, WOOD, 0, 0.74, -0.08, 0.2), soft(0.32, 0.68, 0.56, WOODL, -0.29, 0.37, -0.08, 0.15),
    C(0.03, 0.03, 0.71, WOOD, 0.4, 0.355, 0.17, 10), C(0.03, 0.03, 0.71, WOOD, 0.4, 0.355, -0.33, 10),
    soft(0.26, 0.17, 0.03, PEACH, -0.29, 0.55, 0.2, 0.3), soft(0.26, 0.17, 0.03, MINT, -0.29, 0.34, 0.2, 0.3), soft(0.26, 0.17, 0.03, SKY, -0.29, 0.13, 0.2, 0.3),
    B(0.022, BRASS, -0.29, 0.55, 0.22), B(0.022, BRASS, -0.29, 0.34, 0.22), B(0.022, BRASS, -0.29, 0.13, 0.22),
    box(0.3, 0.02, 0.22, WHITE, 0.08, 0.78, 0.02, -0.2), box(0.3, 0.015, 0.22, PINK, 0.08, 0.792, 0.02, -0.2), box(0.015, 0.015, 0.2, 0xffd23f, 0.28, 0.785, 0.05, 0.4),
    C(0.05, 0.045, 0.12, ROSE, 0.32, 0.83, -0.25, 12), C(0.006, 0.006, 0.14, 0xffd23f, 0.31, 0.9, -0.25, 5), C(0.006, 0.006, 0.14, SKY, 0.34, 0.9, -0.24, 5),
    C(0.05, 0.04, 0.08, TERRA, -0.3, 0.81, -0.25, 12), B(0.07, LEAF, -0.3, 0.9, -0.25, 1, 0.8, 1),
  ],
  einzelbett: () => [
    soft(0.94, 0.26, 1.96, WOOD, 0, 0.2, 0, 0.2), soft(0.86, 0.2, 1.84, CREAM, 0, 0.4, 0.03, 0.3),
    soft(0.92, 0.12, 1.3, LILA, 0, 0.5, 0.32, 0.3), soft(0.94, 0.09, 0.22, 0xe4d8fb, 0, 0.56, -0.3, 0.4),
    soft(0.68, 0.17, 0.4, WHITE, 0, 0.58, -0.66, 0.45),
    soft(1.0, 0.85, 0.14, WOOD, 0, 0.55, -0.93, 0.25), ...heart(0.12, BUTTER, 0, 0.78, -0.85, 0.04),
    ...[[-0.25, 0.1], [0.2, 0.25], [-0.1, 0.5], [0.25, 0.7], [-0.25, 0.85], [0.05, 0.05]].map(([x, z]) => B(0.04, BUTTER, x, 0.56, z, 1, 0.25, 1)),
    ...legs4(0.42, 0.9, 0.1, WOODD, 0.04),
  ],
  bett: () => [
    soft(1.9, 0.26, 1.96, WOOD, 0, 0.2, 0, 0.2), soft(1.8, 0.2, 1.84, CREAM, 0, 0.4, 0.03, 0.3),
    soft(1.86, 0.12, 1.3, PINK, 0, 0.5, 0.32, 0.3), soft(1.88, 0.09, 0.22, 0xffdde5, 0, 0.56, -0.3, 0.4),
    soft(0.74, 0.17, 0.4, WHITE, -0.44, 0.58, -0.66, 0.45), soft(0.74, 0.17, 0.4, WHITE, 0.44, 0.58, -0.66, 0.45),
    soft(1.98, 0.95, 0.14, WOOD, 0, 0.6, -0.93, 0.25), ...heart(0.16, ROSE, 0, 0.88, -0.85, 0.05),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => B(0.045, WHITE, -0.66 + (i % 4) * 0.44 + (i >> 2) % 2 * 0.2, 0.56, -0.05 + (i >> 2) * 0.36, 1, 0.25, 1)),
    ...legs4(0.9, 0.9, 0.1, WOODD, 0.045),
  ],
  kommode: () => [
    soft(0.9, 0.76, 0.52, WOODL, 0, 0.46, -0.2, 0.2), soft(0.94, 0.05, 0.56, WOOD, 0, 0.85, -0.2, 0.3), ...legs4(0.38, 0.2, 0.1, WOODD, 0.035).map(p => (p.g.translate(0, 0, -0.2), p)),
    ...[[PEACH, 0.66], [BUTTER, 0.45], [MINT, 0.24]].flatMap(([c, y]) => [soft(0.8, 0.18, 0.04, c, 0, y, 0.07, 0.3), B(0.028, BRASS, -0.18, y, 0.1), B(0.028, BRASS, 0.18, y, 0.1)]),
    soft(0.18, 0.22, 0.03, ROSE, 0.2, 0.98, -0.3, 0.4, -0.2, -0.15), box(0.12, 0.15, 0.01, SKY, 0.205, 0.985, -0.28, -0.2, -0.15),
    B(0.06, LILA, -0.2, 0.93, -0.25, 1, 1.2, 1), ...flower(PINK, -0.2, 1.07, -0.25),
  ],
  kleiderschrank: () => [
    soft(0.92, 1.8, 0.58, CREAM, 0, 0.95, -0.2, 0.15), soft(0.98, 0.08, 0.64, WOOD, 0, 1.87, -0.2, 0.3),
    soft(0.41, 1.55, 0.04, MINT, -0.215, 0.98, 0.09, 0.2), soft(0.41, 1.55, 0.04, MINT, 0.215, 0.98, 0.09, 0.2),
    ...heart(0.1, PINK, -0.215, 1.55, 0.115, 0.02), ...heart(0.1, PINK, 0.215, 1.55, 0.115, 0.02),
    C(0.015, 0.015, 0.2, BRASS, -0.04, 1.0, 0.13, 8), C(0.015, 0.015, 0.2, BRASS, 0.04, 1.0, 0.13, 8),
    ...legs4(0.38, 0.22, 0.06, WOODD, 0.04).map(p => (p.g.translate(0, 0, -0.2), p)),
  ],
  stehlampe: () => [[
    C(0.17, 0.2, 0.05, 0x9c7a5a, 0, 0.025, 0, 16), C(0.025, 0.025, 1.4, BRASS, 0, 0.75, 0, 8), B(0.03, BRASS, 0, 1.73, 0),
    C(0.27, 0.27, 0.03, ROSE, 0, 1.39, 0, 18), C(0.17, 0.17, 0.025, ROSE, 0, 1.71, 0, 18),
  ], [C(0.16, 0.26, 0.32, 0, 0, 1.55, 0, 18)]],
  tischlampe: () => [[
    soft(0.55, 0.5, 0.5, WOOD, 0, 0.27, -0.1, 0.25), soft(0.45, 0.16, 0.03, PEACH, 0, 0.33, 0.16, 0.3), B(0.025, BRASS, 0, 0.33, 0.18),
    B(0.1, MINT, 0, 0.6, -0.12, 1, 1.1, 1), C(0.015, 0.015, 0.12, BRASS, 0, 0.74, -0.12, 6),
    box(0.16, 0.03, 0.12, SKY, 0.17, 0.535, 0.0, 0.3), C(0.035, 0.03, 0.05, WHITE, -0.17, 0.545, 0.02, 10),
  ], [C(0.1, 0.16, 0.18, 0, 0, 0.86, -0.12, 16)]],
  kerzen: () => {
    const cs = [[0.1, 0.5, -0.1, -0.08, CREAM], [0.09, 0.34, 0.14, -0.1, PINK], [0.08, 0.22, 0.02, 0.15, BUTTER]];
    return [[
      C(0.36, 0.38, 0.04, WOOD, 0, 0.02, 0, 20),
      ...cs.flatMap(([r, h, x, z, c]) => [C(r, r, h, c, x, 0.04 + h / 2, z, 16), C(r * 0.85, r, 0.02, shade(c, -0.05), x, 0.04 + h, z, 16), C(0.006, 0.006, 0.04, DARK, x, 0.06 + h, z, 5)]),
      B(0.04, 0x8a5a3a, 0.2, 0.07, 0.15, 1, 1.3, 1), ...flower(WHITE, -0.22, 0.14, 0.17),
    ], cs.map(([r, h, x, z]) => ell(0.025, 0.05, 0.025, 0, x, 0.12 + h, z))];
  },
  lichterkette: () => {
    const p = [], gl = [], cols = [ROSE, BUTTER, MINT, SKY, LILA];
    let n = 0;
    for (const [x0, x1] of [[-0.95, 0], [0, 0.95]]) {
      let prev = null;
      for (let k = 0; k <= 10; k++) {
        const t = k / 10, x = x0 + (x1 - x0) * t, y = 2.05 - 0.22 * 4 * t * (1 - t);
        if (prev) p.push(stick(prev, [x, y, -0.46], 0.006, 0x4f7a4f));
        prev = [x, y, -0.46];
        if (k % 2 && k < 10) { p.push(C(0.018, 0.018, 0.03, cols[n++ % 5], x, y - 0.025, -0.455, 8)); gl.push(ell(0.026, 0.038, 0.026, 0, x, y - 0.07, -0.455)); }
      }
    }
    p.push(...heart(0.08, ROSE, -0.95, 2.05, -0.46, 0.02), ...heart(0.08, ROSE, 0, 2.05, -0.46, 0.02), ...heart(0.08, ROSE, 0.95, 2.05, -0.46, 0.02));
    return [p, gl];
  },
  kamin: () => {
    seed = 11;
    const p = [
      soft(1.95, 0.1, 0.85, 0xc4b6a8, 0, 0.05, -0.08, 0.3), soft(1.8, 1.1, 0.55, STONE, 0, 0.65, -0.22, 0.2),
      soft(0.86, 0.5, 0.06, 0x4a3530, 0, 0.36, 0.06, 0.3), C(0.43, 0.43, 0.06, 0x4a3530, 0, 0.61, 0.06, 20, H),
      soft(2.0, 0.1, 0.68, WOOD, 0, 1.25, -0.18, 0.25), soft(1.3, 1.1, 0.42, STONE, 0, 1.85, -0.29, 0.15),
      C(0.06, 0.06, 0.55, WOODD, 0, 0.17, 0.1, 10, H, H + 0.3), C(0.06, 0.06, 0.55, 0x8a5a3a, 0, 0.2, 0.1, 10, H, H - 0.3),
      B(0.05, 0xff8a4a, -0.1, 0.16, 0.16, 1, 0.6, 1), B(0.05, 0xff6a3a, 0.12, 0.16, 0.15, 1, 0.6, 1),
      C(0.04, 0.04, 0.16, CREAM, -0.6, 1.38, -0.15, 12), C(0.04, 0.04, 0.1, PINK, -0.5, 1.35, -0.1, 12),
      soft(0.24, 0.3, 0.04, ROSE, 0.55, 1.45, -0.28, 0.4, 0, -0.1), box(0.17, 0.22, 0.01, BUTTER, 0.55, 1.45, -0.255, 0, -0.1),
      C(0.05, 0.04, 0.08, TERRA, 0.25, 1.34, -0.15, 12), B(0.06, LEAF, 0.25, 1.42, -0.15),
    ];
    const stone = (x, y, z, w) => box(w - 0.02, 0.14, 0.04 + rnd() * 0.02, shade(STONE, -0.03 - rnd() * 0.09), x, y, z);
    for (let r = 0; r < 5; r++) for (const s of [-1, 1]) for (const [x, w] of r % 2 ? [[0.79, 0.19], [0.59, 0.19]] : [[0.69, 0.38]]) p.push(stone(s * x, 0.22 + r * 0.18, 0.055, w));
    for (const x of [-0.27, 0, 0.27]) p.push(stone(x, 1.12, 0.055, 0.25));
    for (let r = 0; r < 6; r++) for (let x = -0.6 + (r % 2) * 0.15; x < 0.6; x += 0.3) p.push(stone(Math.max(-0.5, Math.min(0.5, x)), 1.4 + r * 0.18, -0.08, x < -0.5 || x > 0.5 ? 0.18 : 0.27));
    return [p, [ell(0.11, 0.24, 0.05, 0, -0.12, 0.38, 0.12), ell(0.13, 0.3, 0.05, 0, 0.04, 0.42, 0.13), ell(0.09, 0.2, 0.05, 0, 0.18, 0.34, 0.12),
      ell(0.015, 0.03, 0.015, 0, -0.6, 1.49, -0.15), ell(0.015, 0.03, 0.015, 0, -0.5, 1.43, -0.1)]];
  },
  herd: () => [
    soft(0.9, 0.86, 0.62, MINT, 0, 0.45, -0.16, 0.2), box(0.84, 0.02, 0.56, 0x5a5560, 0, 0.885, -0.16),
    ...[[-0.2, -0.3], [0.2, -0.3], [-0.2, -0.02], [0.2, -0.02]].map(([x, z]) => C(0.1, 0.1, 0.02, 0x2e2a30, x, 0.9, z, 16)),
    C(0.14, 0.12, 0.2, ROSE, 0.2, 1.0, -0.02, 16), C(0.145, 0.145, 0.02, 0xff7a98, 0.2, 1.1, -0.02, 16), B(0.03, WHITE, 0.2, 1.12, -0.02),
    box(0.06, 0.03, 0.04, ROSE, 0.36, 1.06, -0.02), box(0.06, 0.03, 0.04, ROSE, 0.04, 1.06, -0.02),
    B(0.11, BUTTER, -0.2, 0.99, -0.3, 1, 0.85, 1), cone(0.03, 0.12, BUTTER, -0.08, 1.0, -0.3, 8, 0, 0, -1), ring(0.06, 0.012, DARK, -0.2, 1.06, -0.3, 0),
    soft(0.72, 0.44, 0.04, CREAM, 0, 0.37, 0.155, 0.25), soft(0.46, 0.2, 0.02, 0x7a4a3a, 0, 0.4, 0.178, 0.3),
    C(0.016, 0.016, 0.5, 0xc0c6cc, 0, 0.63, 0.2, 8, 0, 0, H),
    ...[-0.27, -0.09, 0.09, 0.27].map(x => B(0.035, CREAM, x, 0.77, 0.16, 1, 1, 0.6)),
    soft(0.9, 0.24, 0.08, MINT, 0, 1.0, -0.44, 0.3), C(0.05, 0.05, 0.02, CREAM, 0, 1.02, -0.4, 14, H),
  ],
  kuechenzeile: () => [
    soft(0.9, 0.84, 0.6, CREAM, 0, 0.44, -0.18, 0.2), soft(0.96, 0.07, 0.66, WOOD, 0, 0.9, -0.17, 0.25),
    soft(0.4, 0.62, 0.03, PINK, -0.21, 0.42, 0.13, 0.3), soft(0.4, 0.62, 0.03, PINK, 0.21, 0.42, 0.13, 0.3),
    B(0.025, BRASS, -0.06, 0.55, 0.15), B(0.025, BRASS, 0.06, 0.55, 0.15),
    box(0.36, 0.025, 0.24, WOODL, -0.15, 0.95, -0.1, 0.15), ell(0.12, 0.07, 0.07, 0xe0a060, -0.15, 1.0, -0.1, 0, 0.15),
    box(0.012, 0.01, 0.07, 0xfff0d8, -0.2, 1.06, -0.1, 0.15), box(0.012, 0.01, 0.07, 0xfff0d8, -0.12, 1.065, -0.1, 0.15),
    C(0.07, 0.065, 0.16, SKY, 0.27, 1.02, -0.32, 12), C(0.012, 0.012, 0.22, WOOD, 0.25, 1.12, -0.32, 6, 0, 0, 0.15), C(0.012, 0.012, 0.22, WOOD, 0.29, 1.12, -0.31, 6, 0, 0, -0.2),
    B(0.03, WOOD, 0.23, 1.23, -0.32), B(0.055, 0xff6b6b, 0.22, 0.97, 0.0), B(0.05, 0x9fd46a, 0.32, 0.965, 0.04),
  ],
  kuehlschrank: () => [
    soft(0.84, 1.72, 0.64, 0xffe3a0, 0, 0.9, -0.16, 0.25), box(0.8, 0.02, 0.02, 0xe8c27a, 0, 1.2, 0.16),
    C(0.022, 0.022, 0.28, WHITE, -0.3, 1.42, 0.2, 8), C(0.022, 0.022, 0.4, WHITE, -0.3, 0.86, 0.2, 8),
    ...heart(0.08, ROSE, 0.15, 1.45, 0.16, 0.02), B(0.03, BUTTER, 0.25, 1.32, 0.16, 1, 1, 0.5), B(0.03, MINT, -0.05, 1.55, 0.16, 1, 1, 0.5),
    box(0.14, 0.18, 0.01, WHITE, 0.05, 1.32, 0.162, 0, 0, 0.12), box(0.14, 0.02, 0.012, PINK, 0.05, 1.38, 0.163, 0, 0, 0.12),
    box(0.16, 0.12, 0.01, 0xfff6c8, 0.15, 0.85, 0.162, 0, 0, -0.08),
    ...legs4(0.34, 0.25, 0.04, 0xe8c27a, 0.035).map(p => (p.g.translate(0, 0, -0.16), p)),
  ],
  teppich_rund: () => [
    ...[...Array(18)].map((_, i) => C(0.12, 0.12, 0.016, MINT, Math.cos(i * PI / 9) * 0.86, 0.008, Math.sin(i * PI / 9) * 0.86, 12)),
    C(0.88, 0.88, 0.018, MINT, 0, 0.009, 0, 36), C(0.74, 0.74, 0.02, CREAM, 0, 0.01, 0, 36), C(0.58, 0.58, 0.022, PINK, 0, 0.011, 0, 32),
    C(0.4, 0.4, 0.024, CREAM, 0, 0.012, 0, 28), C(0.22, 0.22, 0.026, BUTTER, 0, 0.013, 0, 22),
  ],
  teppich: () => [
    box(1.8, 0.016, 1.62, 0xf6b2bf, 0, 0.008, 0), box(1.64, 0.02, 1.46, CREAM, 0, 0.01, 0),
    ...[ROSE, BUTTER, MINT, SKY, LILA].map((c, i) => box(1.64, 0.024, 0.12, c, 0, 0.012, -0.5 + i * 0.25)),
    ...[...Array(20)].flatMap((_, i) => [box(0.05, 0.01, 0.1, CREAM, -0.855 + i * 0.09, 0.005, 0.85), box(0.05, 0.01, 0.1, CREAM, -0.855 + i * 0.09, 0.005, -0.85)]),
  ],
  herzteppich: () => [...flatHeart(1.1, ROSE, 0.008, 0.016), ...flatHeart(0.92, PINK, 0.012, 0.022), ...flatHeart(0.45, 0xffe0e8, 0.014, 0.026)],
  topfpflanze: () => [
    C(0.17, 0.12, 0.28, TERRA, 0, 0.14, 0, 14), C(0.19, 0.19, 0.06, 0xee9f7a, 0, 0.27, 0, 14), C(0.16, 0.16, 0.02, 0x6b4a32, 0, 0.29, 0, 14),
    B(0.2, LEAF, 0, 0.45, 0, 1, 0.85, 1), B(0.15, DLEAF, 0.13, 0.4, 0.06), B(0.14, 0x82d07a, -0.12, 0.42, -0.05), B(0.12, LEAF, 0.02, 0.6, 0.02), B(0.1, 0x82d07a, -0.06, 0.4, 0.14),
    B(0.03, PINK, 0.1, 0.56, 0.12), B(0.03, WHITE, -0.13, 0.52, 0.09), B(0.03, PINK, 0.0, 0.66, -0.08),
  ],
  kaktus: () => [
    C(0.14, 0.11, 0.2, PINK, 0, 0.1, 0, 14), C(0.155, 0.155, 0.04, ROSE, 0, 0.2, 0, 14), C(0.13, 0.13, 0.02, 0x8a6a4a, 0, 0.215, 0, 14),
    B(0.1, 0x7cc47a, 0, 0.4, 0, 1, 1.9, 1), B(0.05, 0x7cc47a, 0.1, 0.36, 0, 1.4, 0.8, 0.9), B(0.055, 0x7cc47a, 0.15, 0.44, 0, 1, 1.5, 1),
    B(0.045, 0x7cc47a, -0.09, 0.42, 0, 1.4, 0.8, 0.9), B(0.05, 0x7cc47a, -0.13, 0.5, 0, 1, 1.4, 1),
    B(0.04, ROSE, 0, 0.6, 0), B(0.02, BUTTER, 0, 0.63, 0),
    ...[[0.03, 0.3, 0.095], [-0.04, 0.45, 0.09], [0.05, 0.52, 0.08], [0.15, 0.5, 0.05], [-0.13, 0.55, 0.045]].map(([x, y, z]) => B(0.01, WHITE, x, y, z)),
  ],
  blumenvase: () => {
    const p = [C(0.22, 0.22, 0.04, WOOD, 0, 0.48, 0, 18), C(0.17, 0.17, 0.03, WOOD, 0, 0.16, 0, 16), ...[0, 1, 2].map(i => C(0.022, 0.02, 0.48, WOODD, Math.cos(i * 2.09) * 0.17, 0.24, Math.sin(i * 2.09) * 0.17, 8)),
      B(0.12, SKY, 0, 0.62, 0, 1, 1.15, 1), C(0.055, 0.075, 0.12, SKY, 0, 0.78, 0, 14), C(0.065, 0.065, 0.02, 0x8fc4ee, 0, 0.84, 0, 14)];
    [[0, 0, ROSE], [0.4, 0.07, BUTTER], [-0.4, 0.07, PINK], [1.9, 0.06, WHITE], [-1.9, 0.07, ROSE]].forEach(([a, t, c]) => {
      const x = Math.sin(a) * t * 2.2, z = Math.cos(a) * t * 2.2;
      p.push(stick([0, 0.8, 0], [x, 1.18, z], 0.01, DLEAF), ell(0.045, 0.065, 0.045, c, x, 1.2, z), ell(0.02, 0.07, 0.04, LEAF, x * 0.4 + 0.03, 0.94, z * 0.4, 0.3, a));
    });
    return p;
  },
  monstera: () => {
    const p = [C(0.2, 0.16, 0.36, CREAM, 0, 0.18, 0, 16), C(0.205, 0.2, 0.06, PINK, 0, 0.27, 0, 16), C(0.18, 0.18, 0.02, 0x6b4a32, 0, 0.36, 0, 16)];
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3, t = 0.35 + (i % 3) * 0.17, L = 0.45 + (i % 2) * 0.25, dx = Math.sin(t) * Math.sin(a), dy = Math.cos(t), dz = Math.sin(t) * Math.cos(a);
      p.push(stick([0, 0.36, 0], [dx * L, 0.36 + dy * L, dz * L], 0.013, DLEAF));
      const lx = dx * L + Math.sin(a) * 0.14, ly = 0.36 + dy * L, lz = dz * L + Math.cos(a) * 0.14, c = i % 2 ? 0x4fae5a : 0x3f9a4f;
      p.push(ell(0.17, 0.012, 0.21, c, lx, ly, lz, 0.35, a), ell(0.012, 0.016, 0.18, shade(c, 0.1), lx, ly + 0.006, lz, 0.35, a));
    }
    return p;
  },
  // ---------- Neue eigene Möbel ----------
  kristalllampe: () => [[C(0.18, 0.22, 0.12, 0x6d6478, 0, 0.06, 0, 16), C(0.03, 0.03, 0.5, BRASS, 0, 0.35, 0, 8), C(0.08, 0.08, 0.36, 0xc9a8ff, 0, 0.78, 0, 6), cone(0.08, 0.14, 0xd8c8ff, 0, 1.03, 0, 6), C(0.06, 0.06, 0.24, 0x8fd4ff, 0.12, 0.7, 0.03, 6, 0, 0, -0.4), C(0.06, 0.06, 0.22, 0xff9ad8, -0.12, 0.68, -0.02, 6, 0, 0, 0.45)], [B(0.07, 0, 0, 0.62, 0.06)]],
  pilzlampe: () => [[C(0.08, 0.1, 0.55, 0xfff6ee, 0, 0.27, 0, 12), B(0.3, 0xff6a5a, 0, 0.62, 0, 1, 0.55, 1), ...[0, 1, 2, 3, 4].map(i => B(0.04, WHITE, Math.cos(i * 1.2) * 0.22, 0.7, Math.sin(i * 1.2) * 0.22))], [B(0.24, 0, 0, 0.53, 0, 1, 0.2, 1)]],
  edelsteinvitrine: () => [[soft(0.7, 0.9, 0.5, WOOD, 0, 0.45, -0.1, 0.15), soft(0.6, 0.06, 0.42, WOODL, 0, 0.92, -0.1, 0.3), soft(0.56, 0.04, 0.4, WOODL, 0, 0.5, -0.1, 0.3), ...[[0xe8203a, -0.15], [0x2a6aff, 0.0], [0xa87af0, 0.15]].map(([c, x]) => C(0.06, 0.04, 0.1, c, x, 0.58, -0.05, 6)), C(0.08, 0.05, 0.12, 0xf2f6ff, 0, 0.98, -0.05, 8)], [box(0.5, 0.02, 0.03, 0, 0, 0.88, 0.12)]],
  zapfenkranz: () => [torus_(0.26, 0.06, 0x4f9f44, 0, 1.45, -0.44), ...Array.from({ length: 8 }, (_, i) => B(0.05, i % 2 ? 0x8a5a36 : 0xa86a3a, Math.cos(i / 8 * PI * 2) * 0.26, 1.45 + Math.sin(i / 8 * PI * 2) * 0.26, -0.4, 0.8, 1.2, 0.8)), B(0.06, ROSE, 0, 1.2, -0.4)],
  honigregal: () => [soft(0.8, 1.0, 0.36, WOOD, 0, 0.5, -0.28, 0.15), ...[0.35, 0.7].map(y => box(0.74, 0.04, 0.32, WOODL, 0, y, -0.26)), ...[[-0.22, 0.4], [0, 0.4], [0.22, 0.4], [-0.12, 0.75], [0.14, 0.75]].flatMap(([x, y]) => [C(0.08, 0.08, 0.16, 0xffb02a, x, y + 0.08, -0.22, 12), C(0.085, 0.085, 0.04, 0xfff2dc, x, y + 0.18, -0.22, 12)])],
  baumstumpftisch: () => [C(0.36, 0.42, 0.5, 0x9a6b44, 0, 0.25, 0, 18), C(0.36, 0.36, 0.03, 0xe8c48a, 0, 0.51, 0, 18), ...[0.12, 0.22, 0.3].map(r => ring(r, 0.008, 0xc99a68, 0, 0.525, 0)), B(0.08, LEAF, 0.4, 0.06, 0.1, 1, 0.5, 1)],
  kiste: () => [
    soft(0.82, 0.46, 0.56, WOOD, 0, 0.25, -0.04, 0.18), ...[-0.39, 0.39].map(x => soft(0.06, 0.48, 0.6, WOODD, x, 0.25, -0.04, 0.3)),
    ...[0.1, 0.4].map(y => box(0.84, 0.05, 0.58, 0xa8b0b8, 0, y, -0.04)),
    C(0.28, 0.28, 0.84, WOODL, 0, 0.5, -0.04, 18, 0, 0, H), box(0.86, 0.04, 0.6, WOODD, 0, 0.5, -0.04),
    ...[-0.25, 0.25].map(x => C(0.29, 0.29, 0.05, 0xa8b0b8, x, 0.5, -0.04, 18, 0, 0, H)),
    soft(0.16, 0.18, 0.06, BRASS, 0, 0.47, 0.25, 0.4), ...heart(0.08, ROSE, 0, 0.47, 0.285, 0.015),
  ],
  grosskiste: () => [ // breite Truhe über zwei Felder
    soft(1.84, 0.62, 0.66, WOOD, 0, 0.33, -0.04, 0.2), ...[-0.9, 0, 0.9].map(x => soft(0.07, 0.64, 0.7, WOODD, x, 0.33, -0.04, 0.3)),
    ...[0.12, 0.52].map(y => box(1.86, 0.05, 0.68, 0xa8b0b8, 0, y, -0.04)),
    C(0.33, 0.33, 1.86, WOODL, 0, 0.66, -0.04, 18, 0, 0, H), box(1.88, 0.04, 0.7, WOODD, 0, 0.66, -0.04),
    ...[-0.6, 0, 0.6].map(x => C(0.34, 0.34, 0.05, 0xa8b0b8, x, 0.66, -0.04, 18, 0, 0, H)),
    ...[-0.45, 0.45].flatMap(x => [soft(0.18, 0.2, 0.06, BRASS, x, 0.62, 0.3, 0.4), ...heart(0.08, ROSE, x, 0.62, 0.335, 0.015)]),
  ],
  teeservice: () => [
    C(0.3, 0.26, 0.05, WOOD, 0, 0.32, 0, 20), C(0.31, 0.31, 0.025, WOODL, 0, 0.355, 0, 20),
    ...[[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].map(([x, z]) => C(0.025, 0.02, 0.3, WOODD, x, 0.15, z, 8)),
    B(0.11, 0xfff6ea, -0.05, 0.47, -0.04, 1.15, 0.9, 1.15), C(0.06, 0.08, 0.03, 0xfff6ea, -0.05, 0.56, -0.04, 12), B(0.025, MINT, -0.05, 0.59, -0.04),
    stick([0.08, 0.47, -0.04], [0.17, 0.53, -0.04], 0.016, 0xfff6ea), ring(0.05, 0.012, 0xfff6ea, -0.17, 0.48, -0.04, 0), C(0.11, 0.11, 0.02, MINT, -0.05, 0.47, -0.04, 18),
    ...[[0.17, 0.14], [-0.14, 0.17]].flatMap(([x, z]) => [C(0.05, 0.04, 0.06, 0xfff6ea, x, 0.4, z, 12), C(0.045, 0.045, 0.006, 0x9fd26e, x, 0.428, z, 12), C(0.08, 0.08, 0.01, MINT, x, 0.372, z, 16)]),
    B(0.03, BUTTER, 0.16, 0.38, -0.17, 1, 0.5, 1), B(0.03, PEACH, 0.2, 0.38, -0.12, 1, 0.5, 1),
  ],
  forschertisch: () => [
    soft(0.86, 0.06, 0.6, WOOD, 0, 0.72, -0.05, 0.2), ...[[-0.38, 0.2], [0.38, 0.2], [-0.38, -0.3], [0.38, -0.3]].map(([x, z]) => C(0.03, 0.025, 0.7, WOODD, x, 0.36, z, 8)),
    soft(0.3, 0.2, 0.36, WOODL, 0.24, 0.6, -0.08, 0.25),
    // Mikroskop
    soft(0.2, 0.04, 0.16, 0x6d7f91, -0.18, 0.77, -0.1, 0.3), stick([-0.18, 0.78, -0.17], [-0.18, 1.0, -0.14], 0.025, 0x8796a6), stick([-0.18, 0.98, -0.16], [-0.18, 1.08, -0.02], 0.035, 0xe9eef2),
    C(0.02, 0.02, 0.05, DARK, -0.18, 1.11, 0.0, 10, 0.5), box(0.12, 0.012, 0.1, 0xc6d4de, -0.18, 0.84, -0.04), ell(0.03, 0.01, 0.03, 0xff8fbf, -0.18, 0.85, -0.04),
    // Notizbuch und Stift
    box(0.2, 0.025, 0.26, 0x8fae6a, 0.18, 0.765, 0.05, -0.2), box(0.18, 0.006, 0.24, CREAM, 0.18, 0.78, 0.05, -0.2), stick([0.06, 0.785, 0.16], [0.24, 0.785, 0.2], 0.008, BUTTER),
    C(0.04, 0.035, 0.08, 0xcdeeff, 0.33, 0.79, -0.2, 12), B(0.02, LEAF, 0.33, 0.8, -0.2),
  ],
  muschellampe: () => [[
    C(0.16, 0.19, 0.06, 0xf3e3cf, 0, 0.03, 0, 18), stick([0, 0.06, 0], [0.03, 0.9, 0.02], 0.022, 0xd9c2a3), B(0.03, 0xf3e3cf, 0.03, 0.92, 0.02),
    ...Array.from({ length: 7 }, (_, i) => { const a = -1.05 + i * 0.35; return ell(0.07, 0.2, 0.05, i % 2 ? 0xffd4dc : 0xffc2cf, Math.sin(a) * 0.2, 1.1 + Math.cos(a) * 0.12, -0.05, 0.35, 0, -a); }),
    ...[0, 1, 2].map(i => B(0.03, 0xfff4f6, -0.08 + i * 0.08, 0.06, 0.15, 1, 0.6, 1)),
  ], [B(0.13, 0, 0.0, 1.02, 0.03, 1.1, 0.75, 0.9)]],
  badezuber: () => [
    C(0.4, 0.36, 0.48, WOOD, 0, 0.24, 0, 22), ...[0.08, 0.4].map(y => ring(0.385, 0.018, 0x8a929c, 0, y, 0)),
    ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * PI * 2; return box(0.012, 0.47, 0.012, WOODD, Math.cos(a) * 0.39, 0.24, Math.sin(a) * 0.39, -a); }),
    C(0.37, 0.37, 0.02, 0xa8dcf2, 0, 0.42, 0, 22), ring(0.39, 0.03, WOODL, 0, 0.48, 0),
    ...[[-0.1, 0.05], [0.12, -0.08], [0.02, 0.15], [-0.15, -0.12]].map(([x, z], i) => B(0.06 + (i % 2) * 0.02, WHITE, x, 0.44, z, 1, 0.45, 1)),
    B(0.06, BUTTER, 0.15, 0.47, 0.12), B(0.04, BUTTER, 0.19, 0.52, 0.15), cone(0.018, 0.04, 0xff9d4d, 0.22, 0.515, 0.17, 6, 0, 0, -H),
    box(0.3, 0.08, 0.05, WOODL, 0, 0.53, -0.32), ell(0.1, 0.04, 0.07, 0xc7e8ff, 0, 0.6, -0.32),
  ],
  wolkensofa: () => {
    const c1 = 0xf4f8ff, c2 = 0xe3ecfb, c3 = 0xd6e2f6;
    return [
      soft(1.75, 0.3, 0.72, c3, 0, 0.2, 0, 0.6),
      ...[-0.55, 0, 0.55].map((x, i) => B(0.34, i === 1 ? c1 : c2, x, 0.4, 0.06, 1.05, 0.48, 1.0)),
      ...[-0.6, -0.2, 0.2, 0.6].map((x, i) => B(0.3, i % 2 ? c1 : c2, x, 0.72, -0.24, 1, 0.95, 0.55)),
      B(0.26, c1, -0.82, 0.56, 0.02, 0.6, 0.95, 1.1), B(0.26, c1, 0.82, 0.56, 0.02, 0.6, 0.95, 1.1),
      ...[-0.45, 0.45].map(x => B(0.12, 0xffd6e4, x, 0.6, 0.08, 1, 0.9, 0.55)), B(0.07, BUTTER, 0.12, 0.98, -0.3, 1, 1, 0.5),
    ];
  },
  teddy: () => [
    B(0.19, BEAR, 0, 0.2, 0, 1, 1, 0.9), B(0.12, BEARL, 0, 0.19, 0.1, 1, 1.1, 0.6), B(0.15, BEAR, 0, 0.46, 0.02),
    B(0.065, BEARL, 0, 0.43, 0.15, 1, 0.8, 0.8), B(0.025, DARK, 0, 0.455, 0.205), B(0.018, DARK, -0.055, 0.5, 0.15), B(0.018, DARK, 0.055, 0.5, 0.15),
    B(0.06, BEAR, -0.11, 0.58, 0, 1, 1, 0.6), B(0.06, BEAR, 0.11, 0.58, 0, 1, 1, 0.6), B(0.035, BEARL, -0.11, 0.58, 0.03, 1, 1, 0.4), B(0.035, BEARL, 0.11, 0.58, 0.03, 1, 1, 0.4),
    B(0.06, BEAR, -0.17, 0.24, 0.07, 0.9, 1.5, 0.9), B(0.06, BEAR, 0.17, 0.24, 0.07, 0.9, 1.5, 0.9),
    B(0.075, BEAR, -0.1, 0.07, 0.12, 1, 0.9, 1.4), B(0.075, BEAR, 0.1, 0.07, 0.12, 1, 0.9, 1.4), B(0.045, BEARL, -0.1, 0.07, 0.22, 1, 1, 0.4), B(0.045, BEARL, 0.1, 0.07, 0.22, 1, 1, 0.4),
    B(0.022, PINK, -0.09, 0.43, 0.13, 1, 0.7, 0.5), B(0.022, PINK, 0.09, 0.43, 0.13, 1, 0.7, 0.5),
    B(0.03, ROSE, 0, 0.34, 0.13), ell(0.06, 0.04, 0.025, ROSE, -0.055, 0.34, 0.12, 0, 0, 0.3), ell(0.06, 0.04, 0.025, ROSE, 0.055, 0.34, 0.12, 0, 0, -0.3),
  ],
  katzenbett: () => {
    const cat = 0xffb36b, st = 0xf0954a;
    return [
      C(0.38, 0.3, 0.18, WOOD, 0, 0.09, 0, 22), ring(0.37, 0.05, 0xc99258, 0, 0.18, 0), ring(0.34, 0.015, WOODD, 0, 0.09, 0), C(0.32, 0.32, 0.05, PINK, 0, 0.18, 0, 22),
      ell(0.2, 0.1, 0.16, cat, -0.02, 0.27, -0.02), ell(0.06, 0.03, 0.12, st, -0.06, 0.34, -0.02, 0, 0.2), ell(0.05, 0.03, 0.11, st, 0.06, 0.33, -0.04, 0, -0.2),
      B(0.1, cat, 0.12, 0.3, 0.09, 1, 0.88, 1), B(0.045, 0xfff1e0, 0.13, 0.27, 0.17, 1.2, 0.8, 0.8), B(0.012, ROSE, 0.13, 0.29, 0.19),
      cone(0.035, 0.07, cat, 0.06, 0.4, 0.08, 6, 0, 0, 0.3), cone(0.035, 0.07, cat, 0.18, 0.39, 0.08, 6, 0, 0, -0.3),
      box(0.035, 0.008, 0.01, DARK, 0.085, 0.31, 0.18, -0.25), box(0.035, 0.008, 0.01, DARK, 0.165, 0.31, 0.18, 0.25),
      ell(0.035, 0.03, 0.16, cat, -0.12, 0.25, 0.13, 0, 1.2), B(0.035, st, -0.2, 0.25, 0.08),
    ];
  },
  buecherregal: () => {
    seed = 7;
    const cols = [ROSE, MINT, SKY, BUTTER, LILA, PEACH, 0xe57373, 0x7fb3d5, 0x9ccc65], p = [
      box(0.05, 1.78, 0.36, WOOD, -0.435, 0.89, -0.3), box(0.05, 1.78, 0.36, WOOD, 0.435, 0.89, -0.3), box(0.86, 1.78, 0.03, WOODL, 0, 0.89, -0.465),
      ...[0.05, 0.47, 0.89, 1.31].map(y => box(0.86, 0.04, 0.36, WOOD, 0, y, -0.3)), soft(0.96, 0.08, 0.42, WOOD, 0, 1.8, -0.3, 0.3),
      C(0.05, 0.04, 0.08, TERRA, 0.25, 1.37, -0.3, 12), B(0.07, LEAF, 0.25, 1.45, -0.3), B(0.04, LEAF, 0.31, 1.38, -0.22, 0.7, 1.4, 0.7),
      soft(0.2, 0.14, 0.2, PINK, -0.22, 1.4, -0.3, 0.3), ...heart(0.06, WHITE, -0.22, 1.41, -0.195, 0.01),
    ];
    for (const y of [0.07, 0.49, 0.91]) {
      for (let x = -0.4; x < 0.37;) {
        const bw = 0.05 + rnd() * 0.05, bh = 0.25 + rnd() * 0.12;
        if (x + bw > 0.41) break;
        if (rnd() < 0.08) { p.push(box(bw, bh, 0.26, cols[Math.floor(rnd() * 9)], x + 0.05, y + bh / 2 - 0.01, -0.3, 0, 0, -0.35)); x += 0.16; continue; }
        p.push(box(bw, bh, 0.27, cols[Math.floor(rnd() * 9)], x + bw / 2, y + 0.02 + bh / 2, -0.3), box(bw + 0.002, 0.02, 0.272, WHITE, x + bw / 2, y + bh * 0.7, -0.3));
        x += bw + 0.005;
      }
    }
    return p;
  },
  plattenspieler: () => [
    soft(0.75, 0.42, 0.45, WOOD, 0, 0.42, -0.15, 0.2), ...[[-0.3, 0.02], [0.3, 0.02], [-0.3, -0.32], [0.3, -0.32]].map(([x, z]) => C(0.025, 0.015, 0.22, WOODD, x, 0.11, z, 8)),
    soft(0.32, 0.3, 0.03, 0xf3dcc0, -0.17, 0.42, 0.08, 0.3), ...[[0.47, 0], [0.37, 0], [0.47, 0.1], [0.37, 0.1]].map(([y, d]) => B(0.02, 0xd9b890, -0.24 + d, y, 0.095)),
    ...[ROSE, SKY, BUTTER, MINT, LILA].map((c, i) => box(0.03, 0.26, 0.04, c, 0.07 + i * 0.05, 0.42, 0.08)),
    soft(0.56, 0.07, 0.4, CREAM, 0, 0.665, -0.15, 0.25), C(0.16, 0.16, 0.02, 0x3a3434, -0.06, 0.71, -0.15, 22), C(0.05, 0.05, 0.022, ROSE, -0.06, 0.712, -0.15, 14),
    C(0.03, 0.03, 0.04, 0xc8ccd2, 0.18, 0.72, -0.3, 10), box(0.018, 0.018, 0.24, 0xc8ccd2, 0.14, 0.74, -0.2, 0.35), B(0.025, CREAM, 0.2, 0.71, 0.0),
  ],
  aquarium: () => {
    const fr = 0x6d7f91, w = 0xa3dcef;
    return [[
      soft(0.9, 0.5, 0.52, WOOD, 0, 0.26, -0.15, 0.2), soft(0.36, 0.34, 0.03, WOODL, -0.2, 0.26, 0.12, 0.3), soft(0.36, 0.34, 0.03, WOODL, 0.2, 0.26, 0.12, 0.3),
      box(0.88, 0.04, 0.5, fr, 0, 0.53, -0.15), box(0.84, 0.46, 0.46, w, 0, 0.78, -0.15), box(0.85, 0.012, 0.47, 0xc8eef8, 0, 0.98, -0.15),
      ...[[-0.43, 0.09], [0.43, 0.09], [-0.43, -0.39], [0.43, -0.39]].map(([x, z]) => box(0.025, 0.5, 0.025, fr, x, 0.78, z)),
      box(0.88, 0.04, 0.18, fr, 0, 1.03, -0.31), box(0.88, 0.025, 0.025, fr, 0, 1.0, 0.09),
      box(0.84, 0.07, 0.02, 0xf3dfae, 0, 0.59, 0.085), B(0.035, 0xb0a8a0, -0.25, 0.63, 0.09, 1.3, 0.8, 0.5), B(0.03, 0xd9d0c6, 0.3, 0.62, 0.09, 1.3, 0.8, 0.5),
      ...[[-0.32, 0.1], [-0.27, 0.14], [0.22, 0.12], [0.28, 0.16]].map(([x, h]) => ell(0.02, h, 0.008, LEAF, x, 0.62 + h, 0.088, 0, 0, (x * 10 % 2) * 0.15)),
      ell(0.06, 0.035, 0.012, 0xff9a3c, -0.05, 0.8, 0.09), cone(0.03, 0.05, 0xff9a3c, -0.12, 0.8, 0.09, 6, 0, 0, H),
      ell(0.05, 0.03, 0.012, 0xffd23f, 0.15, 0.7, 0.09), cone(0.025, 0.04, 0xffd23f, 0.21, 0.7, 0.09, 6, 0, 0, -H),
      ell(0.045, 0.028, 0.012, ROSE, 0.05, 0.9, 0.09), cone(0.022, 0.04, ROSE, -0.01, 0.9, 0.09, 6, 0, 0, H),
      B(0.012, WHITE, -0.01, 0.86, 0.09), B(0.016, WHITE, 0.0, 0.92, 0.09), B(0.01, WHITE, 0.02, 0.95, 0.09),
    ], [box(0.7, 0.02, 0.1, 0, 0, 1.055, -0.31)]];
  },
  klavier: () => {
    const c = 0x8a5540, p = [
      soft(1.7, 1.15, 0.45, c, 0, 0.68, -0.25, 0.2), soft(1.62, 0.08, 0.32, c, 0, 0.72, 0.06, 0.25), soft(1.76, 0.06, 0.5, c, 0, 1.27, -0.25, 0.3),
      soft(1.5, 0.42, 0.04, 0x9c6550, 0, 1.0, -0.02, 0.25), box(0.42, 0.26, 0.015, WHITE, 0, 1.06, 0.01, 0, -0.15), box(0.36, 0.005, 0.016, DARK, 0, 1.1, 0.02, 0, -0.15), box(0.36, 0.005, 0.016, DARK, 0, 1.04, 0.03, 0, -0.15),
      C(0.045, 0.04, 0.66, c, -0.74, 0.33, 0.12, 10), C(0.045, 0.04, 0.66, c, 0.74, 0.33, 0.12, 10), box(0.05, 0.02, 0.1, BRASS, -0.06, 0.06, 0.0), box(0.05, 0.02, 0.1, BRASS, 0.06, 0.06, 0.0),
      cone(0.08, 0.22, WOODL, -0.55, 1.41, -0.25, 4, 0, PI / 4), C(0.005, 0.005, 0.16, DARK, -0.55, 1.44, -0.2, 4, 0, 0, 0.3),
      B(0.07, LILA, 0.5, 1.36, -0.25, 1, 1.1, 1), ...flower(ROSE, 0.5, 1.5, -0.25), ...flower(BUTTER, 0.55, 1.47, -0.22),
    ];
    for (let i = 0; i < 24; i++) {
      const x = -0.69 + i * 0.06;
      p.push(box(0.055, 0.035, 0.17, WHITE, x, 0.77, 0.12));
      if ([0, 1, 3, 4, 5].includes(i % 7) && i < 23) p.push(box(0.032, 0.03, 0.1, 0x2e2a2a, x + 0.03, 0.795, 0.08));
    }
    return p;
  },
  bild: () => [
    soft(0.74, 0.58, 0.05, 0xe8b86a, 0, 1.45, -0.465, 0.3), box(0.6, 0.44, 0.02, 0xcdeaff, 0, 1.45, -0.44),
    semi(0.24, 0x9fd49a, -0.15, 1.23, -0.428), semi(0.2, 0x86c986, 0.16, 1.23, -0.425), C(0.06, 0.06, 0.01, BUTTER, 0.18, 1.57, -0.428, 14, H),
    C(0.045, 0.045, 0.01, WHITE, -0.15, 1.55, -0.428, 12, H), C(0.035, 0.035, 0.01, WHITE, -0.1, 1.56, -0.426, 12, H), C(0.03, 0.03, 0.01, WHITE, -0.2, 1.545, -0.426, 12, H),
    box(0.06, 0.05, 0.01, WHITE, 0.08, 1.37, -0.42), cone(0.05, 0.04, 0xff8a8a, 0.08, 1.415, -0.42, 4, 0, PI / 4),
    B(0.025, ROSE, -0.22, 1.27, -0.42, 1, 1, 0.3), B(0.025, WHITE, -0.07, 1.3, -0.42, 1, 1, 0.3),
  ],
  wandregal: () => [
    soft(0.85, 0.05, 0.24, WOOD, 0, 1.3, -0.38, 0.3), box(0.04, 0.14, 0.16, WOODD, -0.3, 1.21, -0.42), box(0.04, 0.14, 0.16, WOODD, 0.3, 1.21, -0.42),
    C(0.06, 0.06, 0.14, 0xd6f0ff, -0.28, 1.395, -0.37, 12), C(0.065, 0.065, 0.03, ROSE, -0.28, 1.475, -0.37, 12), B(0.04, 0xff7b7b, -0.28, 1.37, -0.37),
    C(0.05, 0.05, 0.1, 0xe2f7ea, -0.14, 1.375, -0.35, 12), C(0.055, 0.055, 0.025, BUTTER, -0.14, 1.435, -0.35, 12),
    box(0.18, 0.04, 0.14, LILA, 0.04, 1.345, -0.38, 0.1), box(0.16, 0.035, 0.13, MINT, 0.04, 1.383, -0.38, -0.1),
    C(0.06, 0.05, 0.09, TERRA, 0.27, 1.37, -0.38, 12), B(0.06, LEAF, 0.27, 1.43, -0.38),
    ...[[0.32, 1.33, -0.3], [0.33, 1.26, -0.29], [0.31, 1.19, -0.29], [0.22, 1.3, -0.29], [0.21, 1.23, -0.28]].map(([x, y, z]) => B(0.03, DLEAF, x, y, z, 1, 1.2, 0.6)),
  ],
  wanduhr: () => [
    C(0.21, 0.21, 0.06, ROSE, 0, 1.62, -0.45, 24, H), C(0.175, 0.175, 0.02, CREAM, 0, 1.62, -0.415, 24, H),
    ...[...Array(12)].map((_, i) => box(0.02, i % 3 ? 0.02 : 0.04, 0.01, i % 3 ? 0xd9a0a0 : DARK, Math.sin(i * PI / 6) * 0.14, 1.62 + Math.cos(i * PI / 6) * 0.14, -0.403, 0, 0, -i * PI / 6)),
    box(0.018, 0.09, 0.008, DARK, 0.02, 1.65, -0.4, 0, 0, -0.5), box(0.014, 0.12, 0.008, DARK, -0.035, 1.64, -0.398, 0, 0, 1.1), B(0.018, DARK, 0, 1.62, -0.398),
    B(0.06, BRASS, -0.15, 1.82, -0.45, 1, 0.8, 0.8), B(0.06, BRASS, 0.15, 1.82, -0.45, 1, 0.8, 0.8), B(0.025, BRASS, 0, 1.85, -0.45),
    soft(0.16, 0.3, 0.05, WOOD, 0, 1.3, -0.465, 0.3), box(0.012, 0.2, 0.01, BRASS, 0, 1.3, -0.435), C(0.045, 0.045, 0.015, BRASS, 0, 1.2, -0.43, 16, H),
  ],
};

Object.assign(MAKE, FURN_X); // seltene Möbel (models-extra.js)
for (const [k, fn] of Object.entries(FURN_2)) MAKE[k] ||= fn; // 120 Möbel in Serien (models-furn2.js)
for (const [k, fn] of Object.entries(FURN_12)) MAKE[k] ||= fn; // Wintergarten (models-12.js)
for (const [k, fn] of Object.entries(FURN_14)) MAKE[k] ||= fn; // Saisonkatalog, Sträuße, Kränze (models-14.js)
for (const [k, fn] of Object.entries(FURN_15)) MAKE[k] ||= fn; // Puzzletisch, Adventskalender & Geschenke, Bilder (models-15.js)
for (const [k, fn] of Object.entries(FURN_17)) MAKE[k] ||= fn; // Türen, Raumgestalter, Wohnideen-Belohnungen (models-17.js)
for (const [k, fn] of Object.entries(FURN_18)) MAKE[k] ||= fn; // Nordlicht, Samt & Gold, kleine Deko, Persönliches (models-18.js)
for (const [k, fn] of Object.entries(FURN_25)) MAKE[k] ||= fn; // Wohnträume: zehn Serien und 100 Deko-Sachen (models-25.js)
for (const [k, fn] of Object.entries(FURN_24)) MAKE[k] ||= fn; // Inselzauber: Andenken, Tierfotos, Falter, Kristalllampen, Fernweh, Laternen (models-24.js)
for (const [k, fn] of Object.entries(FURN_28)) MAKE[k] ||= fn; // Wohnzauber: Designer-Kollektion aus dem Wohnstudio (models-28.js)
for (const [k, fn] of Object.entries(FURN_30)) MAKE[k] ||= fn; // Feuer und Ferien: vier Stücke aus der Lavaschmiede (models-29.js)
for (const [k, fn] of Object.entries(FURN_34)) MAKE[k] ||= fn; // Inselalltag: Fotos, Kunst, Mini-Skelette (models-34.js)
for (const [k, fn] of Object.entries(FURN_35)) MAKE[k] ||= fn; // Wie im Original: Museumssockel, Klangfiguren, Basteleien aus Müll (models-35.js)
for (const [k, fn] of Object.entries(FURN_36)) MAKE[k] ||= fn; // Noch näher dran: Sternzeichen-Leuchten, Feststücke, Irrgarten (models-36.js)
for (const [k, fn] of Object.entries(FURN_39)) MAKE[k] ||= fn; // Inselfieber: Meerjungfrau-Reihe, Winterschmuck, Laden (models-39.js)
for (const [k, fn] of Object.entries(FURN_41)) MAKE[k] ||= fn; // Draußen daheim: Herbst-, Frost- und Tang-Möbel (models-41.js)
for (const [k, fn] of Object.entries(FURN_43)) MAKE[k] ||= fn; // Werkstatt Blender: 48 Möbel und Deko fürs Haus (models-43.js)
for (const [k, fn] of Object.entries(FURN_31)) MAKE[k] ||= fn; // Teppichwelt: Teppiche für die älteren Serien, 50 Einzelstücke (models-31.js)
for (const [k, fn] of Object.entries(FURN_23)) MAKE[k] ||= fn; // Sternenglanz, Sammlerstücke IV/V, Levelgeschenke 32–50, Türen (models-23.js)
for (const [k, fn] of Object.entries(FURN_22)) MAKE[k] ||= fn; // Türen zu Atelier, Musikzimmer, Wellness-Oase, Sternwarte (models-22.js)
for (const [k, fn] of Object.entries(FURN_21)) MAKE[k] ||= fn; // Kirschblüte, Sammlerstücke, Levelgeschenke (models-21.js)
const cache = new Map();
function built(k, fn) {
  if (!cache.has(k)) {
    const r = fn(), [p, gl] = Array.isArray(r[0]) ? r : [r, []];
    cache.set(k, [merge(p), gl.length ? merge(gl) : null]);
  }
  return cache.get(k);
}
function instance([geo, glow], shadow) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, MAT);
  m.castShadow = shadow;
  m.receiveShadow = true;
  g.add(m);
  if (glow) g.add(new THREE.Mesh(glow, GLOW));
  return g;
}

export function makeFurniture(id) {
  const tier = FURNITURE[id]?.model39; // Inselleben 39, Sammlermodell: das Tier doppelt so groß auf einem kleinen Sockel (zwei vorhandene Modelle, kein eigenes)
  if (tier) {
    const g = new THREE.Group(), base = makeFurniture('mus_sockel'), m = itemModel(tier);
    base.scale.set(0.62, 0.32, 0.62); g.add(base);
    if (m) { m.scale.setScalar(1.9); m.position.y = 0.2; g.add(m); }
    return g;
  }
  return instance(built('f' + id, MAKE[id] || (() => [box(0.5, 0.5, 0.5, 0xff00ff, 0, 0.25, 0)])), !FURNITURE[id]?.rug);
}

// ---------- Raum ----------
// Innenfläche x ∈ [-w/2, w/2], z ∈ [-d/2, d/2], Boden y = 0. Kachel (i, j) mit i = 0..w-1 von West nach Ost und
// j = 0..d-1 von der Rückwand (Nord) nach Süden hat ihre Mitte bei x = i - (w-1)/2, z = j - (d-1)/2.
// Ein Möbel mit Grundfläche fw×fd, dessen Nordwest-Kachel (i, j) ist, steht bei x = i + (fw-w)/2, z = j + (fd-d)/2.
export const ROOM_H = 2.4;
const T = 0.2, V0 = 0.14, TRIM = 0xc98d55, BASE = 0xfff8ee, CURTAIN = 0xffc9d6;

function floorParts(p, gl, w, d, [, , base, pat, acc]) {
  const hw = w / 2, hd = d / 2, cells = (s, fn) => { for (let i = 0; i < w / s; i++) for (let j = 0; j < d / s; j++) fn(-hw + (i + 0.5) * s, -hd + (j + 0.5) * s, i, j); };
  p.push(box(w, 0.1, d, pat === 'tiles' ? acc : shade(base, -0.12), 0, -0.06, 0));
  switch (pat) {
    case 'planks':
      for (let z = -hd + 0.125; z < hd; z += 0.25) {
        for (let x = -hw - rnd() * 1.2; x < hw;) {
          const len = 0.9 + rnd() * 0.9, a = Math.max(x, -hw), b = Math.min(x + len, hw);
          if (b - a > 0.05) p.push(box(b - a - 0.012, 0.06, 0.235, shade(base, (rnd() - 0.5) * 0.07), (a + b) / 2, -0.03, z));
          x += len;
        }
      }
      break;
    case 'checker': cells(0.5, (x, z, i, j) => p.push(box(0.49, 0.06, 0.49, (i + j) % 2 ? acc : base, x, -0.03, z))); break;
    case 'carpet':
      p.push(box(w, 0.06, d, base, 0, -0.03, 0));
      cells(0.5, (x, z) => p.push(box(0.08, 0.004, 0.08, acc, x, 0.002, z, PI / 4)));
      break;
    case 'stones': cells(0.5, (x, z) => p.push(C(0.225 + rnd() * 0.03, 0.235, 0.06, shade(base, (rnd() - 0.5) * 0.1), x + (rnd() - 0.5) * 0.04, -0.03, z + (rnd() - 0.5) * 0.04, 7, 0, rnd() * PI))); break;
    case 'moss':
      p.push(box(w, 0.06, d, base, 0, -0.03, 0));
      cells(0.5, (x, z) => {
        x += (rnd() - 0.5) * 0.3; z += (rnd() - 0.5) * 0.3;
        const k = rnd();
        if (k < 0.3) p.push(C(0.14, 0.16, 0.006, acc, x, 0.003, z, 9));
        else if (k < 0.75) p.push(cone(0.035, 0.07, shade(acc, (rnd() - 0.5) * 0.15), x, 0.035, z, 5), cone(0.03, 0.06, shade(base, 0.05), x + 0.05, 0.03, z + 0.03, 5));
        else if (k < 0.85) p.push(B(0.025, [WHITE, PINK, BUTTER][Math.floor(rnd() * 3)], x, 0.02, z, 1, 0.6, 1));
      });
      break;
    case 'parquet':
      cells(0.5, (x, z, i, j) => {
        for (const o of [-0.125, 0.125]) {
          const c = shade(rnd() < 0.5 ? base : acc, (rnd() - 0.5) * 0.04);
          p.push((i + j) % 2 ? box(0.49, 0.06, 0.24, c, x, -0.03, z + o) : box(0.24, 0.06, 0.49, c, x + o, -0.03, z));
        }
      });
      break;
    case 'tiles':
      cells(0.5, (x, z) => p.push(box(0.47, 0.06, 0.47, shade(base, (rnd() - 0.5) * 0.08), x, -0.03, z), box(0.11, 0.004, 0.11, acc, x, 0.002, z, PI / 4)));
      break;
    case 'herring': // Fischgrät-Parkett: Holzfelder mit schrägen Fugen im Zickzack (Farbenladen, Inselleben 22); keine Lücken, sonst schattet es schwarz
      cells(0.5, (x, z, i) => {
        p.push(box(0.5, 0.06, 0.5, shade(base, (rnd() - 0.5) * 0.06), x, -0.03, z));
        for (const o of [-0.17, 0, 0.17]) p.push(box(0.46, 0.004, 0.014, acc, x, 0.002, z + o, (i % 2 ? 1 : -1) * PI / 4));
      });
      break;
    case 'mosaic': // Mosaik: kleine Steinchen in Grund- und Musterfarbe, Weiß und Rosa (Farbenladen, Inselleben 23)
      cells(0.25, (x, z) => p.push(box(0.25, 0.06, 0.25, shade([base, acc, '#ffffff', '#ffc9d4'][Math.floor(rnd() * 4)], (rnd() - 0.5) * 0.06), x, -0.03, z), box(0.25, 0.004, 0.01, shade(base, -0.15), x, 0.002, z - 0.125)));
      break;
    case 'marble': // Marmor: große Platten mit feinen Adern und hellen Fugen
      cells(1, (x, z) => {
        p.push(box(1, 0.06, 1, shade(base, (rnd() - 0.5) * 0.03), x, -0.03, z), box(1, 0.004, 0.014, shade(base, -0.08), x, 0.002, z - 0.5), box(0.014, 0.004, 1, shade(base, -0.08), x - 0.5, 0.002, z));
        for (let q = 0; q < 2; q++) p.push(box(0.4 + rnd() * 0.35, 0.004, 0.012, acc, x + (rnd() - 0.5) * 0.3, 0.003, z + (rnd() - 0.5) * 0.6, rnd() * PI));
      });
      break;
  }
}

function wallParts(p, gl, w, d, defs) { // defs: Rückwand, linke, rechte Wand
  const hw = w / 2, hd = d / 2;
  // k: 0 = Rückwand (Nord), 1 = West, 2 = Ost; u = Position entlang der Wand, v = Höhe, dz = Abstand von der Wand
  const put = (k, u, v, sw, sh, c, dz = 0.02, rot = 0, list = p) => list.push(
    k === 0 ? box(sw, sh, dz, c, u, v, -hd + dz / 2, 0, 0, rot) : box(dz, sh, sw, c, k === 1 ? -hw + dz / 2 : hw - dz / 2, v, u, 0, rot));
  const disc = (k, u, v, r, c, dz = 0.02, list = p) => list.push(
    place(new THREE.CircleGeometry(r, 10), c, k === 0 ? u : k === 1 ? -hw + dz : hw - dz, v, k === 0 ? -hd + dz : u, 0, k === 0 ? 0 : k === 1 ? H : -H));
  const span = (k, a, b, v, sh, c, dz) => { const L = (k ? d : w) / 2; a = Math.max(a, -L); b = Math.min(b, L); if (b - a > 0.04) put(k, (a + b) / 2, v, b - a, sh, c, dz); };
  for (const k of [0, 1, 2]) {
    const L = k ? d : w, [, , base, pat, acc] = defs[k];
    switch (pat) {
      case 'hstripes': for (let v = V0 + 0.2; v < ROOM_H - 0.08; v += 0.34) put(k, 0, v, L, 0.15, acc); break;
      case 'dots':
        for (let j = 0, v = V0 + 0.22; v < ROOM_H - 0.1; j++, v += 0.3)
          for (let u = -L / 2 + 0.2 + (j % 2) * 0.17; u < L / 2 - 0.08; u += 0.34) disc(k, u, v, 0.055, acc);
        break;
      case 'diamonds':
        for (let j = 0, v = V0 + 0.25; v < ROOM_H - 0.14; j++, v += 0.3)
          for (let u = -L / 2 + 0.22 + (j % 2) * 0.2; u < L / 2 - 0.14; u += 0.4) put(k, u, v, 0.2, 0.2, acc, 0.02, PI / 4);
        break;
      case 'stripes': for (let u = -L / 2 + 0.16; u < L / 2 - 0.05; u += 0.34) put(k, u, (V0 + ROOM_H) / 2, 0.15, ROOM_H - V0, acc); break;
      case 'boards': for (let u = -L / 2; u < L / 2 - 0.02; u += 0.25) span(k, u + 0.006, u + 0.244, (V0 + ROOM_H) / 2, ROOM_H - V0, shade(rnd() < 0.5 ? base : acc, (rnd() - 0.5) * 0.06)); break;
      case 'bricks':
        for (let r = 0, v = V0 + 0.01; v < ROOM_H - 0.1; r++, v += 0.17)
          for (let u = -L / 2 - (r % 2) * 0.19; u < L / 2; u += 0.38) span(k, u + 0.015, u + 0.365, v + 0.075, 0.14, shade(acc, (rnd() - 0.5) * 0.08));
        break;
      case 'checker':
        for (let i = 0; i * 0.3 < L; i++) for (let j = 0; V0 + j * 0.3 < ROOM_H - 0.05; j++) if ((i + j) % 2) span(k, -L / 2 + i * 0.3, -L / 2 + i * 0.3 + 0.3, V0 + j * 0.3 + 0.15, 0.3, acc);
        break;
      case 'flowers':
        for (let j = 0, v = V0 + 0.3; v < ROOM_H - 0.1; j++, v += 0.42)
          for (let u = -L / 2 + 0.25 + (j % 2) * 0.27; u < L / 2 - 0.12; u += 0.54) {
            for (let q = 0; q < 5; q++) disc(k, u + Math.sin(q * 1.257) * 0.055, v + Math.cos(q * 1.257) * 0.055, 0.042, (j + Math.round(u * 2)) % 3 ? acc : WHITE);
            disc(k, u, v, 0.032, BUTTER, 0.03);
          }
        break;
      case 'stars':
        for (let i = 0; i < L * 9; i++) {
          const u = (rnd() - 0.5) * (L - 0.1), v = V0 + 0.2 + rnd() * (ROOM_H - V0 - 0.3), s = 0.03 + rnd() * 0.04;
          put(k, u, v, s, s, 0, 0.02, PI / 4, gl);
          if (rnd() < 0.2) { put(k, u, v, 0.012, s * 3.5, 0, 0.022, 0, gl); put(k, u, v, s * 3.5, 0.012, 0, 0.022, 0, gl); }
        }
        if (k === 0) { disc(0, -L / 2 + 0.8, 1.95, 0.2, 0, 0.02, gl); disc(0, -L / 2 + 0.89, 2.0, 0.18, base, 0.03); }
        break;
      case 'peonies': // Pfingstrosen-Tapete: große rosa Blüten mit Blättern auf zartem Rosa
        for (let j = 0, v = V0 + 0.42; v < ROOM_H - 0.15; j++, v += 0.62)
          for (let u = -L / 2 + 0.35 + (j % 2) * 0.4; u < L / 2 - 0.2; u += 0.8) {
            for (const [r, n, c] of [[0.13, 8, shade(acc, -0.06)], [0.085, 6, acc], [0.045, 5, shade(acc, 0.08)]]) for (let q = 0; q < n; q++) disc(k, u + Math.cos(q / n * 6.283 + r * 9) * r, v + Math.sin(q / n * 6.283 + r * 9) * r, r * 0.62, c, 0.02 + (0.14 - r) * 0.12);
            disc(k, u, v, 0.035, 0xffe6a0, 0.04);
            disc(k, u - 0.16, v - 0.12, 0.05, 0x8fcf7a, 0.015); disc(k, u + 0.15, v - 0.13, 0.045, 0x7cc06a, 0.015);
          }
        break;
      case 'sakura': // Kirschblüten-Tapete: Zweige mit Blüten im Versatz (Farbenladen, Inselleben 22)
        for (let j = 0, v = V0 + 0.5; v < ROOM_H - 0.25; j++, v += 0.72)
          for (let u = -L / 2 + 0.45 + (j % 2) * 0.45; u < L / 2 - 0.35; u += 0.9) {
            put(k, u, v, 0.5, 0.022, 0x8a5a48, 0.015, 0.45); put(k, u + 0.14, v + 0.1, 0.24, 0.018, 0x8a5a48, 0.015, -0.4);
            for (const [du, dv, r] of [[-0.18, -0.1, 0.05], [0.05, 0.06, 0.06], [0.22, 0.14, 0.045], [0.17, -0.02, 0.035]]) {
              for (let q = 0; q < 5; q++) disc(k, u + du + Math.cos(q * 1.257) * r * 0.9, v + dv + Math.sin(q * 1.257) * r * 0.9, r * 0.62, acc);
              disc(k, u + du, v + dv, r * 0.35, 0xffe6a0, 0.03);
            }
          }
        break;
      case 'damask': // Damast: Medaillons im Versatz
        for (let j = 0, v = V0 + 0.45; v < ROOM_H - 0.2; j++, v += 0.62)
          for (let u = -L / 2 + 0.32 + (j % 2) * 0.32; u < L / 2 - 0.25; u += 0.64) {
            put(k, u, v, 0.2, 0.2, acc, 0.02, PI / 4); put(k, u, v, 0.1, 0.1, base, 0.025, PI / 4);
            for (const [du, dv] of [[0, 0.2], [0, -0.2], [0.2, 0], [-0.2, 0]]) disc(k, u + du, v + dv, 0.045, acc);
            put(k, u, v + 0.28, 0.025, 0.1, acc); put(k, u, v - 0.28, 0.025, 0.1, acc);
          }
        break;
      case 'scallop': // Meerjungfrau-Schuppen: Bögen in Reihen, jede Reihe etwas versetzt
        for (let j = 0, v = ROOM_H - 0.22; v > V0 + 0.1; j++, v -= 0.2)
          for (let u = -L / 2 + 0.2 + (j % 2) * 0.19; u < L / 2 - 0.18; u += 0.38) { disc(k, u, v, 0.18, acc, 0.02 + j * 0.0005); disc(k, u, v + 0.03, 0.13, j % 3 ? base : shade(acc, 0.12), 0.0205 + j * 0.0005); }
        break;
      case 'ivy': // Efeu-Ranken: geschwungene Ranken von oben mit Blättern (Farbenladen, Inselleben 23)
        for (let u = -L / 2 + 0.35; u < L / 2 - 0.2; u += 0.7)
          for (let v = ROOM_H - 0.1, q = 0; v > V0 + 0.3; v -= 0.18, q++) {
            const w = u + Math.sin(q * 0.9 + u) * 0.08;
            put(k, w, v, 0.018, 0.2, shade(acc, -0.15), 0.015, Math.cos(q * 0.9) * 0.4);
            if (q % 2) disc(k, w + (q % 4 === 1 ? 0.07 : -0.07), v, 0.045, q % 3 ? acc : shade(acc, 0.12));
          }
        break;
      case 'gilded': // Goldstuck: helle Felder mit goldenen Rahmen und Rosetten
        for (let u = -L / 2 + 0.6; u < L / 2 - 0.4; u += 1.2) {
          for (const [v0, v1] of [[V0 + 0.15, V0 + 0.85], [V0 + 1.05, ROOM_H - 0.2]]) {
            put(k, u, v0, 0.9, 0.035, acc); put(k, u, v1, 0.9, 0.035, acc);
            put(k, u - 0.45, (v0 + v1) / 2, 0.035, v1 - v0, acc); put(k, u + 0.45, (v0 + v1) / 2, 0.035, v1 - v0, acc);
          }
          disc(k, u, V0 + 1.05 + (ROOM_H - V0 - 1.25) / 2, 0.09, acc); disc(k, u, V0 + 1.05 + (ROOM_H - V0 - 1.25) / 2, 0.05, base, 0.025);
        }
        break;
      case 'hearts': // Herzchen-Tapete: zarte Streifen und kleine Herzen im Versatz
        for (let u = -L / 2 + 0.2; u < L / 2 - 0.05; u += 0.4) put(k, u, (V0 + ROOM_H) / 2, 0.05, ROOM_H - V0, shade(base, -0.03));
        for (let j = 0, v = V0 + 0.3; v < ROOM_H - 0.1; j++, v += 0.36)
          for (let u = -L / 2 + 0.2 + (j % 2) * 0.2; u < L / 2 - 0.1; u += 0.4) {
            const c = (j + Math.round(u * 5)) % 3 ? acc : shade(acc, -0.1);
            disc(k, u - 0.028, v + 0.018, 0.04, c); disc(k, u + 0.028, v + 0.018, 0.04, c); put(k, u, v - 0.012, 0.058, 0.058, c, 0.021, PI / 4);
          }
        break;
      case 'clouds': // Zuckerwolken: weiße Wolken und kleine Sterne auf Himmelblau
        for (let j = 0, v = V0 + 0.45; v < ROOM_H - 0.2; j++, v += 0.7)
          for (let u = -L / 2 + 0.4 + (j % 2) * 0.45; u < L / 2 - 0.2; u += 0.9)
            for (const [du, dv, r] of [[0, 0, 0.13], [-0.13, -0.03, 0.09], [0.13, -0.03, 0.1], [0.06, 0.07, 0.08]]) disc(k, u + du, v + dv, r, acc);
        for (let i = 0; i < L * 4; i++) { const u = (rnd() - 0.5) * (L - 0.1), v = V0 + 0.2 + rnd() * (ROOM_H - V0 - 0.3); put(k, u, v, 0.04, 0.04, 0xffe39a, 0.02, PI / 4); }
        break;
      case 'wainscot':
        put(k, 0, 0.52, L, 0.76, acc, 0.025);
        put(k, 0, 0.92, L, 0.06, acc, 0.06);
        for (let u = -L / 2 + 0.35; u < L / 2 - 0.2; u += 0.6) put(k, u, 0.53, 0.44, 0.52, shade(acc, -0.07), 0.035);
        break;
    }
  }
}

function window_(p, gl, u, hd, flowers, cur = CURTAIN) { // cur: Vorhangfarbe, null = ohne Vorhang
  const z = -hd;
  p.push(box(1.16, 0.68, 0.04, WHITE, u, 1.31, z + 0.02), C(0.58, 0.58, 0.04, WHITE, u, 1.65, z + 0.02, 24, H));
  gl.push(box(1.0, 0.6, 0.02, 0, u, 1.35, z + 0.05), C(0.5, 0.5, 0.02, 0, u, 1.65, z + 0.05, 24, H));
  p.push(box(0.05, 1.1, 0.03, WHITE, u, 1.6, z + 0.07), box(1.0, 0.05, 0.03, WHITE, u, 1.65, z + 0.07), box(0.5, 0.04, 0.03, WHITE, u, 1.35, z + 0.07));
  p.push(soft(1.3, 0.07, 0.18, WHITE, u, 0.97, z + 0.09, 0.3));
  drapes(p, u, z, 0.68, 2.24, 1.5, 1.32, cur);
  if (flowers) p.push(C(0.07, 0.055, 0.1, TERRA, u + 0.35, 1.06, z + 0.09, 12), B(0.07, LEAF, u + 0.35, 1.15, z + 0.09), B(0.025, ROSE, u + 0.38, 1.2, z + 0.13), B(0.025, BUTTER, u + 0.31, 1.18, z + 0.14));
}
// Vorhänge: zwei Schals (Mitte bei y, Länge len) im Abstand half und ein Volant auf Höhe top
function drapes(p, u, z, half, top, y, len, cur) {
  if (cur === null) return;
  for (const s of [-1, 1]) p.push(soft(0.24, len, 0.07, cur, u + s * half, y, z + 0.1, 0.45), B(0.04, ROSE, u + s * (half - 0.02), y - len * 0.21, z + 0.15));
  p.push(soft(half * 2 + 0.26, 0.16, 0.09, cur, u, top, z + 0.11, 0.5));
  for (let i = 0; i < 5; i++) p.push(B(0.035, WHITE, u - half + 0.04 + i * (half * 2 - 0.08) / 4, top - 0.09, z + 0.15, 1, 0.7, 0.6));
}
// Weitere Fensterformen (Inselleben 18)
function window2(p, gl, u, hd, style, cur) {
  const z = -hd;
  if (style === 'rund') { // Bullauge
    p.push(C(0.52, 0.52, 0.05, WHITE, u, 1.5, z + 0.025, 28, H), box(0.04, 0.86, 0.03, WHITE, u, 1.5, z + 0.07), box(0.86, 0.04, 0.03, WHITE, u, 1.5, z + 0.07));
    gl.push(C(0.44, 0.44, 0.03, 0, u, 1.5, z + 0.05, 28, H));
    if (cur !== null) { p.push(soft(1.36, 0.16, 0.09, cur, u, 2.18, z + 0.11, 0.5)); for (const s of [-1, 1]) p.push(soft(0.2, 0.5, 0.07, cur, u + s * 0.62, 1.92, z + 0.1, 0.5), B(0.04, ROSE, u + s * 0.6, 1.7, z + 0.15)); }
  } else if (style === 'bogen') { // schmales, hohes Rundbogenfenster
    p.push(box(0.84, 1.06, 0.04, WHITE, u, 1.23, z + 0.02), C(0.42, 0.42, 0.04, WHITE, u, 1.76, z + 0.02, 24, H), box(0.04, 1.4, 0.03, WHITE, u, 1.4, z + 0.07), box(0.7, 0.04, 0.03, WHITE, u, 1.76, z + 0.07), box(0.7, 0.04, 0.03, WHITE, u, 1.25, z + 0.07));
    gl.push(box(0.7, 1.0, 0.02, 0, u, 1.26, z + 0.05), C(0.35, 0.35, 0.02, 0, u, 1.76, z + 0.05, 24, H));
    p.push(soft(0.98, 0.07, 0.18, WHITE, u, 0.7, z + 0.09, 0.3));
    drapes(p, u, z, 0.56, 2.25, 1.32, 1.72, cur);
  } else if (style === 'gitter') { // quadratisch mit Rautengitter
    p.push(box(1.14, 1.14, 0.04, WHITE, u, 1.5, z + 0.02), soft(1.28, 0.07, 0.18, WHITE, u, 0.92, z + 0.09, 0.3));
    gl.push(box(1.0, 1.0, 0.02, 0, u, 1.5, z + 0.05));
    for (const o of [-0.5, 0, 0.5]) for (const s of [-1, 1]) p.push(box(0.03, (1 - Math.abs(o)) * 1.41, 0.02, WHITE, u + o / 2, 1.5 + s * o / 2, z + 0.07, 0, 0, s * PI / 4)); // Diagonalen durch (o, 0), auf das Quadrat gekürzt
    drapes(p, u, z, 0.7, 2.24, 1.5, 1.32, cur);
  } else if (style === 'gross') { // Panoramafenster
    p.push(box(1.9, 1.06, 0.04, WHITE, u, 1.5, z + 0.02), soft(2.04, 0.07, 0.18, WHITE, u, 0.95, z + 0.09, 0.3), ...[-0.45, 0.45].map(o => box(0.04, 0.94, 0.03, WHITE, u + o, 1.5, z + 0.07)));
    gl.push(box(1.78, 0.94, 0.02, 0, u, 1.5, z + 0.05));
    drapes(p, u, z, 1.06, 2.2, 1.5, 1.3, cur);
  }
}
// alle Fenster eines Zimmers: an der Rückwand zwei (schmale Zimmer: eins)
function windows(p, gl, w, d, style, cur) {
  if (style === 'keins') return;
  (w >= 6 ? [-w / 4, w / 4] : [0]).forEach((u, i) => (style ? window2(p, gl, u, d / 2, style, cur) : window_(p, gl, u, d / 2, i === 0, cur)));
}
const curtainOf = id => { const c = CURTAINS.find(x => x[0] === (id || '')) || CURTAINS[0]; return c[2] === null ? null : parseInt(c[2], 16); };

function buildRoom(w, d, wallIds, floorId, textured = false, win = '', cur = '') {
  const defs = wallIds.map(id => styleDef('wall', id) || WALLS[0]), Wd = defs[0], Fl = styleDef('floor', floorId) || FLOORS[0]; // Katalog oder eigenes Muster (Inselleben 17), je Wand eines (18)
  const p = [], gl = [], hw = w / 2, hd = d / 2, wh = ROOM_H + 0.1, wy = ROOM_H / 2 - 0.05, base = Wd[2];
  seed = 1234;
  if (textured) p.push(box(w, 0.1, d, shade(Fl[2], -0.12), 0, -0.06, 0)); // Muster kommt als Textur aus Blender
  else floorParts(p, gl, w, d, Fl);
  // Wände: Rückwand und Seitenwände in voller Höhe, vorne nur ein niedriges Mäuerchen mit Türöffnung
  p.push(box(w + 2 * T, wh, T, base, 0, wy, -hd - T / 2));
  for (const s of [-1, 1]) {
    p.push(box(T, wh, d + 2 * T, defs[s < 0 ? 1 : 2][2], s * (hw + T / 2), wy, 0));
    p.push(box(T + 0.04, 0.07, d + 2 * T + 0.04, TRIM, s * (hw + T / 2), ROOM_H + 0.035, 0), box(T + 0.04, wh, 0.04, TRIM, s * (hw + T / 2), wy, hd + T + 0.02));
    const a = s * 0.65, b = s * hw;
    p.push(box(Math.abs(b - a), 0.5, T, base, (a + b) / 2, 0.2, hd + T / 2), box(Math.abs(b - a) + 0.04, 0.06, T + 0.04, TRIM, (a + b) / 2, 0.48, hd + T / 2));
    p.push(box(0.04, 0.5, T + 0.04, TRIM, a, 0.2, hd + T / 2), box(0.05, 0.14, d, BASE, s * (hw - 0.025), 0.07, 0));
  }
  p.push(box(w + 2 * T + 0.04, 0.07, T + 0.04, TRIM, 0, ROOM_H + 0.035, -hd - T / 2), box(w, 0.14, 0.05, BASE, 0, 0.07, -hd + 0.025));
  // Türschwelle und Fußmatte
  p.push(box(1.3, 0.1, T, TRIM, 0, -0.04, hd + T / 2), soft(1.0, 0.03, 0.46, 0xc98d55, 0, 0.025, hd + T / 2, 0.2), soft(0.84, 0.032, 0.32, 0xe8b27a, 0, 0.027, hd + T / 2, 0.2), ...flatHeart(0.25, ROSE, 0.04, 0.012).map(q => (q.g.translate(0, 0, hd + T / 2), q)));
  if (textured) return [p, gl]; // Tapete und Fenster kommen aus Blender
  wallParts(p, gl, w, d, defs);
  windows(p, gl, w, d, win, curtainOf(cur));
  return [p, gl];
}

// opt (Inselleben 18): west/east = eigene Tapete der linken/rechten Wand, win = Fensterform, cur = Vorhangfarbe
export function makeRoom(w, d, wallId, floorId, opt = {}) {
  const ids = [wallId, opt.west || wallId, opt.east || wallId], win = opt.win || '', cur = opt.cur || '';
  const fl = tex('floor_' + floorId, w / 2, d / 2);
  if (!fl || ids.some(id => !tex('wall_' + id))) return instance(built(['room', w, d, ids, floorId, win, cur].join(), () => buildRoom(w, d, ids, floorId, false, win, cur)), false);
  // Raum-Hülle (Wände, Leisten, Schwelle) + Boden und Tapete als Blender-Texturen (2×2 Felder bzw. 2 breit × Raumhöhe)
  const g = instance(built(['roomshell', w, d, ids, floorId].join(), () => buildRoom(w, d, ids, floorId, true)), false), hw = w / 2, hd = d / 2;
  const floor = new THREE.Mesh(flat(w, d, 1), new THREE.MeshLambertMaterial({ map: fl }));
  floor.rotation.x = -PI / 2; floor.position.y = 0.002; floor.receiveShadow = true;
  g.add(floor);
  const wall = (L, x, z, ry, id) => {
    const t = tex('wall_' + id, L / 2, 1), m = new THREE.Mesh(new THREE.PlaneGeometry(L, ROOM_H, Math.ceil(L), 1), new THREE.MeshLambertMaterial({ map: t }));
    m.position.set(x, ROOM_H / 2, z); m.rotation.y = ry; m.receiveShadow = true;
    g.add(m);
  };
  wall(w, 0, -hd + 0.004, 0, ids[0]); wall(d, -hw + 0.004, 0, H, ids[1]); wall(d, hw - 0.004, 0, -H, ids[2]);
  if (win || cur) { // andere Fensterform oder Vorhangfarbe: aus dem Code statt aus Blender
    if (win !== 'keins') g.add(instance(built(['win', w, d, win, cur].join(), () => { const p = [], gl = []; windows(p, gl, w, d, win, curtainOf(cur)); return [p, gl]; }), false));
    return g;
  }
  (w >= 6 ? [-w / 4, w / 4] : [0]).forEach((u, i) => {
    for (const n of i === 0 ? ['room_window_f', 'room_window_f__glow'] : ['room_window', 'room_window__glow']) {
      const m = model(n);
      if (m) { m.position.set(u, 0, -hd); g.add(m); }
    }
  });
  return g;
}

// Für den Blender-Export (tools/dump-shapes.mjs): Fenster mit Vorhängen (an der Wand bei z = 0)
export const __room = { window: flowers => { const p = [], gl = []; window_(p, gl, 0, 0, flowers); return [p, gl]; } };
