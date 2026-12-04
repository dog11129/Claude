// Modelle für Inselleben 23 „Gipfelglück“ (Level 31–50): Serie Sternenglanz (Möbelhaus Stufe IV/V), Sammlerstücke von
// Elster Elli, Levelgeschenke 32–50, Türen zu Heimkino und Ballsaal, Gartenschmuck Stufe IV/V und drei Fundstücke.
// Format wie models-18.js (Platzhalter aus Grundformen, bis der nächste Blender-Lauf sie nachbaut – siehe ART.md).
// Zweites Feld einer Liste = leuchtende Teile.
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
function soft(w, h, d, c, x = 0, y = 0, z = 0, e = 0.3, ry = 0) {
  const g = new THREE.SphereGeometry(1, 12, 8), a = g.attributes.position.array;
  for (let i = 0; i < a.length; i++) a[i] = Math.sign(a[i]) * Math.abs(a[i]) ** e;
  g.userData.soft = e; // für den Blender-Nachbau
  g.scale(w / 2, h / 2, d / 2);
  return put(g, c, x, y, z, 0, ry);
}
const ring = (n, r, fn, off = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + off; return fn(Math.cos(a) * r, Math.sin(a) * r, i, a); }).flat();
const legs = (x, z, h, c, r = 0.03) => [[-x, -z], [x, -z], [-x, z], [x, z]].map(([i, j]) => C(r, r * 0.75, h, c, i, h / 2, j, 8));
const NAVY = 0x2f3a6e, NAVYL = 0x47569a, GOLD = 0xe0b862, GOLDL = 0xf2d68a, CREAM = 0xfff3e0, WHITE = 0xffffff, SILVER = 0xd5d9e0, GLOWY = 0xfff0a8, MOON = 0xfff3b0,
  PINK = 0xffc4d6, ROSE = 0xff8fab, RED = 0xe8404a, LILA = 0xb39cff, SKY = 0x9ad8f0, LEAF = 0x6cc06a, DLEAF = 0x4f9a52, WOOD = 0xc99260, WOODD = 0x8f603c, STONE = 0xd8d2c8,
  STONED = 0xb8b0a4, GLASS = 0xd8f0fa, DARK = 0x3a3440, CRYST = 0xbfe8ff, FIRE = 0xff8a3d, VELVET = 0x8a2f4a;
const RAIN = [0xe8404a, 0xff8a3d, 0xffd23f, 0x8fd694, 0x6cc4ff, 0xb39cff];
// kleiner Stern: fünf Zacken um eine Mitte (face 'z' = nach vorn)
const star = (x, y, z, r, c = GOLD) => [B(r * 0.45, c, x, y, z, 1, 1, 0.5, 8, 6), ...ring(5, r * 0.55, (a, b) => [K(r * 0.28, r * 0.7, c, x + a, y + b, z, 4, 0, 0, Math.atan2(b, a) - H)], H)];
let seed = 23;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

