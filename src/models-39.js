// Modelle für Inselleben 39: Meerjungfrau-Reihe, Winterschmuck aus Zierkugeln, Geschenkeberg, zehn Stücke für den Laden,
// dazu vier Kleinigkeiten für die Tasche. Format wie models-36.js (Grundformen, die blender/remaster.py nachbaut). Alles eigene Entwürfe.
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
const PEARL = 0xf6eefc, SHELL = 0xffc9d6, SHELLD = 0xf29ab0, SEA = 0x7fd3d0, SEAD = 0x4fa9b0, CORAL = 0xff8a7a, GOLD = 0xf2c84a, SAND = 0xf2e2b8;
const WOOD = 0xc99260, WOODD = 0x8f603c, CREAM = 0xfff4dc, LEAF = 0x5aa83a, LEAFD = 0x3f8a34, RED = 0xe0483e, BLUE = 0x4f8fe0, WHITE = 0xffffff, DARK = 0x3a3434, METAL = 0xb8c0c8, GLOWY = 0xfff0b0;
const BAUBLE = [RED, GOLD, BLUE, 0x8fd08a, 0xf29ac0, WHITE];
// Muschelfächer: sieben Rippen, die von unten nach oben aufgehen
const fan = (r, c, c2, x, y, z, flat = 0.25) => Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.3; return B(r * 0.36, i % 2 ? c2 : c, x + Math.sin(a) * r * 0.62, y + Math.cos(a) * r * 0.62, z, 0.75, 1.9, flat); });
const legs = (w, d, h, c, r = 0.03) => [-1, 1].flatMap(sx => [-1, 1].map(sz => C(r, r * 0.8, h, c, sx * w, h / 2, sz * d, 8)));

