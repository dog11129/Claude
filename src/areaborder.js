// Sichtbare Grenzen der Insel-Erweiterungen (Kiefernwald, Blütenwiese, Kristallhöhle) und die Kulisse dahinter.
// Der begehbare Bereich (areas.js inArea) endete früher an einer unsichtbaren Wand; jetzt steht genau dort ein Holzzaun,
// ein Lattenzaun mit Blütenhecke bzw. eine Felswand. Dahinter dichter Wald, Blütenbäume bzw. dunkler Fels bis zum
// Bildrand. Alles in einem Netz je Gebiet (plus Leuchtteile), damit es keine zusätzlichen Zeichenaufrufe kostet.
import * as M from './models.js';
import { bmv } from './blend.js';
import { AREAS, NODES, KEEP, OBJ24, pathX, areaBlock, BROOK_Z } from './areas.js';
import { DISC24 } from './data.js';

const GAP_S = 1.6; // Ausgang im Süden (areas.js areaExit: |x| ≤ 1.2)
const GAP_N = { wald: 1.3, wiese: 1.0 }; // Bambustor bzw. Steg ins Moor am Nordrand (bamboo.js, moor.js)
const lcg = seed => (i => () => ((i = (i * 48271) % 2147483647) / 2147483647))(seed);

// Strecken im Abstand off hinter dem begehbaren Rand, ohne die Lücken: [x0, z0, x1, z1, nx, nz] (n = nach außen)
function sides(id, off, gs = GAP_S, gn = GAP_N[id] || 0, A = AREAS[id]) {
  const W = A.w + 0.4 + off, D = A.d + 0.4 + off, out = [];
  for (const [z, gap, nz] of [[-D, gn, -1], [D, gs, 1]]) if (gap) out.push([-W, z, -gap, z, 0, nz], [gap, z, W, z, 0, nz]); else out.push([-W, z, W, z, 0, nz]);
  out.push([-W, -D, -W, D, -1, 0], [W, -D, W, D, 1, 0]);
  return out;
}
// Punkte alle ~step Meter entlang der Strecken; die Ecken nur einmal (an der Nord-/Südreihe)
function along(segs, step, f) {
  for (const [x0, z0, x1, z1, nx, nz] of segs) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / step));
    for (let i = nx ? 1 : 0; i <= (nx ? n - 1 : n); i++) f(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, nx, nz, i);
  }
}
// Durchgehende Querbalken (Zaun) entlang der Strecken
const rails = (segs, ys, w, h, c, parts) => { for (const [x0, z0, x1, z1, nx] of segs) for (const y of ys) parts.push(M.box(Math.hypot(x1 - x0, z1 - z0) + w, h, w, c, (x0 + x1) / 2, y, (z0 + z1) / 2, nx ? Math.PI / 2 : 0)); };
// Boden hinter der Grenze (vier Streifen bis weit hinaus, etwas dunkler als drinnen)
function ground(A, off, c, parts) {
  const W = A.w + 0.4 + off, D = A.d + 0.4 + off, R = 16;
  parts.push(M.box(2 * (W + R), 0.01, R, c, 0, -0.012, -D - R / 2), M.box(2 * (W + R), 0.01, R, c, 0, -0.012, D + R / 2), M.box(R, 0.01, 2 * D, c, -W - R / 2, -0.012, 0), M.box(R, 0.01, 2 * D, c, W + R / 2, -0.012, 0));
}
const pine = (x, z, h, k, parts) => {
  const c1 = [0x2f7a3a, 0x3a8a40, 0x468f45][k % 3], c2 = [0x3f8f48, 0x4a9a4c, 0x55a352][k % 3];
  parts.push(M.cyl(0.03 * h, 0.045 * h, h * 0.3, 0x7a4e2e, x, h * 0.15, z, 5), M.cone(h * 0.3, h * 0.45, c1, x, h * 0.42, z, 7), M.cone(h * 0.23, h * 0.37, c2, x, h * 0.63, z, 7), M.cone(h * 0.15, h * 0.3, c1, x, h * 0.83, z, 7));
};
const blossom = (x, z, h, k, parts) => {
  const c = [[0xffb7c8, 0xffd0dc], [0xfff0f4, 0xffe0ea], [0xf7a8c8, 0xffc4dc], [0x9fd67a, 0xb8e28f]][k % 4];
  parts.push(M.cyl(0.05 * h, 0.07 * h, h * 0.5, 0x8a5a36, x, h * 0.25, z, 6), M.ball(h * 0.28, c[0], x, h * 0.62, z, 1.15, 0.85, 1.15, 8), M.ball(h * 0.2, c[1], x + h * 0.15, h * 0.78, z - h * 0.08, 1, 0.85, 1, 7), M.ball(h * 0.18, c[1], x - h * 0.16, h * 0.72, z + h * 0.1, 1, 0.85, 1, 7));
};
const bush = (x, z, r, c, parts) => parts.push(M.ball(r, c, x, r * 0.55, z, 1.25, 0.8, 1.25, 7));
const rock = (r, c, x, y, z, sx, sy, sz, ry) => { const q = M.ball(r, c, 0, 0, 0, sx, sy, sz, 6); q.g.rotateY(ry); q.g.translate(x, y, z); return q; };
// Saum innen am Zaun: Grasbüschel, Blümchen, Kiesel (flach – man läuft darüber)
function hem(id, rnd, cols, parts) {
  along(sides(id, -0.45, 2.2, 1.8), 0.75, (x, z, nx, nz, i) => {
    const px = x + (rnd() - 0.5) * 0.5 * (nz ? 1 : 0) - nx * rnd() * 0.4, pz = z + (rnd() - 0.5) * 0.5 * (nx ? 1 : 0) - nz * rnd() * 0.4, k = i % 4;
    if (k === 0) for (let j = 0; j < 3; j++) parts.push(M.cone(0.05, 0.3 + rnd() * 0.15, 0x5aa84a, px + (j - 1) * 0.08, 0.15, pz + (j % 2) * 0.06, 4, (j - 1) * 0.3, 0, (j - 1) * 0.25));
    else if (k === 2) parts.push(M.cyl(0.01, 0.012, 0.22, 0x58b04c, px, 0.11, pz, 4), M.ball(0.06, cols[i % cols.length], px, 0.24, pz, 1, 0.6, 1, 6));
    else if (k === 3 && rnd() < 0.6) parts.push(M.ball(0.08 + rnd() * 0.08, 0xb8b0a8, px, 0.03, pz, 1.3, 0.55, 1, 5));
  });
}

