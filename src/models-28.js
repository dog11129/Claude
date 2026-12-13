// Modelle für Inselleben 28 „Wohnzauber“: die Designer-Kollektion aus dem Wohnstudio.
// Format wie models-24.js (Grundformen, die blender/remaster.py in Blender nachbaut – siehe ART.md).
// Zweites Feld einer Liste = leuchtende Teile. Möbel schauen nach +z, Wandschmuck hängt bei z ≈ -0.46.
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
const X = (w, h, d, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => put(plain(new THREE.BoxGeometry(w, h, d)), c, x, y, z, rx, ry, rz);
const T = (R, t, c, x, y, z, rx = H, arc = TAU, rz = 0) => put(plain(new THREE.TorusGeometry(R, t, 6, 20, arc)), c, x, y, z, rx, 0, rz);
const E = (r, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, w = 10, h = 7) => put(plain(new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz)), c, x, y, z, rx, ry, rz);
function soft(w, h, d, c, x = 0, y = 0, z = 0, e = 0.3, ry = 0) {
  const g = new THREE.SphereGeometry(1, 12, 8), a = g.attributes.position.array;
  for (let i = 0; i < a.length; i++) a[i] = Math.sign(a[i]) * Math.abs(a[i]) ** e;
  g.userData.soft = e; // für den Blender-Nachbau
  g.scale(w / 2, h / 2, d / 2);
  return put(g, c, x, y, z, 0, ry);
}
const ring = (n, r, fn, off = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + off; return fn(Math.cos(a) * r, Math.sin(a) * r, i, a); }).flat();
const heart = (x, y, z, r, c) => [B(r * 0.5, c, x - r * 0.35, y + r * 0.2, z, 1, 1, 0.55), B(r * 0.5, c, x + r * 0.35, y + r * 0.2, z, 1, 1, 0.55), X(r, r, r * 0.55, c, x, y - r * 0.15, z, 0, 0, PI / 4)];
const WOOD = 0xc99260, WOODD = 0x8f603c, BARK = 0x7a5040, WHITE = 0xffffff, CREAM = 0xfff3e0, GOLD = 0xe0b862, GOLDL = 0xf2d68a, DARK = 0x3a3440, GLOWY = 0xfff0a8,
  LEAF = 0x6cc06a, DLEAF = 0x4f9a52, ROSE = 0xff8fab, PINK = 0xffc4d6, BLUSH = 0xffe3ea, PEACH = 0xffd2b8, LILA = 0xd9c8ff, MINT = 0xc8eedc, BABY = 0xcfe4ff,
  RATTAN = 0xd8b07a, RATTAND = 0xbb8e58, MOON = 0xfff0b8, INK = 0x3a4a8a;
const BLOOMS = [PINK, ROSE, WHITE, PEACH, LILA, BLUSH];
// Blüte an der Wand (schaut nach vorn): Kugel mit dunklerer Mitte
const wbloom = (x, y, z, r, c) => [B(r, c, x, y, z, 1, 1, 0.55, 8, 6), B(r * 0.45, c === WHITE ? 0xffe08a : 0xe86a8e, x, y, z + r * 0.4, 1, 1, 0.5, 6, 4)];
// Rose (liegend auf einer Kante, z. B. am Baldachin)
const rose = (x, y, z, r = 0.06, c = ROSE) => [B(r, c, x, y, z, 1, 0.85, 1, 8, 6), E(r * 0.9, DLEAF, x + r * 0.9, y - r * 0.2, z, 1.4, 0.3, 0.7, 0, 0, -0.4, 6, 4)];

