// Modelle für Inselleben 17 „Traumhaus“: Türen zu den Anbauten, Raumgestalter (Halbwand, Säule, Paravent, Regal-Raumteiler,
// Rundbogen, Hängelampe) und die Belohnungen für Wohnideen und gemütliche Momente. Format wie models-14.js
// (Platzhalter aus Grundformen, bis der nächste Blender-Lauf sie nachbaut – siehe ART.md).
import * as THREE from '../vendor/three.module.min.js';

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
const T = (R, t, c, x, y, z, rx = H, arc = TAU) => put(plain(new THREE.TorusGeometry(R, t, 6, 20, arc)), c, x, y, z, rx);
function soft(w, h, d, c, x = 0, y = 0, z = 0, e = 0.3, ry = 0) {
  const g = new THREE.SphereGeometry(1, 12, 8), a = g.attributes.position.array;
  for (let i = 0; i < a.length; i++) a[i] = Math.sign(a[i]) * Math.abs(a[i]) ** e;
  g.userData.soft = e; // für den Blender-Nachbau
  g.scale(w / 2, h / 2, d / 2);
  return put(g, c, x, y, z, 0, ry);
}
const ring = (n, r, fn, off = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + off; return fn(Math.cos(a) * r, Math.sin(a) * r, i, a); }).flat();
const WOOD = 0xd9a86c, WOODD = 0xa87449, WOODL = 0xeac894, CREAM = 0xfff3e0, WHITE = 0xffffff, PINK = 0xffb7c8, ROSE = 0xff8fab, MINT = 0xa8e2cf, SKY = 0xaed6f5,
  LILA = 0xcdb8f5, BUTTER = 0xffe39a, LEAF = 0x6cc06a, DLEAF = 0x4fa156, DARK = 0x4a3a3a, BRASS = 0xe0b862, STONE = 0xd9cfc3, GOLD = 0xf2c84b, RED = 0xe8445e,
  GLOWY = 0xfff0a8, GLASS = 0xd8f0fa, NIGHT = 0x3f4b80;
const BOOK = [ROSE, SKY, BUTTER, MINT, LILA, RED, 0x7fb0e0, 0xf2a65a, CREAM, DLEAF];

// Tür im Rahmen: Türblatt in der Zimmerfarbe, zwei Kassetten, Messingknauf und ein kleines Zeichen, wohin es geht
export const door = (col, panel, sign) => () => [
  X(0.94, 0.05, 0.34, WOODD, 0, 0.025, 0), X(0.1, 1.92, 0.18, CREAM, -0.42, 0.96, 0), X(0.1, 1.92, 0.18, CREAM, 0.42, 0.96, 0), X(0.94, 0.1, 0.18, CREAM, 0, 1.97, 0),
  X(0.74, 1.87, 0.07, col, 0, 0.985, 0), X(0.54, 0.62, 0.09, panel, 0, 0.5, 0), X(0.54, 0.74, 0.09, panel, 0, 1.36, 0),
  B(0.045, BRASS, 0.28, 0.95, 0.06), B(0.045, BRASS, 0.28, 0.95, -0.06), ...sign,
];
const heartSign = (c, y) => [B(0.06, c, -0.045, y + 0.02, 0.05, 1, 1, 0.5), B(0.06, c, 0.045, y + 0.02, 0.05, 1, 1, 0.5), X(0.1, 0.1, 0.04, c, 0, y - 0.035, 0.05, 0, 0, PI / 4)];

let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
// eine Reihe Bücher auf einem Regalbrett (von x0 bis x1, Unterkante y)
function books(x0, x1, y, z, depth = 0.2) {
  const out = [];
  for (let x = x0; x < x1 - 0.06;) { const w = 0.06 + rnd() * 0.05, h = 0.2 + rnd() * 0.1; out.push(X(w - 0.008, h, depth, BOOK[Math.floor(rnd() * BOOK.length)], x + w / 2, y + h / 2, z)); x += w; }
  return out;
}