function wald(A, rnd, parts, glow, far) {
  const fence = sides('wald', 0.35);
  ground(A, 0.35, 0x4c8f40, parts);
  // Holzzaun: Pfosten alle 1,8 m, zwei Querbalken; am Ausgang zwei dicke Torpfosten mit Laternen
  rails(fence, [0.38, 0.74], 0.075, 0.09, 0xa87448, parts);
  along(fence, 1.8, (x, z) => parts.push(M.cyl(0.075, 0.09, 1.0, 0x8a5a36, x, 0.5, z, 6), M.cyl(0.08, 0.075, 0.04, 0xc9925a, x, 1.0, z, 6)));
  for (const s of [-1, 1]) { const x = s * GAP_S, z = A.d + 0.75; parts.push(M.cyl(0.13, 0.15, 1.7, 0x7a4e2e, x, 0.85, z, 7), M.box(0.34, 0.06, 0.34, 0x5a3a22, x, 1.73, z)); glow.push(M.box(0.18, 0.22, 0.18, 0xffd27a, x, 1.88, z)); }
  hem('wald', rnd, [0xffffff, 0xffe066, 0xc9a8ff], parts);
  // Unterholz direkt hinter dem Zaun: Büsche, Farne, ab und zu ein Fliegenpilz
  along(sides('wald', 1.0, 2.2, 2.0), 1.1, (x, z, nx, nz, i) => {
    const j = rnd() * 0.5, px = x + nx * j, pz = z + nz * j;
    bush(px, pz, 0.38 + rnd() * 0.24, [0x3f8a3f, 0x4f9a45, 0x5fae52][i % 3], parts);
    if (i % 4 === 1) parts.push(M.cone(0.28, 0.5, 0x6fbf5c, px - nz * 0.5, 0.25, pz + nx * 0.5, 5), M.cone(0.22, 0.42, 0x5aa84a, px - nz * 0.5 + 0.2, 0.21, pz + nx * 0.5 - 0.1, 5));
    if (i % 9 === 4) parts.push(M.cyl(0.03, 0.04, 0.14, 0xfff2dc, px - nx * 0.5, 0.07, pz - nz * 0.5, 5), M.ball(0.09, 0xe8302a, px - nx * 0.5, 0.15, pz - nz * 0.5, 1, 0.6, 1, 7));
  });
  // Dichter Wald: drei Reihen Kiefern nach hinten immer höher; im Süden (zur Kamera hin) nur kleine Bäume und Büsche
  [[3.1, 2.3, 3.6], [5.2, 2.5, 4.8], [7.6, 2.4, 6]].forEach(([off, step, h], row) => along(sides('wald', off, 2.6 + row, 2.0), step, (x, z, nx, nz, i) => {
    const jx = (rnd() - 0.5) * 1.0, jz = (rnd() - 0.5) * 1.0;
    const to = row ? far : parts; // hintere Reihen: bei Grafik „Niedrig“ ausgeblendet
    if (nz === 1) return row ? bush(x + jx, z + jz, 0.6 + rnd() * 0.4, [0x3f8a3f, 0x4a9248][i % 2], to) : pine(x + jx, z + jz, 1.8 + rnd() * 0.5, i, to);
    pine(x + jx, z + jz, h * (0.85 + rnd() * 0.35), i + row, to);
  }));
}