export const FURN_28 = {
  // 🌸 Blütenwand (2 × 1, Wand): eine ganze Wand voller Blüten – wie für ein Hochzeitsfoto
  ds_bluetenwand: () => [X(1.84, 1.36, 0.04, 0xf6ece2, 0, 1.38, -0.48), X(1.9, 0.05, 0.06, WHITE, 0, 2.08, -0.47), X(1.9, 0.05, 0.06, WHITE, 0, 0.68, -0.47),
    ...Array.from({ length: 40 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10), x = -0.82 + c * 0.182 + (r % 2) * 0.09, y = 0.86 + r * 0.38 + (c % 3) * 0.04; return wbloom(Math.min(0.84, x), y, -0.43, 0.085 + ((i * 7) % 3) * 0.012, BLOOMS[(i * 5) % BLOOMS.length]); }).flat(),
    ...Array.from({ length: 16 }, (_, i) => E(0.07, i % 2 ? LEAF : DLEAF, -0.8 + (i % 8) * 0.23, 1.06 + Math.floor(i / 8) * 0.72, -0.45, 1.5, 0.45, 0.3, 0, 0, (i % 3 - 1) * 0.6, 6, 4))],

  // ✨ Lichtervorhang (2 × 1, Wand, leuchtet): zarter Vorhang mit neun Lichterketten
  ds_lichtervorhang: () => [[C(0.016, 0.016, 1.92, GOLD, 0, 2.08, -0.43, 8, 0, 0, H), B(0.035, GOLD, -0.98, 2.08, -0.43, 1, 1, 1, 8, 6), B(0.035, GOLD, 0.98, 2.08, -0.43, 1, 1, 1, 8, 6),
    ...Array.from({ length: 8 }, (_, i) => X(0.24, 1.72, 0.012, i % 2 ? BLUSH : 0xfff6f8, -0.84 + i * 0.24, 1.2, -0.47 + (i % 2) * 0.012)),
    ...Array.from({ length: 9 }, (_, i) => C(0.003, 0.003, 1.62, 0xe8e0d0, -0.88 + i * 0.22, 1.25, -0.44, 4))],
    Array.from({ length: 9 }, (_, i) => Array.from({ length: 7 }, (_, j) => B(0.022, GLOWY, -0.88 + i * 0.22, 0.52 + j * 0.23 + (i % 2) * 0.1, -0.43, 1, 1, 1, 6, 4))).flat()],

  // 🎀 Pastell-Traumkommode (2 × 1, Abstellfläche oben): drei Farben, goldene Knäufe, geschwungene Beine
  ds_traumkommode: () => [X(1.78, 0.66, 0.5, 0xfff4f6, 0, 0.5, 0), X(1.86, 0.05, 0.56, WHITE, 0, 0.855, 0), X(1.8, 0.035, 0.52, GOLD, 0, 0.17, 0),
    ...[[0.66, 0.67], [0.34, 0.34]].flatMap(([y]) => [-0.58, 0, 0.58].flatMap((x, i) => [X(0.52, 0.27, 0.025, [0xffd1dc, MINT, LILA][i], x, y, 0.255), B(0.028, GOLD, x, y, 0.28, 1, 1, 1, 8, 6)])),
    ...[[-0.8, -0.2], [0.8, -0.2], [-0.8, 0.2], [0.8, 0.2]].map(([x, z]) => C(0.04, 0.022, 0.16, GOLD, x, 0.08, z, 8, 0, 0, x > 0 ? -0.15 : 0.15)),
    ...heart(0, 0.82, 0.27, 0.09, ROSE)],

  // 🪺 Kuschelnest (2 × 2, Sitzen): rundes Rattan-Nest mit Kissenbergen
  ds_kuschelnest: () => [C(0.86, 0.62, 0.32, RATTAND, 0, 0.18, 0.05, 22), T(0.86, 0.1, RATTAN, 0, 0.36, 0.05), C(0.8, 0.8, 0.12, 0xfff3f6, 0, 0.38, 0.05, 22),
    T(0.84, 0.09, RATTAN, 0, 0.42, -0.42, 0, PI), T(0.72, 0.05, RATTAND, 0, 0.42, -0.46, 0, PI),
    ...[[-0.45, PINK], [0, BABY], [0.45, PEACH]].map(([x, c]) => soft(0.42, 0.34, 0.2, c, x, 0.62, -0.42, 0.4)),
    soft(0.32, 0.26, 0.16, LILA, -0.25, 0.56, -0.15, 0.4), soft(0.3, 0.24, 0.16, MINT, 0.3, 0.55, -0.12, 0.4), soft(0.6, 0.06, 0.5, BLUSH, 0.1, 0.46, 0.35, 0.3),
    ...ring(8, 0.62, (x, z) => [C(0.03, 0.03, 0.08, RATTAND, x, 0.03, z + 0.05, 6)])],

  // 🌙 Mondschaukel (1 × 1, Sitzen, leuchtet): eine Mondsichel zum Schaukeln, mit Sternen an den Seilen
  ds_mondschaukel: () => [[X(0.92, 0.05, 0.62, WHITE, 0, 0.025, -0.05), ...[-0.43, 0.43].flatMap(x => [C(0.03, 0.035, 2.02, WHITE, x, 1.03, -0.3, 8), C(0.03, 0.035, 0.5, WHITE, x, 0.25, -0.12, 8, -0.5)]),
    C(0.035, 0.035, 0.94, GOLD, 0, 2.04, -0.3, 8, 0, 0, H),
    ...[-0.08, 0.08].map(z => T(0.36, 0.11, MOON, 0, 0.82, z - 0.08, 0, PI * 1.1, PI * 0.95)), soft(0.5, 0.08, 0.26, PINK, 0, 0.5, -0.08, 0.35),
    ...[-0.26, 0.26].map(x => C(0.006, 0.006, 1.3, 0xeedfc8, x, 1.38, -0.2, 4, 0.08))],
    [...[[-0.3, 1.6], [0.28, 1.35], [-0.24, 1.15], [0.3, 1.75]].map(([x, y]) => B(0.04, GLOWY, x, y, -0.18, 1, 1, 0.5, 6, 4)), B(0.05, GLOWY, 0.22, 1.02, -0.08, 1, 1, 0.6, 8, 6)]],

  // 🌳 Blütenbaum-Bank (2 × 2, Sitzen): runde Bank um ein blühendes Bäumchen
  ds_baumbank: () => [C(0.9, 0.9, 0.08, WOOD, 0, 0.44, 0, 24), C(0.92, 0.92, 0.03, WOODD, 0, 0.39, 0, 24), ...ring(8, 0.78, (x, z) => [C(0.04, 0.04, 0.4, WOODD, x, 0.2, z, 6)]),
    C(0.15, 0.24, 1.7, BARK, 0, 0.85, 0, 10), C(0.06, 0.09, 0.6, BARK, 0.22, 1.7, 0.05, 7, 0, 0, -0.6), C(0.06, 0.09, 0.6, BARK, -0.2, 1.75, -0.08, 7, 0.2, 0, 0.6),
    ...[[0, 2.2, 0, 0.55], [0.5, 2.0, 0.15, 0.42], [-0.48, 2.02, -0.1, 0.44], [0.15, 2.05, -0.5, 0.4], [-0.1, 1.98, 0.5, 0.4], [0.4, 2.3, -0.25, 0.34], [-0.35, 2.35, 0.25, 0.34]].map(([x, y, z, r], i) => B(r, [PINK, BLUSH, 0xffb3c8][i % 3], x, y, z, 1, 0.8, 1, 12, 8)),
    ...ring(5, 0.55, (x, z, i) => [B(0.035, i % 2 ? PINK : WHITE, x, 0.49, z, 1, 0.3, 1, 6, 4)], 0.4), soft(0.36, 0.08, 0.3, ROSE, 0.6, 0.52, 0.35, 0.35), soft(0.36, 0.08, 0.3, BABY, -0.62, 0.52, -0.3, 0.35)],

  // 🌹 Rosen-Himmelbett (2 × 2, Bett): weißes Bett mit Rosen am Baldachin und zarten Vorhängen
  ds_rosenhimmelbett: () => [X(1.72, 0.3, 1.86, WHITE, 0, 0.2, 0.04), soft(1.62, 0.2, 1.76, 0xfff8fa, 0, 0.44, 0.06, 0.35), soft(1.66, 0.13, 1.16, PINK, 0, 0.56, 0.36, 0.35),
    ...[-0.4, 0.4].map(x => soft(0.6, 0.18, 0.34, WHITE, x, 0.62, -0.6, 0.35)), soft(0.4, 0.14, 0.24, ROSE, 0, 0.66, -0.42, 0.35),
    X(1.74, 0.9, 0.08, WHITE, 0, 0.75, -0.9), ...heart(0, 1.0, -0.85, 0.24, ROSE),
    ...[[-0.86, -0.9], [0.86, -0.9], [-0.86, 0.92], [0.86, 0.92]].map(([x, z]) => C(0.035, 0.04, 2.2, WHITE, x, 1.1, z, 8)),
    X(1.78, 0.05, 0.05, WHITE, 0, 2.2, -0.9), X(1.78, 0.05, 0.05, WHITE, 0, 2.2, 0.92), X(0.05, 0.05, 1.86, WHITE, -0.86, 2.2, 0.01), X(0.05, 0.05, 1.86, WHITE, 0.86, 2.2, 0.01),
    ...[[-0.86, -0.9], [0.86, -0.9], [-0.86, 0.92], [0.86, 0.92]].flatMap(([x, z]) => [X(0.32, 1.7, 0.02, BLUSH, x - Math.sign(x) * 0.12, 1.33, z, 0, 0, Math.sign(x) * 0.04)]),
    ...Array.from({ length: 7 }, (_, i) => rose(-0.78 + i * 0.26, 2.25, 0.92)).flat(), ...Array.from({ length: 7 }, (_, i) => rose(-0.78 + i * 0.26, 2.25, -0.9, 0.055, i % 2 ? PINK : ROSE)).flat()],

  // 🪶 Goldene Feder (1 × 1, Deko): der Preis für echte Wohn-Profis
  ds_goldfeder: () => [C(0.17, 0.19, 0.08, WOODD, 0, 0.04, 0, 18), C(0.14, 0.15, 0.06, DARK, 0, 0.11, 0, 18), X(0.16, 0.05, 0.012, GOLDL, 0, 0.05, 0.185),
    C(0.07, 0.08, 0.1, INK, -0.05, 0.19, 0, 12), C(0.04, 0.05, 0.03, GOLD, -0.05, 0.255, 0, 10),
    C(0.006, 0.004, 0.5, GOLDL, 0.02, 0.42, 0, 5, 0, 0, -0.3), E(0.06, GOLD, 0.07, 0.54, 0, 0.55, 3.2, 0.14, 0, 0, -0.3), E(0.045, GOLDL, 0.075, 0.55, 0.012, 0.4, 2.8, 0.12, 0, 0, -0.3)],
};