export const FURN_17 = {
  tuer_schlafzimmer: door(0xf7b4c4, 0xfbd0da, heartSign(RED, 1.42)),
  tuer_kueche: door(0xf2cf74, 0xf9e3a4, [C(0.16, 0.16, 0.1, WOODD, 0, 1.4, 0, 16, H), C(0.13, 0.13, 0.11, GLASS, 0, 1.4, 0, 16, H), X(0.02, 0.26, 0.115, WOODD, 0, 1.4, 0), X(0.26, 0.02, 0.115, WOODD, 0, 1.4, 0)]),
  tuer_bad: door(0x9fcdea, 0xc4e2f5, [B(0.07, WHITE, 0, 1.36, 0.05, 1, 1, 0.5), K(0.06, 0.12, WHITE, 0, 1.45, 0.05, 10), B(0.035, WHITE, -0.12, 1.26, 0.05, 1, 1, 0.5), B(0.03, WHITE, 0.12, 1.5, 0.05, 1, 1, 0.5)]),
  tuer_wintergarten: door(0x8fcfae, GLASS, [X(0.02, 0.74, 0.1, 0x8fcfae, 0, 1.36, 0), X(0.54, 0.02, 0.1, 0x8fcfae, 0, 1.36, 0), T(0.13, 0.03, DLEAF, 0, 0.5, 0.05, 0), B(0.03, ROSE, 0.1, 0.59, 0.07), B(0.03, BUTTER, -0.12, 0.45, 0.07)]),

  halbwand: () => [X(1.0, 0.95, 0.22, CREAM, 0, 0.475, 0), X(1.0, 0.13, 0.25, 0xfff8ee, 0, 0.065, 0), X(1.04, 0.07, 0.3, WOOD, 0, 0.985, 0)],
  saeule: () => [X(0.52, 0.1, 0.52, STONE, 0, 0.05, 0), C(0.2, 0.23, 0.12, STONE, 0, 0.16, 0, 16), C(0.15, 0.17, 1.86, CREAM, 0, 1.15, 0, 16), ...ring(8, 0.158, (x, z) => C(0.012, 0.014, 1.8, STONE, x, 1.15, z, 5)),
    C(0.23, 0.16, 0.14, STONE, 0, 2.15, 0, 16), X(0.54, 0.09, 0.54, STONE, 0, 2.265, 0)],
  paravent: () => [-0.72, -0.24, 0.24, 0.72].flatMap((x, i) => { const r = i % 2 ? -0.42 : 0.42; return [X(0.52, 1.5, 0.04, WOODD, x, 0.79, 0, 0, r), X(0.43, 1.36, 0.05, CREAM, x, 0.8, 0, 0, r), X(0.43, 0.3, 0.055, [PINK, MINT, BUTTER, LILA][i], x, 0.42, 0, 0, r),
    B(0.05, [ROSE, DLEAF, 0xf2a65a, 0x9a84e0][i], x, 1.12 + (i % 2) * 0.12, 0, 1, 1, 0.9), C(0.02, 0.02, 0.05, WOODD, x - 0.2, 0.025, 0, 6), C(0.02, 0.02, 0.05, WOODD, x + 0.2, 0.025, 0, 6)]; }),
  raumteiler: () => { seed = 11; return [...[-0.95, 0, 0.95].map(x => X(0.06, 1.5, 0.4, WOOD, x, 0.75, 0)), ...[0.03, 0.52, 1.0, 1.47].map(y => X(1.96, 0.05, 0.42, WOODL, 0, y, 0)),
    ...books(-0.9, -0.35, 0.055, 0, 0.26), ...books(0.1, 0.9, 0.545, 0, 0.26), ...books(-0.9, -0.2, 1.025, 0, 0.26),
    C(0.1, 0.08, 0.14, 0xe58e66, 0.45, 0.125, 0, 10), B(0.14, LEAF, 0.45, 0.3, 0, 1, 1.1, 1), B(0.09, DLEAF, 0.53, 0.36, 0.05), C(0.07, 0.1, 0.22, SKY, -0.5, 0.655, 0, 10), B(0.06, ROSE, -0.5, 0.82, 0), B(0.05, PINK, -0.44, 0.79, 0.03),
    B(0.11, BUTTER, 0.5, 1.135, 0), X(0.22, 0.16, 0.2, MINT, 0.72, 1.105, 0), X(0.3, 0.2, 0.04, WOODD, -0.55, 0.65, -0.12, -0.15)]; },
  rundbogen: () => [...[-0.82, 0.82].flatMap(x => [X(0.3, 0.1, 0.34, STONE, x, 0.05, 0), X(0.22, 1.3, 0.26, CREAM, x, 0.7, 0), X(0.28, 0.07, 0.32, STONE, x, 1.36, 0)]),
    put(plain(new THREE.TorusGeometry(0.82, 0.12, 8, 22, PI)), CREAM, 0, 1.38, 0), ...ring(9, 0.84, (x, y, i) => (y > 0.05 ? [B(0.085, i % 2 ? LEAF : DLEAF, x, 1.38 + y, 0.1, 1.2, 0.9, 0.9), ...(i % 2 ? [B(0.045, i % 4 === 1 ? ROSE : PINK, x * 1.02, 1.42 + y, 0.17)] : [])] : []), 0.17)],
  haengelampe: () => [[C(0.035, 0.035, 0.03, DARK, 0, 2.385, 0, 10), C(0.008, 0.008, 0.52, DARK, 0, 2.12, 0, 5), C(0.07, 0.3, 0.24, ROSE, 0, 1.76, 0, 18), C(0.3, 0.3, 0.025, CREAM, 0, 1.64, 0, 18), T(0.3, 0.012, BRASS, 0, 1.64, 0)], [B(0.09, GLOWY, 0, 1.66, 0)]],

  buecherwand: () => { seed = 23; return [X(1.92, 2.0, 0.06, WOODD, 0, 1.0, -0.17), ...[-0.94, 0.94].map(x => X(0.07, 2.0, 0.4, WOOD, x, 1.0, 0)), ...[0.04, 0.44, 0.84, 1.24, 1.64, 1.98].map(y => X(1.92, 0.05, 0.4, WOODL, 0, y, 0)),
    ...[0.065, 0.465, 0.865, 1.265, 1.665].flatMap((y, i) => (i === 2 ? [...books(-0.88, -0.1, y, 0.02), B(0.12, 0x7fb0e0, 0.3, y + 0.15, 0.02), C(0.14, 0.14, 0.02, WOODD, 0.3, y + 0.01, 0.02, 12), ...books(0.55, 0.9, y, 0.02)] : books(-0.88, 0.9, y, 0.02))),
    X(2.0, 0.07, 0.46, WOODD, 0, 2.035, 0)]; },
  kuecheninsel: () => [X(1.8, 0.78, 0.7, CREAM, 0, 0.41, 0), X(1.84, 0.06, 0.74, STONE, 0, 0.03, 0), X(1.94, 0.07, 0.84, WOOD, 0, 0.835, 0), ...[-0.6, 0, 0.6].flatMap(x => [X(0.5, 0.28, 0.02, 0xfff8ee, x, 0.6, 0.355), X(0.5, 0.3, 0.02, 0xfff8ee, x, 0.25, 0.355), C(0.014, 0.014, 0.2, BRASS, x, 0.68, 0.375, 6, 0, 0, H), C(0.014, 0.014, 0.2, BRASS, x, 0.33, 0.375, 6, 0, 0, H)]),
    C(0.2, 0.12, 0.1, SKY, -0.55, 0.92, 0, 14), B(0.07, RED, -0.6, 0.99, 0.03), B(0.07, 0xf2a65a, -0.48, 0.99, -0.03), B(0.065, BUTTER, -0.55, 1.0, 0.08), X(0.46, 0.03, 0.3, WOODL, 0.4, 0.885, 0.05), B(0.12, 0xe2a865, 0.36, 0.95, 0.05, 1.5, 0.75, 0.9), X(0.2, 0.012, 0.03, 0xc8d0d8, 0.6, 0.905, 0.1, 0, 0.5),
    C(0.05, 0.06, 0.16, 0xe58e66, 0.05, 0.95, -0.2, 10), B(0.08, LEAF, 0.05, 1.07, -0.2)],
  waschmaschine: () => [X(0.74, 0.86, 0.66, WHITE, 0, 0.45, 0), X(0.7, 0.04, 0.6, 0x9aa3b0, 0, 0.02, 0), X(0.74, 0.12, 0.02, 0xdde3ea, 0, 0.8, 0.335), C(0.25, 0.25, 0.05, 0xc8d0d8, 0, 0.4, 0.33, 22, H), C(0.2, 0.2, 0.06, SKY, 0, 0.4, 0.335, 22, H), B(0.09, WHITE, 0.05, 0.35, 0.35, 1, 0.8, 0.3),
    C(0.045, 0.045, 0.03, 0x9aa3b0, -0.24, 0.8, 0.35, 12, H), ...[0.05, 0.14, 0.23].map((x, i) => X(0.05, 0.03, 0.012, [MINT, BUTTER, ROSE][i], x, 0.8, 0.348)), soft(0.5, 0.1, 0.4, PINK, -0.05, 0.93, 0, 0.5), soft(0.46, 0.09, 0.36, MINT, -0.03, 1.02, 0.01, 0.5), soft(0.42, 0.08, 0.32, CREAM, -0.05, 1.1, 0, 0.5)],
  standuhr: () => [X(0.52, 0.12, 0.38, WOODD, 0, 0.06, 0), X(0.4, 1.2, 0.3, WOOD, 0, 0.72, 0), X(0.26, 0.96, 0.02, 0x6a4a34, 0, 0.74, 0.15), C(0.008, 0.008, 0.6, BRASS, 0, 0.9, 0.165, 5, 0, 0, 0.12), C(0.07, 0.07, 0.02, BRASS, -0.036, 0.6, 0.165, 14, H),
    X(0.52, 0.52, 0.36, WOOD, 0, 1.58, 0), C(0.2, 0.2, 0.03, CREAM, 0, 1.58, 0.18, 22, H), T(0.2, 0.018, BRASS, 0, 1.58, 0.19, 0), ...ring(12, 0.16, (x, y, i) => X(0.016, i % 3 ? 0.02 : 0.045, 0.01, DARK, x, 1.58 + y, 0.2, 0, 0, Math.atan2(y, x) + H)),
    X(0.018, 0.1, 0.008, DARK, 0.02, 1.62, 0.205, 0, 0, -0.45), X(0.014, 0.14, 0.008, DARK, -0.04, 1.63, 0.207, 0, 0, 0.6), B(0.02, BRASS, 0, 1.58, 0.205), X(0.6, 0.07, 0.42, WOODD, 0, 1.875, 0), soft(0.4, 0.16, 0.3, WOOD, 0, 1.97, 0, 0.6), B(0.045, BRASS, 0, 2.07, 0)],
  gruenewand: () => { seed = 31; return [X(0.94, 1.14, 0.05, WOODD, 0, 1.42, -0.47), X(0.84, 1.04, 0.03, 0x3c6a40, 0, 1.42, -0.45),
    ...Array.from({ length: 42 }, (_, i) => B(0.075 + rnd() * 0.04, [LEAF, DLEAF, 0x8fd07a, 0x3f8f4a][i % 4], -0.34 + (i % 6) * 0.136 + (rnd() - 0.5) * 0.05, 0.98 + Math.floor(i / 6) * 0.146 + (rnd() - 0.5) * 0.05, -0.41, 1, 1, 0.6, 8, 6)),
    ...[[-0.2, 1.7, ROSE], [0.24, 1.3, WHITE], [0.05, 1.05, PINK], [-0.3, 1.2, BUTTER], [0.3, 1.78, PINK]].map(([x, y, c]) => B(0.04, c, x, y, -0.35)), X(0.98, 0.06, 0.12, WOOD, 0, 0.86, -0.44)]; },
  goldrahmen: () => [X(0.94, 0.74, 0.05, GOLD, 0, 1.5, -0.47), X(0.8, 0.6, 0.03, SKY, 0, 1.5, -0.455), X(0.8, 0.2, 0.034, 0x8fd07a, 0, 1.3, -0.455), B(0.2, 0x8fd07a, -0.12, 1.39, -0.45, 1.3, 0.6, 0.05), B(0.16, LEAF, 0.2, 1.38, -0.445, 1.2, 0.6, 0.05), B(0.07, BUTTER, 0.22, 1.68, -0.445, 1, 1, 0.2),
    X(0.14, 0.11, 0.02, CREAM, -0.1, 1.44, -0.44), K(0.11, 0.09, RED, -0.1, 1.54, -0.44, 4, 0, PI / 4), B(0.06, WHITE, -0.2, 1.7, -0.445, 1.6, 0.7, 0.2), ...[[-0.47, 1.13], [0.47, 1.13], [-0.47, 1.87], [0.47, 1.87]].map(([x, y]) => B(0.045, BRASS, x, y, -0.455, 1, 1, 0.6))],
  deckenburg: () => [X(1.7, 0.05, 1.5, CREAM, 0, 0.03, 0), ...[[-0.8, -0.68], [0.8, -0.68], [-0.8, 0.68], [0.8, 0.68]].map(([x, z]) => C(0.03, 0.03, 1.4, WOODD, x, 0.7, z, 6)),
    K(1.28, 0.62, PINK, 0, 1.7, 0, 4, 0, PI / 4), X(1.62, 1.3, 0.03, LILA, 0, 0.72, -0.69), X(0.03, 1.3, 1.38, BUTTER, -0.81, 0.72, 0), X(0.03, 1.3, 1.38, MINT, 0.81, 0.72, 0), X(0.36, 1.0, 0.03, ROSE, -0.62, 0.9, 0.69), X(0.36, 1.0, 0.03, ROSE, 0.62, 0.9, 0.69),
    soft(0.5, 0.2, 0.44, ROSE, -0.42, 0.15, -0.3, 0.5), soft(0.46, 0.2, 0.4, SKY, 0.45, 0.15, -0.34, 0.5), soft(0.4, 0.18, 0.36, BUTTER, 0.4, 0.14, 0.25, 0.5), ...[-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((x, i) => B(0.04, [GLOWY, ROSE, MINT][i % 3], x, 1.36 - Math.abs(x) * 0.08, 0.72)),
    C(0.012, 0.012, 0.3, WOODD, 0, 2.14, 0, 5), K(0.08, 0.14, RED, 0.07, 2.22, 0, 3, 0, 0, -H)],
  servierwagen: () => [...[0.3, 0.74].map(y => X(0.66, 0.04, 0.44, WOODL, 0, y, 0)), ...[[-0.3, -0.19], [0.3, -0.19], [-0.3, 0.19], [0.3, 0.19]].flatMap(([x, z]) => [C(0.016, 0.016, 0.72, BRASS, x, 0.44, z, 6), C(0.05, 0.05, 0.03, DARK, x, 0.05, z, 10, 0, 0, H)]),
    C(0.012, 0.012, 0.44, BRASS, -0.36, 0.86, 0, 6, H), B(0.1, PINK, -0.12, 0.85, 0.02, 1, 0.85, 1), C(0.03, 0.02, 0.08, PINK, -0.01, 0.86, 0.02, 6, 0, 0, -0.9), B(0.03, ROSE, -0.12, 0.945, 0.02), C(0.045, 0.035, 0.06, WHITE, 0.14, 0.79, -0.1, 10), C(0.045, 0.035, 0.06, WHITE, 0.2, 0.79, 0.1, 10),
    C(0.12, 0.12, 0.08, 0xfbd0da, 0.02, 0.36, 0, 14), C(0.125, 0.125, 0.02, WHITE, 0.02, 0.41, 0, 14), B(0.03, RED, 0.02, 0.44, 0), C(0.15, 0.15, 0.015, WHITE, 0.02, 0.325, 0, 14)],
  kristallluester: () => [[C(0.05, 0.05, 0.03, BRASS, 0, 2.385, 0, 10), C(0.01, 0.01, 0.44, BRASS, 0, 2.16, 0, 5), B(0.08, BRASS, 0, 1.94, 0, 1, 1.3, 1), T(0.32, 0.018, BRASS, 0, 1.86, 0), ...ring(6, 0.32, (x, z) => [C(0.008, 0.008, 0.34, BRASS, x / 2, 1.9, z / 2, 4, 0, -Math.atan2(z, x), H * 0.86), C(0.045, 0.03, 0.03, BRASS, x, 1.88, z, 8), C(0.02, 0.02, 0.1, CREAM, x, 1.94, z, 6)]),
    ...ring(6, 0.32, (x, z) => K(0.03, 0.1, GLASS, x, 1.78, z, 5, PI), 0.52), ...ring(6, 0.17, (x, z) => K(0.025, 0.08, WHITE, x, 1.72, z, 5, PI)), K(0.06, 0.18, GLASS, 0, 1.74, 0, 6, PI)],
  [...ring(6, 0.32, (x, z) => B(0.03, GLOWY, x, 2.01, z, 1, 1.4, 1))]],
  hausmodell: () => [C(0.26, 0.3, 0.06, WOODD, 0, 0.03, 0, 12), C(0.07, 0.09, 0.46, WOOD, 0, 0.28, 0, 10), X(0.66, 0.05, 0.66, WOODL, 0, 0.53, 0), X(0.56, 0.03, 0.56, 0x8fd07a, 0, 0.565, 0), X(0.3, 0.2, 0.24, CREAM, -0.04, 0.68, -0.04), K(0.25, 0.16, RED, -0.04, 0.86, -0.04, 4, 0, PI / 4),
    X(0.06, 0.1, 0.01, WOODD, -0.04, 0.63, 0.082), X(0.06, 0.06, 0.01, SKY, 0.05, 0.7, 0.082), X(0.06, 0.06, 0.01, SKY, -0.13, 0.7, 0.082), X(0.05, 0.1, 0.05, STONE, 0.04, 0.9, -0.08), C(0.015, 0.015, 0.08, WOODD, 0.2, 0.62, 0.14, 5), B(0.07, DLEAF, 0.2, 0.7, 0.14),
    B(0.025, ROSE, -0.2, 0.595, 0.18), B(0.025, BUTTER, -0.12, 0.595, 0.2), X(0.1, 0.012, 0.16, 0xe6c595, -0.04, 0.585, 0.17)],
  momenteglas: () => { seed = 5; return [C(0.17, 0.2, 0.04, WOODD, 0, 0.02, 0, 12), C(0.04, 0.05, 0.44, WOOD, 0, 0.26, 0, 8), C(0.24, 0.24, 0.04, WOODL, 0, 0.5, 0, 16), C(0.15, 0.15, 0.02, GLASS, 0, 0.53, 0, 16),
    ...[0.53, 0.66, 0.79].map(y => T(0.155, 0.008, WHITE, 0, y, 0)), ...ring(4, 0.155, (x, z) => C(0.006, 0.006, 0.27, WHITE, x, 0.665, z, 4)), ...Array.from({ length: 16 }, (_, i) => { const a = rnd() * TAU, r = rnd() * 0.09; return B(0.045, [PINK, BUTTER, MINT, LILA, SKY, ROSE][i % 6], Math.cos(a) * r, 0.58 + (i / 16) * 0.2, Math.sin(a) * r, 1, 0.8, 1, 6, 5); }),
    C(0.13, 0.13, 0.04, WOODD, 0, 0.83, 0, 14), T(0.15, 0.015, ROSE, 0, 0.74, 0), B(0.035, RED, 0.16, 0.7, 0.03, 1, 1, 0.5), B(0.035, RED, 0.2, 0.7, 0.03, 1, 1, 0.5)]; },
  luemmelsofa: () => [soft(1.92, 0.42, 0.88, 0xf3c9b8, 0, 0.26, 0.03, 0.4), soft(1.9, 0.6, 0.28, 0xf3c9b8, 0, 0.66, -0.31, 0.45), soft(0.28, 0.52, 0.88, 0xecb9a6, -0.86, 0.42, 0.03, 0.45), soft(0.28, 0.52, 0.88, 0xecb9a6, 0.86, 0.42, 0.03, 0.45),
    soft(0.78, 0.14, 0.6, 0xf8d8ca, -0.38, 0.5, 0.08, 0.5), soft(0.78, 0.14, 0.6, 0xf8d8ca, 0.38, 0.5, 0.08, 0.5), soft(0.36, 0.34, 0.14, MINT, -0.5, 0.74, -0.14, 0.5, 0.2), soft(0.34, 0.32, 0.14, ROSE, 0.1, 0.73, -0.15, 0.5, -0.15), soft(0.3, 0.3, 0.14, BUTTER, 0.52, 0.72, -0.13, 0.5, 0.3),
    soft(0.32, 0.5, 0.7, LILA, 0.86, 0.5, 0.08, 0.35), ...[-0.8, 0.8].flatMap(x => [C(0.04, 0.03, 0.06, WOODD, x, 0.03, 0.36, 8), C(0.04, 0.03, 0.06, WOODD, x, 0.03, -0.3, 8)])],
  sternprojektor: () => { seed = 3; return [[C(0.2, 0.24, 0.06, DARK, 0, 0.03, 0, 14), C(0.035, 0.05, 0.22, BRASS, 0, 0.17, 0, 8), B(0.21, NIGHT, 0, 0.46, 0, 1, 1, 1, 16, 12), T(0.215, 0.012, BRASS, 0, 0.46, 0), C(0.05, 0.07, 0.06, BRASS, 0, 0.68, 0, 10)],
    [...Array.from({ length: 14 }, () => { const a = rnd() * TAU, b = (rnd() - 0.3) * 1.2, r = 0.212; return B(0.018, GLOWY, Math.cos(a) * Math.cos(b) * r, 0.46 + Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r, 1, 1, 1, 5, 4); }),
      ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + rnd(), r = 0.25 + rnd() * 0.2; return K(0.03, 0.06, i % 3 ? GLOWY : 0xbfe0ff, Math.cos(a) * r, 0.85 + rnd() * 0.45, Math.sin(a) * r, 4, rnd() * 3); })]]; },
};