function wiese(A, rnd, parts, glow, far) {
  const fence = sides('wiese', 0.25).filter(s => s[5] !== 1); // im Süden steht schon ein Lattenzaun (world-extra6.js)
  const W = A.w + 0.65, D = A.d + 0.6;
  fence.push([-W, D, -A.w + 0.1, D, 0, 1], [A.w - 0.1, D, W, D, 0, 1]); // ... an die Seitenzäune anschließen
  ground(A, 0.25, 0x7cc35a, parts);
  // weißer Lattenzaun: Pfosten mit Spitze, zwei Latten
  rails(fence, [0.26, 0.46], 0.05, 0.06, 0xfff3e0, parts);
  along(fence, 1.2, (x, z) => parts.push(M.box(0.09, 0.62, 0.09, 0xfff3e0, x, 0.31, z), M.cone(0.07, 0.12, 0xfff3e0, x, 0.68, z, 4)));
  const cols = [0xff8fab, 0xffffff, 0xc9a8ff, 0xffe066, 0xffb7c8];
  hem('wiese', rnd, cols, parts);
  // Blütenhecke hinter dem Zaun
  along(sides('wiese', 0.85, 2.6, 1.6), 0.85, (x, z, nx, nz, i) => {
    parts.push(M.ball(0.48, i % 2 ? 0x4f9e48 : 0x5aa850, x, 0.42, z, 1.3, 0.95, 1.3, 7));
    for (let k = 0; k < 3; k++) parts.push(M.ball(0.08, cols[(i + k) % 5], x + (rnd() - 0.5) * 0.7, 0.72 + rnd() * 0.12, z + (rnd() - 0.5) * 0.7, 1, 0.7, 1, 5));
  });
  // Blütenhaine dahinter; im Süden niedrige Blütenbüsche
  [[3.0, 2.6, 3.4], [5.4, 2.8, 4.2], [7.8, 2.6, 5]].forEach(([off, step, h], row) => along(sides('wiese', off, 2.8 + row, 1.8), step, (x, z, nx, nz, i) => {
    const jx = (rnd() - 0.5) * 1.2, jz = (rnd() - 0.5) * 1.2;
    const to = row ? far : parts;
    if (nz === 1) { bush(x + jx, z + jz, 0.5 + rnd() * 0.3, 0x5aa850, to); for (let k = 0; k < 3; k++) to.push(M.ball(0.1, cols[(i + k + row) % 5], x + jx + (rnd() - 0.5) * 0.8, 0.75, z + jz + (rnd() - 0.5) * 0.8, 1, 0.7, 1, 5)); return; }
    (i + row) % 3 === 2 ? pine(x + jx, z + jz, h * 1.1, i, to) : blossom(x + jx, z + jz, h * (0.85 + rnd() * 0.3), i + row, to);
  }));
}