export const FURN_23 = {
  // ---------- ✨ Serie Sternenglanz ----------
  stern_sofa: () => [...legs(0.86, 0.32, 0.14, GOLD, 0.03), X(1.9, 0.12, 0.82, NAVY, 0, 0.2, 0), soft(1.8, 0.24, 0.76, NAVYL, 0, 0.36, 0.03, 0.4), soft(1.86, 0.6, 0.22, NAVY, 0, 0.7, -0.32, 0.45),
    ...[-0.92, 0.92].map(x => soft(0.18, 0.44, 0.8, NAVY, x, 0.46, 0, 0.5)), X(1.9, 0.04, 0.24, GOLD, 0, 1.0, -0.32), ...[-0.5, 0.5].map(x => soft(0.4, 0.34, 0.12, CREAM, x, 0.64, -0.16, 0.4)), ...star(-0.5, 0.64, -0.09, 0.08), ...star(0.5, 0.64, -0.09, 0.08)],
  stern_tisch: () => [C(0.2, 0.24, 0.04, GOLD, 0, 0.02, 0, 18), C(0.04, 0.05, 0.66, GOLD, 0, 0.36, 0, 8), C(0.44, 0.44, 0.05, NAVY, 0, 0.71, 0, 26), T(0.43, 0.014, GOLD, 0, 0.735, 0),
    ...ring(5, 0.25, (x, z) => B(0.02, GOLDL, x, 0.738, z, 1, 0.3, 1, 6, 4))],
  stern_lampe: () => [[C(0.16, 0.19, 0.05, GOLD, 0, 0.025, 0, 16), C(0.018, 0.018, 1.25, GOLD, 0, 0.66, 0, 6), C(0.16, 0.24, 0.3, NAVY, 0, 1.38, 0, 16), T(0.24, 0.012, GOLD, 0, 1.23, 0)], [...star(0, 1.62, 0, 0.12, GLOWY), B(0.07, GLOWY, 0, 1.32, 0)]],
  stern_teppich: () => [X(1.9, 0.02, 1.9, NAVY, 0, 0.01, 0), ...[[0, 0.92, 1.9, 0.06], [0, -0.92, 1.9, 0.06], [0.92, 0, 0.06, 1.9], [-0.92, 0, 0.06, 1.9]].map(([x, z, w, d]) => X(w, 0.024, d, GOLD, x, 0.012, z)),
    ...(() => { seed = 5; return Array.from({ length: 16 }, () => B(0.03 + rnd() * 0.03, rnd() < 0.3 ? GOLD : CREAM, (rnd() - 0.5) * 1.6, 0.026, (rnd() - 0.5) * 1.6, 1, 0.3, 1, 6, 4)); })(), B(0.22, MOON, 0.3, 0.026, -0.3, 1, 0.1, 1, 14, 6), B(0.2, NAVY, 0.4, 0.03, -0.36, 1, 0.1, 1, 14, 6)],
  stern_bett: () => [[X(1.9, 0.22, 1.9, NAVY, 0, 0.24, 0), soft(1.82, 0.24, 1.82, CREAM, 0, 0.44, 0.02, 0.35), soft(1.86, 0.14, 1.2, NAVYL, 0, 0.55, 0.34, 0.35), ...[-0.42, 0.42].map(x => soft(0.6, 0.16, 0.34, WHITE, x, 0.62, -0.62, 0.4)),
    soft(1.9, 1.1, 0.12, NAVY, 0, 0.9, -0.94, 0.5), X(1.92, 0.05, 0.14, GOLD, 0, 1.46, -0.94), ...legs(0.9, 0.9, 0.14, GOLD, 0.04)], [...star(0, 1.15, -0.87, 0.14, GLOWY), ...star(-0.6, 1.0, -0.87, 0.08, GLOWY), ...star(0.6, 1.05, -0.87, 0.08, GLOWY)]],
  stern_schrank: () => [X(1.8, 1.9, 0.55, NAVY, 0, 1.03, 0), X(1.9, 0.08, 0.6, GOLD, 0, 2.02, 0), X(1.86, 0.06, 0.58, GOLD, 0, 0.06, 0), ...[-0.45, 0.45].flatMap(x => [X(0.84, 1.7, 0.02, NAVYL, x, 1.03, 0.28),
    C(0.012, 0.012, 0.22, GOLD, x + (x < 0 ? 0.36 : -0.36), 1.0, 0.3, 6), ...star(x, 1.45, 0.3, 0.1)]), B(0.13, MOON, 0, 2.2, 0.15, 1, 1, 0.4)],
  stern_spiegel: () => [[X(0.5, 0.05, 0.3, GOLD, 0, 0.025, 0), ...[-0.2, 0.2].map(x => C(0.025, 0.025, 0.6, GOLD, x, 0.32, 0, 6)), put(new THREE.TorusGeometry(0.27, 0.035, 6, 20).scale(1, 1.4, 1), GOLD, 0, 1.1, 0), B(0.26, GLASS, 0, 1.1, 0, 0.98, 1.38, 0.08)],
    [...star(0, 1.56, 0.03, 0.09, GLOWY), ...star(-0.3, 1.2, 0.03, 0.05, GLOWY), ...star(0.3, 0.95, 0.03, 0.05, GLOWY)]],
  stern_leuchter: () => [[C(0.15, 0.18, 0.05, GOLD, 0, 0.025, 0, 16), C(0.02, 0.02, 1.5, GOLD, 0, 0.78, 0, 6), ...ring(5, 0.22, (x, z) => [C(0.01, 0.01, 0.3, GOLD, x / 2, 1.45, z / 2, 4, 0, 0, Math.atan2(z, x))])],
    ring(5, 0.25, (x, z) => star(x, 1.55, z, 0.08, GLOWY)).concat(star(0, 1.72, 0, 0.12, GLOWY))],

  // ---------- 🐦 Sammlerstücke Stufe IV/V ----------
  mondperlenlampe: () => [[C(0.14, 0.17, 0.05, SILVER, 0, 0.025, 0, 16), C(0.02, 0.03, 0.45, SILVER, 0, 0.27, 0, 8), T(0.16, 0.012, SILVER, 0, 0.66, 0, 0, PI * 1.3, -0.4), B(0.15, 0xf2f0ff, 0, 0.66, 0, 1, 1, 1, 16, 12)],
    [B(0.04, WHITE, 0.06, 0.72, 0.12), B(0.03, WHITE, -0.07, 0.6, 0.12)]],
  kronenkissen: () => [C(0.16, 0.2, 0.42, WOODD, 0, 0.21, 0, 8), X(0.4, 0.04, 0.4, GOLD, 0, 0.44, 0), soft(0.38, 0.12, 0.38, VELVET, 0, 0.52, 0, 0.4), ...ring(4, 0.19, (x, z) => [B(0.03, GOLD, x, 0.47, z)], PI / 4),
    C(0.11, 0.11, 0.07, GOLD, 0, 0.62, 0, 16), ...ring(5, 0.11, (x, z, i) => [K(0.025, 0.08, GOLD, x, 0.7, z, 5), B(0.018, RAIN[i], x, 0.75, z)])],
  phoenixlampe: () => [[C(0.14, 0.17, 0.05, GOLD, 0, 0.025, 0, 16), C(0.02, 0.02, 0.9, GOLD, 0, 0.47, 0, 6), C(0.12, 0.06, 0.12, GOLD, 0, 0.94, 0, 12),
    ...[-0.6, -0.3, 0, 0.3, 0.6].map((a, i) => K(0.05, 0.4 - Math.abs(a) * 0.3, [FIRE, 0xffd23f, 0xff6b4a, 0xffd23f, FIRE][i], Math.sin(a) * 0.12, 1.15 - Math.abs(a) * 0.08, 0, 6, 0, 0, -a))], [B(0.05, 0xffe08a, 0, 1.02, 0.04)]],
  sammlervitrine: () => [[X(1.8, 0.5, 0.55, WOODD, 0, 0.25, 0), X(1.84, 0.04, 0.58, GOLD, 0, 0.52, 0), X(1.74, 1.1, 0.48, GLASS, 0, 1.1, 0), X(1.8, 0.06, 0.52, WOODD, 0, 1.68, 0), X(1.76, 0.02, 0.44, CREAM, 0, 1.1, 0),
    ...[-0.6, 0, 0.6].map(x => C(0.08, 0.08, 0.04, CREAM, x, 0.56, 0, 12)), ...[-0.6, 0, 0.6].map(x => C(0.08, 0.08, 0.04, CREAM, x, 1.13, 0, 12))],
    [B(0.06, 0xffa23a, -0.6, 0.64, 0), B(0.06, 0x3f6fd8, 0, 0.64, 0), B(0.06, WHITE, 0.6, 0.64, 0), B(0.06, ROSE, -0.6, 1.21, 0), B(0.05, LILA, 0, 1.21, 0), B(0.06, GOLD, 0.6, 1.21, 0)]],

  // ---------- 🎁 Levelgeschenke 32–50 ----------
  lv_wolkenbett: () => [...[[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8], [0, 0], [-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]].map(([x, z], i) => B(0.42 + (i % 3) * 0.05, WHITE, x, 0.3, z, 1, 0.55, 1, 10, 8)),
    soft(1.6, 0.16, 1.6, 0xe8f2ff, 0, 0.5, 0.05, 0.35), soft(1.5, 0.12, 1.0, PINK, 0, 0.6, 0.3, 0.35), ...[-0.4, 0.4].map(x => B(0.22, WHITE, x, 0.66, -0.6, 1.3, 0.55, 0.8)),
    ...[[-0.7, 1.3, -0.9], [0, 1.6, -0.95], [0.7, 1.3, -0.9]].map(([x, y, z]) => B(0.32, WHITE, x, y, z, 1, 0.8, 0.6))],
  lv_haengesessel: () => [X(0.9, 0.05, 0.9, STONE, 0, 0.025, 0), C(0.03, 0.03, 2.1, WOODD, -0.4, 1.05, -0.38, 6), X(0.06, 0.06, 0.6, WOODD, -0.4, 2.1, -0.1), X(0.5, 0.06, 0.06, WOODD, -0.175, 2.1, 0.15), C(0.008, 0.008, 0.97, CREAM, 0.05, 1.585, 0.15, 4),
    T(0.38, 0.03, 0xe6c595, 0.05, 0.85, 0.15, 0, PI * 1.3, PI * 0.85), B(0.35, 0xe6c595, 0.05, 0.75, 0.15, 1, 0.9, 1, 12, 8), soft(0.5, 0.12, 0.5, ROSE, 0.05, 0.62, 0.2, 0.4), B(0.12, CREAM, 0.05, 0.78, 0.0, 1.3, 1, 0.6)],
  lv_kristallbaum: () => [[C(0.2, 0.24, 0.14, STONED, 0, 0.07, 0, 10), C(0.04, 0.06, 0.9, SILVER, 0, 0.6, 0, 6), ...[[-0.25, 0.9, 0.6], [0.28, 1.0, -0.6], [0, 1.15, 0]].map(([x, y, rz]) => C(0.02, 0.025, 0.5, SILVER, x * 0.5, y, 0, 5, 0, 0, rz)),
    ...[[-0.32, 1.15, 0.05], [0.34, 1.25, -0.05], [0.05, 1.45, 0.1], [-0.15, 1.35, -0.2], [0.2, 1.05, 0.2], [-0.4, 0.95, -0.1]].map(([x, y, z], i) => K(0.06, 0.18, [CRYST, LILA, PINK][i % 3], x, y, z, 6))], [B(0.025, WHITE, -0.3, 1.2, 0.1), B(0.025, WHITE, 0.32, 1.3, 0.05), B(0.025, WHITE, 0.05, 1.5, 0.15)]],
  lv_mondlampe: () => [[C(0.16, 0.19, 0.05, SILVER, 0, 0.025, 0, 16), C(0.018, 0.018, 1.4, SILVER, 0, 0.72, 0, 6), X(0.3, 0.03, 0.03, SILVER, 0.12, 1.42, 0)], [T(0.2, 0.08, MOON, 0.18, 1.2, 0, 0, PI * 1.2, 1.6), B(0.03, GLOWY, -0.05, 1.05, 0.05)]],
  lv_karussell: () => [[C(0.4, 0.42, 0.1, CREAM, 0, 0.05, 0, 18), C(0.03, 0.03, 0.9, GOLD, 0, 0.55, 0, 6), K(0.45, 0.3, ROSE, 0, 1.08, 0, 12), B(0.05, GOLD, 0, 1.25, 0),
    ...ring(4, 0.3, (x, z, i) => [C(0.01, 0.01, 0.6, GOLD, x, 0.6, z, 4), B(0.07, [WHITE, PINK, SKY, 0xfff0a8][i], x, 0.45, z, 1.4, 0.8, 0.7), B(0.04, [WHITE, PINK, SKY, 0xfff0a8][i], x * 1.25, 0.55, z * 1.25)])],
    ring(10, 0.43, (x, z) => [B(0.025, GLOWY, x, 0.95, z)])],
  lv_regenbogen: () => [...RAIN.map((c, i) => T(0.85 - i * 0.1, 0.05, c, 0, 0.05, 0, 0, PI)), X(1.0, 0.04, 0.3, WOOD, 0, 0.42, 0), X(0.7, 0.04, 0.3, WOOD, 0, 0.78, 0),
    B(0.12, WHITE, -0.82, 0.08, 0, 1.2, 0.8, 1), B(0.12, WHITE, 0.82, 0.08, 0, 1.2, 0.8, 1), X(0.1, 0.2, 0.15, 0x6cc4ff, -0.2, 0.54, 0), X(0.1, 0.2, 0.15, ROSE, -0.05, 0.54, 0), C(0.06, 0.05, 0.14, WHITE, 0.25, 0.51, 0, 10), B(0.08, LEAF, 0.25, 0.63, 0)],
  lv_sternenbett: () => [[X(1.9, 0.22, 1.9, NAVY, 0, 0.24, 0), soft(1.82, 0.24, 1.82, CREAM, 0, 0.44, 0.02, 0.35), soft(1.86, 0.14, 1.2, LILA, 0, 0.55, 0.34, 0.35), ...[-0.42, 0.42].map(x => soft(0.6, 0.16, 0.34, WHITE, x, 0.62, -0.62, 0.4)),
    ...[[-0.92, -0.92], [0.92, -0.92], [-0.92, 0.92], [0.92, 0.92]].map(([x, z]) => C(0.04, 0.04, 2.1, GOLD, x, 1.05, z, 8)), X(1.95, 0.04, 1.95, NAVY, 0, 2.1, 0)],
    (() => { seed = 9; return Array.from({ length: 14 }, () => B(0.03, GLOWY, (rnd() - 0.5) * 1.7, 2.07, (rnd() - 0.5) * 1.7, 1, 0.6, 1, 6, 4)); })()],
  lv_goldfluegel: () => [soft(1.7, 0.36, 1.5, GOLD, 0.0, 0.9, -0.1, 0.25), X(1.5, 0.08, 0.3, WHITE, -0.1, 0.76, 0.62), ...Array.from({ length: 10 }, (_, i) => X(0.06, 0.05, 0.16, DARK, -0.55 + i * 0.12, 0.8, 0.6)),
    ...[[-0.6, 0.6], [0.6, 0.6], [0.2, -0.6]].map(([x, z]) => C(0.05, 0.04, 0.72, GOLD, x, 0.36, z, 8)), X(1.4, 0.03, 0.9, GOLDL, 0.15, 1.35, -0.4, -0.6), C(0.012, 0.012, 0.6, GOLD, 0.6, 1.2, -0.2, 4, 0.3), X(0.7, 0.4, 0.4, VELVET, 0, 0.25, 1.05)],
  lv_sternenuhr: () => [[X(0.5, 1.9, 0.32, NAVY, 0, 0.95, 0), X(0.56, 0.08, 0.36, GOLD, 0, 1.92, 0), X(0.56, 0.08, 0.36, GOLD, 0, 0.04, 0), C(0.18, 0.18, 0.03, CREAM, 0, 1.55, 0.17, 18, H), T(0.19, 0.015, GOLD, 0, 1.55, 0.17, 0),
    X(0.01, 0.13, 0.01, DARK, 0, 1.6, 0.19), X(0.09, 0.01, 0.01, DARK, 0.04, 1.55, 0.19), X(0.3, 0.7, 0.02, GLASS, 0, 0.75, 0.165), C(0.008, 0.008, 0.5, GOLD, 0, 0.85, 0.15, 4), C(0.07, 0.07, 0.02, GOLD, 0, 0.55, 0.15, 12, H)],
    [...star(0, 2.08, 0, 0.1, GLOWY), ...[[-0.15, 1.25], [0.14, 1.32], [0, 1.18]].map(([x, y]) => B(0.02, GLOWY, x, y, 0.17))]],
  lv_statue: () => [[C(0.36, 0.4, 0.3, STONE, 0, 0.15, 0, 16), C(0.38, 0.38, 0.04, GOLD, 0, 0.31, 0, 16), ...[-0.13, 0.13].flatMap((x, i) => [B(0.11, GOLD, x, 0.5, 0, 1, 1.2, 0.9), B(0.08, GOLD, x, 0.72, 0),
    C(0.04, 0.05, 0.22, GOLD, x - 0.03, 0.36, 0, 6), C(0.04, 0.05, 0.22, GOLD, x + 0.03, 0.36, 0, 6), i ? K(0.07, 0.1, GOLD, x, 0.82, 0, 8) : B(0.07, GOLD, x, 0.8, -0.02, 1.1, 0.7, 1)]), C(0.025, 0.025, 0.16, GOLD, 0, 0.52, 0.04, 6, 0, 0, H)],
    [...star(0, 1.0, 0, 0.09, GLOWY), B(0.05, ROSE, -0.03, 0.88, 0.02, 1, 1, 0.5), B(0.05, ROSE, 0.03, 0.88, 0.02, 1, 1, 0.5)]],

  // ---------- Türen ----------
  tuer_kino: door(0x8a2f4a, 0xb24a66, [X(0.3, 0.16, 0.05, DARK, 0, 1.42, 0.05), ...[-0.1, 0, 0.1].map(x => C(0.025, 0.025, 0.06, GOLDL, x, 1.42, 0.08, 8, H))]),
  tuer_ballsaal: door(0xfff3e0, 0xfffaf2, [B(0.07, GOLD, 0, 1.45, 0.05, 1, 1, 0.4), ...ring(6, 0.12, (x, y) => [B(0.025, GOLD, x, 1.45 + y, 0.05)])]),
};