export const FURN_39 = {
  // ---------- Meerjungfrau-Reihe ----------
  meer_bett: () => [X(1.7, 0.2, 1.8, SEAD, 0, 0.14, 0.05), X(1.62, 0.16, 1.62, PEARL, 0, 0.32, 0.1), X(1.62, 0.1, 0.9, SEA, 0, 0.42, 0.42), B(0.2, WHITE, -0.4, 0.46, -0.5, 1.3, 0.5, 0.8), B(0.2, WHITE, 0.4, 0.46, -0.5, 1.3, 0.5, 0.8),
    ...fan(0.85, SHELL, SHELLD, 0, 0.3, -0.86, 0.3), B(0.09, PEARL, 0, 0.36, -0.8)],
  meer_sofa: () => [X(1.7, 0.22, 0.7, SEAD, 0, 0.2, 0.03), X(1.6, 0.12, 0.62, SEA, 0, 0.37, 0.06), ...fan(0.6, SHELL, SHELLD, -0.42, 0.3, -0.33, 0.3), ...fan(0.6, SHELL, SHELLD, 0.42, 0.3, -0.33, 0.3),
    B(0.14, PEARL, -0.84, 0.42, 0.03, 0.7, 1, 2.2), B(0.14, PEARL, 0.84, 0.42, 0.03, 0.7, 1, 2.2)],
  meer_sessel: () => [C(0.3, 0.24, 0.22, SEAD, 0, 0.14, 0.02), C(0.3, 0.3, 0.1, SEA, 0, 0.3, 0.04), ...fan(0.62, SHELL, SHELLD, 0, 0.26, -0.26, 0.3), B(0.06, PEARL, 0, 0.3, -0.2)],
  meer_tisch: () => [C(0.07, 0.16, 0.12, CORAL, 0, 0.06, 0, 8), C(0.05, 0.07, 0.3, CORAL, 0, 0.25, 0, 8), B(0.07, CORAL, -0.1, 0.3, 0.02, 0.7, 1.6, 0.7), B(0.07, CORAL, 0.1, 0.34, -0.02, 0.7, 1.6, 0.7),
    C(0.42, 0.4, 0.05, PEARL, 0, 0.45, 0, 20), T(0.4, 0.02, SHELLD, 0, 0.47, 0, PI / 2)],
  meer_kommode: () => [X(0.8, 0.62, 0.46, SEAD, 0, 0.37, 0), X(0.84, 0.05, 0.5, PEARL, 0, 0.7, 0), X(0.7, 0.2, 0.02, SEA, 0, 0.5, 0.235), X(0.7, 0.2, 0.02, SEA, 0, 0.24, 0.235),
    B(0.035, GOLD, 0, 0.5, 0.26), B(0.035, GOLD, 0, 0.24, 0.26), ...legs(0.34, 0.17, 0.06, GOLD), ...fan(0.2, SHELL, SHELLD, 0, 0.72, 0, 0.3)],
  meer_lampe: () => [[C(0.14, 0.17, 0.05, SEAD, 0, 0.025, 0), ...fan(0.3, SHELL, SHELLD, 0, 0.05, -0.04, 0.3), B(0.05, CORAL, 0, 0.09, 0.06)], [B(0.1, GLOWY, 0, 0.2, 0.04)]],
  meer_spiegel: () => [C(0.2, 0.24, 0.06, SEAD, 0, 0.03, 0), C(0.03, 0.03, 0.5, GOLD, 0, 0.3, 0, 8), ...fan(0.5, SHELL, SHELLD, 0, 0.56, -0.02, 0.2), C(0.27, 0.27, 0.03, 0xcfe8f4, 0, 0.9, 0.03, 20, PI / 2), T(0.27, 0.025, PEARL, 0, 0.9, 0.03)],
  meer_harfe: () => [X(0.5, 0.08, 0.26, SEAD, 0, 0.04, 0), C(0.035, 0.045, 1.2, GOLD, -0.2, 0.66, 0, 8), C(0.03, 0.03, 0.62, GOLD, 0.04, 1.2, 0, 8, 0, 0, PI / 2 - 0.5), ...fan(0.3, SHELL, SHELLD, 0.22, 0.06, 0, 0.3),
    ...Array.from({ length: 6 }, (_, i) => C(0.006, 0.006, 0.98 - i * 0.13, PEARL, -0.13 + i * 0.075, 0.58 - i * 0.045, 0, 4)), B(0.05, PEARL, -0.2, 1.3, 0)],
  // ---------- Winterschmuck ----------
  kugelkranz: () => [T(0.3, 0.07, LEAFD, 0, 1.3, 0.05), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return B(0.06, BAUBLE[i % 6], Math.cos(a) * 0.3, 1.3 + Math.sin(a) * 0.3, 0.11); }), X(0.16, 0.1, 0.03, RED, 0, 0.98, 0.12, 0, 0, 0.3), X(0.16, 0.1, 0.03, RED, 0, 0.98, 0.12, 0, 0, -0.3)],
  leuchtstern: () => [[C(0.1, 0.12, 0.04, WOODD, 0, 0.02, 0), C(0.012, 0.012, 0.14, GOLD, 0, 0.1, 0, 6)], [...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2; return K(0.05, 0.16, GLOWY, Math.sin(a) * 0.1, 0.3 + Math.cos(a) * 0.1, 0, 6, 0, 0, -a); }), B(0.07, GLOWY, 0, 0.3, 0, 1, 1, 0.6)]],
  kugelbaum: () => [C(0.1, 0.08, 0.1, RED, 0, 0.05, 0, 10), C(0.02, 0.02, 0.1, WOODD, 0, 0.14, 0, 6), K(0.2, 0.26, LEAFD, 0, 0.3, 0, 10), K(0.15, 0.22, LEAF, 0, 0.44, 0, 10), K(0.1, 0.18, LEAFD, 0, 0.56, 0, 10),
    ...Array.from({ length: 7 }, (_, i) => { const a = i * 2.4, y = 0.24 + i * 0.05, r = 0.17 - i * 0.02; return B(0.03, BAUBLE[i % 6], Math.cos(a) * r, y, Math.sin(a) * r); }), B(0.035, GOLD, 0, 0.67, 0)],
  kugelgirlande: () => [...Array.from({ length: 9 }, (_, i) => { const x = (i - 4) * 0.105, y = 1.52 - Math.cos((i - 4) / 4 * PI / 2) * 0.16; return B(0.05, BAUBLE[i % 6], x, y, 0.06); }), X(0.9, 0.015, 0.015, LEAFD, 0, 1.5, 0.05)],
  wichtelberg: () => [X(0.42, 0.26, 0.42, RED, -0.12, 0.13, 0.02), X(0.44, 0.04, 0.08, GOLD, -0.12, 0.27, 0.02), X(0.08, 0.04, 0.44, GOLD, -0.12, 0.27, 0.02), X(0.3, 0.2, 0.3, BLUE, 0.24, 0.1, -0.1, 0, 0.3), X(0.32, 0.03, 0.06, WHITE, 0.24, 0.21, -0.1, 0, 0.3),
    X(0.26, 0.2, 0.26, 0x8fd08a, 0, 0.37, 0, 0, 0.5), X(0.28, 0.03, 0.06, RED, 0, 0.48, 0, 0, 0.5), B(0.05, RED, 0, 0.52, 0), X(0.18, 0.14, 0.18, 0xf29ac0, 0.2, 0.07, 0.22, 0, -0.2), B(0.035, GOLD, 0.2, 0.16, 0.22)],
  // ---------- Laden ----------
  sitzsack: () => [B(0.36, 0xe8a04a, 0, 0.2, 0.02, 1, 0.6, 1), B(0.28, 0xf2b25e, 0, 0.36, -0.1, 1, 0.75, 0.8), B(0.2, 0xd88a34, 0, 0.3, 0.14, 1.2, 0.4, 0.8)],
  leiterregal: () => [...[-1, 1].map(s => X(0.04, 1.5, 0.05, WOODD, s * 0.33, 0.74, -0.12, -0.16)), ...[0, 1, 2, 3].map(i => X(0.66, 0.035, 0.4 - i * 0.07, WOOD, 0, 0.2 + i * 0.36, 0.02 - i * 0.045)),
    B(0.08, LEAF, -0.18, 0.31, 0.06), C(0.06, 0.05, 0.08, CORAL, -0.18, 0.25, 0.06, 10), X(0.06, 0.2, 0.14, BLUE, 0.1, 0.67, 0), X(0.06, 0.24, 0.14, RED, 0.17, 0.69, 0), X(0.06, 0.18, 0.14, GOLD, 0.24, 0.66, 0), B(0.07, CREAM, 0, 1.02, -0.03), C(0.05, 0.06, 0.12, SEA, 0.12, 1.36, -0.08, 10)],
  teewagen: () => [X(0.62, 0.03, 0.4, WOOD, 0, 0.62, 0), X(0.62, 0.03, 0.4, WOOD, 0, 0.28, 0), ...legs(0.28, 0.17, 0.66, METAL, 0.016).map(p => { p.g.translate(0, 0.04, 0); return p; }), ...[-1, 1].flatMap(sx => [-1, 1].map(sz => C(0.05, 0.05, 0.03, DARK, sx * 0.28, 0.05, sz * 0.17, 10, PI / 2))),
    C(0.02, 0.02, 0.3, METAL, 0.36, 0.72, 0, 6, PI / 2), B(0.09, CREAM, -0.12, 0.71, 0, 1, 0.8, 1), K(0.03, 0.08, CREAM, -0.02, 0.72, 0, 6, 0, 0, -PI / 2), C(0.035, 0.03, 0.05, CREAM, 0.12, 0.66, 0.08, 10), C(0.035, 0.03, 0.05, CREAM, 0.14, 0.66, -0.08, 10), C(0.12, 0.12, 0.02, SHELL, 0, 0.3, 0, 14), B(0.05, CORAL, 0, 0.34, 0)],
  kraeuterregal: () => [X(0.7, 0.04, 0.26, WOOD, 0, 0.3, 0), X(0.7, 0.04, 0.26, WOOD, 0, 0.72, 0), X(0.7, 0.04, 0.26, WOOD, 0, 1.14, 0), ...[-1, 1].map(s => X(0.04, 1.2, 0.26, WOODD, s * 0.35, 0.6, 0)),
    ...[0, 1, 2].flatMap(r => [-1, 0, 1].flatMap(i => [C(0.07, 0.055, 0.1, CORAL, i * 0.2, 0.37 + r * 0.42, 0.02, 10), B(0.085, (i + r) % 2 ? LEAF : LEAFD, i * 0.2, 0.48 + r * 0.42, 0.02, 1, 1.1 + ((i + r + 3) % 3) * 0.2, 1)]))],
  globusbar: () => [C(0.2, 0.24, 0.05, WOODD, 0, 0.025, 0), C(0.03, 0.03, 0.5, WOOD, 0, 0.3, 0, 8), T(0.3, 0.018, GOLD, 0, 0.85, 0), B(0.27, BLUE, 0, 0.85, 0), B(0.1, LEAF, 0.2, 0.92, 0.12, 1, 1.3, 0.5), B(0.12, LEAF, -0.12, 0.8, 0.21, 1.4, 1, 0.4), B(0.09, LEAF, -0.05, 0.98, -0.2, 1.2, 1, 0.5), B(0.03, GOLD, 0, 1.14, 0)],
  schminktisch: () => [X(0.8, 0.05, 0.42, CREAM, 0, 0.62, 0), X(0.76, 0.12, 0.38, SHELL, 0, 0.54, 0), ...legs(0.34, 0.16, 0.5, CREAM, 0.025), B(0.025, GOLD, -0.15, 0.54, 0.2), B(0.025, GOLD, 0.15, 0.54, 0.2),
    C(0.24, 0.24, 0.03, 0xcfe8f4, 0, 1.02, -0.17, 20, PI / 2), T(0.24, 0.03, GOLD, 0, 1.02, -0.17), C(0.03, 0.03, 0.14, GOLD, 0, 0.72, -0.17, 6), C(0.03, 0.025, 0.08, 0xf29ac0, -0.24, 0.69, 0.05, 8), C(0.025, 0.025, 0.1, RED, 0.22, 0.7, 0.04, 8), B(0.04, PEARL, 0.1, 0.68, 0.08)],
  garderobe: () => [C(0.24, 0.28, 0.05, WOODD, 0, 0.025, 0), C(0.035, 0.035, 1.6, WOOD, 0, 0.84, 0, 8), B(0.05, WOODD, 0, 1.66, 0), ...[0, 1, 2, 3].map(i => C(0.018, 0.018, 0.22, WOODD, Math.cos(i * PI / 2) * 0.09, 1.48, Math.sin(i * PI / 2) * 0.09, 6, 0, -i * PI / 2, -0.9)),
    X(0.26, 0.5, 0.08, 0x6f8cc8, 0.2, 1.14, 0, 0, 0, 0.08), B(0.14, RED, -0.2, 1.42, 0, 1, 0.55, 1), C(0.16, 0.16, 0.02, RED, -0.2, 1.37, 0, 14), X(0.05, 0.7, 0.05, GOLD, 0, 1.02, 0.19, 0, 0, 0.1)],
  zimmerzelt: () => [K(0.85, 1.4, CREAM, 0, 0.72, 0, 5, 0, PI / 5), ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2 + PI / 5; return C(0.02, 0.02, 1.7, WOOD, Math.sin(a) * 0.42, 0.78, Math.cos(a) * 0.42, 6, 0.52 * Math.cos(a), 0, -0.52 * Math.sin(a)); }),
    C(0.7, 0.7, 0.03, SHELL, 0, 0.02, 0, 16), B(0.18, 0xf2b25e, -0.15, 0.1, 0.12, 1, 0.5, 1), B(0.16, SEA, 0.2, 0.09, 0, 1, 0.5, 1), ...Array.from({ length: 5 }, (_, i) => K(0.05, 0.1, BAUBLE[i], (i - 2) * 0.2, 1.02 - Math.abs(i - 2) * 0.3, 0.52 - Math.abs(i - 2) * 0.04, 4, PI))],
  kaugummiautomat: () => [C(0.12, 0.15, 0.06, RED, 0, 0.03, 0), C(0.04, 0.04, 0.16, METAL, 0, 0.14, 0, 8), X(0.2, 0.12, 0.2, RED, 0, 0.27, 0), X(0.06, 0.04, 0.02, METAL, 0, 0.26, 0.105), B(0.16, 0xdff2fb, 0, 0.47, 0),
    ...Array.from({ length: 9 }, (_, i) => B(0.035, BAUBLE[i % 6], Math.cos(i * 2.2) * 0.08, 0.4 + (i % 3) * 0.045, Math.sin(i * 2.2) * 0.08)), C(0.07, 0.1, 0.04, RED, 0, 0.64, 0)],
  jukebox: () => [[X(0.72, 0.9, 0.44, 0xc84a3a, 0, 0.45, 0), C(0.36, 0.36, 0.44, 0xc84a3a, 0, 0.9, 0, 18, PI / 2), X(0.5, 0.3, 0.02, DARK, 0, 0.36, 0.225), ...[-1, 0, 1].map(i => X(0.03, 0.26, 0.03, GOLD, i * 0.13, 0.36, 0.235)), X(0.62, 0.05, 0.46, GOLD, 0, 0.03, 0), C(0.12, 0.12, 0.02, DARK, 0, 0.92, 0.23, 18, PI / 2)],
    [T(0.3, 0.035, GLOWY, 0, 0.9, 0.2), X(0.5, 0.1, 0.02, 0xbff0ff, 0, 0.62, 0.225)]],
};
// Für die Tasche (itemmodels.js NEW_MODELS)
export const ITEMS_39 = {
  geschenkpapier: () => [C(0.07, 0.07, 0.5, RED, 0, 0.08, 0, 12, 0, 0, PI / 2), C(0.072, 0.072, 0.06, GOLD, -0.12, 0.08, 0, 12, 0, 0, PI / 2), C(0.072, 0.072, 0.06, GOLD, 0.12, 0.08, 0, 12, 0, 0, PI / 2), B(0.04, GOLD, 0, 0.17, 0, 1.6, 0.6, 1)],
  wespe: () => [B(0.09, GOLD, -0.08, 0.2, 0, 1.4, 1, 1), B(0.07, DARK, 0.06, 0.2, 0), B(0.06, GOLD, 0.15, 0.21, 0), T(0.085, 0.012, DARK, -0.06, 0.2, 0), T(0.07, 0.012, DARK, -0.13, 0.2, 0), K(0.02, 0.08, DARK, -0.24, 0.2, 0, 6, 0, 0, PI / 2),
    B(0.1, 0xeaf6ff, 0.02, 0.3, 0.08, 1.2, 0.15, 0.6), B(0.1, 0xeaf6ff, 0.02, 0.3, -0.08, 1.2, 0.15, 0.6)],
  zierkugel: () => [B(0.16, RED, 0, 0.18, 0), C(0.04, 0.045, 0.04, GOLD, 0, 0.35, 0, 8), T(0.03, 0.008, GOLD, 0, 0.39, 0), T(0.13, 0.012, GOLD, 0, 0.2, 0, PI / 2)],
  perlmutt: () => [B(0.16, PEARL, 0, 0.07, 0, 1.2, 0.3, 1), B(0.12, SHELL, 0.04, 0.1, 0.02, 1.1, 0.25, 0.9), B(0.05, 0xdff2fb, -0.04, 0.13, 0.03)],
};