function hoehle(A, rnd, parts, glow) {
  const D = A.d + 0.4, stone = [0x5e566c, 0x6e6478, 0x665e74], dark = [0x3a3348, 0x433a52, 0x3e3650];
  ground(A, 0.6, 0x3e3650, parts);
  // Höhe der Wand: im Norden hoch, nach Süden (zur Kamera hin) immer niedriger, damit man hineinsieht
  const tall = (z, nz, hi, lo) => nz === 1 ? lo : nz === -1 ? hi : hi - (hi - lo) * (z + D) / (2 * D);
  // Felswand genau am Rand, eine zweite dahinter, ganz hinten dunkle Felsmassen gegen den Himmel
  [[0.75, 1.0, 0.75, 2.6, 0.75, stone], [2.3, 1.5, 1.3, 3.2, 0.85, stone], [5, 2.6, 2.8, 2.5, 0, dark]].forEach(([off, step, r, hi, lo, cs], row) => along(sides('hoehle', off, GAP_S + 0.4 + row * 0.8, 0), step, (x, z, nx, nz, i) => {
    const sy = tall(z, nz, hi, lo) * (0.7 + rnd() * 0.6), rr = r * (0.75 + rnd() * 0.5);
    if (!sy) return;
    parts.push(rock(rr, cs[i % 3], x + nx * rr * 0.3, rr * sy * 0.42, z + nz * rr * 0.3, 1.1, sy, 1.1, rnd() * 6));
    if (row === 0 && i % 2) parts.push(rock(0.3 + rnd() * 0.2, cs[(i + 1) % 3], x - nx * 0.5 + nz * 0.3, 0.12, z - nz * 0.5 + nx * 0.3, 1.3, 0.7, 1, rnd() * 6)); // Brocken am Fuß
    if (row === 0 && i % 3 === 0) glow.push(M.cone(0.1, 0.55 + rnd() * 0.3, [0xc9a8ff, 0x8fd4ff, 0xff9ad8, 0x9ff0ff][i % 4], x - nx * 0.5, 0.3, z - nz * 0.5, 5, nz * 0.35, 0, -nx * 0.35));
    if (row === 0 && i % 4 === 2) glow.push(M.cyl(0.32, 0.32, 0.012, 0x6fe0c8, x - nx * 0.7, 0.01, z - nz * 0.7, 9)); // Leuchtmoos am Fuß der Wand
    if (row === 1 && nz !== 1 && i % 2) parts.push(M.cone(0.22, 1.1 + rnd() * 0.8, 0x7e748a, x - nx * 0.9, 0.5, z - nz * 0.9, 6)); // Tropfsteine vor der Wand
  }));
  // Höhlenmund im Süden: zwei große Felsen am Ausgang
  for (const s of [-1, 1]) parts.push(rock(0.9, 0x5e566c, s * (GAP_S + 0.7), 0.7, D + 0.9, 1, 1.5, 1, s));
}