// Gartenschmuck Stufe IV/V (Gartenhof Rosenbogen) – Deko auf der Insel
export const PLACE_23 = {
  feuerschale: () => [[C(0.4, 0.22, 0.25, 0x4a4a52, 0, 0.32, 0, 14), C(0.06, 0.08, 0.2, 0x4a4a52, 0, 0.1, 0, 8), C(0.2, 0.24, 0.04, 0x4a4a52, 0, 0.02, 0, 10),
    ...[0, 1, 2].map(i => C(0.04, 0.04, 0.5, WOODD, 0, 0.47, 0, 6, 0, i * PI / 3, H)), K(0.12, 0.35, FIRE, 0, 0.62, 0, 7), K(0.08, 0.25, 0xffd23f, 0.08, 0.58, 0.05, 6), K(0.07, 0.22, FIRE, -0.08, 0.57, -0.05, 6)], [B(0.06, 0xffe08a, 0, 0.55, 0)]],
  sakurabaum: () => [C(0.14, 0.2, 1.5, 0x7a5040, 0, 0.75, 0, 8), C(0.07, 0.1, 0.8, 0x7a5040, -0.25, 1.5, 0, 6, 0, 0, 0.6), C(0.07, 0.1, 0.8, 0x7a5040, 0.25, 1.55, 0, 6, 0, 0, -0.6),
    ...(() => { seed = 31; return [[0, 2.3, 0, 0.75], [-0.6, 2.0, 0.1, 0.55], [0.62, 2.05, -0.1, 0.55], [0.1, 1.95, 0.55, 0.5], [-0.1, 2.0, -0.55, 0.5], [0.3, 2.6, 0.2, 0.45]].map(([x, y, z, r]) => B(r, rnd() < 0.5 ? PINK : 0xffa8c4, x, y, z, 1, 0.85, 1, 10, 8)); })(),
    ...ring(8, 0.6, (x, z) => [B(0.05, PINK, x, 0.01, z, 1, 0.2, 1, 6, 4)])],
  vogelturm: () => [C(0.05, 0.06, 2.2, WOOD, 0, 1.1, 0, 7), ...[0.8, 1.4, 2.0].flatMap((y, i) => [X(0.36, 0.3, 0.32, [ROSE, SKY, 0xfff0a8][i], 0, y, 0), K(0.3, 0.22, [RED, 0x4f7fc4, 0xf2a84a][i], 0, y + 0.26, 0, 4, 0, PI / 4),
    C(0.05, 0.05, 0.02, DARK, 0, y + 0.02, 0.165, 10, H), C(0.01, 0.01, 0.1, WOODD, 0, y - 0.08, 0.2, 4, H)]), B(0.06, 0x8a6a4a, 0.12, 2.42, 0.05, 1.3, 1, 1), B(0.04, 0x6cc4ff, -0.1, 1.72, 0.2, 1.3, 1, 1)],
  regenbogenbogen: () => [[...RAIN.map((c, i) => T(1.05 - i * 0.09, 0.045, c, 0, 0.1, 0, 0, PI)), B(0.2, WHITE, -1.0, 0.12, 0, 1.4, 0.8, 1.2), B(0.2, WHITE, 1.0, 0.12, 0, 1.4, 0.8, 1.2)],
    ring(7, 1.12, (x, y) => (y >= 0 ? [B(0.03, GLOWY, x, 0.1 + y, 0.05)] : []))],
  feenschloss: () => [[X(0.7, 0.4, 0.5, STONE, 0, 0.2, 0), ...[[-0.3, -0.2], [0.3, -0.2], [0, 0.15]].flatMap(([x, z], i) => [C(0.1, 0.11, 0.7 + i * 0.15, STONE, x, 0.35 + i * 0.07, z, 10), K(0.13, 0.25, [ROSE, LILA, SKY][i], x, 0.82 + i * 0.15, z, 10)]),
    X(0.16, 0.22, 0.04, WOODD, 0, 0.12, 0.26), ...ring(6, 0.42, (x, z) => [B(0.06, LEAF, x, 0.05, z, 1, 0.6, 1, 6, 4)])], [X(0.06, 0.08, 0.02, GLOWY, -0.18, 0.28, 0.26), X(0.06, 0.08, 0.02, GLOWY, 0.18, 0.28, 0.26), B(0.03, GLOWY, 0, 0.6, 0.26)]],
  kristallbrunnen: () => [[C(0.55, 0.6, 0.28, CRYST, 0, 0.14, 0, 8), C(0.5, 0.5, 0.02, 0x9ad8f0, 0, 0.27, 0, 8), C(0.08, 0.1, 0.6, CRYST, 0, 0.5, 0, 6), C(0.28, 0.16, 0.08, CRYST, 0, 0.82, 0, 8), K(0.08, 0.35, LILA, 0, 1.05, 0, 6), ...ring(5, 0.32, (x, z, i) => [K(0.05, 0.22, [CRYST, PINK, LILA][i % 3], x, 0.4, z, 6)])],
    ring(6, 0.22, (x, z) => [B(0.02, 0xcfefff, x, 0.6, z, 0.6, 3, 0.6, 5, 4)])],
};

// Fundstücke
export const ITEMS_23 = {
  mondperle: () => [[B(0.16, 0xf2f0ff, 0, 0.16, 0, 1, 1, 1, 16, 12)], [B(0.05, WHITE, 0.06, 0.24, 0.1)]],
  phoenixfeder: () => [[C(0.01, 0.012, 0.62, GOLD, 0, 0.31, 0, 5)], [B(0.12, FIRE, 0, 0.36, 0, 1.05, 2, 0.2, 8, 6), B(0.08, 0xffd23f, 0, 0.38, 0.02, 0.8, 1.8, 0.2, 8, 6)]], // aufrecht, damit man sie im Icon von der Seite sieht
  sternenherz: () => [[B(0.12, ROSE, -0.085, 0.27, 0, 1, 1, 0.55), B(0.12, ROSE, 0.085, 0.27, 0, 1, 1, 0.55), X(0.24, 0.24, 0.13, ROSE, 0, 0.18, 0, 0, 0, PI / 4)], star(0, 0.24, 0.08, 0.08, GLOWY)],
};