// Sonnenhang (extras19.js PLACES.hang, |x| ≤ w): Lattenzaun jetzt auch links und rechts, dahinter Hecke und Obstwiese
function hang(P, rnd, parts) {
  const W = P.w + 0.5, D = P.d + 0.5;
  for (const s of [-1, 1]) {
    for (let z = -D + 0.55; z < D; z += 0.55) parts.push(M.box(0.05, 0.7, 0.12, 0xfff3e0, s * W, 0.35, z), M.cone(0.07, 0.12, 0xfff3e0, s * W, 0.76, z, 4, 0, Math.PI / 4));
    parts.push(M.box(0.03, 0.05, 2 * D, 0xf2e6d0, s * (W + 0.02), 0.5, 0));
    for (let z = -D - 6; z <= D + 0.6; z += 1.1) bush(s * (W + 0.9 + rnd() * 0.5), z, 0.45 + rnd() * 0.2, rnd() < 0.5 ? 0x5aa850 : 0x4f9e48, parts);
    for (let z = -D - 5; z <= D; z += 2.6) blossom(s * (W + 3 + rnd() * 1.5), z + rnd(), 2.6 + rnd(), 3, parts), blossom(s * (W + 6.5 + rnd() * 2), z + 1.3 + rnd(), 3 + rnd(), (z | 0) % 2 ? 3 : 0, parts);
  }
}
// Sonnenbucht (PLACES.bucht): Felsen schließen die Bucht links und rechts (im Norden höher), im Süden ein Seilzaun mit Dünengras
function bucht(P, rnd, parts) {
  const W = P.w + 0.4, sand = [0xc8bca8, 0xb9ab96, 0xa89c8a];
  for (const s of [-1, 1]) {
    for (let z = -P.d + 0.6; z <= P.d + 1.8; z += 0.95) {
      const t = (P.d + 1.8 - z) / (2 * P.d + 1.2), r = 0.7 + rnd() * 0.35;
      parts.push(rock(r, sand[(z * 3 | 0) & 1], s * (W + r * 0.75), r * 0.4, z, 1.1, 0.8 + t * 1.6, 1, rnd() * 6));
      parts.push(rock(r * 1.4, sand[1 + ((z * 2 | 0) & 1)], s * (W + 2.2 + rnd()), r * 0.5, z + 0.4, 1.1, 0.9 + t * 2.2, 1.1, rnd() * 6));
      if (rnd() < 0.5) for (let j = 0; j < 3; j++) parts.push(M.cone(0.05, 0.4 + rnd() * 0.2, 0x9ab86a, s * (W - 0.1) + (j - 1) * 0.1, 0.2, z + 0.3, 4, (j - 1) * 0.3, 0, (j - 1) * 0.3)); // Dünengras
    }
  }
  // Seilzaun im Süden mit Lücke zum Steg
  for (const s of [-1, 1]) {
    for (let x = GAP_S; x <= W; x += 1.8) parts.push(M.cyl(0.06, 0.07, 0.8, 0x9a7a5a, s * x, 0.4, P.d + 0.5, 6));
    parts.push(M.box(W - GAP_S, 0.03, 0.03, 0xe8d8b0, s * (W + GAP_S) / 2, 0.62, P.d + 0.5), M.box(W - GAP_S, 0.03, 0.03, 0xe8d8b0, s * (W + GAP_S) / 2, 0.36, P.d + 0.5));
    for (let x = GAP_S + 0.8; x < W; x += 1.3 + rnd()) for (let j = 0; j < 3; j++) parts.push(M.cone(0.05, 0.4 + rnd() * 0.25, 0x9ab86a, s * x + (j - 1) * 0.1, 0.2, P.d + 0.9, 4, (j - 1) * 0.3, 0, (j - 1) * 0.3));
  }
}
// Seerosenmoor (moor.js MOOR, begehbar bis |x| ≤ w, |z| ≤ d): Knüppelzaun mit Rohrkolben, dahinter Büsche, Birken und Fichten; Tor im Süden steht schon
const birch = (x, z, h, parts) => parts.push(M.cyl(0.08 * h / 3, 0.11 * h / 3, h, 0xf2efe6, x, h / 2, z, 6), M.box(0.1, 0.04, 0.02, 0x333333, x, h * 0.35, z + 0.09), M.box(0.08, 0.03, 0.02, 0x333333, x, h * 0.6, z + 0.08),
  M.ball(h * 0.33, 0x8fbf5a, x, h * 1.08, z, 1, 1.2, 1, 7), M.ball(h * 0.22, 0x7fb04e, x + h * 0.12, h * 0.9, z + h * 0.08, 1, 1, 1, 6));
const cattail = (x, z, rnd, parts) => { for (let j = 0; j < 4; j++) { const h = 0.8 + rnd() * 0.5, a = j * 1.7 + rnd(), px = x + Math.cos(a) * 0.12, pz = z + Math.sin(a) * 0.12; parts.push(M.cyl(0.015, 0.02, h, 0x8a9a4a, px, h / 2, pz, 4)); if (j % 2) parts.push(M.cyl(0.04, 0.04, 0.18, 0x7a4a2a, px, h, pz, 5)); } };
function moor(P, rnd, parts) {
  const fence = sides(null, 0.1, 1.55, 0, P), D = P.d + 0.5;
  ground(P, 0.1, 0x5f8a48, parts);
  rails(fence, [0.32, 0.6], 0.06, 0.06, 0x8a6a48, parts);
  along(fence, 1.5, (x, z) => parts.push(M.cyl(0.06, 0.08, 0.85, 0x6a4a2e, x, 0.42, z, 6)));
  along(sides(null, -0.25, 2.4, 0, P), 1.7, (x, z, nx, nz, i) => i % 2 ? cattail(x, z, rnd, parts) : parts.push(M.cone(0.05, 0.35 + rnd() * 0.15, 0x7a9a4a, x, 0.17, z, 4, 0.2, 0, -0.2), M.cone(0.05, 0.3, 0x8aa85a, x + 0.1, 0.15, z, 4, -0.2, 0, 0.25)));
  along(sides(null, 1.1, 2.4, 0, P), 1.2, (x, z, nx, nz) => bush(x + nx * rnd() * 0.4, z + nz * rnd() * 0.4, 0.42 + rnd() * 0.25, rnd() < 0.5 ? 0x5f8a44 : 0x6a9450, parts));
  along(sides(null, 3.2, 99, 0, P).filter(q => q[5] !== 1), 2.4, (x, z, nx, nz, i) => { if (z > D - 1) return; const px = x + nx * rnd(), pz = z + nz * rnd(); i % 3 === 1 ? pine(px, pz, 3.2 + rnd(), i, parts) : birch(px, pz, 2.6 + rnd() * 0.8, parts); });
  along(sides(null, 6.2, 99, 0, P).filter(q => q[5] !== 1), 2.8, (x, z, nx, nz, i) => { if (z > D - 2) return; const px = x + nx * rnd() * 1.5, pz = z + nz * rnd() * 1.5; i % 2 ? pine(px, pz, 4.4 + rnd() * 1.4, i, parts) : birch(px, pz, 3.2 + rnd(), parts); });
}
// Bambushain (bamboo.js BAMBUS, Südzaun und Tor stehen schon): Bambuszaun an den drei anderen Seiten, dahinter eine dichte Bambuswand
const stalks = (x, z, h, rnd, parts) => { for (let i = 0; i < 5; i++) { const a = i * 1.3 + rnd(), r = 0.1 + (i % 3) * 0.13, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, hh = h * (0.7 + rnd() * 0.4);
  parts.push(M.cyl(0.05, 0.06, hh, i % 2 ? 0x7fbf4a : 0x6aac3e, bx, hh / 2, bz, 5), M.ball(0.32, 0x8fd068, bx, hh, bz, 1, 0.45, 1.3, 6), M.ball(0.24, 0x9adb72, bx + 0.15, hh - 0.5, bz, 1.3, 0.4, 0.8, 5)); } };
function bambus(P, rnd, parts) {
  const fence = sides(null, 0.4, 99, 0, P).filter(q => q[5] !== 1);
  ground(P, 0.4, 0x4f8a3e, parts);
  rails(fence, [0.3, 0.7], 0.04, 0.04, 0x6a8a3a, parts);
  along(fence, 0.5, (x, z) => parts.push(M.cyl(0.04, 0.04, 0.9 + (Math.abs(x * 7 + z * 3) % 1) * 0.12, 0x8fbf5a, x, 0.45, z, 6)));
  along(sides(null, 1.8, 99, 0, P).filter(q => q[5] !== 1), 2.1, (x, z, nx, nz) => stalks(x + nx * rnd() * 0.5, z + nz * rnd() * 0.5, 4.6 + rnd() * 1.2, rnd, parts));
  along(sides(null, 4.4, 99, 0, P).filter(q => q[5] !== 1), 2.4, (x, z, nx, nz) => stalks(x + nx * rnd(), z + nz * rnd(), 5.6 + rnd() * 1.5, rnd, parts));
  for (const s of [-1, 1]) for (let x = 2.2; x < P.w + 3; x += 1.1 + rnd() * 0.6) for (let j = 0; j < 3; j++) parts.push(M.cone(0.06, 0.4 + rnd() * 0.2, 0x5aa04a, s * x + (j - 1) * 0.1, 0.2, P.d + 1.6 + rnd() * 0.6, 4, (j - 1) * 0.3, 0, (j - 1) * 0.3)); // Farn vor dem Südzaun (niedrig, die Kamera schaut von Süden)
}
// Boden innen abwechslungsreicher: flache Flecken (Moos, Laub, Kleeinseln) immer, Farne, Blumen und Steine nicht auf „Niedrig“
function inner(id, A, rnd, flat, fine) {
  const wald = id === 'wald', disc = DISC24.filter(d => d[4] === id).map(d => [d[5], d[6]]);
  const spot = (r, solid) => {
    for (let t = 0; t < 60; t++) {
      const x = (rnd() * 2 - 1) * (A.w - 1.2 - r), z = (rnd() * 2 - 1) * (A.d - 1.2 - r);
      if (Math.abs(x - pathX(id, z)) < 1.4 + r || areaBlock(id, x, z, 0.3 + r) || (wald && Math.abs(z - BROOK_Z(x)) < 0.9 + r)) continue;
      if (solid && (KEEP[id].some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr) || NODES[id].some(n => Math.hypot(n.x - x, n.z - z) < 0.9 + r)
        || [...Object.values(OBJ24[id]), ...disc].some(([ox, oz]) => Math.hypot(ox - x, oz - z) < 1.5))) continue;
      return [x, z];
    }
    return null;
  };
  const patch = (r, c, sx, h = 0.004) => { const p = spot(r * Math.max(1, sx), false); if (!p) return; const q = M.cyl(r, r, 0.01, c, 0, 0, 0, 16); q.g.scale(1, 1, sx); q.g.rotateY(rnd() * 3); q.g.translate(p[0], h, p[1]); flat.push(q); return p; };
  const tuft = (x, z, c) => { for (let j = 0; j < 3; j++) fine.push(M.cone(0.05, 0.28 + rnd() * 0.15, c, x + (j - 1) * 0.08, 0.14, z + (j % 2) * 0.06, 4, (j - 1) * 0.3, 0, (j - 1) * 0.25)); };
  const stone = (c, moss) => { const p = spot(0.3, true); if (!p) return; const r = 0.14 + rnd() * 0.16, ry = rnd() * 3; fine.push(rock(r, c, p[0], 0.04, p[1], 1.3, 0.6, 1, ry)); if (moss) fine.push(rock(r * 0.85, moss, p[0], 0.04 + r * 0.32, p[1], 1.2, 0.28, 0.9, ry)); };
  for (let i = 0; i < 26; i++) { const p = spot(0.2, true); if (p) tuft(p[0], p[1], wald ? 0x4a9a42 : 0x6ab852); }
  if (wald) {
    for (let i = 0; i < 24; i++) patch(0.5 + rnd() * 0.8, [0x3f7f36, 0x4e8c3a, 0x6e7a3a, 0x8a7048][i % 4], 0.6 + rnd() * 0.5);
    for (let i = 0; i < 16; i++) { const p = spot(0.4, false); if (p) for (let j = 0; j < 6; j++) { const q = M.box(0.13, 0.008, 0.09, [0xc8742c, 0xd9a03a, 0xa0522d][(i + j) % 3], 0, 0, 0); q.g.rotateY(rnd() * 3); q.g.translate(p[0] + (rnd() - 0.5) * 0.6, 0.008 + j * 0.002, p[1] + (rnd() - 0.5) * 0.6); flat.push(q); } }
    for (let i = 0; i < 18; i++) { const p = spot(0.35, true); if (p) for (let j = 0; j < 6; j++) { const a = j * 1.05 + rnd() * 0.3, t = 0.75 + rnd() * 0.2; fine.push(M.cone(0.06, 0.5 + rnd() * 0.15, j % 2 ? 0x3d8a3a : 0x4f9c44, p[0] + Math.cos(a) * 0.12, 0.2, p[1] + Math.sin(a) * 0.12, 4, Math.sin(a) * t, 0, -Math.cos(a) * t)); } }
    for (let i = 0; i < 12; i++) stone(0x8a8a80, 0x5a9a44);
  } else {
    for (let i = 0; i < 22; i++) patch(0.7 + rnd() * 0.9, [0x9ad56e, 0x74b856, 0xa8dc78][i % 3], 0.6 + rnd() * 0.5);
    const cols = [0xff8fb0, 0xffd84a, 0xb68cff, 0xffffff, 0xff6a5a, 0x7ab8ff];
    for (let i = 0; i < 10; i++) { const p = patch(0.4 + rnd() * 0.3, 0x5fa84a, 1, 0.006); if (p) for (let j = 0; j < 4; j++) fine.push(M.ball(0.035, 0xffffff, p[0] + (rnd() - 0.5) * 0.5, 0.05, p[1] + (rnd() - 0.5) * 0.5, 1, 0.7, 1, 5)); }
    for (let i = 0; i < 24; i++) { const p = spot(0.45, true); if (!p) continue; const c1 = cols[i % 6], c2 = cols[(i + 2) % 6];
      for (let j = 0; j < 6; j++) { const x = p[0] + (rnd() - 0.5) * 0.8, z = p[1] + (rnd() - 0.5) * 0.8, h = 0.2 + rnd() * 0.14; fine.push(M.cyl(0.01, 0.012, h, 0x58b04c, x, h / 2, z, 4), M.ball(0.055, j % 3 ? c1 : c2, x, h + 0.02, z, 1, 0.6, 1, 6)); } }
    for (let i = 0; i < 6; i++) stone(0xb8b0a8);
  }
}
const finish = (name, parts, glow, X, Z) => { const to = q => (q.g.translate(X, 0, Z), q); return bmv(name, parts.map(to), glow.map(to), false); };
export function areaBorder(id) {
  const A = AREAS[id], parts = [], glow = [], far = [];
  (id === 'wald' ? wald : id === 'wiese' ? wiese : hoehle)(A, lcg(id.length * 3131 + 31), parts, glow, far);
  if (!A.cave) inner(id, A, lcg(id.length * 577 + 11), parts, far);
  const m = finish('zone31_border_' + id, parts, glow, A.x, A.z);
  if (far.length) m.add(m.userData.far = finish('zone31_far_' + id, far, [], A.x, A.z));
  m.userData.lights = id === 'wald' ? [-1, 1].map(s => [A.x + s * GAP_S, A.z + A.d + 0.75]) : []; // Torlaternen leuchten nachts
  return m;
}
export function placeBorder(id, P) { // Sonnenhang & Sonnenbucht (world-extra14.js), Seerosenmoor & Bambushain (world-extra4.js)
  const parts = [];
  ({ hang, bucht, moor, bambus })[id](P, lcg(id.length * 717 + 3), parts);
  return finish('zone31_border_' + id, parts, [], P.x, P.z);
}
