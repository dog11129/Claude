// Modelle für Inselleben 25 „Wohnträume“: zehn Möbelserien (je 25 Stücke, aus einem Bauplan je Möbelart und dem Stil
// der Serie: Farben, Beine, Lampenschirm, Motiv, Teppichmuster) und 100 Deko-Sachen.
// Format wie models-24.js (Grundformen, die blender/remaster.py in Blender nachbaut – siehe ART.md).
// Zweites Feld einer Liste = leuchtende Teile. Ursprung = Mitte der Grundfläche am Boden, vorne = +z, Wand bei z ≈ -0.47.
import * as THREE from '../vendor/three.module.min.js';
import { SERIES25, TYPES25 } from './furni-data25.js';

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
const TA = (R, t, c, x, y, z, ry = 0, arc = TAU, rx = 0) => put(plain(new THREE.TorusGeometry(R, t, 6, 20, arc)), c, x, y, z, rx, ry, 0); // stehender Ring, um y gedreht
// gedrehte Ellipsoide (Blätter, Flügel): erst skalieren, dann drehen
const E = (r, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, w = 10, h = 7) => put(plain(new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz)), c, x, y, z, rx, ry, rz);
function soft(w, h, d, c, x = 0, y = 0, z = 0, e = 0.3, ry = 0) {
  const g = new THREE.SphereGeometry(1, 12, 8), a = g.attributes.position.array;
  for (let i = 0; i < a.length; i++) a[i] = Math.sign(a[i]) * Math.abs(a[i]) ** e;
  g.userData.soft = e; // für den Blender-Nachbau
  g.scale(w / 2, h / 2, d / 2);
  return put(g, c, x, y, z, 0, ry);
}
const ring = (n, r, fn, off = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + off; return fn(Math.cos(a) * r, Math.sin(a) * r, i, a); }).flat();
const WOOD = 0xc99260, WOODD = 0x8f603c, WOODL = 0xe6c595, CREAM = 0xfff3e0, WHITE = 0xffffff, GOLD = 0xe0b862, BRASS = 0xd8a84a,
  DARK = 0x3a3440, GLOWY = 0xfff0a8, FLAME = 0xffb84a, LEAF = 0x6cc06a, DLEAF = 0x4f9a52, RED = 0xe8404a, ROSE = 0xff8fab, PINK = 0xffc4d6,
  ORANGE = 0xff8a3d, YELLOW = 0xffd23f, SKY = 0x9ad8f0, BLUE = 0x4f7fc4, LILA = 0xb39cff, PURPLE = 0x8a5ad8, GLASS = 0xd8f0fa, IRON = 0x8a8a92,
  STRAW = 0xe8c86a, TERRA = 0xd9784a, GREY = 0xa8a8b0, WATER = 0x9ad8f0, SAGE = 0x9cb89a, BROWN = 0x8a5a3a;
const RAIN = [0xe8404a, 0xff8a3d, 0xffd23f, 0x8fd694, 0x6cc4ff, 0xb39cff];
const flame = (x, y, z, s = 1) => [K(0.018 * s, 0.06 * s, FLAME, x, y + 0.03 * s, z, 8), B(0.014 * s, GLOWY, x, y + 0.012 * s, z, 1, 1.3, 1, 6, 4)];
const candle = (x, y, z, h, r = 0.035, c = CREAM) => [C(r, r, h, c, x, y + h / 2, z, 12), C(0.003, 0.003, 0.02, DARK, x, y + h + 0.01, z, 4)];
// Blüte, die nach vorne schaut (für Bilder und Motive)
const bloom = (x, y, z, r, c, mid = YELLOW, n = 5) => [...ring(n, r * 0.9, (a, b) => [B(r * 0.6, c, x + a, y + b, z, 1, 1, 0.35, 8, 5)]), B(r * 0.45, mid, x, y, z + r * 0.15, 1, 1, 0.5, 8, 5)];
// Blüte von oben (liegend)
const flower = (x, y, z, r, c, mid = YELLOW, n = 5) => [...ring(n, r * 0.9, (a, b) => [B(r * 0.6, c, x + a, y, z + b, 1, 0.35, 1, 8, 5)]), B(r * 0.45, mid, x, y + 0.01, z, 1, 0.5, 1, 8, 5)];
const star = (x, y, z, r, c = GOLD) => [B(r * 0.45, c, x, y, z, 1, 1, 0.5, 8, 6), ...ring(5, r * 0.55, (a, b) => [K(r * 0.28, r * 0.7, c, x + a, y + b, z, 4, 0, 0, Math.atan2(b, a) - H)], H)];
const heartAt = (x, y, z, r, c) => [B(r * 0.5, c, x - r * 0.35, y + r * 0.2, z, 1, 1, 0.55), B(r * 0.5, c, x + r * 0.35, y + r * 0.2, z, 1, 1, 0.55), X(r, r, r * 0.55, c, x, y - r * 0.15, z, 0, 0, PI / 4)];
const pot = (r, h, c = TERRA, y = 0) => [C(r, r * 0.78, h, c, 0, y + h / 2, 0, 14), C(r * 1.08, r * 1.08, h * 0.18, c, 0, y + h * 0.92, 0, 14), C(r * 0.92, r * 0.92, 0.01, 0x6a4a3a, 0, y + h - 0.004, 0, 14)];
// Punkt im Abstand h entlang einer Achse, die erst um x (rx), dann um z (rz) gekippt ist – wie C(…, rx, 0, rz)
const tip = (x, y, z, h, rz = 0, rx = 0) => [x - Math.cos(rx) * Math.sin(rz) * h, y + Math.cos(rx) * Math.cos(rz) * h, z + Math.sin(rx) * h];
const rod = (x, y, z, h, r, c, rz = 0, rx = 0, seg = 5) => C(r, r, h, c, ...tip(x, y, z, h / 2, rz, rx), seg, rx, 0, rz);
// Stab von Punkt a nach Punkt b
const seg = (a, b, r, c, n = 5) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); return C(r, r, L, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, n, Math.asin(d[2] / L), 0, Math.atan2(-d[0], d[1])); };
// Glas mit Inhalt: unten die Farbe des Inhalts, oben ein Stück klares Glas
const jar = (x, z, r, h, fill, lid = WOODL, f = 0.7) => [C(r, r, h * f, fill, x, h * f / 2, z, 14), C(r, r, h * (1 - f), GLASS, x, h * (1 + f) / 2, z, 14), C(r * 1.05, r * 1.05, 0.03, lid, x, h + 0.015, z, 14)];
const stem = (x, y, z, h, c = DLEAF, rz = 0, rx = 0) => C(0.006, 0.008, h, c, ...tip(x, y, z, h / 2, rz, rx), 5, rx, 0, rz);
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

// ---------- Stil der zehn Serien ----------
// main/main2: Bezug & Lack, wood/woodd: Gestell, top: Tisch- und Arbeitsplatten, acc/acc2: Akzente, metal: Griffe & Füße,
// leg: Beinform, e: wie rund die Polster sind, shade: Lampenschirm, motif: Zierde, rug: Teppichmuster, round: runde Tische & Spiegel
const STYLE = {
  salbei: { main: 0x9cb89a, main2: 0xc4d6bc, wood: 0xc9a06a, woodd: 0x9a7448, top: 0xd8b282, acc: 0xf4efe4, acc2: 0x6f8f6c, metal: 0x3a3a3a, leg: 'taper', e: 0.22, shade: 'cone', motif: 'leaf', rug: 'stripes', round: false },
  honig: { main: 0xf2b84a, main2: 0xf8d68a, wood: 0x8f603c, woodd: 0x6a4428, top: 0xa8744a, acc: 0xfff3d8, acc2: 0x3a2a1a, metal: 0xd8a84a, leg: 'bun', e: 0.3, shade: 'hex', motif: 'hex', rug: 'hex', round: false },
  zitrone: { main: 0xfaf6ec, main2: 0xffe066, wood: 0xe6d2b0, woodd: 0xb89868, top: 0xf4f0e8, acc: 0x3a6ab8, acc2: 0x6cc06a, metal: 0xc8c8d0, leg: 'turned', e: 0.25, shade: 'lemon', motif: 'lemon', rug: 'tiles', round: true },
  koralle: { main: 0xff8a7a, main2: 0xffb8a8, wood: 0xf0e0c8, woodd: 0xd8c0a0, top: 0xf6ecdc, acc: 0x4fc4c0, acc2: 0xfff6ee, metal: 0xe8d8c0, leg: 'bamboo', e: 0.35, shade: 'shell', motif: 'shell', rug: 'waves', round: true },
  lavendel: { main: 0xb8a0e0, main2: 0xd8ccf2, wood: 0xf6f0e8, woodd: 0xd8cfc4, top: 0xfbf8f4, acc: 0x8a6ac8, acc2: 0x8fbf7a, metal: 0xc8c0b8, leg: 'curve', e: 0.3, shade: 'bell', motif: 'lavender', rug: 'rows', round: true },
  terra: { main: 0xd9784a, main2: 0xe8a070, wood: 0xd8b07a, woodd: 0xa8784a, top: 0xe8cfa8, acc: 0xf6ead8, acc2: 0x6a8a5a, metal: 0x5a4030, leg: 'block', e: 0.4, shade: 'woven', motif: 'sun', rug: 'sun', round: true },
  bonbon: { main: 0xff9ec8, main2: 0x9ee8c8, wood: 0xfff4f8, woodd: 0xffd0e0, top: 0xfff8fb, acc: 0xffe066, acc2: 0x9ac8ff, metal: 0xff6fa8, leg: 'ball', e: 0.42, shade: 'drum', motif: 'candy', rug: 'dots', round: true },
  fuchs: { main: 0xd8703a, main2: 0xe8a060, wood: 0x7a4a2a, woodd: 0x5a3420, top: 0x8a5a36, acc: 0xf6ead8, acc2: 0x5f8a4a, metal: 0x3a2a20, leg: 'log', e: 0.3, shade: 'mush', motif: 'maple', rug: 'leaves', round: false },
  eis: { main: 0xb8f0d8, main2: 0xffc8d6, wood: 0xe0b070, woodd: 0xb8864a, top: 0xfff6e0, acc: 0xfff6e0, acc2: 0x8a5a3a, metal: 0xf0f0f4, leg: 'cone', e: 0.45, shade: 'scoop', motif: 'scoop', rug: 'scoops', round: true },
  smaragd: { main: 0x2f8a6a, main2: 0x4fa888, wood: 0x3a2a24, woodd: 0x2a1e1a, top: 0xf2e8dc, acc: 0xe0b862, acc2: 0xf2e8dc, metal: 0xe0b862, leg: 'hairpin', e: 0.28, shade: 'globe', motif: 'fan', rug: 'deco', round: false },
  // Inselleben 26 „Wohnträume II“
  kirsch: { main: 0xd8394a, main2: 0xfbe8e0, wood: 0xe0c49a, woodd: 0xa87e52, top: 0xf6efe4, acc: 0xfff8f0, acc2: 0x5f9a4a, metal: 0xc0c0c8, leg: 'peg', e: 0.3, shade: 'frill', motif: 'cherry', rug: 'check', round: true },
  kajuete: { main: 0x2c3e6a, main2: 0xf2ece0, wood: 0x8a5a36, woodd: 0x5a3a22, top: 0x9a6a40, acc: 0xb8333a, acc2: 0xf2ece0, metal: 0xd0a040, leg: 'capped', e: 0.18, shade: 'lantern', motif: 'anchor', rug: 'compass', round: false },
  kaktus: { main: 0x7fae7a, main2: 0xf1d9b8, wood: 0xd9b88a, woodd: 0xb08a5a, top: 0xefdcc0, acc: 0xf28aa8, acc2: 0x4f8a50, metal: 0x7a5a3a, leg: 'block', e: 0.35, shade: 'pleat', motif: 'cactus', rug: 'zigzag', round: true },
  bambus: { main: 0x7d8f5f, main2: 0xf0e6cc, wood: 0xd8c07a, woodd: 0x3a3a36, top: 0xe6d2a0, acc: 0xf0e6cc, acc2: 0x4f7a3a, metal: 0x3a3a36, leg: 'bamboo', e: 0.15, shade: 'paper', motif: 'bamboo', rug: 'tatami', round: false },
  pfau: { main: 0x1f7a8c, main2: 0x3aa6a0, wood: 0x3a2e4a, woodd: 0x2a2036, top: 0xe8e0d0, acc: 0xe0b862, acc2: 0x6a4ab0, metal: 0xe0b862, leg: 'curve', e: 0.3, shade: 'tulip', motif: 'feather', rug: 'scales', round: true },
  schoko: { main: 0x6b3e26, main2: 0xc88a4a, wood: 0x4a2a1a, woodd: 0x3a2014, top: 0xf4e6d0, acc: 0xf4e6d0, acc2: 0xd84a6a, metal: 0xe0b862, leg: 'stack', e: 0.4, shade: 'bell', motif: 'praline', rug: 'bar', round: false },
  melone: { main: 0x5aaa5a, main2: 0xffc0c4, wood: 0xeadcc0, woodd: 0x3a7a3a, top: 0xfff6ec, acc: 0xfff6ec, acc2: 0x2a2a2a, metal: 0x3a7a3a, leg: 'peg', e: 0.4, shade: 'melon', motif: 'melon', rug: 'melon', round: true },
  wiese: { main: 0xa8d07a, main2: 0xfff2b0, wood: 0xe8d4a8, woodd: 0xb89a6a, top: 0xfffaf0, acc: 0xfffbf0, acc2: 0x6aa84a, metal: 0xb89a6a, leg: 'taper', e: 0.32, shade: 'petal', motif: 'daisy', rug: 'meadow', round: true },
  einhorn: { main: 0xf6f0ff, main2: 0xe0c8ff, wood: 0xf8f4ff, woodd: 0xd8c8f0, top: 0xfffaff, acc: 0xffc8e0, acc2: 0x9ad8ff, metal: 0xe0b862, leg: 'hoof', e: 0.45, shade: 'cloud', motif: 'rainbow', rug: 'rainbow', round: true },
  delft: { main: 0x2a56a8, main2: 0xf4f6fb, wood: 0xe8e4dc, woodd: 0x2a56a8, top: 0xf6f8fc, acc: 0xf4f6fb, acc2: 0x8ab0e0, metal: 0xc8ccd4, leg: 'turned', e: 0.25, shade: 'bell', motif: 'tulip', rug: 'medallion', round: true },
  loft: { main: 0x6e7378, main2: 0xb8bcc0, wood: 0x9a6a44, woodd: 0x5a3e2a, top: 0x9a6a44, acc: 0xc8743a, acc2: 0xf0e8dc, metal: 0x2e2e30, leg: 'pipe', e: 0.15, shade: 'cage', motif: 'gear', rug: 'herring', round: false },
  mond: { main: 0x2a3466, main2: 0x46508a, wood: 0xe0e4ec, woodd: 0xa8b0c4, top: 0xf2f0ea, acc: 0xf6e6a0, acc2: 0xc8d0e8, metal: 0xc8ccd8, leg: 'hairpin', e: 0.3, shade: 'moon', motif: 'moon', rug: 'night', round: true },
  // Inselleben 29 „Bunte Vielfalt“
  herbst: { main: 0x9a3a3a, main2: 0xe0a84a, wood: 0x9a6a40, woodd: 0x5e3a22, top: 0xb07a4a, acc: 0xf6e8cc, acc2: 0x7a8a3a, metal: 0x4a3222, leg: 'bun', e: 0.3, shade: 'woven', motif: 'acorn', rug: 'leaves', round: false },
  ozean: { main: 0x4fb8d0, main2: 0xc8ecf2, wood: 0xe8dcc0, woodd: 0xc0ae8a, top: 0xf6f0e0, acc: 0xfdfaf0, acc2: 0x2a7a9a, metal: 0xc8c8d0, leg: 'peg', e: 0.35, shade: 'globe', motif: 'wave', rug: 'waves', round: true },
  rosen: { main: 0xe8a0b0, main2: 0xfbe9ec, wood: 0xfaf4ec, woodd: 0xd8c8b8, top: 0xfdf8f2, acc: 0xc8486a, acc2: 0x6a9a62, metal: 0xd8b070, leg: 'curve', e: 0.4, shade: 'frill', motif: 'rose', rug: 'medallion', round: true },
  minze: { main: 0x8fd8b8, main2: 0xfdf8f0, wood: 0x6a4630, woodd: 0x4a2e1e, top: 0xfbf4ea, acc: 0xffffff, acc2: 0x3f9a78, metal: 0xd8d8e0, leg: 'ball', e: 0.42, shade: 'drum', motif: 'mint', rug: 'dots', round: true },
  nacht: { main: 0x2a2a34, main2: 0x44444f, wood: 0x1c1c22, woodd: 0x101014, top: 0xefe9dd, acc: 0xe0b862, acc2: 0xf2ecdf, metal: 0xe0b862, leg: 'capped', e: 0.2, shade: 'pleat', motif: 'star', rug: 'deco', round: false },
  // Inselleben 31 „Teppichwelt“
  erdbeer: { main: 0xe8505f, main2: 0xfff0e0, wood: 0xf0dcc0, woodd: 0xcfa87a, top: 0xfff8f0, acc: 0x6cba5a, acc2: 0x4f9a52, metal: 0xd8b070, leg: 'peg', e: 0.42, shade: 'frill', motif: 'berry', rug: 'berries', round: true },
  sonne: { main: 0xf4c430, main2: 0xfbe9a0, wood: 0x9a6a3c, woodd: 0x6a4424, top: 0xb8824c, acc: 0x7a4a26, acc2: 0x6aa84a, metal: 0x6a4424, leg: 'turned', e: 0.32, shade: 'cone', motif: 'sunflower', rug: 'sunflower', round: true },
  dschungel: { main: 0x2f6a4a, main2: 0x7ab87a, wood: 0xd8b070, woodd: 0x9a7440, top: 0xe8cc90, acc: 0xff8a3d, acc2: 0x3f8a52, metal: 0x9a7440, leg: 'bamboo', e: 0.25, shade: 'woven', motif: 'palm', rug: 'jungle', round: false },
  schnee: { main: 0xbfe3f5, main2: 0xf4fbff, wood: 0xf2f6fa, woodd: 0xb8c8d8, top: 0xfbfdff, acc: 0x6aa8d8, acc2: 0x4a7ab0, metal: 0xc8d4e0, leg: 'hairpin', e: 0.38, shade: 'globe', motif: 'flake', rug: 'flake', round: true },
  // Inselleben 43
  pfirsich: { main: 0xffb08a, main2: 0xfff0e4, wood: 0xf6ece0, woodd: 0xd8b89a, top: 0xfffaf4, acc: 0x9cc47a, acc2: 0xf0806a, metal: 0xd8b070, leg: 'taper', e: 0.42, shade: 'pleat', motif: 'peach', rug: 'scallop', round: true },
  boho: { main: 0xf0e2c8, main2: 0xe2c49a, wood: 0xc8a070, woodd: 0x8a6440, top: 0xead6b2, acc: 0xc8643a, acc2: 0x8a9a5a, metal: 0x6a5038, leg: 'bamboo', e: 0.4, shade: 'woven', motif: 'macrame', rug: 'boho', round: false },
  zirkus: { main: 0xd8333e, main2: 0xfff4e6, wood: 0xf6eee0, woodd: 0x2c3e7a, top: 0xfff6ea, acc: 0xe8b84a, acc2: 0x2c3e7a, metal: 0xe0b862, leg: 'ball', e: 0.34, shade: 'tent', motif: 'ball', rug: 'tent', round: true },
  lebkuchen: { main: 0x9a5a30, main2: 0xfff8f0, wood: 0xb87440, woodd: 0x7a4424, top: 0xfff4e8, acc: 0xe8404a, acc2: 0x4fa860, metal: 0xfff4e8, leg: 'bun', e: 0.38, shade: 'bell', motif: 'cookie', rug: 'icing', round: true },
};

// Zierde, nach vorne (+z) gewandt, Mitte (x, y, z), Größe r
const MOTIF = {
  leaf: (S, x, y, z, r) => [E(r * 0.5, S.acc2, x - r * 0.22, y, z, 0.45, 1, 0.14, 0, 0, 0.6), E(r * 0.5, S.acc2, x + r * 0.22, y, z, 0.45, 1, 0.14, 0, 0, -0.6), E(r * 0.55, S.acc2, x, y + r * 0.2, z + 0.004, 0.45, 1, 0.14), C(r * 0.04, r * 0.04, r * 0.9, S.woodd, x, y - r * 0.3, z, 5)],
  hex: (S, x, y, z, r) => [C(r * 0.6, r * 0.6, 0.02, S.main, x, y, z, 6, H, 0, H / 3), C(r * 0.42, r * 0.42, 0.025, S.acc, x, y, z + 0.004, 6, H, 0, H / 3), B(r * 0.18, YELLOW, x + r * 0.5, y + r * 0.45, z + 0.02, 1.3, 1, 1, 8, 6), X(r * 0.06, r * 0.3, r * 0.3, DARK, x + r * 0.5, y + r * 0.45, z + 0.02)],
  lemon: (S, x, y, z, r) => [E(r * 0.45, 0xffe066, x, y, z, 1.25, 1, 0.5), K(r * 0.1, r * 0.16, 0xffe066, x + r * 0.62, y, z, 6, 0, 0, -H), E(r * 0.32, S.acc2, x - r * 0.35, y + r * 0.4, z, 1.6, 0.6, 0.3, 0, 0, 0.5)],
  shell: (S, x, y, z, r) => [...[-1, -0.5, 0, 0.5, 1].map(a => E(r * 0.3, S.main2, x + Math.sin(a) * r * 0.5, y + Math.cos(a) * r * 0.5 - r * 0.2, z, 0.4, 1.1, 0.25, 0, 0, -a)), B(r * 0.16, S.main, x, y - r * 0.25, z + 0.01, 1.4, 0.8, 0.6)],
  lavender: (S, x, y, z, r) => [-0.3, 0, 0.3].flatMap(a => [C(r * 0.03, r * 0.03, r * 1.1, S.acc2, x + a * r * 0.6, y - r * 0.1, z, 4, 0, 0, -a * 0.5), ...[0, 1, 2, 3].map(i => B(r * 0.1, S.acc, x + a * r * 0.6 + a * (0.25 + i * 0.1) * r, y + r * (0.3 + i * 0.13), z, 1, 1.2, 0.7, 6, 4))]),
  sun: (S, x, y, z, r) => [C(r * 0.35, r * 0.35, 0.02, 0xf2b84a, x, y, z, 14, H), ...ring(8, r * 0.55, (a, b, i, t) => [X(r * 0.09, r * 0.24, 0.015, 0xf2b84a, x + a, y + b, z, 0, 0, t - H)])],
  fan: (S, x, y, z, r) => [T(r * 0.55, 0.012, S.acc, x, y - r * 0.3, z, 0, PI), T(r * 0.3, 0.01, S.acc, x, y - r * 0.3, z, 0, PI), ...[-0.9, -0.45, 0, 0.45, 0.9].map(a => X(0.012, r * 0.55, 0.012, S.acc, x + Math.sin(a) * r * 0.28, y - r * 0.3 + Math.cos(a) * r * 0.28, z, 0, 0, -a))],
  candy: (S, x, y, z, r) => [B(r * 0.35, S.main, x, y, z, 1, 1, 0.6, 10, 7), T(r * 0.22, 0.012, WHITE, x, y, z + r * 0.15, 0), K(r * 0.22, r * 0.36, S.main2, x - r * 0.5, y, z, 6, 0, 0, -H), K(r * 0.22, r * 0.36, S.main2, x + r * 0.5, y, z, 6, 0, 0, H)],
  maple: (S, x, y, z, r) => [E(r * 0.38, S.main, x, y + r * 0.12, z, 0.5, 1, 0.15), E(r * 0.32, S.main2, x - r * 0.25, y, z, 0.5, 1, 0.15, 0, 0, 0.9), E(r * 0.32, 0xc8502a, x + r * 0.25, y, z, 0.5, 1, 0.15, 0, 0, -0.9), C(r * 0.03, r * 0.03, r * 0.45, S.woodd, x, y - r * 0.35, z, 4)],
  scoop: (S, x, y, z, r) => [K(r * 0.26, r * 0.6, S.wood, x, y - r * 0.3, z, 8, PI), B(r * 0.3, S.main2, x, y + r * 0.05, z, 1, 0.9, 0.7), B(r * 0.26, S.main, x, y + r * 0.35, z, 1, 0.9, 0.7), B(r * 0.08, RED, x, y + r * 0.58, z + 0.01)],
  // Inselleben 26 – manche auf einem hellen Schildchen, damit sie auf jeder Farbe der Serie zu sehen sind
  cherry: (S, x, y, z, r) => [C(r * 0.6, r * 0.6, 0.012, S.acc, x, y, z, 18, H), ...[[-0.24, -0.22], [0.2, -0.3]].flatMap(([a, b]) => [B(r * 0.2, S.main, x + a * r, y + b * r, z + 0.02, 1, 1, 0.6, 10, 7),
    seg([x + a * r, y + (b + 0.15) * r, z + 0.02], [x + 0.04 * r, y + 0.36 * r, z + 0.02], 0.004, S.woodd, 4)]), E(r * 0.22, S.acc2, x + 0.22 * r, y + 0.4 * r, z + 0.02, 1.5, 0.6, 0.3, 0, 0, -0.4)],
  anchor: (S, x, y, z, r) => [X(r * 0.09, r * 0.95, 0.02, S.metal, x, y - r * 0.03, z), X(r * 0.56, r * 0.08, 0.02, S.metal, x, y + r * 0.27, z), T(r * 0.12, r * 0.035, S.metal, x, y + r * 0.55, z, 0),
    T(r * 0.4, r * 0.045, S.metal, x, y - r * 0.12, z, 0, PI, PI), ...[-1, 1].map(s => K(r * 0.08, r * 0.18, S.metal, x + s * r * 0.4, y - r * 0.08, z, 4))],
  cactus: (S, x, y, z, r) => [E(r * 0.17, S.acc2, x, y - r * 0.05, z, 1, 3.4, 0.35), E(r * 0.1, S.acc2, x - r * 0.3, y + r * 0.08, z, 1, 2.2, 0.35), E(r * 0.1, S.acc2, x + r * 0.3, y - r * 0.05, z, 1, 2, 0.35),
    X(r * 0.3, r * 0.1, 0.03, S.acc2, x - r * 0.15, y - r * 0.1, z), X(r * 0.3, r * 0.1, 0.03, S.acc2, x + r * 0.15, y - r * 0.22, z), B(r * 0.12, S.acc, x, y + r * 0.6, z + 0.01, 1, 0.8, 0.6, 8, 6),
    B(r * 0.07, S.acc, x - r * 0.3, y + r * 0.32, z + 0.01, 1, 0.8, 0.6, 6, 4)],
  bamboo: (S, x, y, z, r) => [...[-0.3, 0, 0.3].flatMap((a, i) => [C(r * 0.05, r * 0.05, r * (1.1 - i * 0.15), S.wood, x + a * r, y - r * 0.05 - i * r * 0.07, z, 6),
    ...[0.15, -0.2].map(f => C(r * 0.06, r * 0.06, r * 0.03, S.woodd, x + a * r, y + f * r, z, 6))]),
    ...[[-0.15, 0.35, 0.7], [0.15, 0.2, -0.6], [0.45, 0.4, -0.9], [-0.42, 0.05, 0.9]].map(([a, b, t]) => E(r * 0.22, S.acc2, x + a * r, y + b * r, z + 0.01, 1.6, 0.4, 0.3, 0, 0, t))],
  feather: (S, x, y, z, r) => [C(r * 0.025, r * 0.025, r * 0.5, S.acc, x, y - r * 0.5, z, 4), E(r * 0.5, S.main2, x, y + r * 0.05, z, 0.62, 1, 0.12), E(r * 0.28, S.acc, x, y + r * 0.12, z + 0.006, 0.8, 0.95, 0.12),
    E(r * 0.17, S.acc2, x, y + r * 0.12, z + 0.012, 0.85, 0.95, 0.12), E(r * 0.08, 0x1a2a6a, x, y + r * 0.12, z + 0.018, 0.9, 1, 0.12)],
  praline: (S, x, y, z, r) => [X(r * 1.0, r * 0.68, 0.02, S.wood, x, y, z), X(r * 0.36, r * 0.7, 0.024, S.metal, x + r * 0.34, y, z),
    ...[-0.3, 0].flatMap(a => [-0.16, 0.16].map(b => X(r * 0.24, r * 0.26, 0.012, S.main, x + a * r, y + b * r, z + 0.016)))],
  melon: (S, x, y, z, r) => [C(r * 0.6, r * 0.6, 0.02, 0xff5a6e, x, y - r * 0.05, z, 3, H), X(r * 1.08, r * 0.06, 0.024, WHITE, x, y + r * 0.27, z), X(r * 1.1, r * 0.12, 0.026, S.woodd, x, y + r * 0.35, z),
    ...[[-0.18, 0.1], [0.18, 0.1], [0, -0.08], [-0.06, 0.12], [0.08, -0.22]].map(([a, b]) => E(r * 0.04, 0x2a2a2a, x + a * r, y + b * r, z + 0.013, 0.7, 1.2, 0.5, 0, 0, 0, 6, 4))],
  daisy: (S, x, y, z, r) => [C(r * 0.03, r * 0.03, r * 0.6, S.acc2, x, y - r * 0.42, z, 4), E(r * 0.18, S.acc2, x + r * 0.14, y - r * 0.45, z, 1.6, 0.6, 0.3, 0, 0, 0.5), ...bloom(x, y + r * 0.05, z + 0.01, r * 0.42, WHITE, YELLOW, 8)],
  rainbow: (S, x, y, z, r) => [...RAIN.slice(0, 5).map((c, i) => T(r * (0.55 - i * 0.07), r * 0.035, c, x, y - r * 0.2, z, 0, PI)), ...[-1, 1].map(s => B(r * 0.17, WHITE, x + s * r * 0.45, y - r * 0.2, z + 0.02, 1.3, 0.8, 0.6, 8, 6))],
  tulip: (S, x, y, z, r) => [X(r * 1.0, r * 1.0, 0.012, 0xf4f6fb, x, y, z), ...[[0, 0.47, 1, 0.06], [0, -0.47, 1, 0.06], [-0.47, 0, 0.06, 1], [0.47, 0, 0.06, 1]].map(([a, b, w, h]) => X(r * w, r * h, 0.016, 0x2a56a8, x + a * r, y + b * r, z)),
    C(r * 0.025, r * 0.025, r * 0.4, 0x2a56a8, x, y - r * 0.15, z + 0.008, 4), E(r * 0.16, 0x2a56a8, x, y + r * 0.12, z + 0.01, 0.9, 1.1, 0.3), ...[-1, 1].map(s => E(r * 0.1, 0x2a56a8, x + s * r * 0.11, y + r * 0.2, z + 0.01, 0.7, 1.3, 0.3, 0, 0, -s * 0.4)),
    ...[-1, 1].map(s => E(r * 0.13, 0x8ab0e0, x + s * r * 0.12, y - r * 0.25, z + 0.01, 0.5, 1.4, 0.3, 0, 0, s * 0.6))],
  gear: (S, x, y, z, r) => [T(r * 0.3, r * 0.1, S.acc, x, y, z, 0), ...ring(8, r * 0.43, (a, b, i, t) => [X(r * 0.14, r * 0.16, 0.022, S.acc, x + a, y + b, z, 0, 0, t)]), C(r * 0.09, r * 0.09, 0.03, S.metal, x, y, z, 8, H)],
  moon: (S, x, y, z, r) => [T(r * 0.28, r * 0.13, S.acc, x - r * 0.05, y, z, 0, PI * 1.15, PI * 0.43), ...star(x + r * 0.35, y + r * 0.32, z + 0.01, r * 0.18, S.acc), ...star(x + r * 0.42, y - r * 0.2, z + 0.01, r * 0.11, S.acc)],
  // Inselleben 29
  acorn: (S, x, y, z, r) => [E(r * 0.34, S.main2, x, y - r * 0.14, z, 0.85, 1.15, 0.4), B(r * 0.36, S.woodd, x, y + r * 0.2, z + 0.004, 1, 0.55, 0.45, 10, 6), C(r * 0.04, r * 0.04, r * 0.22, S.woodd, x, y + r * 0.45, z, 5),
    E(r * 0.3, S.acc2, x + r * 0.45, y + r * 0.22, z, 1.3, 0.6, 0.2, 0, 0, 0.6)],
  wave: (S, x, y, z, r) => [...[-0.36, 0, 0.36].map((a, i) => T(r * 0.2, r * 0.07, i === 1 ? S.acc : S.acc2, x + a * r, y - r * 0.02, z, 0, PI)), ...[-0.18, 0.18].map(a => T(r * 0.2, r * 0.07, S.acc2, x + a * r, y - r * 0.3, z + 0.004, 0, PI)),
    B(r * 0.1, S.acc, x + r * 0.42, y + r * 0.45, z, 1, 1, 0.5, 6, 4)],
  rose: (S, x, y, z, r) => [...[-1, 1].map(s => E(r * 0.26, S.acc2, x + s * r * 0.42, y - r * 0.25, z, 1.5, 0.6, 0.3, 0, 0, -s * 0.6)), B(r * 0.42, S.acc, x, y, z, 1, 1, 0.4, 12, 8),
    T(r * 0.26, r * 0.05, S.main2, x, y, z + r * 0.12, 0), T(r * 0.13, r * 0.045, S.main2, x, y, z + r * 0.16, 0), B(r * 0.07, S.main2, x, y, z + r * 0.18, 1, 1, 0.6, 6, 4)],
  mint: (S, x, y, z, r) => [C(r * 0.5, r * 0.5, 0.02, WHITE, x, y, z, 18, H), ...ring(6, r * 0.27, (a, b, i, t) => [E(r * 0.2, S.acc2, x + a, y + b, z + 0.008, 1.3, 0.45, 0.2, 0, 0, t + 0.6)]),
    ...[-1, 1].map(s => K(r * 0.2, r * 0.3, S.main, x + s * r * 0.68, y, z, 4, 0, 0, s * H))],
  star: (S, x, y, z, r) => [...star(x, y, z, r * 0.55, S.acc), ...star(x + r * 0.5, y + r * 0.4, z, r * 0.2, S.acc), ...star(x - r * 0.45, y - r * 0.35, z, r * 0.16, S.acc)],
  // Inselleben 31
  berry: (S, x, y, z, r) => [E(r * 0.42, S.main, x, y - r * 0.02, z, 1, 1.05, 0.4), E(r * 0.27, S.main, x, y - r * 0.36, z, 1, 1.1, 0.4), ...[-1, 0, 1].map(s => E(r * 0.2, S.acc, x + s * r * 0.22, y + r * 0.4, z + 0.004, 1.3, 0.55, 0.3, 0, 0, -s * 0.6)),
    ...[[-0.18, 0.1], [0.16, 0.14], [0, -0.14], [-0.12, -0.36], [0.14, -0.3]].map(([a, b]) => B(r * 0.045, 0xffe9a0, x + a * r, y + b * r, z + r * 0.15, 1, 1.4, 0.6, 6, 4))],
  sunflower: (S, x, y, z, r) => [...ring(12, r * 0.42, (a, b, i, t) => [E(r * 0.2, S.main, x + a, y + b, z, 1.4, 0.5, 0.3, 0, 0, t)]), C(r * 0.27, r * 0.27, 0.022, S.acc, x, y, z + 0.004, 14, H),
    ...ring(6, r * 0.14, (a, b) => [B(r * 0.04, S.woodd, x + a, y + b, z + 0.016, 1, 1, 0.6, 6, 4)])],
  palm: (S, x, y, z, r) => [C(r * 0.035, r * 0.035, r * 0.7, S.woodd, x, y - r * 0.4, z, 5), ...[-1, -0.5, 0, 0.5, 1].map((a, i) => E(r * 0.36, i % 2 ? S.main2 : S.acc2, x + Math.sin(a) * r * 0.34, y + Math.cos(a) * r * 0.34 - r * 0.08, z + i * 0.001, 0.32, 1.25, 0.14, 0, 0, -a))],
  flake: (S, x, y, z, r) => [...[0, 1, 2].map(i => X(r * 0.09, r * 1.1, 0.014, S.acc, x, y, z, 0, 0, i * PI / 3)), ...ring(6, r * 0.42, (a, b, i, t) => [X(r * 0.17, r * 0.17, 0.016, S.acc2, x + a, y + b, z, 0, 0, t + PI / 4)], H),
    B(r * 0.12, WHITE, x, y, z + 0.006, 1, 1, 0.5, 8, 6)],
  // Inselleben 43
  peach: (S, x, y, z, r) => [E(r * 0.4, S.main, x, y - r * 0.06, z, 1, 0.95, 0.42), E(r * 0.4, S.acc2, x - r * 0.04, y - r * 0.06, z + 0.004, 0.07, 0.9, 0.44),
    E(r * 0.16, S.acc2, x + r * 0.16, y - r * 0.2, z + r * 0.1, 1, 1, 0.3), C(r * 0.03, r * 0.03, r * 0.16, BROWN, x, y + r * 0.36, z, 5), E(r * 0.22, S.acc, x + r * 0.2, y + r * 0.38, z, 1.6, 0.55, 0.25, 0, 0, -0.45)],
  macrame: (S, x, y, z, r) => [C(r * 0.035, r * 0.035, r * 1.05, S.wood, x, y + r * 0.46, z, 6, 0, 0, H), ...[-0.36, -0.12, 0.12, 0.36].map(a => seg([x + a * r, y + r * 0.44, z], [x + a * r * 0.3, y + r * 0.12, z], r * 0.018, S.main2, 4)),
    X(r * 0.46, r * 0.46, 0.014, S.main2, x, y - r * 0.02, z, 0, 0, PI / 4), X(r * 0.26, r * 0.26, 0.016, S.acc, x, y - r * 0.02, z + 0.004, 0, 0, PI / 4), B(r * 0.06, S.acc2, x, y - r * 0.02, z + 0.012, 1, 1, 0.6, 6, 4),
    ...[-0.24, -0.16, -0.08, 0, 0.08, 0.16, 0.24].map((a, i) => X(r * 0.028, r * (0.26 + (3 - Math.abs(i - 3)) * 0.05), 0.01, S.main2, x + a * r, y - r * (0.36 + (3 - Math.abs(i - 3)) * 0.025), z))],
  ball: (S, x, y, z, r) => [B(r * 0.42, S.main, x, y - r * 0.04, z, 1, 1, 0.45), E(r * 0.42, S.main2, x, y - r * 0.04, z + 0.003, 1.02, 0.3, 0.47), E(r * 0.42, S.acc2, x, y - r * 0.04, z + 0.005, 1.03, 0.08, 0.49),
    ...star(x, y - r * 0.04, z + r * 0.21, r * 0.22, S.acc), C(r * 0.01, r * 0.01, r * 0.2, S.metal, x, y + r * 0.46, z, 4), X(r * 0.16, r * 0.09, 0.008, S.acc2, x + r * 0.08, y + r * 0.51, z)],
  cookie: (S, x, y, z, r) => [...heartAt(x, y, z - r * 0.08, r * 0.78, S.main2), ...heartAt(x, y, z + r * 0.04, r * 0.66, S.main), ...[[-0.2, 0.12, S.acc], [0.2, 0.12, S.acc2], [0, -0.14, S.acc]].map(([a, b, c]) => B(r * 0.06, c, x + a * r, y + b * r, z + r * 0.25, 1, 1, 0.6, 6, 4)),
    ...[-1, 1].map(s => E(r * 0.1, S.acc, x + s * r * 0.08, y + r * 0.5, z + r * 0.12, 1.3, 0.8, 0.5, 0, 0, s * 0.4))],
};
const motif = (S, x, y, z, r) => MOTIF[S.motif](S, x, y, z, r);

// Bein von y = 0 bis h an (x, z)
function leg(S, x, z, h) {
  const { wood, woodd, metal } = S, sx = Math.sign(x) || 1, sz = Math.sign(z) || 1;
  switch (S.leg) {
    case 'taper': return [C(0.032, 0.02, h, wood, x, h / 2, z, 8)];
    case 'bun': return [C(0.026, 0.026, h - 0.06, wood, x, 0.06 + (h - 0.06) / 2, z, 8), B(0.048, woodd, x, 0.045, z, 1, 0.9, 1, 8, 6)];
    case 'turned': return [C(0.026, 0.02, h, wood, x, h / 2, z, 8), B(0.036, wood, x, h * 0.35, z, 1, 1, 1, 8, 6), B(0.03, wood, x, h * 0.75, z, 1, 1, 1, 8, 6)];
    case 'block': return [X(0.075, h, 0.075, wood, x, h / 2, z)];
    case 'hairpin': return [-1, 1].map(s => C(0.007, 0.007, h, metal, x + s * 0.02, h / 2, z, 5, 0, 0, s * 0.05));
    case 'ball': return [C(0.02, 0.02, h - 0.05, wood, x, 0.05 + (h - 0.05) / 2, z, 8), B(0.045, S.main2, x, 0.045, z, 1, 1, 1, 8, 6)];
    case 'log': return [C(0.045, 0.055, h, wood, x, h / 2, z, 7), C(0.04, 0.04, 0.012, woodd, x, h, z, 7)];
    case 'cone': return [K(0.05, h, wood, x, h / 2, z, 8, PI), T(0.042, 0.01, S.main2, x, h - 0.03, z, H)];
    case 'curve': return [C(0.024, 0.018, h * 0.92, wood, x, h * 0.5, z, 8, sz * 0.08, 0, -sx * 0.08), B(0.03, wood, x + sx * 0.03, 0.03, z + sz * 0.03, 1, 0.8, 1, 8, 6)];
    case 'bamboo': return [C(0.026, 0.026, h, wood, x, h / 2, z, 8), ...[0.33, 0.66].map(f => T(0.028, 0.008, woodd, x, h * f, z, H))];
    case 'capped': return [X(0.07, h - 0.04, 0.07, wood, x, 0.04 + (h - 0.04) / 2, z), X(0.08, 0.04, 0.08, metal, x, 0.02, z)];
    case 'stack': return [X(0.09, h * 0.5, 0.09, wood, x, h * 0.25, z), X(0.075, h * 0.5, 0.075, S.main2, x, h * 0.75, z)];
    case 'peg': return [C(0.024, 0.024, h - 0.03, wood, x, 0.03 + (h - 0.03) / 2, z, 8), C(0.028, 0.028, 0.03, woodd, x, 0.015, z, 8)];
    case 'hoof': return [C(0.026, 0.022, h - 0.04, wood, x, 0.04 + (h - 0.04) / 2, z, 8), C(0.034, 0.038, 0.04, metal, x, 0.02, z, 10)];
    case 'pipe': return [C(0.022, 0.022, h, metal, x, h / 2, z, 8), C(0.045, 0.045, 0.02, metal, x, 0.01, z, 10), C(0.032, 0.032, 0.03, metal, x, h - 0.03, z, 8)];
    default: return [C(0.03, 0.03, h, wood, x, h / 2, z, 8)];
  }
}
const legs = (S, x, z, h, oz = 0) => [[-x, -z], [x, -z], [-x, z], [x, z]].flatMap(([i, j]) => leg(S, i, j + oz, h));
const BAR = ['hairpin', 'block', 'pipe', 'capped'];
const knob = (S, x, y, z) => BAR.includes(S.leg) ? X(0.08, 0.014, 0.02, S.metal, x, y, z) : B(0.022, S.metal, x, y, z, 1, 1, 0.7, 8, 6);

// Lampenschirm um (x, y, z) mit Radius r ➜ [Teile, Leuchtteile]
function shade(S, x, y, z, r) {
  const bulb = B(r * 0.32, GLOWY, x, y - r * 0.15, z, 1, 1, 1, 8, 6);
  switch (S.shade) {
    case 'cone': return [[C(r * 0.55, r, r * 0.9, S.acc, x, y, z, 18), T(r, 0.008, S.main, x, y - r * 0.45, z, H)], [bulb]];
    case 'hex': return [[C(r * 0.8, r, r * 0.85, S.main2, x, y, z, 6), C(r * 0.82, r * 0.82, 0.02, S.main, x, y + r * 0.42, z, 6)], [bulb]];
    case 'lemon': return [[K(r * 0.12, r * 0.2, S.acc2, x, y + r * 0.95, z, 6), E(r * 0.3, S.acc2, x + r * 0.2, y + r * 0.95, z, 1.6, 0.4, 0.8, 0, 0, -0.4)], [E(r, 0xffe066, x, y, z, 1.05, 0.9, 1.05, 0, 0, 0, 14, 10)]];
    case 'shell': return [[E(r, S.acc2, x, y, z, 1, 0.6, 1, 0, 0, 0, 14, 8), ...ring(8, r * 0.98, (a, b, i, t) => [C(0.008, 0.008, r * 0.5, S.main, x + a * 0.85, y + r * 0.2, z + b * 0.85, 4, 0, 0, 0)])], [bulb]];
    case 'bell': return [[C(r * 0.45, r, r * 0.85, S.main2, x, y, z, 16), T(r, 0.014, S.main, x, y - r * 0.42, z, H), B(r * 0.5, S.main2, x, y + r * 0.42, z, 1, 0.35, 1)], [bulb]];
    case 'woven': return [[C(r * 0.3, r * 1.05, r * 0.7, S.wood, x, y, z, 16), ...[0.15, -0.1].map(f => T(r * (0.68 - f), 0.01, S.woodd, x, y + f * r, z, H))], [bulb]];
    case 'drum': return [[C(r, r, r * 0.8, S.main, x, y, z, 18), ...ring(10, r, (a, b, i) => [B(r * 0.1, [S.main2, S.acc, S.acc2][i % 3], x + a, y - r * 0.42, z + b, 1, 1, 1, 6, 4)])], [bulb]];
    case 'mush': return [[B(r, S.main, x, y, z, 1, 0.55, 1, 14, 8), ...ring(5, r * 0.6, (a, b) => [B(r * 0.12, S.acc, x + a, y + r * 0.36, z + b, 1, 0.5, 1, 6, 4)]), B(r * 0.14, S.acc, x, y + r * 0.55, z, 1, 0.5, 1, 6, 4)], [B(r * 0.55, GLOWY, x, y - r * 0.12, z, 1, 0.4, 1, 10, 6)]];
    case 'scoop': return [[K(r * 0.5, r * 0.8, S.wood, x, y - r * 0.75, z, 10, PI), B(r * 0.18, RED, x, y + r * 0.88, z)], [B(r * 0.85, S.main2, x, y, z, 1, 0.9, 1, 12, 8), ...ring(6, r * 0.6, (a, b) => [B(r * 0.25, S.main2, x + a, y - r * 0.45, z + b, 1, 1.3, 1, 6, 4)])]];
    case 'globe': return [[C(r * 0.25, r * 0.3, r * 0.2, S.metal, x, y + r * 0.95, z, 12), T(r * 0.28, 0.01, S.metal, x, y + r * 0.85, z, H)], [B(r * 0.95, 0xfff6e8, x, y, z, 1, 1, 1, 14, 10)]];
    // Inselleben 26
    case 'frill': return [[C(r * 0.55, r, r * 0.8, S.acc, x, y, z, 18), ...ring(12, r * 0.98, (a, b) => [B(r * 0.11, S.main, x + a, y - r * 0.42, z + b, 1, 0.7, 1, 6, 4)]), B(r * 0.1, S.main, x, y + r * 0.44, z, 1, 0.6, 1, 8, 5)], [bulb]];
    case 'lantern': return [[C(r * 0.75, r * 0.75, r * 0.12, S.metal, x, y + r * 0.6, z, 12), K(r * 0.75, r * 0.4, S.metal, x, y + r * 0.86, z, 12), T(r * 0.18, 0.012, S.metal, x, y + r * 1.2, z, 0),
      C(r * 0.75, r * 0.75, r * 0.1, S.metal, x, y - r * 0.6, z, 12), ...ring(4, r * 0.7, (a, b) => [C(0.01, 0.01, r * 1.1, S.metal, x + a, y, z + b, 5)], PI / 4)], [C(r * 0.6, r * 0.6, r * 1.1, GLOWY, x, y, z, 14)]];
    case 'pleat': return [[C(r * 0.55, r, r * 0.85, S.main2, x, y, z, 10), T(r, 0.012, S.acc, x, y - r * 0.42, z, H), T(r * 0.55, 0.01, S.acc, x, y + r * 0.42, z, H)], [bulb]];
    case 'paper': return [[C(r * 0.35, r * 0.35, r * 0.12, S.woodd, x, y + r * 0.88, z, 12), C(r * 0.35, r * 0.35, r * 0.1, S.woodd, x, y - r * 0.88, z, 12),
      ...[0.45, 0, -0.45].map(f => T(r * 0.97 * Math.sqrt(1 - f * f), 0.008, S.woodd, x, y + f * r * 0.9, z, H))], [B(r * 0.95, 0xfff6e0, x, y, z, 1, 0.95, 1, 14, 10)]];
    case 'tulip': return [[C(0.012, 0.012, r * 0.3, S.metal, x, y - r * 0.8, z, 6), T(r * 0.16, 0.012, S.metal, x, y - r * 0.62, z, H)],
      [E(r * 0.5, 0xfff0d0, x, y - r * 0.15, z, 1, 1.1, 1, 0, 0, 0, 12, 8), ...ring(3, r * 0.32, (a, b, i, t) => [E(r * 0.32, 0xffe0c0, x + a, y + r * 0.2, z + b, 0.7, 1.3, 0.45, 0, -t, 0)])]];
    case 'melon': return [[B(r, S.woodd, x, y + r * 0.05, z, 1, 0.55, 1, 14, 8), ...ring(6, r * 0.45, (a, b) => [B(r * 0.05, 0x2a2a2a, x + a, y - r * 0.37, z + b, 0.7, 0.4, 1, 6, 4)])], [C(r * 0.82, r * 0.82, r * 0.06, 0xff7a8a, x, y - r * 0.32, z, 18)]];
    case 'petal': return [ring(10, r * 0.62, (a, b, i, t) => [E(r * 0.34, WHITE, x + a, y, z + b, 1.5, 0.28, 0.65, 0, -t, 0)]), [B(r * 0.4, 0xffd23f, x, y, z, 1, 0.8, 1, 12, 8)]];
    case 'cloud': return [[...star(x, y + r * 0.62, z, r * 0.3, S.metal)], [B(r * 0.55, 0xfff8ff, x, y, z, 1, 0.9, 1, 12, 8), ...[-1, 1].map(s => B(r * 0.42, 0xfff8ff, x + s * r * 0.48, y - r * 0.1, z, 1, 0.9, 1, 10, 7)),
      ...[-1, 1].map(s => B(r * 0.38, 0xfff8ff, x, y - r * 0.08, z + s * r * 0.4, 1, 0.9, 1, 10, 7))]];
    case 'cage': return [[C(r * 0.3, r * 0.3, r * 0.14, S.metal, x, y + r * 0.66, z, 10), T(r * 0.62, 0.01, S.metal, x, y - r * 0.55, z, H), T(r * 0.7, 0.01, S.metal, x, y, z, H),
      ...ring(6, r * 0.66, (a, b) => [C(0.008, 0.008, r * 1.2, S.metal, x + a, y + r * 0.04, z + b, 4)])], [E(r * 0.3, 0xffc070, x, y - r * 0.08, z, 1, 1.4, 1, 0, 0, 0, 10, 8)]];
    case 'moon': return [[C(r * 0.2, r * 0.25, r * 0.15, S.metal, x, y + r * 0.95, z, 10), ...[[0.35, 0.3, 0.16], [-0.3, -0.25, 0.12], [0.1, -0.45, 0.1]].map(([a, b, s]) => B(r * s, 0xd8cfa0, x + a * r, y + b * r, z + r * 0.82, 1, 1, 0.4, 8, 5))],
      [B(r * 0.9, 0xfff4c8, x, y, z, 1, 1, 1, 14, 10)]];
    // Inselleben 43: Zirkuszelt mit Streifen, Bogenkante und Wimpel
    case 'tent': return [[C(r * 0.3, r, r * 0.85, S.main2, x, y, z, 16), ...ring(8, r * 0.66, (a, b, i, t) => i % 2 ? [] : [X(r * 0.3, r * 0.9, 0.012, S.main, x + a, y, z + b, -0.7, H - t)]),
      T(r, 0.014, S.acc, x, y - r * 0.42, z, H), ...ring(12, r * 0.98, (a, b) => [B(r * 0.09, S.main, x + a, y - r * 0.47, z + b, 1, 0.7, 1, 6, 4)]), C(0.006, 0.006, r * 0.4, S.metal, x, y + r * 0.6, z, 4),
      X(r * 0.24, r * 0.14, 0.006, S.acc2, x + r * 0.12, y + r * 0.72, z)], [bulb]];
    default: return [[C(r * 0.6, r, r * 0.8, S.acc, x, y, z, 16)], [bulb]];
  }
}

Object.keys(STYLE).forEach((k, i) => { STYLE[k].i = i; }); // Nummer der Serie: wechselt die Muster der Läufer und Wohnteppiche durch
// Serienmotiv flach auf den Boden gelegt (für Teppiche), Mitte (x, z), um ry gedreht
const flat = (S, x, z, r, ry = 0) => motif(S, 0, 0, 0, r).map(q => { q.g.rotateX(-H); q.g.scale(1, 0.35, 1); if (ry) q.g.rotateY(ry); q.g.translate(x, 0.02, z); return q; });
const fringe = (w, z, c) => Array.from({ length: Math.round(w / 0.1) }, (_, i) => X(0.025, 0.008, 0.1, c, -w / 2 + 0.05 + i * 0.1, 0.004, z));
// Läufer (1×2), Vorleger (1×1) und Wohnteppich (3×2): Farben und Motiv der Serie, drei Muster im Wechsel
function runner(S) {
  const { main, main2, acc, acc2 } = S, p = [X(0.84, 0.012, 1.78, main, 0, 0.006, 0), X(0.7, 0.014, 1.64, main2, 0, 0.007, 0), ...fringe(0.84, -0.93, acc), ...fringe(0.84, 0.93, acc)];
  if (S.i % 3 === 0) p.push(...[-0.55, 0, 0.55].flatMap(z => [C(0.2, 0.2, 0.016, main, 0, 0.008, z, 20), ...flat(S, 0, z, 0.24)]));
  else if (S.i % 3 === 1) { for (let i = 0; i < 8; i++) p.push(X(0.7, 0.016, 0.07, i % 2 ? acc : acc2, 0, 0.008, -0.7 + i * 0.2)); p.push(...flat(S, 0, 0, 0.2)); }
  else p.push(...[-0.6, -0.2, 0.2, 0.6].map((z, i) => X(0.3, 0.016, 0.3, i % 2 ? acc : main, 0, 0.008, z, 0, PI / 4)), ...[-0.4, 0, 0.4].flatMap(z => [-1, 1].map(s => X(0.1, 0.016, 0.1, acc2, s * 0.24, 0.008, z, 0, PI / 4))));
  return p;
}
const mat = S => S.round
  ? [C(0.45, 0.45, 0.012, S.main, 0, 0.006, 0, 28), T(0.4, 0.022, S.acc, 0, 0.012, 0, H), C(0.3, 0.3, 0.014, S.main2, 0, 0.007, 0, 24), ...flat(S, 0, 0, 0.3)]
  : [X(0.88, 0.012, 0.62, S.main, 0, 0.006, 0), X(0.76, 0.014, 0.5, S.main2, 0, 0.007, 0), ...[-1, 1].map(s => X(0.04, 0.016, 0.5, S.acc, s * 0.3, 0.008, 0)), ...flat(S, 0, 0, 0.26)];
function bigRug(S) {
  const { main, main2, acc, acc2 } = S, k = S.i % 3;
  const oval = (rx, rz, c, y, h = 0.012) => put(plain(new THREE.CylinderGeometry(1, 1, h, 36).scale(rx, 1, rz)), c, 0, y, 0);
  const p = S.round ? [oval(1.42, 0.92, main, 0.006), oval(1.32, 0.82, acc, 0.007, 0.014), oval(1.26, 0.76, main2, 0.008, 0.016)] : [X(2.84, 0.012, 1.84, main, 0, 0.006, 0), X(2.64, 0.014, 1.64, acc, 0, 0.007, 0), X(2.56, 0.016, 1.56, main2, 0, 0.008, 0), ...[-1, 1].flatMap(s => fringe(1.84, 0, acc).map(q => (q.g.rotateY(H), q.g.translate(s * 1.43, 0, 0), q)))];
  if (k === 0) p.push(C(0.46, 0.46, 0.018, main, 0, 0.01, 0, 28), C(0.38, 0.38, 0.02, main2, 0, 0.011, 0, 24), ...flat(S, 0, 0, 0.5), ...[-1, 1].flatMap(s => [C(0.2, 0.2, 0.018, acc2, s * 0.86, 0.01, 0, 20), ...flat(S, s * 0.86, 0, 0.24, s * H)]));
  else if (k === 1) { for (let i = 0; i < 5; i++) p.push(X(0.16, 0.018, S.round ? 1.1 : 1.5, i % 2 ? acc2 : main, -0.8 + i * 0.4, 0.01, 0)); p.push(...[-0.4, 0.4].flatMap(z => flat(S, 0, z, 0.22))); }
  else for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { if ((i + j) % 2 === 0) p.push(...flat(S, i * 0.46, j * 0.42, 0.2)); else p.push(X(0.14, 0.018, 0.14, (i + j + 4) % 4 === 1 ? acc : acc2, i * 0.46, 0.01, j * 0.42, 0, PI / 4)); }
  return p;
}

// Teppichmuster (2×2)
function rug(S) {
  const p = [], { main, main2, acc, acc2 } = S;
  seed = 11;
  switch (S.rug) {
    case 'stripes':
      p.push(X(1.86, 0.012, 1.5, main2, 0, 0.006, 0));
      for (let i = 0; i < 7; i++) p.push(X(1.86, 0.014, 0.07, i % 2 ? main : acc, 0, 0.008, -0.6 + i * 0.2));
      for (let i = 0; i < 18; i++) for (const s of [-1, 1]) p.push(X(0.025, 0.008, 0.12, acc, -0.85 + i * 0.1, 0.004, s * 0.8));
      break;
    case 'hex':
      p.push(X(1.8, 0.012, 1.8, acc, 0, 0.006, 0));
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const x = i * 0.25 + (j % 2 ? 0.125 : 0), z = j * 0.22; if (Math.abs(x) < 0.82 && Math.abs(z) < 0.8) p.push(C(0.12, 0.12, 0.016, (i + j) % 3 ? main : main2, x, 0.008, z, 6)); }
      break;
    case 'tiles':
      p.push(X(1.8, 0.012, 1.8, WHITE, 0, 0.006, 0), X(1.84, 0.01, 1.84, acc, 0, 0.005, 0));
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const x = -0.66 + i * 0.44, z = -0.66 + j * 0.44;
        p.push(X(0.16, 0.016, 0.16, acc, x, 0.008, z, 0, PI / 4));
        if ((i + j) % 2) p.push(E(0.06, main2, x, 0.016, z, 1.3, 0.3, 1), E(0.04, acc2, x - 0.06, 0.016, z - 0.05, 1.5, 0.3, 0.7, 0, 0.6));
      }
      break;
    case 'waves':
      p.push(C(0.95, 0.95, 0.012, S.top, 0, 0.006, 0, 32));
      [0.85, 0.65, 0.45, 0.25].forEach((r, i) => p.push(T(r, 0.035, i % 2 ? acc : main, 0, 0.014, 0, H)));
      p.push(...MOTIF.shell(S, 0, 0, 0, 0.14).map(q => (q.g.rotateX(-H), q.g.translate(0, 0.02, 0), q)));
      break;
    case 'rows':
      p.push(X(1.8, 0.012, 1.8, main2, 0, 0.006, 0));
      for (let j = 0; j < 6; j++) { const z = -0.7 + j * 0.28; p.push(X(1.6, 0.014, 0.05, acc2, 0, 0.008, z)); for (let i = 0; i < 9; i++) p.push(E(0.05, acc, -0.72 + i * 0.18, 0.016, z, 1, 0.4, 1.6)); }
      break;
    case 'sun':
      p.push(C(0.95, 0.95, 0.012, acc, 0, 0.006, 0, 32), T(0.88, 0.03, main, 0, 0.012, 0, H), C(0.26, 0.26, 0.016, 0xf2b84a, 0, 0.008, 0, 20));
      p.push(...ring(12, 0.48, (a, b, i, t) => [X(0.08, 0.016, 0.3, i % 2 ? main : 0xf2b84a, a, 0.008, b, 0, -t + H)]));
      break;
    case 'dots':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.9, 0.03, WHITE, 0, 0.012, 0, H));
      for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.15 + (i % 6) * 0.13; p.push(C(0.07, 0.07, 0.016, [main2, acc, acc2, WHITE][i % 4], Math.cos(a) * r, 0.008, Math.sin(a) * r, 12)); }
      break;
    case 'leaves':
      p.push(X(1.8, 0.012, 1.8, acc, 0, 0.006, 0), X(1.9, 0.01, 1.9, main, 0, 0.005, 0));
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.2 + (i % 5) * 0.15; p.push(E(0.1, [main, main2, 0xc8502a, acc2][i % 4], Math.cos(a) * r, 0.014, Math.sin(a) * r, 0.55, 0.15, 1, 0, a)); }
      break;
    case 'scoops':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.9, 0.035, S.wood, 0, 0.012, 0, H));
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = i ? 0.5 : 0; p.push(C(0.15, 0.15, 0.016, [main2, acc, acc2][i % 3], Math.cos(a) * r, 0.008, Math.sin(a) * r, 16), B(0.03, RED, Math.cos(a) * r, 0.02, Math.sin(a) * r, 1, 0.5, 1, 6, 4)); }
      break;
    case 'deco':
      p.push(X(1.8, 0.012, 1.8, main, 0, 0.006, 0), X(1.7, 0.014, 0.03, acc, 0, 0.008, -0.82), X(1.7, 0.014, 0.03, acc, 0, 0.008, 0.82), X(0.03, 0.014, 1.66, acc, -0.84, 0.008, 0), X(0.03, 0.014, 1.66, acc, 0.84, 0.008, 0));
      for (const s of [-1, 1]) for (const R of [0.5, 0.32]) p.push(T(R, 0.015, acc, 0, 0.014, s * 0.82, s > 0 ? -H : H, PI));
      p.push(X(0.28, 0.016, 0.28, acc2, 0, 0.008, 0, 0, PI / 4), X(0.2, 0.018, 0.2, main2, 0, 0.009, 0, 0, PI / 4));
      break;
    // Inselleben 26
    case 'check':
      p.push(X(1.8, 0.012, 1.8, acc, 0, 0.006, 0));
      for (let i = 0; i < 6; i++) p.push(X(0.15, 0.014, 1.8, 0xf4a8b0, -0.75 + i * 0.3, 0.008, 0), X(1.8, 0.014, 0.15, 0xf4a8b0, 0, 0.008, -0.75 + i * 0.3));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) p.push(X(0.15, 0.018, 0.15, main, -0.75 + i * 0.3, 0.009, -0.75 + j * 0.3));
      break;
    case 'compass':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.86, 0.025, acc2, 0, 0.012, 0, H), T(0.62, 0.015, S.metal, 0, 0.014, 0, H));
      for (let i = 0; i < 8; i++) p.push(X(0.11, 0.016 + (i % 2) * 0.002, i % 2 ? 0.7 : 1.2, i % 2 ? acc2 : S.metal, 0, 0.008, 0, 0, i * PI / 4, 0));
      p.push(C(0.09, 0.09, 0.022, acc, 0, 0.011, 0, 12), K(0.07, 0.12, acc, 0, 0.016, -0.72, 3, -H));
      break;
    case 'zigzag':
      p.push(X(1.8, 0.012, 1.5, main2, 0, 0.006, 0), X(1.8, 0.014, 0.08, acc2, 0, 0.008, -0.68), X(1.8, 0.014, 0.08, acc2, 0, 0.008, 0.68));
      [-0.4, 0, 0.4].forEach((z, j) => { for (let i = 0; i < 8; i++) p.push(X(0.27, 0.016, 0.07, [acc, main, S.woodd][j], -0.79 + i * 0.226, 0.009, z, 0, i % 2 ? 0.7 : -0.7)); });
      for (let i = 0; i < 18; i++) for (const s of [-1, 1]) p.push(X(0.025, 0.008, 0.12, S.woodd, -0.85 + i * 0.1, 0.004, s * 0.8));
      break;
    case 'tatami':
      p.push(X(1.8, 0.012, 1.8, 0xd8cc8a, 0, 0.006, 0));
      for (let i = 0; i < 24; i++) p.push(X(0.008, 0.014, 1.7, 0xc4b878, -0.83 + i * 0.072, 0.008, 0));
      for (const z of [-0.88, 0, 0.88]) p.push(X(1.8, 0.016, 0.06, S.woodd, 0, 0.009, z));
      for (const x of [-0.88, 0.88]) p.push(X(0.06, 0.016, 1.8, S.woodd, x, 0.009, 0));
      break;
    case 'scales':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.9, 0.03, acc, 0, 0.012, 0, H));
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = i * 0.22 + (j % 2 ? 0.11 : 0), z = j * 0.2; if (Math.hypot(x, z) < 0.68) p.push(T(0.1, 0.02, [main2, acc2, acc][(i + j + 6) % 3], x, 0.014, z, H, PI, PI)); }
      break;
    case 'bar':
      p.push(X(1.8, 0.012, 1.4, S.wood, 0, 0.006, 0), X(0.5, 0.016, 1.42, S.metal, 0.66, 0.008, 0));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) p.push(X(0.36, 0.02, 0.36, main, -0.66 + i * 0.42, 0.01, -0.42 + j * 0.42));
      break;
    case 'melon':
      p.push(C(0.95, 0.95, 0.012, S.woodd, 0, 0.006, 0, 32), C(0.86, 0.86, 0.014, 0xc8e8a8, 0, 0.008, 0, 32), C(0.78, 0.78, 0.016, 0xff5a6e, 0, 0.009, 0, 32));
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.2 + (i % 4) * 0.13; p.push(E(0.04, acc2, Math.cos(a) * r, 0.018, Math.sin(a) * r, 0.7, 0.3, 1.2, 0, a)); }
      break;
    case 'meadow':
      p.push(X(1.8, 0.012, 1.8, main, 0, 0.006, 0), X(1.9, 0.01, 1.9, acc2, 0, 0.005, 0));
      for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.12 + (i % 6) * 0.13; p.push(...flower(Math.cos(a) * r, 0.016, Math.sin(a) * r, 0.07, i % 5 ? WHITE : main2, YELLOW, 8)); }
      break;
    case 'rainbow':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.9, 0.025, main2, 0, 0.012, 0, H));
      RAIN.forEach((c, i) => p.push(T(0.72 - i * 0.08, 0.035, c, 0, 0.016, 0.25, H, PI, PI)));
      for (const s of [-1, 1]) p.push(B(0.12, WHITE, s * 0.55, 0.02, 0.32, 1.4, 0.25, 1, 8, 5), B(0.09, WHITE, s * 0.68, 0.02, 0.26, 1.2, 0.25, 1, 8, 5));
      break;
    case 'medallion':
      p.push(X(1.8, 0.012, 1.8, main2, 0, 0.006, 0), X(1.66, 0.014, 1.66, main, 0, 0.007, 0), X(1.56, 0.016, 1.56, main2, 0, 0.008, 0));
      p.push(C(0.36, 0.36, 0.018, main, 0, 0.01, 0, 24), C(0.22, 0.22, 0.02, main2, 0, 0.011, 0, 20), C(0.1, 0.1, 0.022, acc2, 0, 0.012, 0, 14));
      p.push(...ring(8, 0.48, (a, b, i, t) => [E(0.09, main, a, 0.012, b, 1.6, 0.3, 0.7, 0, -t)]));
      for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(...flower(i * 0.6, 0.014, j * 0.6, 0.07, main, acc2, 6));
      break;
    case 'herring':
      p.push(X(1.8, 0.012, 1.5, acc, 0, 0.006, 0));
      for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) p.push(X(0.26, 0.016, 0.07, [main, main2][(i + j) % 2], -0.74 + i * 0.185, 0.008, -0.6 + j * 0.24, 0, j % 2 ? 0.6 : -0.6));
      break;
    case 'night':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.9, 0.02, acc2, 0, 0.012, 0, H));
      p.push(...MOTIF.moon(S, 0, 0, 0, 0.5).map(q => (q.g.rotateX(-H), q.g.translate(0, 0.022, 0), q)));
      for (let i = 0; i < 18; i++) { const a = i * 2.4 + 0.5, r = 0.3 + (i % 5) * 0.12; p.push(X(0.04, 0.016, 0.04, i % 3 ? acc : WHITE, Math.cos(a) * r, 0.01, Math.sin(a) * r, 0, PI / 4)); }
      break;
    // Inselleben 31
    case 'berries':
      p.push(C(0.95, 0.95, 0.012, main2, 0, 0.006, 0, 32), T(0.9, 0.03, main, 0, 0.012, 0, H), T(0.78, 0.012, acc, 0, 0.014, 0, H));
      for (let i = 0; i < 9; i++) { const a = i / 8 * TAU, r = i < 8 ? 0.52 : 0; p.push(...flat(S, Math.cos(a) * r, Math.sin(a) * r, i < 8 ? 0.17 : 0.24, i * 0.8)); }
      break;
    case 'sunflower':
      p.push(C(0.95, 0.95, 0.012, acc2, 0, 0.006, 0, 32), ...ring(18, 0.62, (a, b, i, t) => [E(0.2, i % 2 ? main : main2, a, 0.012, b, 1.6, 0.25, 0.62, 0, -t)]), C(0.42, 0.42, 0.018, acc, 0, 0.01, 0, 24));
      for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.08; p.push(B(0.028, S.woodd, Math.cos(a) * r, 0.02, Math.sin(a) * r, 1, 0.4, 1, 6, 4)); }
      break;
    case 'jungle':
      p.push(X(1.9, 0.01, 1.9, S.wood, 0, 0.005, 0), X(1.78, 0.012, 1.78, main, 0, 0.006, 0));
      for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const a of [-0.5, 0, 0.5]) { const t = Math.atan2(-j, -i) + a; p.push(E(0.26, a ? main2 : acc2, i * 0.78 + Math.cos(t) * 0.36, 0.014, j * 0.78 + Math.sin(t) * 0.36, 1.5, 0.2, 0.42, 0, -t)); }
      p.push(...flower(0, 0.016, 0, 0.13, acc, YELLOW, 6), ...[[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].flatMap(([x, z]) => flower(x, 0.016, z, 0.06, acc, YELLOW, 5)));
      break;
    case 'flake':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), T(0.9, 0.03, acc, 0, 0.012, 0, H));
      for (let i = 0; i < 3; i++) p.push(X(0.09, 0.016, 1.5, WHITE, 0, 0.008, 0, 0, i * PI / 3));
      p.push(...ring(6, 0.5, (a, b, i, t) => [-1, 1].map(s => X(0.06, 0.016, 0.3, WHITE, a, 0.009, b, 0, -t + H + s * 0.8)), H), ...ring(6, 0.3, (a, b, i, t) => [X(0.1, 0.018, 0.1, acc2, a, 0.009, b, 0, -t + PI / 4)]), C(0.1, 0.1, 0.022, acc, 0, 0.011, 0, 6));
      break;
    // Inselleben 43
    case 'scallop':
      p.push(C(0.84, 0.84, 0.012, main2, 0, 0.006, 0, 32), ...ring(20, 0.86, (a, b) => [C(0.13, 0.13, 0.012, main, a, 0.006, b, 14)]), T(0.68, 0.025, acc, 0, 0.014, 0, H));
      p.push(...flat(S, 0, 0, 0.34), ...ring(6, 0.46, (a, b, i, t) => flat(S, a, b, 0.13, t)));
      break;
    case 'boho':
      p.push(X(1.8, 0.012, 1.5, main, 0, 0.006, 0), X(1.66, 0.014, 1.36, acc, 0, 0.007, 0), X(1.58, 0.016, 1.28, main, 0, 0.008, 0), ...fringe(1.8, -0.8, main2), ...fringe(1.8, 0.8, main2));
      for (let i = -3; i <= 3; i++) for (const z of [-0.36, 0, 0.36]) p.push(X(0.17, 0.018, 0.17, (i + (z ? 1 : 0)) % 2 ? acc2 : acc, i * 0.22, 0.009, z, 0, PI / 4));
      for (const z of [-0.18, 0.18]) p.push(X(1.5, 0.018, 0.03, main2, 0, 0.009, z));
      break;
    case 'tent':
      p.push(C(0.95, 0.95, 0.012, main2, 0, 0.006, 0, 32), ...ring(12, 0.44, (a, b, i, t) => i % 2 ? [] : [put(plain(new THREE.ConeGeometry(0.235, 0.88, 10).scale(1, 1, 0.05)), main, a, 0.009, b, -H, H - t)]));
      p.push(T(0.9, 0.035, acc, 0, 0.014, 0, H), C(0.3, 0.3, 0.018, acc2, 0, 0.01, 0, 24), ...flat(S, 0, 0, 0.38));
      break;
    case 'icing':
      p.push(C(0.95, 0.95, 0.012, main, 0, 0.006, 0, 32), ...ring(28, 0.86, (a, b) => [B(0.035, main2, a, 0.014, b, 1, 0.4, 1, 6, 4)]));
      p.push(...ring(20, 0.62, (a, b, i, t) => [X(0.2, 0.016, 0.035, main2, a, 0.009, b, 0, -t + (i % 2 ? 0.6 : -0.6))]), ...ring(8, 0.4, (a, b, i) => [B(0.05, i % 2 ? acc : acc2, a, 0.016, b, 1, 0.4, 1, 6, 4)]), ...flat(S, 0, 0, 0.36));
      break;
  }
  return p;
}

// ---------- die 25 Möbelarten ----------
const BUILD = {
  sofa: S => {
    const lh = 0.16;
    return [...legs(S, 0.82, 0.3, lh), soft(1.84, 0.26, 0.82, S.main, 0, lh + 0.13, 0.02, S.e), soft(1.84, 0.56, 0.22, S.main, 0, lh + 0.46, -0.31, S.e),
      ...[-1, 1].map(s => soft(0.22, 0.44, 0.84, S.main, s * 0.86, lh + 0.3, 0.02, S.e)), ...[-1, 1].map(s => soft(0.74, 0.14, 0.62, S.main2, s * 0.375, lh + 0.33, 0.08, S.e)),
      ...[-1, 1].map(s => soft(0.34, 0.3, 0.12, S.acc, s * 0.5, lh + 0.53, -0.16, 0.45)), ...motif(S, 0.5, lh + 0.53, -0.095, 0.11)];
  },
  sessel: S => {
    const lh = 0.16;
    return [...legs(S, 0.34, 0.3, lh), soft(0.86, 0.26, 0.82, S.main, 0, lh + 0.13, 0.02, S.e), soft(0.86, 0.62, 0.22, S.main, 0, lh + 0.49, -0.31, S.e),
      ...[-1, 1].map(s => soft(0.18, 0.42, 0.84, S.main, s * 0.37, lh + 0.3, 0.02, S.e)), soft(0.56, 0.14, 0.62, S.main2, 0, lh + 0.33, 0.08, S.e),
      soft(0.34, 0.3, 0.12, S.acc, 0, lh + 0.55, -0.16, 0.45), ...motif(S, 0, lh + 0.55, -0.095, 0.11)];
  },
  couchtisch: S => S.round
    ? [C(0.43, 0.43, 0.05, S.top, 0, 0.425, 0, 28), C(0.44, 0.44, 0.02, S.wood, 0, 0.395, 0, 28), C(0.3, 0.3, 0.03, S.main, 0, 0.13, 0, 24), ...legs(S, 0.24, 0.24, 0.4)]
    : [X(0.88, 0.05, 0.64, S.top, 0, 0.425, 0), X(0.86, 0.04, 0.6, S.wood, 0, 0.385, 0), X(0.76, 0.03, 0.5, S.main, 0, 0.13, 0), ...legs(S, 0.36, 0.24, 0.4)],
  sideboard: S => {
    const lh = 0.16;
    return [...legs(S, 0.84, 0.16, lh, -0.05), soft(1.86, 0.62, 0.5, S.main, 0, lh + 0.31, -0.05, 0.15), X(1.9, 0.04, 0.54, S.top, 0, lh + 0.64, -0.05),
      ...[-0.6, 0, 0.6].flatMap((x, i) => [X(0.56, 0.5, 0.02, S.main2, x, lh + 0.31, 0.205), knob(S, [-0.38, 0.2, 0.38][i], lh + 0.31, 0.225)]), ...motif(S, 0, lh + 0.36, 0.22, 0.1)];
  },
  stehlampe: S => {
    const [p, g] = shade(S, 0, 1.46, 0, 0.24);
    return [[C(0.17, 0.19, 0.04, S.woodd, 0, 0.02, 0, 16), C(0.016, 0.016, 1.34, ['hairpin', 'pipe'].includes(S.leg) ? S.metal : S.wood, 0, 0.71, 0, 6), C(0.03, 0.03, 0.05, S.metal, 0, 1.36, 0, 8), ...p], g];
  },
  teppich: S => rug(S),
  esstisch: S => [soft(1.86, 0.06, 0.88, S.top, 0, 0.75, 0, 0.12), X(1.7, 0.08, 0.76, S.wood, 0, 0.68, 0), ...legs(S, 0.8, 0.33, 0.72), ...motif(S, 0, 0.66, 0.39, 0.06)],
  stuhl: S => [soft(0.46, 0.06, 0.44, S.wood, 0, 0.46, 0.04, 0.2), soft(0.42, 0.06, 0.4, S.main, 0, 0.5, 0.05, S.e), ...legs(S, 0.18, 0.17, 0.44, 0.04),
    ...[-1, 1].map(s => C(0.02, 0.022, 0.52, S.wood, s * 0.18, 0.72, -0.15, 8)), soft(0.42, 0.24, 0.05, S.main2, 0, 0.84, -0.15, S.e), ...motif(S, 0, 0.84, -0.12, 0.07)],
  hocker: S => [...(S.round ? [C(0.22, 0.22, 0.1, S.main, 0, 0.44, 0, 18), C(0.2, 0.2, 0.02, S.main2, 0, 0.5, 0, 18)] : [soft(0.42, 0.1, 0.42, S.main, 0, 0.44, 0, S.e), soft(0.36, 0.03, 0.36, S.main2, 0, 0.495, 0, 0.3)]),
    X(0.38, 0.03, 0.38, S.wood, 0, 0.385, 0), ...legs(S, 0.14, 0.14, 0.38), T(0.17, 0.01, S.wood, 0, 0.15, 0, H), ...motif(S, 0, 0.44, 0.218, 0.05)],
  schreibtisch: S => [soft(1.8, 0.05, 0.74, S.top, 0, 0.75, -0.05, 0.12), soft(0.5, 0.68, 0.66, S.main, 0.62, 0.38, -0.06, 0.15),
    ...[0.2, 0.4, 0.6].flatMap(y => [X(0.42, 0.16, 0.02, S.main2, 0.62, y, 0.28), knob(S, 0.62, y, 0.3)]), ...leg(S, -0.82, -0.36, 0.73), ...leg(S, -0.82, 0.25, 0.73),
    X(1.6, 0.2, 0.03, S.wood, 0, 0.87, -0.4), X(1.6, 0.025, 0.12, S.wood, 0, 0.98, -0.36), ...motif(S, 0.62, 0.6, 0.3, 0.05)],
  regal: S => {
    seed = 3 + S.main % 97;
    const books = [];
    for (const y of [0.08, 0.5, 0.92]) {
      let x = -0.4;
      while (x < 0.34) { const w = 0.05 + rnd() * 0.04, h = 0.24 + rnd() * 0.12; books.push(X(w - 0.006, h, 0.24, [S.main, S.main2, S.acc, S.acc2, S.woodd][Math.floor(rnd() * 5)], x + w / 2, y + 0.02 + h / 2, -0.3)); x += w; }
    }
    return [...[-1, 1].map(s => X(0.04, 1.82, 0.36, S.wood, s * 0.43, 0.91, -0.28)), X(0.86, 1.82, 0.02, S.main, 0, 0.91, -0.45),
      ...[0.06, 0.5, 0.92, 1.34, 1.8].map(y => X(0.9, 0.035, 0.36, S.wood, 0, y, -0.28)), ...books,
      ...pot(0.07, 0.12, S.main2, 1.36).map(q => (q.g.translate(0.2, 0, -0.28), q)), B(0.09, LEAF, 0.2, 1.56, -0.28, 1, 0.8, 1), ...motif(S, -0.15, 1.5, -0.42, 0.1)];
  },
  tischlampe: S => {
    const [p, g] = shade(S, 0, 0.44, 0, 0.15);
    return [[C(0.08, 0.09, 0.03, S.woodd, 0, 0.015, 0, 14), B(0.085, S.main, 0, 0.13, 0, 1, 1.15, 1, 14, 9), C(0.025, 0.035, 0.08, S.main, 0, 0.25, 0, 10), C(0.01, 0.01, 0.12, S.metal, 0, 0.32, 0, 6), ...p], g];
  },
  bett: S => [...legs(S, 0.86, 0.86, 0.14), soft(1.84, 0.24, 1.84, S.wood, 0, 0.26, 0.04, 0.15), soft(1.72, 0.2, 1.72, 0xfdfaf4, 0, 0.46, 0.06, 0.25),
    soft(1.78, 0.12, 1.1, S.main2, 0, 0.56, 0.4, 0.4), soft(1.78, 0.08, 0.16, S.acc, 0, 0.6, -0.12, 0.5), ...[-1, 1].map(s => soft(0.62, 0.14, 0.34, CREAM, s * 0.42, 0.63, -0.6, 0.45)),
    soft(0.3, 0.22, 0.1, S.main, 0.1, 0.72, -0.44, 0.45), soft(1.94, 0.95, 0.1, S.main, 0, 0.78, -0.92, S.e), soft(1.94, 0.42, 0.08, S.main, 0, 0.36, 0.93, S.e), ...motif(S, 0, 1.0, -0.86, 0.15)],
  nachttisch: S => [...legs(S, 0.2, 0.15, 0.14, -0.02), soft(0.5, 0.42, 0.42, S.main, 0, 0.35, -0.02, 0.15), X(0.54, 0.03, 0.46, S.top, 0, 0.575, -0.02),
    X(0.42, 0.14, 0.02, S.main2, 0, 0.45, 0.2), knob(S, 0, 0.45, 0.22), ...motif(S, 0, 0.27, 0.2, 0.05)],
  schrank: S => [...legs(S, 0.38, 0.22, 0.08, -0.17), soft(0.92, 1.9, 0.56, S.main, 0, 1.03, -0.17, 0.12), X(0.98, 0.06, 0.6, S.wood, 0, 2.0, -0.17),
    ...[-1, 1].flatMap(s => [X(0.42, 1.72, 0.02, S.main2, s * 0.225, 1.03, 0.115), knob(S, s * 0.05, 1.05, 0.135), ...motif(S, s * 0.225, 1.62, 0.13, 0.09)])],
  kommode: S => [...legs(S, 0.38, 0.17, 0.12, -0.05), soft(0.9, 0.62, 0.5, S.main, 0, 0.43, -0.05, 0.12), X(0.94, 0.035, 0.54, S.top, 0, 0.757, -0.05),
    ...[0.24, 0.43, 0.62].flatMap(y => [X(0.8, 0.16, 0.02, S.main2, 0, y, 0.205), knob(S, -0.22, y, 0.225), knob(S, 0.22, y, 0.225)]), ...motif(S, 0, 0.43, 0.22, 0.06)],
  wandlampe: S => {
    const [p, g] = shade(S, 0, 1.66, -0.27, 0.12);
    return [[soft(0.14, 0.26, 0.03, S.main2, 0, 1.52, -0.455, 0.4), ...motif(S, 0, 1.47, -0.437, 0.05), C(0.014, 0.014, 0.2, S.metal, 0, 1.56, -0.36, 6, H), C(0.012, 0.012, 0.08, S.metal, 0, 1.52, -0.27, 6), ...p], g];
  },
  kueche: S => [X(1.86, 0.06, 0.56, S.woodd, 0, 0.03, -0.15), soft(1.9, 0.8, 0.6, S.main, 0, 0.45, -0.15, 0.1), X(1.96, 0.05, 0.68, S.top, 0, 0.875, -0.14),
    ...[-0.69, -0.23, 0.23, 0.69].flatMap((x, i) => [X(0.44, 0.62, 0.02, S.main2, x, 0.46, 0.155), knob(S, x + (i % 2 ? -0.16 : 0.16), 0.68, 0.17)]),
    X(0.5, 0.012, 0.36, 0xc8d0d8, -0.5, 0.902, -0.12), X(0.44, 0.014, 0.3, 0x9aa8b4, -0.5, 0.904, -0.12), C(0.014, 0.014, 0.22, S.metal, -0.5, 1.0, -0.4, 6), C(0.012, 0.012, 0.14, S.metal, -0.5, 1.1, -0.34, 6, H),
    X(1.9, 0.5, 0.02, S.acc, 0, 1.15, -0.47), ...motif(S, 0.45, 1.15, -0.455, 0.09), soft(1.9, 0.48, 0.3, S.main, 0, 1.76, -0.32, 0.1),
    ...[-0.48, 0, 0.48].flatMap(x => [X(0.42, 0.4, 0.02, S.main2, x, 1.76, -0.165), knob(S, x, 1.6, -0.15)]), C(0.08, 0.07, 0.1, S.main2, 0.55, 0.95, -0.25, 12), C(0.085, 0.085, 0.015, S.main, 0.55, 1.005, -0.25, 12)],
  herd: S => [[...legs(S, 0.36, 0.2, 0.06, -0.12), soft(0.84, 0.82, 0.6, S.main, 0, 0.47, -0.12, 0.12), X(0.86, 0.04, 0.62, 0x3a3a3e, 0, 0.9, -0.12),
    ...[[-0.2, -0.27], [0.2, -0.27], [-0.2, 0.03], [0.2, 0.03]].map(([x, z]) => C(0.09, 0.09, 0.012, 0x222226, x, 0.926, z, 16)), X(0.66, 0.42, 0.02, S.main2, 0, 0.44, 0.185),
    C(0.012, 0.012, 0.5, S.metal, 0, 0.7, 0.22, 6, 0, 0, H), ...[-0.3, -0.1, 0.1, 0.3].map(x => C(0.025, 0.025, 0.03, S.metal, x, 0.8, 0.19, 10, H)),
    X(0.84, 0.18, 0.06, S.main, 0, 1.0, -0.4), ...motif(S, 0, 1.0, -0.365, 0.06), C(0.1, 0.1, 0.11, S.metal, 0.2, 0.99, 0.03, 14), C(0.105, 0.105, 0.015, S.main2, 0.2, 1.05, 0.03, 14), B(0.02, S.main2, 0.2, 1.065, 0.03)],
  [X(0.44, 0.2, 0.012, 0xffb060, 0, 0.45, 0.198)]],
  kuehlschrank: S => [...legs(S, 0.26, 0.2, 0.06, -0.14), soft(0.7, 1.72, 0.62, S.main, 0, 0.92, -0.14, 0.18), X(0.7, 0.02, 0.02, S.main2, 0, 1.22, 0.175),
    C(0.016, 0.016, 0.3, S.metal, 0.28, 1.45, 0.2, 6), C(0.016, 0.016, 0.42, S.metal, 0.28, 0.85, 0.2, 6), ...[1.32, 1.58, 0.66, 1.04].map(y => X(0.03, 0.03, 0.04, S.metal, 0.28, y, 0.185)),
    ...motif(S, -0.05, 1.55, 0.185, 0.08), ...[[-0.18, 0.95, S.acc], [0.05, 0.8, S.main2], [-0.1, 0.62, S.acc2]].map(([x, y, c]) => B(0.03, c, x, y, 0.18, 1, 1, 0.5, 8, 6))],
  wanne: S => [soft(1.76, 0.5, 0.78, S.main, 0, 0.38, 0, 0.35), soft(1.6, 0.05, 0.62, WHITE, 0, 0.62, 0, 0.5), soft(1.5, 0.03, 0.54, WATER, 0, 0.6, 0, 0.5),
    ...[[-0.7, -0.26], [0.7, -0.26], [-0.7, 0.26], [0.7, 0.26]].map(([x, z]) => B(0.06, S.metal, x, 0.07, z, 1, 1.2, 1, 8, 6)),
    C(0.02, 0.02, 0.24, S.metal, -0.8, 0.74, 0, 8), C(0.016, 0.016, 0.14, S.metal, -0.74, 0.85, 0, 8, 0, 0, H), C(0.03, 0.03, 0.03, S.metal, -0.67, 0.83, 0, 10),
    ...[[0.2, 0.06], [0.35, -0.12], [-0.1, 0.1], [0.5, 0.15]].map(([x, z], i) => B(0.06 - i * 0.008, WHITE, x, 0.63, z, 1, 0.6, 1, 8, 6)),
    B(0.05, 0xffd23f, 0.0, 0.64, -0.12, 1.2, 0.8, 1), B(0.03, 0xffd23f, 0.04, 0.69, -0.12), K(0.012, 0.03, ORANGE, 0.075, 0.69, -0.12, 6, 0, 0, -H),
    X(0.3, 0.02, 0.12, S.acc, 0.45, 0.65, 0.36), X(0.3, 0.3, 0.02, S.acc, 0.45, 0.5, 0.42), ...motif(S, -0.25, 0.4, 0.4, 0.11)],
  waschtisch: S => [...legs(S, 0.34, 0.16, 0.06, -0.18), soft(0.8, 0.7, 0.48, S.main, 0, 0.41, -0.18, 0.12), X(0.84, 0.04, 0.52, S.top, 0, 0.78, -0.18),
    C(0.2, 0.16, 0.12, WHITE, 0, 0.86, -0.16, 18), C(0.17, 0.17, 0.01, WATER, 0, 0.9, -0.16, 18), C(0.015, 0.015, 0.18, S.metal, 0, 0.88, -0.4, 6), C(0.012, 0.012, 0.12, S.metal, 0, 0.96, -0.35, 6, H),
    ...[-1, 1].flatMap(s => [X(0.36, 0.56, 0.02, S.main2, s * 0.19, 0.41, 0.065), knob(S, s * 0.05, 0.55, 0.08)]), C(0.03, 0.03, 0.1, S.acc, 0.3, 0.85, -0.32, 10), C(0.008, 0.008, 0.04, S.metal, 0.3, 0.92, -0.32, 5),
    TA(0.07, 0.008, S.metal, 0.42, 0.64, -0.18, H, PI, PI), X(0.02, 0.22, 0.14, S.acc, 0.42, 0.52, -0.18), ...motif(S, 0, 0.3, 0.08, 0.06)],
  toilette: S => [C(0.13, 0.16, 0.34, WHITE, 0, 0.17, 0.05, 16), C(0.21, 0.15, 0.12, WHITE, 0, 0.38, 0.06, 18), T(0.17, 0.03, S.main, 0, 0.45, 0.06, H),
    soft(0.44, 0.4, 0.2, WHITE, 0, 0.62, -0.32, 0.3), X(0.46, 0.03, 0.22, S.main2, 0, 0.835, -0.32), C(0.03, 0.03, 0.02, S.metal, 0, 0.855, -0.32, 10),
    soft(0.36, 0.44, 0.03, S.main, 0, 0.66, -0.2, 0.5), ...motif(S, 0, 0.68, -0.18, 0.07), C(0.05, 0.05, 0.1, CREAM, 0.13, 0.9, -0.32, 12), C(0.012, 0.012, 0.102, 0xc8b8a8, 0.13, 0.9, -0.32, 8)],
  spiegel: S => S.round
    ? [C(0.32, 0.32, 0.04, S.main, 0, 1.45, -0.46, 28, H), C(0.27, 0.27, 0.012, 0xdcefff, 0, 1.45, -0.436, 28, H), X(0.04, 0.22, 0.01, WHITE, -0.1, 1.5, -0.428, 0, 0, -0.6), ...motif(S, 0, 1.79, -0.43, 0.09)]
    : [X(0.58, 0.82, 0.04, S.main, 0, 1.4, -0.46), X(0.48, 0.72, 0.012, 0xdcefff, 0, 1.4, -0.436), X(0.04, 0.3, 0.01, WHITE, -0.12, 1.5, -0.428, 0, 0, -0.5), ...motif(S, 0, 1.88, -0.43, 0.09)],
  garderobe: S => [C(0.2, 0.22, 0.05, S.woodd, 0, 0.025, 0, 16), C(0.03, 0.035, 1.7, S.wood, 0, 0.88, 0, 8), B(0.045, S.acc, 0, 1.76, 0),
    ...[0, 1, 2, 3].map(i => C(0.012, 0.012, 0.16, S.metal, Math.cos(i * H + 0.4) * 0.06, 1.62, Math.sin(i * H + 0.4) * 0.06, 5, Math.sin(i * H + 0.4) * 0.8, 0, -Math.cos(i * H + 0.4) * 0.8)),
    soft(0.28, 0.62, 0.18, S.main, 0.13, 1.26, 0.06, 0.45), X(0.06, 0.5, 0.03, S.acc2, -0.11, 1.36, 0.1, 0, 0, 0.1), C(0.13, 0.13, 0.015, S.main2, -0.13, 1.6, -0.06, 14), C(0.07, 0.08, 0.08, S.main2, -0.13, 1.645, -0.06, 12),
    ...motif(S, 0.13, 1.3, 0.155, 0.06)],
  // Inselleben 29: sechs weitere Möbelarten
  bank: S => [...legs(S, 0.8, 0.22, 0.4), soft(1.8, 0.07, 0.56, S.wood, 0, 0.42, 0, 0.15), soft(1.7, 0.07, 0.5, S.main, 0, 0.48, 0.01, S.e),
    ...[-0.84, 0.84].map(x => X(0.06, 0.5, 0.06, S.wood, x, 0.68, -0.24)), X(1.74, 0.07, 0.05, S.wood, 0, 0.9, -0.24), ...[-0.5, 0, 0.5].map(x => X(0.3, 0.3, 0.03, S.main2, x, 0.68, -0.24)),
    soft(0.32, 0.26, 0.12, S.acc, -0.55, 0.63, -0.1, 0.45), ...motif(S, 0, 0.69, -0.215, 0.1)],
  vitrine: S => [...legs(S, 0.36, 0.2, 0.1, -0.14), soft(0.88, 0.6, 0.54, S.main, 0, 0.4, -0.14, 0.12), X(0.9, 0.03, 0.56, S.top, 0, 0.715, -0.14),
    X(0.84, 1.0, 0.03, S.main2, 0, 1.23, -0.39), ...[-1, 1].flatMap(s => [X(0.04, 1.0, 0.5, S.main, s * 0.42, 1.23, -0.14), X(0.04, 1.0, 0.03, S.main, s * 0.42, 1.23, 0.1), X(0.38, 0.44, 0.02, S.main2, s * 0.2, 0.4, 0.135), knob(S, s * 0.05, 0.42, 0.155)]),
    X(0.9, 0.05, 0.56, S.wood, 0, 1.755, -0.14), X(0.8, 0.02, 0.46, S.top, 0, 1.22, -0.14),
    C(0.07, 0.05, 0.14, S.acc, -0.2, 0.8, -0.1, 10), B(0.07, S.acc2, 0.18, 0.8, -0.1, 1, 0.8, 1, 8, 6), C(0.09, 0.09, 0.02, S.acc, 0.03, 1.24, -0.1, 12), C(0.05, 0.06, 0.1, S.main, -0.22, 1.28, -0.1, 10),
    ...motif(S, 0, 1.86, -0.14, 0.08)],
  einzelbett: S => [...legs(S, 0.38, 0.86, 0.14), soft(0.9, 0.24, 1.84, S.wood, 0, 0.26, 0.04, 0.15), soft(0.82, 0.2, 1.72, 0xfdfaf4, 0, 0.46, 0.06, 0.25),
    soft(0.86, 0.12, 1.1, S.main2, 0, 0.56, 0.4, 0.4), soft(0.86, 0.08, 0.16, S.acc, 0, 0.6, -0.12, 0.5), soft(0.6, 0.14, 0.34, CREAM, 0, 0.63, -0.6, 0.45),
    soft(0.96, 0.95, 0.1, S.main, 0, 0.78, -0.92, S.e), soft(0.96, 0.42, 0.08, S.main, 0, 0.36, 0.93, S.e), ...motif(S, 0, 1.0, -0.86, 0.13)],
  wanduhr: S => [C(0.3, 0.3, 0.05, S.main, 0, 1.5, -0.455, S.round ? 28 : 8, H, 0, PI / 8), C(0.25, 0.25, 0.014, S.top, 0, 1.5, -0.428, 24, H),
    ...ring(12, 0.21, (a, b, i) => [B(i % 3 ? 0.009 : 0.016, S.woodd, a, 1.5 + b, -0.42, 1, 1, 0.5, 6, 4)]), rod(0, 1.5, -0.414, 0.13, 0.009, DARK, -0.9), rod(0, 1.5, -0.412, 0.19, 0.006, DARK, 0.5),
    B(0.02, S.metal, 0, 1.5, -0.41, 1, 1, 0.6, 8, 6), ...motif(S, 0, 1.9, -0.43, 0.09)],
  pflanze: S => [...legs(S, 0.13, 0.13, 0.16), C(0.2, 0.15, 0.3, S.main, 0, 0.31, 0, 16), C(0.21, 0.21, 0.05, S.main2, 0, 0.45, 0, 16), C(0.18, 0.18, 0.01, 0x6a4a3a, 0, 0.476, 0, 14), ...motif(S, 0, 0.3, 0.19, 0.07),
    ...(S.round ? [C(0.02, 0.025, 0.2, BROWN, 0, 0.56, 0, 6), B(0.26, LEAF, 0, 0.8, 0, 1, 0.9, 1, 12, 8), B(0.17, DLEAF, -0.16, 0.68, 0.08), B(0.17, DLEAF, 0.17, 0.72, -0.05), B(0.15, LEAF, 0.03, 1.0, 0.04)]
      : ring(7, 0.07, (a, b, i, t) => [E(0.1, i % 2 ? LEAF : DLEAF, a, 0.75 + (i % 3) * 0.05, b, 0.5, 3 + (i % 3) * 0.5, 0.18, 0.22, H - t)]))],
  bild: S => pic(CREAM, S.wood, [X(0.62, 0.14, 0.012, S.main, 0, 1.34, -0.445), ...motif(S, 0, 1.53, -0.43, 0.2)]),
  // Inselleben 31 „Teppichwelt“: drei weitere Teppiche, neun weitere Möbelarten
  laeufer: S => runner(S),
  vorleger: S => mat(S),
  wohnteppich: S => bigRug(S),
  beistelltisch: S => S.round
    ? [C(0.3, 0.3, 0.04, S.top, 0, 0.54, 0, 24), C(0.31, 0.31, 0.03, S.main, 0, 0.505, 0, 24), C(0.2, 0.2, 0.02, S.wood, 0, 0.2, 0, 20), ...legs(S, 0.16, 0.16, 0.5), ...motif(S, 0, 0.505, 0.31, 0.045)]
    : [X(0.6, 0.04, 0.6, S.top, 0, 0.54, 0), X(0.56, 0.07, 0.56, S.main, 0, 0.485, 0), X(0.46, 0.02, 0.46, S.wood, 0, 0.2, 0), ...legs(S, 0.24, 0.24, 0.5), ...motif(S, 0, 0.485, 0.285, 0.05)],
  sitzsack: S => [B(0.4, S.main, 0, 0.24, 0.02, 1, 0.62, 1, 16, 10), B(0.32, S.main, 0, 0.44, -0.14, 1, 0.85, 0.8, 14, 9), B(0.27, S.main2, 0, 0.42, 0.06, 1, 0.3, 0.9, 12, 7), T(0.385, 0.008, S.acc, 0, 0.22, 0.02, H),
    T(0.05, 0.012, S.acc, 0, 0.72, -0.16, 0), ...motif(S, 0, 0.26, 0.4, 0.1)],
  truhe: S => [...legs(S, 0.36, 0.2, 0.08, -0.02), soft(0.88, 0.42, 0.56, S.main, 0, 0.29, -0.02, 0.12), soft(0.92, 0.2, 0.6, S.wood, 0, 0.58, -0.02, 0.3), ...[-1, 1].flatMap(s => [X(0.07, 0.44, 0.58, S.metal, s * 0.3, 0.29, -0.02), X(0.07, 0.19, 0.61, S.metal, s * 0.3, 0.585, -0.02)]),
    X(0.12, 0.12, 0.03, S.metal, 0, 0.47, 0.27), B(0.02, DARK, 0, 0.45, 0.288, 1, 1.4, 0.5, 6, 4), ...motif(S, 0, 0.27, 0.265, 0.09)],
  etagenbett: S => [...[-1, 1].flatMap(i => [-1, 1].map(j => X(0.07, 1.72, 0.07, S.wood, i * 0.41, 0.86, j * 0.9))), soft(0.86, 0.14, 1.8, S.wood, 0, 0.3, 0, 0.15), soft(0.78, 0.16, 1.68, 0xfdfaf4, 0, 0.43, 0, 0.25),
    soft(0.82, 0.1, 1.0, S.main2, 0, 0.5, 0.36, 0.4), soft(0.56, 0.12, 0.3, CREAM, 0, 0.54, -0.62, 0.45), X(0.86, 0.08, 1.8, S.wood, 0, 1.14, 0), soft(0.78, 0.14, 1.68, 0xfdfaf4, 0, 1.24, 0, 0.25),
    soft(0.82, 0.1, 1.0, S.main, 0, 1.31, 0.36, 0.4), soft(0.56, 0.12, 0.3, CREAM, 0, 1.35, -0.62, 0.45), soft(0.9, 0.5, 0.06, S.main, 0, 1.45, -0.9, S.e), X(0.82, 0.3, 0.04, S.main, 0, 1.36, 0.9),
    ...[-1, 1].map(s => X(0.03, 0.05, 1.74, S.wood, s * 0.41, 1.5, 0)), X(0.03, 0.2, 1.0, S.wood, 0.41, 1.39, -0.36),
    ...[-1, 1].map(s => C(0.016, 0.016, 1.2, S.woodd, 0.47, 0.6, 0.3 + s * 0.14, 6)), ...[0.25, 0.5, 0.75, 1.0].map(y => C(0.013, 0.013, 0.28, S.woodd, 0.47, y, 0.3, 6, H)), ...motif(S, 0, 1.52, -0.865, 0.11)],
  wandregal: S => [...[1.2, 1.62].flatMap(y => [X(0.84, 0.035, 0.2, S.wood, 0, y, -0.375), ...[-1, 1].map(s => X(0.03, 0.12, 0.16, S.metal, s * 0.32, y - 0.075, -0.39))]), X(0.84, 0.5, 0.012, S.main2, 0, 1.42, -0.47),
    ...[[-0.3, 0.2, S.main], [-0.23, 0.26, S.acc], [-0.165, 0.22, S.acc2], [-0.1, 0.17, S.main2]].map(([x, h, c]) => X(0.055, h, 0.14, c, x, 1.22 + h / 2, -0.38)),
    ...pot(0.055, 0.09, S.main, 1.24).map(q => (q.g.translate(0.22, 0, -0.38), q)), B(0.075, LEAF, 0.22, 1.4, -0.38, 1, 0.9, 1, 8, 6), B(0.05, DLEAF, 0.27, 1.37, -0.35, 1, 1, 1, 6, 5),
    X(0.2, 0.16, 0.02, S.wood, -0.24, 1.72, -0.4, -0.12), X(0.15, 0.11, 0.012, S.acc, -0.24, 1.72, -0.386, -0.12), ...candle(0.05, 1.64, -0.38, 0.1, 0.03, S.acc), C(0.07, 0.05, 0.08, S.main, 0.26, 1.68, -0.38, 12), ...motif(S, 0, 1.44, -0.455, 0.09)],
  paravent: S => [...[[0, 0, -0.14], [-1, 0.5, -0.07], [1, -0.5, -0.07]].flatMap(([s, ry, z]) => { const x = s * (0.15 + 0.15 * Math.cos(0.5)); return [X(0.3, 1.56, 0.035, S.wood, x, 0.82, z, 0, ry), X(0.24, 1.3, 0.045, s ? S.main2 : S.main, x, 0.84, z, 0, ry), X(0.26, 0.04, 0.05, S.woodd, x, 0.04, z, 0, ry)]; }),
    ...motif(S, 0, 1.1, -0.112, 0.1), ...motif(S, 0, 0.62, -0.112, 0.07)],
  kamin: S => [[X(0.92, 0.06, 0.66, S.top, 0, 0.03, -0.1), ...[-1, 1].map(s => soft(0.2, 0.92, 0.5, S.main, s * 0.34, 0.5, -0.18, 0.1)), soft(0.9, 0.24, 0.52, S.main, 0, 1.04, -0.18, 0.1), X(0.96, 0.05, 0.6, S.top, 0, 1.185, -0.15),
    X(0.5, 0.86, 0.04, DARK, 0, 0.5, -0.4), X(0.5, 0.02, 0.44, DARK, 0, 0.07, -0.18), soft(0.62, 0.66, 0.3, S.main2, 0, 1.54, -0.29, 0.12), C(0.045, 0.045, 0.4, BROWN, -0.04, 0.12, -0.16, 7, 0, 0.5, H), C(0.045, 0.045, 0.38, 0x6a4428, 0.05, 0.19, -0.2, 7, 0, -0.4, H),
    ...[-1, 1].map(s => C(0.012, 0.012, 0.3, S.metal, s * 0.2, 0.21, 0.04, 5)), X(0.44, 0.012, 0.012, S.metal, 0, 0.36, 0.04), ...motif(S, 0, 1.04, 0.085, 0.085), ...motif(S, 0, 1.56, -0.135, 0.12)],
  [K(0.09, 0.28, ORANGE, 0, 0.36, -0.18, 8), K(0.06, 0.2, FLAME, -0.09, 0.3, -0.16, 8), K(0.06, 0.22, FLAME, 0.1, 0.32, -0.2, 8), K(0.04, 0.14, GLOWY, 0, 0.28, -0.14, 8), B(0.07, 0xff6a2a, 0, 0.2, -0.18, 1.6, 0.5, 1, 8, 5)]],
  tvschrank: S => [[...legs(S, 0.84, 0.16, 0.14, -0.05), soft(1.84, 0.4, 0.5, S.main, 0, 0.34, -0.05, 0.12), X(1.88, 0.035, 0.54, S.top, 0, 0.555, -0.05), ...[-1, 1].flatMap(s => [X(0.56, 0.3, 0.02, S.main2, s * 0.6, 0.34, 0.205), knob(S, s * 0.4, 0.34, 0.225)]),
    X(0.56, 0.3, 0.02, DARK, 0, 0.34, 0.2), X(0.4, 0.06, 0.02, 0x5a5a66, 0, 0.3, 0.212), X(0.34, 0.03, 0.2, DARK, 0, 0.59, -0.08), X(0.07, 0.1, 0.05, DARK, 0, 0.65, -0.1), soft(1.24, 0.74, 0.06, DARK, 0, 1.06, -0.1, 0.08),
    ...motif(S, 0, 1.04, -0.058, 0.2), ...motif(S, 0, 0.34, 0.215, 0.07).map(q => (q.g.translate(0.6, 0, 0), q))],
  [X(1.14, 0.64, 0.012, [SKY, 0xffe9b8, 0xd8f0c8, 0xf6d8ec][S.i % 4], 0, 1.06, -0.068)]],
  // Inselleben 32: Deckenlampe (hängt bei y ≈ 1,7–2,3 über dem Boden) und Vorhang (an der Wand)
  deckenlampe: S => [[C(0.07, 0.07, 0.03, S.metal, 0, 2.32, 0, 12), C(0.008, 0.008, 0.34, DARK, 0, 2.15, 0, 5), C(0.03, 0.045, 0.06, S.metal, 0, 1.97, 0, 10), ...(S.round
    ? [B(0.26, S.main, 0, 1.8, 0, 1, 0.62, 1, 16, 10), T(0.255, 0.012, S.acc, 0, 1.8, 0, H), ...ring(4, 0.262, (a, b, i, t) => motif(S, 0, 0, 0, 0.07).map(q => (q.g.rotateY(-t + H), q.g.translate(a, 1.8, b), q)))]
    : [C(0.16, 0.3, 0.26, S.main, 0, 1.82, 0, 6), C(0.305, 0.305, 0.02, S.acc, 0, 1.69, 0, 6), C(0.165, 0.165, 0.02, S.acc, 0, 1.95, 0, 6)])],
  [B(0.09, GLOWY, 0, S.round ? 1.72 : 1.72, 0, 1, 0.8, 1, 10, 7)]],
  vorhang: S => [C(0.016, 0.016, 0.92, S.metal, 0, 2.02, -0.43, 6, 0, 0, H), ...[-1, 1].flatMap(s => [B(0.03, S.metal, s * 0.46, 2.02, -0.43), soft(0.3, 1.3, 0.07, S.main, s * 0.3, 1.34, -0.44, 0.5), ...[-0.09, 0, 0.09].map(d => X(0.012, 1.26, 0.012, S.main2, s * 0.3 + d, 1.34, -0.4)),
    X(0.32, 0.06, 0.09, S.acc, s * 0.3, 1.2, -0.44), ...[0, 1, 2].map(i => TA(0.022, 0.006, S.metal, s * (0.2 + i * 0.1), 2.0, -0.43, H))]), soft(0.9, 0.2, 0.09, S.main2, 0, 1.94, -0.43, 0.4), X(0.9, 0.03, 0.095, S.acc, 0, 1.85, -0.43), ...motif(S, 0, 1.95, -0.38, 0.07)],
  schuhregal: S => [...[-1, 1].map(s => X(0.04, 0.74, 0.42, S.wood, s * 0.41, 0.4, -0.1)), X(0.86, 0.74, 0.02, S.main2, 0, 0.4, -0.31), X(0.9, 0.04, 0.46, S.main, 0, 0.79, -0.1),
    ...[0.1, 0.34, 0.58].flatMap((y, j) => [X(0.78, 0.025, 0.4, S.top, 0, y, -0.1, 0.22), ...[-0.24, 0.02, 0.26].flatMap((x, i) => { const c = [S.main, S.acc, S.acc2, S.woodd, WHITE][(i + j * 2) % 5]; return [-1, 1].map(s => E(0.06, c, x + s * 0.05, y + 0.06, -0.09, 0.62, 0.6, 1.7, 0.22)); })]),
    ...motif(S, 0, 0.79, 0.135, 0.045)],
};

// ---------- 100 Deko-Sachen ----------
const vaseFlowers = (n, y0, h, c, mid = YELLOW, spread = 0.35) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, rz = Math.cos(a) * spread, rx = Math.sin(a) * spread, hh = h * (0.85 + (i % 3) * 0.08), [x, y, z] = tip(0, y0, 0, hh, rz, rx); return [stem(0, y0, 0, hh, DLEAF, rz, rx), ...flower(x, y, z, 0.035, Array.isArray(c) ? c[i % c.length] : c, mid)]; }).flat();
const sprigs = (n, y0, h, c = 0x9ab8a0, spread = 0.4) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU + 0.3, rz = Math.cos(a) * spread, rx = Math.sin(a) * spread; return [stem(0, y0, 0, h, 0x7a8a6a, rz, rx), ...[0.35, 0.55, 0.75, 0.95].map(f => { const [x, y, z] = tip(0, y0, 0, h * f, rz, rx); return B(0.025, c, x + 0.02, y, z, 1, 1, 0.4, 6, 4); })]; }).flat();
const pic = (bg, frame, motifs) => [X(0.72, 0.56, 0.035, frame, 0, 1.5, -0.47), X(0.62, 0.46, 0.01, bg, 0, 1.5, -0.448), ...motifs];
const Z = -0.437; // Bildebene vor der Leinwand
const sag = (n, w, y, dy, fn) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) : 0.5, x = -w / 2 + u * w; return fn(x, y - Math.sin(u * PI) * dy, i); }).flat();
const cord = (w, y, dy, c = 0xc8a06a) => { const pts = Array.from({ length: 9 }, (_, i) => [-w / 2 + i / 8 * w, y - Math.sin(i / 8 * PI) * dy]); return pts.slice(1).map(([x, yy], i) => { const [x0, y0] = pts[i], dx = x - x0, d = yy - y0; return C(0.004, 0.004, Math.hypot(dx, d), c, (x + x0) / 2, (yy + y0) / 2, -0.44, 4, 0, 0, Math.atan2(-dx, d)); }); };

const DEKO = {
  // Vasen
  bauchvase: () => [B(0.12, TERRA, 0, 0.13, 0, 1, 1.05, 1, 16, 10), C(0.045, 0.06, 0.1, TERRA, 0, 0.27, 0, 12), T(0.05, 0.012, 0xc8683a, 0, 0.32, 0, H), ...sprigs(5, 0.3, 0.32)],
  flaschenvase: () => [C(0.07, 0.08, 0.2, 0x6aa8d8, 0, 0.1, 0, 14), B(0.07, 0x6aa8d8, 0, 0.2, 0, 1, 0.6, 1), C(0.022, 0.03, 0.14, 0x6aa8d8, 0, 0.29, 0, 10), stem(0, 0.34, 0, 0.18, DLEAF, 0.08), E(0.035, RED, -0.015, 0.54, 0, 0.8, 1.3, 0.8), E(0.04, LEAF, 0.02, 0.42, 0, 0.4, 1.4, 0.2, 0, 0, -0.5)],
  kugelvase: () => [B(0.12, PINK, 0, 0.12, 0, 1, 1, 1, 16, 10), C(0.04, 0.05, 0.05, PINK, 0, 0.245, 0, 12), ...sprigs(7, 0.25, 0.22, WHITE, 0.6)],
  henkelvase: () => [C(0.06, 0.08, 0.04, 0xf6f2ea, 0, 0.02, 0, 14), B(0.12, 0xf6f2ea, 0, 0.18, 0, 1, 1.25, 1, 16, 10), C(0.05, 0.07, 0.12, 0xf6f2ea, 0, 0.36, 0, 14), C(0.07, 0.06, 0.03, 0xf6f2ea, 0, 0.43, 0, 14),
    ...[-1, 1].map(s => T(0.06, 0.012, GOLD, s * 0.1, 0.34, 0, 0, PI, s > 0 ? -H : H)), T(0.118, 0.01, GOLD, 0, 0.2, 0, H), T(0.095, 0.008, GOLD, 0, 0.1, 0, H)],
  krugvase: () => [C(0.09, 0.11, 0.24, 0x7aa8d8, 0, 0.12, 0, 16), C(0.1, 0.09, 0.04, 0x7aa8d8, 0, 0.26, 0, 16), K(0.03, 0.06, 0x7aa8d8, 0.1, 0.26, 0, 6, 0, 0, -1.2), T(0.06, 0.014, 0x7aa8d8, -0.11, 0.16, 0, 0, PI, H), ...[0.06, 0.12, 0.18].map(y => T(0.1, 0.006, WHITE, 0, y, 0, H)),
    ...vaseFlowers(6, 0.26, 0.24, [WHITE, YELLOW, LILA, ROSE])],
  zwillingsvase: () => [C(0.06, 0.07, 0.24, SAGE, -0.08, 0.12, 0, 14), C(0.07, 0.07, 0.16, 0xf2b8b0, 0.09, 0.08, 0.02, 14), stem(-0.08, 0.24, 0, 0.18), ...flower(-0.08, 0.42, 0, 0.04, WHITE), stem(0.09, 0.16, 0.02, 0.16, DLEAF, -0.15), ...flower(0.115, 0.32, 0.02, 0.035, YELLOW, ORANGE)],
  riffelvase: () => [C(0.09, 0.1, 0.28, SAGE, 0, 0.14, 0, 16), ...ring(10, 0.095, (x, z) => [C(0.012, 0.012, 0.26, 0xb4c8b0, x, 0.14, z, 4)]), ...sprigs(5, 0.28, 0.3)],
  kuerbisvase: () => [...ring(6, 0.07, (x, z, i, a) => [E(0.08, ORANGE, x, 0.11, z, 0.7, 1, 0.9, 0, -a)]), C(0.03, 0.04, 0.08, 0x6a8a3a, 0, 0.22, 0, 8), ...Array.from({ length: 6 }, (_, i) => { const rz = (i - 2.5) * 0.15, h = 0.32 + (i % 2) * 0.08, [x, y, z] = tip(0, 0.24, 0, h, rz); return [stem(0, 0.24, 0, h, 0xc8a87a, rz), E(0.03, 0xe8d8b8, x, y, z, 0.6, 2.2, 0.6, 0, 0, rz)]; }).flat()],
  tulpenglas: () => [C(0.08, 0.08, 0.22, GLASS, 0, 0.11, 0, 16), C(0.07, 0.07, 0.12, WATER, 0, 0.065, 0, 14), ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * TAU, rz = Math.cos(a) * 0.3, rx = Math.sin(a) * 0.3, [x, y, z] = tip(0, 0.2, 0, 0.24, rz, rx); return [stem(0, 0.2, 0, 0.24, DLEAF, rz, rx), E(0.035, [RED, ROSE, YELLOW, 0xff8fd0, WHITE][i], x, y + 0.02, z, 0.8, 1.3, 0.8)]; }).flat()],
  ringvase: () => [C(0.06, 0.07, 0.03, 0xe8d8c0, 0, 0.015, 0, 12), T(0.12, 0.05, 0xf2e2c8, 0, 0.17, 0, 0), stem(0, 0.28, 0.0, 0.14, 0xb89a6a, 0.2), stem(0, 0.28, 0, 0.18, 0xb89a6a, -0.25), B(0.03, 0xe8b8a8, 0.03, 0.42, 0, 1, 1.3, 1), B(0.025, 0xf0e0c8, -0.045, 0.45, 0, 1, 1.4, 1)],
  // Kerzen & Lichter
  kerzentrio: () => [[C(0.18, 0.18, 0.02, WOOD, 0, 0.01, 0, 20), ...candle(-0.08, 0.02, 0, 0.2, 0.045), ...candle(0.06, 0.02, -0.04, 0.15, 0.045), ...candle(0.03, 0.02, 0.09, 0.1, 0.045)],
    [...flame(-0.08, 0.23, 0), ...flame(0.06, 0.18, -0.04), ...flame(0.03, 0.13, 0.09)]],
  kandelaber: () => [[C(0.1, 0.12, 0.03, BRASS, 0, 0.015, 0, 16), C(0.02, 0.025, 0.36, BRASS, 0, 0.2, 0, 8), B(0.035, BRASS, 0, 0.2, 0), ...[-1, 1].map(s => T(0.1, 0.012, BRASS, s * 0.1, 0.36, 0, 0, PI, PI)),
    ...[-0.2, 0, 0.2].flatMap(x => [C(0.03, 0.02, 0.04, BRASS, x, x ? 0.38 : 0.4, 0, 10), ...candle(x, x ? 0.4 : 0.42, 0, 0.14, 0.018, WHITE)])], [-0.2, 0, 0.2].flatMap(x => flame(x, (x ? 0.4 : 0.42) + 0.15, 0, 0.8))],
  kerzenschale: () => [[C(0.2, 0.13, 0.06, 0x8a8a92, 0, 0.03, 0, 18), ...ring(9, 0.13, (x, z, i) => [B(0.035, [GREY, WHITE, 0x7a7a82][i % 3], x, 0.065, z, 1.2, 0.6, 1)]), ...candle(-0.05, 0.05, 0, 0.12), ...candle(0.06, 0.05, 0.03, 0.08)],
    [...flame(-0.05, 0.18, 0), ...flame(0.06, 0.14, 0.03)]],
  tischlaterne: () => [[X(0.22, 0.03, 0.22, DARK, 0, 0.015, 0), ...ring(4, 0.14, (x, z) => [C(0.008, 0.008, 0.3, DARK, x, 0.17, z, 5)], PI / 4), K(0.15, 0.1, DARK, 0, 0.37, 0, 4, 0, PI / 4), T(0.03, 0.007, DARK, 0, 0.45, 0, 0), ...candle(0, 0.03, 0, 0.12, 0.03)],
    flame(0, 0.16, 0)],
  teelichtstern: () => [[C(0.2, 0.2, 0.03, WOODL, 0, 0.015, 0, 20), ...star(0, 0.25, -0.08, 0.2, GOLD), X(0.03, 0.12, 0.03, WOODL, 0, 0.09, -0.08), ...[-0.12, 0, 0.12].map(x => C(0.035, 0.035, 0.02, WHITE, x, 0.04, 0.08, 12))], [-0.12, 0, 0.12].flatMap(x => flame(x, 0.05, 0.08, 0.7))],
  teelichtglaeser: () => [[...[[-0.08, 0, ROSE], [0.07, -0.03, 0x8fd6b8], [0, 0.08, 0xf2b84a]].flatMap(([x, z, c]) => [C(0.05, 0.045, 0.08, c, x, 0.04, z, 14), C(0.035, 0.035, 0.01, WHITE, x, 0.07, z, 10)])],
    [[-0.08, 0], [0.07, -0.03], [0, 0.08]].flatMap(([x, z]) => flame(x, 0.075, z, 0.7))],
  kammerleuchter: () => [[C(0.11, 0.12, 0.02, BRASS, 0, 0.01, 0, 18), T(0.11, 0.008, BRASS, 0, 0.022, 0, H), T(0.035, 0.008, BRASS, 0.14, 0.04, 0, 0), C(0.025, 0.03, 0.05, BRASS, 0, 0.045, 0, 10), ...candle(0, 0.07, 0, 0.16, 0.022, WHITE), B(0.012, WHITE, 0.02, 0.2, 0.01, 1, 2, 1, 5, 4)], flame(0, 0.24, 0)],
  lichterglas: () => [[C(0.1, 0.1, 0.02, GLASS, 0, 0.01, 0, 16), ...ring(10, 0.1, (x, z) => [C(0.006, 0.006, 0.22, GLASS, x, 0.12, z, 4)]), T(0.1, 0.008, GLASS, 0, 0.23, 0, H), C(0.1, 0.1, 0.04, WOOD, 0, 0.26, 0, 16), T(0.06, 0.006, 0xc8a06a, 0, 0.3, 0, 0, PI)], Array.from({ length: 14 }, (_, i) => B(0.014, [GLOWY, 0xffd8a0, 0xfff8d8][i % 3], Math.cos(i * 2.4) * 0.06, 0.04 + i * 0.013, Math.sin(i * 2.4) * 0.06, 1, 1, 1, 5, 4))],
  salzlampe: () => [[C(0.12, 0.13, 0.06, WOODD, 0, 0.03, 0, 12)], [soft(0.22, 0.3, 0.2, 0xffa860, 0, 0.21, 0, 0.7), soft(0.12, 0.14, 0.12, 0xffb878, 0.07, 0.33, 0.04, 0.7), soft(0.1, 0.12, 0.1, 0xff9850, -0.06, 0.35, -0.03, 0.7)]],
  pilzlicht: () => [[C(0.05, 0.065, 0.16, CREAM, 0, 0.08, 0, 12), C(0.08, 0.09, 0.02, 0x8fd07a, 0, 0.01, 0, 12), ...ring(5, 0.1, (x, z) => [B(0.018, WHITE, x, 0.25, z, 1, 0.5, 1, 6, 4)]), B(0.022, WHITE, 0, 0.27, 0, 1, 0.5, 1, 6, 4)], [B(0.15, 0xff6a7a, 0, 0.18, 0, 1, 0.55, 1, 14, 8)]],
  // Figuren
  katzenfigur: () => [B(0.1, WHITE, 0, 0.1, 0, 1, 1.15, 0.9), B(0.075, WHITE, 0, 0.25, 0.02), ...[-1, 1].flatMap(s => [K(0.03, 0.05, WHITE, s * 0.045, 0.32, 0.02, 4, 0, 0, -s * 0.3), K(0.015, 0.025, PINK, s * 0.045, 0.315, 0.03, 4, 0, 0, -s * 0.3), B(0.01, DARK, s * 0.028, 0.26, 0.085)]),
    B(0.012, PINK, 0, 0.24, 0.092), T(0.07, 0.015, WHITE, 0.08, 0.06, -0.02, H, PI, 0), T(0.06, 0.008, BLUE, 0, 0.19, 0.01, H), ...[[0.05, 0.12], [-0.04, 0.08], [0.02, 0.04]].map(([x, y]) => B(0.012, BLUE, x, y, 0.085, 1, 1, 0.4, 6, 4))],
  porzellanhase: () => [B(0.1, WHITE, 0, 0.1, 0, 0.95, 1.05, 1.1), B(0.07, WHITE, 0, 0.22, 0.05), ...[-1, 1].flatMap(s => [E(0.06, WHITE, s * 0.03, 0.34, 0.03, 0.35, 1.3, 0.2, 0, 0, -s * 0.15), E(0.04, PINK, s * 0.03, 0.34, 0.04, 0.25, 1.1, 0.1, 0, 0, -s * 0.15), B(0.009, DARK, s * 0.03, 0.235, 0.11)]),
    B(0.012, PINK, 0, 0.215, 0.12), B(0.04, WHITE, 0, 0.08, -0.11), ...flower(0.05, 0.16, 0.1, 0.02, ROSE)],
  eulenfigur: () => [B(0.1, WOOD, 0, 0.12, 0, 1, 1.3, 0.9), E(0.07, WOODL, 0, 0.1, 0.05, 1, 1.2, 0.5), ...[-1, 1].flatMap(s => [C(0.035, 0.035, 0.02, CREAM, s * 0.04, 0.2, 0.08, 12, H), B(0.015, DARK, s * 0.04, 0.2, 0.092), K(0.02, 0.05, WOODD, s * 0.06, 0.28, 0.02, 4, 0, 0, -s * 0.3), E(0.05, WOODD, s * 0.09, 0.12, 0, 0.3, 1, 0.8)]), K(0.012, 0.03, ORANGE, 0, 0.17, 0.095, 4, H)],
  elefantfigur: () => [B(0.11, 0x9ab0c8, 0, 0.15, 0, 1.2, 0.9, 0.85), B(0.07, 0x9ab0c8, 0.13, 0.2, 0), ...[-1, 1].map(s => E(0.06, 0xb8c8dc, 0.11, 0.21, s * 0.07, 0.3, 1, 0.9)), T(0.06, 0.018, 0x9ab0c8, 0.2, 0.12, 0, 0, PI * 0.8, -0.3),
    ...[[-0.07, -0.05], [0.07, -0.05], [-0.07, 0.05], [0.07, 0.05]].map(([x, z]) => C(0.028, 0.03, 0.1, 0x9ab0c8, x, 0.05, z, 8)), X(0.12, 0.02, 0.18, GOLD, -0.01, 0.245, 0, 0, 0, 0.1), X(0.1, 0.08, 0.2, RED, -0.01, 0.2, 0, 0, 0, 0.1), B(0.01, DARK, 0.17, 0.23, 0.04)],
  pinguinfigur: () => [B(0.09, DARK, 0, 0.13, 0, 1, 1.4, 0.9), E(0.07, WHITE, 0, 0.12, 0.035, 0.9, 1.4, 0.6), B(0.06, DARK, 0, 0.28, 0), ...[-1, 1].flatMap(s => [B(0.01, WHITE, s * 0.025, 0.3, 0.05), E(0.05, DARK, s * 0.085, 0.13, 0, 0.3, 1.2, 0.6, 0, 0, s * 0.3), E(0.025, ORANGE, s * 0.035, 0.01, 0.04, 1, 0.3, 1.5)]),
    K(0.015, 0.04, ORANGE, 0, 0.28, 0.07, 6, H), T(0.05, 0.012, RED, 0, 0.23, 0, H)],
  igelfigur: () => [B(0.1, 0xc8a07a, 0, 0.08, 0, 1.2, 0.8, 1), ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, u = (i % 4) / 4; return K(0.02, 0.07, 0x6a4a3a, -0.03 - u * 0.06 + Math.cos(a) * 0.02, 0.12 + Math.sin(a) * 0.04, Math.sin(a * 1.7) * 0.06, 5, Math.sin(a) * 0.5, 0, 0.6 + u); }),
    B(0.05, 0xe8d0b0, 0.1, 0.07, 0, 1.2, 0.8, 0.9), B(0.015, DARK, 0.16, 0.075, 0), ...[-1, 1].map(s => B(0.008, DARK, 0.12, 0.1, s * 0.025))],
  schwanfigur: () => [C(0.15, 0.16, 0.02, 0x9ad8f0, 0, 0.01, 0, 20), E(0.1, WHITE, 0, 0.08, 0, 1.3, 0.6, 0.8), E(0.06, WHITE, -0.06, 0.12, 0, 1.2, 0.7, 0.9, 0, 0, 0.3), T(0.06, 0.018, WHITE, 0.07, 0.17, 0, 0, PI * 1.1, -0.2), B(0.03, WHITE, 0.02, 0.27, 0), K(0.012, 0.04, ORANGE, -0.02, 0.27, 0, 6, 0, 0, H), B(0.006, DARK, 0.005, 0.28, 0.025)],
  holzpferdchen: () => [X(0.22, 0.02, 0.1, WOODD, 0, 0.01, 0), soft(0.2, 0.1, 0.07, RED, 0, 0.15, 0, 0.3), ...[[-0.07, -0.02], [0.07, -0.02], [-0.07, 0.02], [0.07, 0.02]].map(([x, z]) => X(0.025, 0.1, 0.025, RED, x, 0.07, z)),
    X(0.05, 0.12, 0.06, RED, 0.1, 0.24, 0, 0, 0, -0.4), X(0.09, 0.05, 0.06, RED, 0.14, 0.29, 0), X(0.02, 0.1, 0.07, DARK, 0.08, 0.27, 0, 0, 0, -0.4), X(0.04, 0.08, 0.03, DARK, -0.11, 0.13, 0, 0, 0, 0.5),
    ...[-1, 1].flatMap(s => [X(0.08, 0.04, 0.005, YELLOW, -0.01, 0.16, s * 0.036), B(0.012, WHITE, 0.03, 0.15, s * 0.037, 1, 1, 0.3, 6, 4), B(0.012, 0x4f9a52, -0.05, 0.15, s * 0.037, 1, 1, 0.3, 6, 4)])],
  fuchsfigur: () => [B(0.09, ORANGE, 0, 0.1, 0, 1, 1.2, 0.85), E(0.06, WHITE, 0, 0.12, 0.04, 0.8, 1.2, 0.5), B(0.065, ORANGE, 0, 0.24, 0.02), K(0.03, 0.07, WHITE, 0, 0.22, 0.08, 8, H), B(0.01, DARK, 0, 0.22, 0.115),
    ...[-1, 1].flatMap(s => [K(0.025, 0.06, ORANGE, s * 0.04, 0.31, 0.01, 4, 0, 0, -s * 0.3), B(0.009, DARK, s * 0.025, 0.26, 0.07)]), E(0.07, ORANGE, -0.06, 0.06, 0.08, 0.6, 0.6, 1.4, 0, 0.8), B(0.035, WHITE, -0.02, 0.05, 0.16)],
  walfigur: () => [C(0.16, 0.16, 0.03, 0x4f9fd8, 0, 0.015, 0, 18), ...ring(8, 0.15, (x, z) => [B(0.03, 0x8fd0f0, x, 0.03, z, 1, 0.6, 1, 6, 4)]), B(0.11, BLUE, 0, 0.12, 0, 1.4, 0.8, 0.8), E(0.08, 0xd8ecff, 0.02, 0.08, 0, 1.4, 0.5, 0.7),
    ...[-1, 1].map(s => E(0.05, BLUE, -0.17, 0.2, s * 0.04, 0.4, 0.2, 1, s * 0.5, 0, 0.6)), C(0.008, 0.012, 0.08, 0x8fd0f0, 0.03, 0.24, 0, 5), ...[-1, 0, 1].map(s => B(0.015, 0x8fd0f0, 0.03 + s * 0.03, 0.29, 0)), B(0.01, DARK, 0.1, 0.14, 0.07)],
  // Lesen & Schreiben
  buecherturm: () => [...[[0.3, 0.05, 0.22, RED, 0.05], [0.28, 0.06, 0.2, BLUE, -0.1], [0.26, 0.04, 0.2, 0x8fd694, 0.15], [0.24, 0.05, 0.18, YELLOW, 0], [0.22, 0.04, 0.17, LILA, -0.2], [0.2, 0.05, 0.16, ORANGE, 0.1]]
    .reduce((a, [w, h, d, c, ry]) => { const y = a.y + h / 2; a.p.push(X(w, h, d, c, 0, y, 0, 0, ry), X(w - 0.02, h - 0.012, d + 0.005, CREAM, 0.01, y, 0, 0, ry)); a.y += h; return a; }, { y: 0, p: [] }).p,
    ...pot(0.05, 0.08, WHITE, 0.29), B(0.07, LEAF, 0, 0.42, 0, 1, 0.8, 1)],
  buchstuetzen: () => [...[-1, 1].flatMap(s => [X(0.03, 0.2, 0.14, BRASS, s * 0.18, 0.1, 0), X(0.08, 0.015, 0.14, BRASS, s * 0.15, 0.008, 0), B(0.035, BRASS, s * 0.18, 0.22, 0)]),
    ...[RED, 0x4f9a52, BLUE, YELLOW, PURPLE, ORANGE].map((c, i) => X(0.04, 0.17 + (i % 3) * 0.02, 0.13, c, -0.13 + i * 0.045 + (i === 5 ? 0.01 : 0), 0.1 + (i % 3) * 0.01, 0, 0, 0, i === 5 ? -0.2 : 0))],
  tintenfass: () => [C(0.13, 0.13, 0.015, WOODD, 0, 0.008, 0, 18), C(0.05, 0.06, 0.08, 0x2a3a6a, -0.03, 0.055, 0, 12), C(0.025, 0.03, 0.03, 0x2a3a6a, -0.03, 0.11, 0, 10), C(0.03, 0.03, 0.01, BRASS, -0.03, 0.125, 0, 10),
    C(0.004, 0.004, 0.3, WHITE, 0.02, 0.24, 0, 4, 0, 0, -0.3), E(0.03, WHITE, 0.06, 0.32, 0, 0.6, 3, 0.2, 0, 0, -0.3), X(0.12, 0.005, 0.08, CREAM, 0.06, 0.018, 0.03, 0, 0.3)],
  tischsanduhr: () => [...[0.015, 0.34].map(y => C(0.09, 0.09, 0.03, WOODD, 0, y, 0, 12)), ...ring(3, 0.075, (x, z) => [C(0.008, 0.008, 0.33, WOOD, x, 0.18, z, 5)]), K(0.06, 0.14, GLASS, 0, 0.1, 0, 12, PI), K(0.06, 0.14, GLASS, 0, 0.255, 0, 12),
    K(0.045, 0.05, STRAW, 0, 0.055, 0, 10), K(0.03, 0.06, STRAW, 0, 0.21, 0, 10, PI), C(0.003, 0.003, 0.08, STRAW, 0, 0.1, 0, 4)],
  tischglobus: () => [C(0.08, 0.1, 0.03, WOODD, 0, 0.015, 0, 14), C(0.015, 0.02, 0.1, BRASS, 0, 0.07, 0, 8), T(0.15, 0.008, BRASS, 0, 0.27, 0, 0, PI * 1.25, -PI * 0.62), B(0.13, 0x6ab8e8, 0, 0.27, 0, 1, 1, 1, 16, 12),
    ...[[0.05, 0.32, 0.11, 1.4], [-0.07, 0.24, 0.1, 1], [0.08, 0.2, 0.09, 0.8], [-0.03, 0.36, -0.11, 1.2]].map(([x, y, z, s]) => E(0.045 * s, 0x8fd07a, x, y, z, 1, 0.8, 0.4, 0, Math.atan2(x, z)))],
  stiftebecher: () => [C(0.06, 0.055, 0.14, 0x8fd6b8, 0, 0.07, 0, 14), T(0.06, 0.006, WHITE, 0, 0.1, 0, H), ...[RED, BLUE, YELLOW, 0x4f9a52, PURPLE, ORANGE].flatMap((c, i) => {
    const a = i / 6 * TAU, rz = Math.cos(a) * 0.15, rx = Math.sin(a) * 0.15, h = 0.2 + (i % 2) * 0.03, x = Math.cos(a) * 0.025, z = Math.sin(a) * 0.025;
    return [rod(x, 0.03, z, h, 0.008, c, rz, rx, 6), K(0.008, 0.02, WOODL, ...tip(x, 0.03, z, h + 0.01, rz, rx), 6, rx, 0, rz)];
  })],
  glockenwecker: () => [C(0.11, 0.11, 0.07, RED, 0, 0.14, 0, 20, H), C(0.09, 0.09, 0.01, CREAM, 0, 0.14, 0.04, 20, H), ...[...Array(12)].map((_, i) => X(0.01, i % 3 ? 0.01 : 0.02, 0.005, DARK, Math.sin(i * PI / 6) * 0.075, 0.14 + Math.cos(i * PI / 6) * 0.075, 0.047, 0, 0, -i * PI / 6)),
    X(0.008, 0.05, 0.005, DARK, 0.01, 0.16, 0.05, 0, 0, -0.5), X(0.008, 0.07, 0.005, DARK, -0.015, 0.165, 0.05, 0, 0, 0.3), ...[-1, 1].flatMap(s => [B(0.045, GOLD, s * 0.07, 0.25, 0, 1, 0.7, 1), K(0.012, 0.05, DARK, s * 0.07, 0.02, 0, 5, 0, 0, s * 0.4)]), C(0.006, 0.006, 0.06, GOLD, 0, 0.26, 0, 4)],
  kaminuhr: () => [X(0.36, 0.03, 0.14, BRASS, 0, 0.015, 0), soft(0.32, 0.3, 0.12, WOODD, 0, 0.18, 0, 0.3), B(0.12, WOODD, 0, 0.3, 0, 1.3, 0.6, 0.48), C(0.09, 0.09, 0.012, CREAM, 0, 0.22, 0.06, 20, H), T(0.09, 0.008, BRASS, 0, 0.22, 0.065, 0),
    X(0.008, 0.05, 0.005, DARK, 0.01, 0.24, 0.07, 0, 0, -0.4), X(0.008, 0.07, 0.005, DARK, -0.015, 0.245, 0.07, 0, 0, 0.6), B(0.025, BRASS, 0, 0.39, 0), ...[-0.14, 0.14].map(x => B(0.02, BRASS, x, 0.02, 0.05))],
  fotorahmenpaar: () => [...[[-0.11, 0x9ad8f0, 0.02], [0.12, 0xffd8e0, -0.04]].flatMap(([x, bg, z]) => [X(0.2, 0.26, 0.02, WOODL, x, 0.14, z, -0.12), X(0.16, 0.2, 0.012, bg, x, 0.145, z + 0.01, -0.12),
    X(0.16, 0.06, 0.014, 0x8fd07a, x, 0.075, z + 0.018, -0.12), ...heartAt(x, 0.16, z + 0.02, 0.05, x < 0 ? RED : ROSE), X(0.03, 0.2, 0.02, WOODL, x, 0.1, z - 0.07, 0.4)])],
  karussellspieluhr: () => [C(0.17, 0.18, 0.05, PINK, 0, 0.025, 0, 20), C(0.16, 0.16, 0.02, WHITE, 0, 0.06, 0, 20), C(0.02, 0.02, 0.32, GOLD, 0, 0.22, 0, 8), K(0.2, 0.12, PINK, 0, 0.44, 0, 16),
    ...ring(8, 0.19, (x, z, i) => [K(0.03, 0.04, i % 2 ? WHITE : PINK, x, 0.37, z, 6, PI)]), B(0.025, GOLD, 0, 0.51, 0),
    ...ring(4, 0.12, (x, z, i, a) => [C(0.005, 0.005, 0.3, GOLD, x, 0.22, z, 4), E(0.03, [WHITE, 0xfff0a8, 0xd8ccf2, 0xc8f0e0][i], x, 0.18, z, 1.6, 0.8, 0.8, 0, -a + H), B(0.018, [WHITE, 0xfff0a8, 0xd8ccf2, 0xc8f0e0][i], x + Math.cos(a + H) * 0.04, 0.21, z + Math.sin(a + H) * 0.04)])],
  // Dosen, Gläser & Schalen
  keksdose: () => [C(0.13, 0.13, 0.14, 0x6a9ad8, 0, 0.07, 0, 20), C(0.135, 0.135, 0.03, 0x4a7ac0, 0, 0.155, 0, 20), B(0.025, GOLD, 0, 0.18, 0), ...ring(6, 0.13, (x, z) => [B(0.012, WHITE, x, 0.08, z, 1, 1, 0.5, 6, 4)]),
    C(0.05, 0.05, 0.015, 0xc8904a, 0.08, 0.2, 0.05, 14, 0.5), ...[0, 1, 2].map(i => B(0.008, 0x5a3a2a, 0.08 + (i - 1) * 0.02, 0.21, 0.06))],
  apothekerglas: () => [C(0.08, 0.09, 0.15, 0xf8d0dc, 0, 0.075, 0, 16), C(0.08, 0.08, 0.07, GLASS, 0, 0.185, 0, 16), C(0.04, 0.05, 0.03, GLASS, 0, 0.235, 0, 12), B(0.045, GLASS, 0, 0.28, 0, 1, 0.8, 1), ...[[0.03, 0.02], [-0.04, 0.03], [0.0, -0.05]].map(([x, z]) => B(0.022, ROSE, x, 0.16, z, 1, 0.5, 1, 6, 4)),
    X(0.08, 0.06, 0.005, CREAM, 0, 0.12, 0.085)],
  teedosen: () => [...[[-0.1, 0.18, 0x8fd6b8], [0.02, 0.22, 0xffc4d6], [0.13, 0.15, 0xffe08a]].flatMap(([x, h, c]) => [C(0.055, 0.055, h, c, x, h / 2, 0, 14), C(0.058, 0.058, 0.03, GOLD, x, h + 0.015, 0, 14), X(0.06, 0.05, 0.004, WHITE, x, h * 0.55, 0.055)])],
  obstetagere: () => [C(0.2, 0.17, 0.02, WHITE, 0, 0.03, 0, 20), C(0.14, 0.12, 0.02, WHITE, 0, 0.25, 0, 18), C(0.01, 0.01, 0.42, GOLD, 0, 0.21, 0, 6), B(0.025, GOLD, 0, 0.43, 0),
    ...[[-0.1, 0.08, 0, RED], [0.1, 0.08, 0.02, ORANGE], [0, 0.08, 0.11, 0xc8d86a], [0.03, 0.08, -0.1, RED]].map(([x, y, z, c]) => B(0.055, c, x, y, z)), ...ring(7, 0.04, (x, z) => [B(0.022, PURPLE, x + 0.05, 0.29, z)]), B(0.022, PURPLE, 0.05, 0.32, 0), E(0.04, 0xc8d86a, -0.06, 0.3, 0, 0.9, 1.3, 0.9)],
  muschelschale: () => [C(0.2, 0.14, 0.05, WOODL, 0, 0.025, 0, 20), ...[[-0.08, 0.02, 0xffd8c8, 0], [0.07, -0.04, 0xf8e8d8, 1.2], [0.02, 0.09, 0xffc4d6, 2.4]].flatMap(([x, z, c, ry]) => [E(0.06, c, x, 0.06, z, 1, 0.3, 0.9, 0, ry), ...[-0.03, 0, 0.03].map(d => X(0.006, 0.004, 0.08, 0xd8b8a8, x + d, 0.075, z, 0, ry))]),
    ...ring(5, 0.05, (x, z, i, a) => [E(0.035, ORANGE, x - 0.07, 0.065, z - 0.07, 1.4, 0.4, 0.5, 0, -a)]), K(0.03, 0.09, 0xf2e2d0, 0.1, 0.07, 0.07, 8, 0, 0, -1.3)],
  schmuckbaum: () => [C(0.1, 0.11, 0.03, WHITE, 0, 0.015, 0, 18), C(0.012, 0.016, 0.3, GOLD, 0, 0.18, 0, 6), ...[[-1, 0.2, 0.7], [1, 0.26, 0.8], [-1, 0.32, 0.5]].flatMap(([s, y, a]) => [C(0.007, 0.007, 0.12, GOLD, s * 0.045, y + 0.03, 0, 5, 0, 0, -s * a),
    T(0.04, 0.005, [0xf8f0f0, GOLD, ROSE][Math.round(y * 10) % 3], s * 0.08, y - 0.01, 0, 0, PI, PI)]), T(0.02, 0.006, GOLD, 0.05, 0.04, 0.05, 0), T(0.018, 0.006, 0xc8c8d0, -0.04, 0.04, 0.06, 0), B(0.01, 0xff4a7a, 0.05, 0.065, 0.05)],
  windmuehlchen: () => [C(0.08, 0.11, 0.3, WHITE, 0, 0.15, 0, 8), ...[0.1, 0.2].map(y => T(0.1 - y * 0.1, 0.008, 0x6a9ad8, 0, y, 0, H)), K(0.1, 0.12, RED, 0, 0.36, 0, 8), X(0.05, 0.08, 0.01, 0x6a9ad8, 0, 0.04, 0.1), C(0.012, 0.012, 0.06, WOODD, 0, 0.32, 0.09, 6, H),
    ...[0, 1, 2, 3].map(i => X(0.05, 0.2, 0.008, i % 2 ? CREAM : 0xf2e2c8, Math.sin(i * H + 0.4) * 0.1, 0.32 + Math.cos(i * H + 0.4) * 0.1, 0.12, 0, 0, -(i * H + 0.4)))],
  segelschiffmodell: () => [C(0.06, 0.08, 0.03, WOODD, 0, 0.015, 0, 12), C(0.01, 0.01, 0.08, WOODD, 0, 0.06, 0, 5), soft(0.5, 0.1, 0.14, 0x8a5a3a, 0, 0.14, 0, 0.5), X(0.46, 0.012, 0.11, WOODL, 0, 0.19, 0),
    ...[[-0.08, 0.3], [0.1, 0.24]].flatMap(([x, h]) => [C(0.006, 0.006, h + 0.06, WOODD, x, 0.19 + (h + 0.06) / 2, 0, 5), X(0.16, h * 0.7, 0.008, CREAM, x, 0.21 + h * 0.45, 0.01)]), X(0.05, 0.03, 0.004, RED, -0.06, 0.53, 0)],
  glasgarten: () => [C(0.15, 0.15, 0.04, BRASS, 0, 0.02, 0, 6), C(0.14, 0.14, 0.04, 0x6a4a3a, 0, 0.05, 0, 6), ...ring(6, 0.15, (x, z) => [C(0.005, 0.005, 0.22, BRASS, x, 0.15, z, 4)]),
    ...ring(6, 0.15, (x, z) => [seg([x, 0.26, z], [0, 0.38, 0], 0.005, BRASS, 4)]), T(0.15, 0.005, BRASS, 0, 0.26, 0, H), B(0.02, BRASS, 0, 0.38, 0),
    B(0.06, 0x6ab05a, -0.05, 0.08, 0.02, 1, 0.5, 1), ...ring(5, 0.03, (x, z, i, a) => [E(0.03, 0x8fd0a0, 0.05 + x, 0.1, z, 0.5, 1.2, 0.5, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)]), B(0.03, GREY, 0.02, 0.08, -0.07, 1.3, 0.7, 1)],
  kristallschale: () => [C(0.07, 0.08, 0.02, 0xcfe8ff, 0, 0.01, 0, 8), C(0.02, 0.03, 0.08, 0xcfe8ff, 0, 0.06, 0, 8), C(0.18, 0.08, 0.1, 0xcfe8ff, 0, 0.15, 0, 8), ...ring(8, 0.13, (x, z, i, a) => [X(0.01, 0.1, 0.03, 0xe8f6ff, x, 0.15, z, 0, -a, 0)]),
    ...[[0, 0.2, 0, LILA, 0.1], [0.05, 0.19, 0.03, 0xffc4d6, 0.08], [-0.05, 0.19, -0.02, 0xbfe8ff, 0.07]].flatMap(([x, y, z, c, h]) => [C(h * 0.18, h * 0.2, h * 0.7, c, x, y + h * 0.35, z, 6), K(h * 0.18, h * 0.3, c, x, y + h * 0.85, z, 6)])],
  // Kleine Pflanzen
  hasenohrkaktus: () => [...pot(0.08, 0.1), E(0.07, 0x6aa85a, 0, 0.2, 0, 1, 1.3, 0.25), E(0.05, 0x7ab86a, -0.05, 0.31, 0.005, 0.9, 1.2, 0.25, 0, 0, 0.6), E(0.05, 0x7ab86a, 0.05, 0.32, -0.005, 0.9, 1.2, 0.25, 0, 0, -0.5),
    ...[[-0.08, 0.37], [0.08, 0.38], [0.0, 0.27]].map(([x, y]) => B(0.014, 0xff8fab, x, y, 0.01, 1, 1, 1, 6, 4)), ...[[0.02, 0.18], [-0.02, 0.24], [0.03, 0.27]].map(([x, y]) => B(0.005, CREAM, x, y, 0.02, 1, 1, 1, 4, 3))],
  callatopf: () => [...pot(0.08, 0.12, WHITE), ...[-0.35, 0.1, 0.4].flatMap((rz, i) => { const h = 0.26 + i * 0.04, [x, y, z] = tip(0, 0.12, 0, h, rz); return [stem(0, 0.12, 0, h, DLEAF, rz), K(0.035, 0.08, WHITE, x, y + 0.02, z, 10, PI, 0, rz), C(0.006, 0.006, 0.05, YELLOW, x, y + 0.01, z, 4, 0, 0, rz)]; }),
    ...[-0.8, 0.9].map(rz => E(0.05, LEAF, Math.sin(-rz) * 0.08, 0.2, 0.02, 0.5, 1.5, 0.2, 0, 0, rz))],
  mooskugeln: () => [C(0.2, 0.16, 0.04, 0xd8d2c8, 0, 0.02, 0, 18), ...[[-0.09, 0.02, 0.07], [0.07, -0.03, 0.06], [0.01, 0.09, 0.05]].flatMap(([x, z, r]) => [B(r, 0x5a8a3a, x, 0.04 + r, z, 1, 0.95, 1), ...[-0.4, 0, 0.4].map(rz => E(0.03, LEAF, x - Math.sin(rz) * 0.03, 0.06 + r * 2, z, 0.4, 1.4, 0.3, 0, 0, rz))])],
  efeutopf: () => [...pot(0.08, 0.12, 0xf2e2d0), B(0.08, DLEAF, 0, 0.14, 0, 1, 0.5, 1), ...[0, 1, 2, 3].flatMap(k => { const a = k * H + 0.5; return [0, 1, 2, 3, 4].map(i => E(0.025, i % 2 ? LEAF : DLEAF, Math.cos(a) * (0.09 + i * 0.008), 0.12 - i * 0.03, Math.sin(a) * (0.09 + i * 0.008), 1, 0.3, 1, 0, a)); })],
  bubikopf: () => [...pot(0.07, 0.1, 0x8fd6b8), soft(0.2, 0.12, 0.2, 0x6ac05a, 0, 0.14, 0, 0.7), ...ring(10, 0.09, (x, z, i) => [B(0.03, i % 2 ? 0x7ad06a : 0x5ab04a, x, 0.11, z, 1, 0.6, 1, 6, 4)])],
  grasschale: () => [C(0.16, 0.12, 0.06, 0xd8d2c8, 0, 0.03, 0, 18), ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 0.03 + (i % 3) * 0.03, rz = Math.cos(a) * 0.35, rx = Math.sin(a) * 0.35, h = 0.28 + (i % 4) * 0.04;
    return K(0.008, h, i % 3 ? 0x8fb85a : 0xc8c86a, ...tip(Math.cos(a) * r, 0.05, Math.sin(a) * r, h / 2, rz, rx), 4, rx, 0, rz); })],
  minipalme: () => [...pot(0.08, 0.12, 0xf2e2d0), ...[0, 1, 2, 3].map(i => C(0.025, 0.03, 0.06, 0x9a7a5a, 0, 0.15 + i * 0.055, 0, 8)), ...ring(6, 0.1, (x, z, i, a) => [E(0.12, i % 2 ? LEAF : DLEAF, x, 0.37, z, 1, 0.08, 0.3, 0, -a, -0.3)])],
  luftpflanze: () => [C(0.06, 0.08, 0.03, WOODD, 0, 0.015, 0, 12), TA(0.11, 0.008, BRASS, 0, 0.15, 0), TA(0.11, 0.008, BRASS, 0, 0.15, 0, H), B(0.018, BRASS, 0, 0.03, 0),
    ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, rz = Math.cos(a) * 0.7, rx = Math.sin(a) * 0.7; return K(0.01, 0.12, 0x9ab8a8, ...tip(0, 0.12, 0, 0.06, rz, rx), 4, rx, 0, rz); }), B(0.015, ROSE, 0, 0.17, 0)],
  erdbeertopf: () => [...pot(0.09, 0.12), ...ring(5, 0.06, (x, z, i, a) => [E(0.04, LEAF, x, 0.15, z, 1, 0.3, 1, 0, -a), E(0.035, DLEAF, x * 1.4, 0.16, z * 1.4, 1, 0.3, 1, 0, -a)]),
    ...[[0.1, 0.08, 0.04], [-0.09, 0.07, -0.05], [0.04, 0.06, -0.1]].flatMap(([x, y, z]) => [K(0.025, 0.05, RED, x, y, z, 8, PI), C(0.02, 0.02, 0.005, LEAF, x, y + 0.025, z, 6)]), ...flower(0, 0.2, 0.02, 0.02, WHITE)],
  geranientopf: () => [...pot(0.09, 0.13, TERRA), ...ring(6, 0.07, (x, z) => [B(0.045, 0x5aa04a, x, 0.17, z, 1, 0.5, 1)]), ...[[0, 0.28, 0], [0.07, 0.24, 0.05], [-0.07, 0.25, -0.03]].flatMap(([x, y, z]) => [stem(x, 0.16, z, y - 0.16), ...ring(6, 0.025, (a, b) => [B(0.018, RED, x + a, y, z + b, 1, 1, 1, 6, 4)]), B(0.02, RED, x, y + 0.02, z, 1, 1, 1, 6, 4)])],
  // Küche & Tisch
  kaffeeservice: () => [C(0.22, 0.22, 0.015, WOODL, 0, 0.008, 0, 20), C(0.05, 0.065, 0.16, WHITE, -0.08, 0.095, -0.04, 14), C(0.05, 0.05, 0.02, WHITE, -0.08, 0.18, -0.04, 14), B(0.015, GOLD, -0.08, 0.2, -0.04),
    C(0.01, 0.014, 0.1, WHITE, -0.02, 0.13, -0.04, 6, 0, 0, -0.9), T(0.035, 0.008, WHITE, -0.135, 0.1, -0.04, 0, PI, H), ...[[0.08, 0.06], [0.1, -0.08]].flatMap(([x, z]) => [C(0.05, 0.05, 0.008, WHITE, x, 0.02, z, 14), C(0.035, 0.03, 0.04, WHITE, x, 0.044, z, 12), C(0.028, 0.028, 0.004, 0x6a4028, x, 0.063, z, 10), T(0.015, 0.005, WHITE, x + 0.04, 0.045, z, 0)]),
    C(0.035, 0.03, 0.05, WHITE, -0.06, 0.04, 0.12, 12), C(0.036, 0.036, 0.01, GOLD, -0.06, 0.068, 0.12, 12)],
  tortenglocke: () => [C(0.18, 0.18, 0.015, WHITE, 0, 0.1, 0, 22), C(0.02, 0.06, 0.09, WHITE, 0, 0.05, 0, 12), C(0.08, 0.1, 0.02, WHITE, 0, 0.01, 0, 14), C(0.13, 0.13, 0.08, PINK, 0, 0.15, 0, 20), C(0.132, 0.132, 0.015, WHITE, 0, 0.19, 0, 20),
    ...ring(6, 0.09, (x, z) => [K(0.015, 0.03, RED, x, 0.21, z, 6)]), B(0.025, RED, 0, 0.21, 0), ...[0, 1, 2, 3].map(i => TA(0.17, 0.006, GLASS, 0, 0.11, 0, i * PI / 4, PI)), T(0.17, 0.008, GLASS, 0, 0.11, 0, H), B(0.025, GLASS, 0, 0.29, 0)],
  brotkorb: () => [C(0.18, 0.14, 0.1, STRAW, 0, 0.05, 0, 18), T(0.18, 0.015, 0xc8a04a, 0, 0.1, 0, H), X(0.2, 0.004, 0.2, RED, 0.03, 0.1, 0.02, 0, 0.3, 0.2), soft(0.16, 0.09, 0.11, 0xc8904a, -0.04, 0.13, 0.02, 0.6), ...[-0.06, -0.02, 0.02].map(x => X(0.02, 0.005, 0.08, 0x9a6030, x, 0.172, 0.02, 0, 0.4)),
    C(0.025, 0.025, 0.3, 0xd8a050, 0.06, 0.18, -0.03, 8, 0, 0, 1.1), C(0.025, 0.025, 0.28, 0xc89040, 0.04, 0.2, 0.06, 8, 0.4, 0, 1.2)],
  gewuerzstaender: () => [X(0.32, 0.02, 0.12, WOOD, 0, 0.01, 0), ...[-1, 1].map(s => X(0.02, 0.24, 0.12, WOOD, s * 0.15, 0.12, 0)), X(0.3, 0.02, 0.1, WOOD, 0, 0.13, -0.01), C(0.006, 0.006, 0.3, WOODD, 0, 0.2, 0.05, 5, 0, 0, H),
    ...[RED, 0x6a9a3a, YELLOW, 0x8a5a3a, ORANGE, 0xd8c8a8].flatMap((c, i) => jar(-0.09 + (i % 3) * 0.09, 0, 0.03, 0.08, c, DARK).map(q => (q.g.translate(0, i < 3 ? 0.02 : 0.14, 0), q)))],
  vorratsglaeser: () => [...[[-0.12, 0.26, 0xf2d27a], [0.02, 0.2, 0xb84a3a], [0.14, 0.15, ORANGE]].flatMap(([x, h, c]) => [...jar(x, 0, 0.065, h, c), X(0.05, 0.04, 0.004, CREAM, x, h * 0.45, 0.065)])],
  kaffeemuehle: () => [X(0.18, 0.18, 0.18, WOOD, 0, 0.09, 0), X(0.14, 0.05, 0.01, WOODD, 0, 0.06, 0.09), B(0.012, BRASS, 0, 0.06, 0.1), C(0.07, 0.08, 0.06, BRASS, 0, 0.21, 0, 14), C(0.008, 0.008, 0.1, DARK, 0, 0.27, 0, 5), X(0.12, 0.012, 0.012, DARK, 0.05, 0.31, 0), C(0.012, 0.012, 0.05, WOODD, 0.11, 0.33, 0, 6)],
  kuechenwaage: () => [soft(0.22, 0.12, 0.16, 0x8fd6b8, 0, 0.06, 0, 0.4), C(0.06, 0.06, 0.01, WHITE, 0, 0.07, 0.08, 18, H), T(0.06, 0.006, IRON, 0, 0.07, 0.085, 0), X(0.004, 0.05, 0.004, RED, 0.01, 0.08, 0.09, 0, 0, -0.4), C(0.03, 0.03, 0.03, IRON, 0, 0.135, 0, 8), C(0.13, 0.1, 0.05, IRON, 0, 0.17, 0, 18), ...[0.04, -0.03].map(x => B(0.03, RED, x, 0.2, 0))],
  honigtopf: () => [B(0.1, 0xf2b84a, 0, 0.1, 0, 1, 0.95, 1, 14, 10), C(0.06, 0.07, 0.03, 0xf2b84a, 0, 0.2, 0, 12), C(0.075, 0.075, 0.02, 0xe8a83a, 0, 0.22, 0, 12), ...ring(5, 0.07, (x, z) => [E(0.02, 0xf8c850, x, 0.19, z, 1, 2, 1)]),
    C(0.006, 0.006, 0.22, WOOD, 0.03, 0.28, 0, 5, 0, 0, -0.3), ...[0, 1, 2].map(i => T(0.015, 0.006, WOOD, 0.065 + i * 0.008, 0.37 - i * 0.02, 0, H)), B(0.02, YELLOW, -0.08, 0.26, 0.05, 1.3, 1, 1), X(0.004, 0.03, 0.03, DARK, -0.08, 0.26, 0.05), E(0.015, WHITE, -0.08, 0.29, 0.05, 1.2, 0.3, 0.8)],
  limonadenkrug: () => [C(0.07, 0.08, 0.18, 0xfff08a, -0.05, 0.09, 0, 14), C(0.07, 0.07, 0.06, GLASS, -0.05, 0.21, 0, 14), K(0.025, 0.05, GLASS, 0.02, 0.24, 0, 6, 0, 0, -1.2), T(0.05, 0.01, GLASS, -0.13, 0.13, 0, 0, PI, H),
    ...[0.15, 0.1].map(y => C(0.04, 0.04, 0.006, YELLOW, -0.05, y, 0.04, 12, H)), E(0.025, LEAF, -0.04, 0.25, 0, 1.4, 0.3, 0.7), ...[[0.1, 0.06], [0.12, -0.07]].flatMap(([x, z]) => [C(0.032, 0.03, 0.07, 0xfff08a, x, 0.035, z, 12), C(0.035, 0.032, 0.03, GLASS, x, 0.085, z, 12), C(0.025, 0.025, 0.004, YELLOW, x, 0.1, z + 0.02, 10, 1.2)])],
  kochbuch: () => [X(0.26, 0.02, 0.14, WOOD, 0, 0.01, 0), X(0.26, 0.3, 0.02, WOOD, 0, 0.15, -0.03, -0.3), X(0.26, 0.02, 0.03, WOOD, 0, 0.04, 0.05), ...[-1, 1].map(s => X(0.13, 0.22, 0.01, s < 0 ? CREAM : WHITE, s * 0.066, 0.17, -0.005, -0.3, s * -0.12)),
    X(0.27, 0.24, 0.012, RED, 0, 0.16, -0.02, -0.3), ...[0.21, 0.18, 0.15].map(y => X(0.08, 0.008, 0.004, 0xb8b0a8, -0.07, y, 0.005 + (0.21 - y) * 0.3, -0.3)), E(0.03, 0xffb070, 0.07, 0.17, 0.005, 1.2, 0.9, 0.2, -0.3)],
  // An der Wand
  bild_berge: () => pic(0xffb88a, WOODD, [X(0.2, 0.2, 0.008, 0x7a6a8a, -0.1, 1.42, -0.441, 0, 0, PI / 4), X(0.16, 0.16, 0.008, 0x8a7a9a, 0.14, 1.4, -0.441, 0, 0, PI / 4), X(0.06, 0.06, 0.009, WHITE, -0.1, 1.52, -0.438, 0, 0, PI / 4),
    B(0.05, 0xffe07a, 0.18, 1.62, -0.443, 1, 1, 0.2), X(0.62, 0.14, 0.012, 0x6a9a5a, 0, 1.34, Z), ...[-0.2, 0.22].map(x => K(0.03, 0.09, DLEAF, x, 1.41, -0.432, 4))]),
  bild_meer: () => pic(0xbfe6ff, WHITE, [X(0.62, 0.16, 0.012, 0x4f8fd8, 0, 1.33, Z), ...[-0.18, 0.05, 0.2].map(x => T(0.04, 0.008, WHITE, x, 1.36, -0.432, 0, PI)), soft(0.18, 0.05, 0.02, 0xc8502a, -0.02, 1.43, -0.432, 0.5),
    C(0.005, 0.005, 0.2, DARK, -0.02, 1.54, -0.432, 4), E(0.08, WHITE, 0.03, 1.55, -0.432, 0.6, 1, 0.08), E(0.06, 0xffd8e0, -0.06, 1.53, -0.432, 0.5, 0.9, 0.08), B(0.05, 0xffe07a, 0.2, 1.64, -0.443, 1, 1, 0.2),
    ...[[-0.2, 1.62], [-0.12, 1.66]].flatMap(([x, y]) => [T(0.015, 0.003, DARK, x - 0.015, y, -0.44, 0, PI), T(0.015, 0.003, DARK, x + 0.015, y, -0.44, 0, PI)])]),
  bild_strauss: () => pic(0xfff6e8, GOLD, [C(0.05, 0.07, 0.14, 0x7aa8d8, 0, 1.36, -0.44, 12), ...[[-0.1, 1.56, RED], [0, 1.62, PINK], [0.1, 1.57, YELLOW], [-0.05, 1.5, LILA], [0.06, 1.5, WHITE]].flatMap(([x, y, c]) => [X(0.006, y - 1.42, 0.006, DLEAF, x * 0.5, (y + 1.42) / 2, -0.44, 0, 0, -x * 1.5), ...bloom(x, y, -0.436, 0.03, c)]),
    E(0.04, LEAF, -0.09, 1.46, -0.44, 1.5, 0.6, 0.2, 0, 0, 0.5), E(0.04, LEAF, 0.09, 1.46, -0.44, 1.5, 0.6, 0.2, 0, 0, -0.5)]),
  bild_katze: () => pic(0xffd8e0, WOOD, [soft(0.42, 0.06, 0.02, 0xc8a8d8, 0, 1.33, Z, 0.4), B(0.12, GREY, 0, 1.4, -0.44, 1.3, 0.6, 0.15), B(0.06, GREY, 0.13, 1.42, -0.438, 1, 0.9, 0.15),
    ...[-1, 1].map(s => K(0.022, 0.05, GREY, 0.13 + s * 0.04, 1.48, -0.438, 4, 0, 0, -s * 0.3)), T(0.08, 0.018, GREY, -0.08, 1.38, -0.437, 0, PI, PI), ...[-1, 1].map(s => X(0.025, 0.005, 0.004, DARK, 0.13 + s * 0.022, 1.425, -0.433)),
    C(0.06, 0.06, 0.008, 0xfff3b0, -0.18, 1.63, -0.443, 14, H), ...['z', 'z'].map((_, i) => X(0.025 - i * 0.006, 0.025 - i * 0.006, 0.004, WHITE, 0.2 + i * 0.04, 1.55 + i * 0.05, -0.442, 0, 0, PI / 4))]),
  bild_kleckse: () => pic(WHITE, DARK, [...[[-0.17, 1.6, 0.07, RED], [0.05, 1.55, 0.09, 0xffd23f], [0.18, 1.62, 0.05, BLUE], [-0.05, 1.4, 0.08, 0x4fb8a8], [0.17, 1.4, 0.06, PINK], [-0.2, 1.38, 0.04, ORANGE], [0.0, 1.66, 0.035, PURPLE]]
    .map(([x, y, r, c]) => B(r, c, x, y, -0.441, 1.3, 1, 0.12)), X(0.3, 0.012, 0.006, DARK, 0.02, 1.48, -0.438, 0, 0, 0.3)]),
  bahnhofsuhr: () => [C(0.25, 0.25, 0.05, DARK, 0, 1.6, -0.45, 32, H), C(0.22, 0.22, 0.01, WHITE, 0, 1.6, -0.42, 32, H), ...[...Array(12)].map((_, i) => X(0.016, 0.05, 0.006, DARK, Math.sin(i * PI / 6) * 0.18, 1.6 + Math.cos(i * PI / 6) * 0.18, -0.413, 0, 0, -i * PI / 6)),
    X(0.018, 0.13, 0.006, DARK, 0.03, 1.65, -0.408, 0, 0, -0.5), X(0.022, 0.18, 0.006, DARK, -0.045, 1.67, -0.406, 0, 0, 0.5), X(0.006, 0.17, 0.004, RED, 0.04, 1.54, -0.403, 0, 0, 2.7), B(0.02, RED, 0.08, 1.48, -0.402, 1, 1, 0.3), B(0.015, DARK, 0, 1.6, -0.402)],
  pendeluhr: () => [X(0.3, 0.7, 0.1, WOOD, 0, 1.38, -0.42), B(0.15, WOOD, 0, 1.73, -0.42, 1, 0.6, 0.33), C(0.1, 0.1, 0.012, CREAM, 0, 1.62, -0.364, 20, H), T(0.1, 0.008, BRASS, 0, 1.62, -0.36, 0),
    X(0.008, 0.06, 0.004, DARK, 0.01, 1.64, -0.355, 0, 0, -0.4), X(0.008, 0.08, 0.004, DARK, -0.02, 1.645, -0.355, 0, 0, 0.7), X(0.22, 0.4, 0.01, 0x5a3a2a, 0, 1.28, -0.366), C(0.004, 0.004, 0.28, BRASS, 0.02, 1.33, -0.36, 4, 0, 0, 0.15), C(0.04, 0.04, 0.01, BRASS, 0.04, 1.18, -0.358, 14, H),
    X(0.34, 0.04, 0.12, WOODD, 0, 1.04, -0.42), B(0.025, BRASS, 0, 1.86, -0.42)],
  wandteller: () => [...[[0, 1.62, 0.15, 0x6a9ad8], [-0.24, 1.36, 0.11, 0xe8706a], [0.24, 1.38, 0.12, 0x8fc89a]].flatMap(([x, y, r, c]) => [C(r, r * 0.9, 0.025, WHITE, x, y, -0.455, 22, H), T(r * 0.8, 0.008, c, x, y, -0.44, 0), T(r * 0.45, 0.006, c, x, y, -0.44, 0), ...bloom(x, y, -0.438, r * 0.22, c, WHITE)])],
  wimpelkette: () => [...cord(0.9, 1.78, 0.14), ...sag(7, 0.78, 1.72, 0.13, (x, y, i) => [K(0.055, 0.14, RAIN[i % 6], x, y - 0.04, -0.43, 3, 0, 0, PI)])],
  pompongirlande: () => [...cord(0.9, 1.78, 0.16), ...sag(8, 0.8, 1.71, 0.15, (x, y, i) => [B(0.045, [PINK, WHITE, 0xffd8a8, 0xc8e8ff, 0xd8ccf2][i % 5], x, y, -0.42, 1, 1, 1, 8, 6)])],
  sonnenfaenger: () => [C(0.004, 0.004, 0.3, 0xc8a06a, 0, 1.85, -0.43, 4), T(0.14, 0.01, GOLD, 0, 1.56, -0.43, 0), ...ring(6, 0.08, (x, y, i) => [K(0.02, 0.05, RAIN[i], x, 1.56 + y, -0.43, 6, 0, 0, Math.atan2(y, x) - H)]), B(0.03, 0xe8f6ff, 0, 1.56, -0.43),
    ...[-0.08, 0, 0.08].flatMap((x, i) => [C(0.003, 0.003, 0.14, 0xc8a06a, x, 1.35, -0.43, 4), K(0.02, 0.06, RAIN[i * 2 + 1], x, 1.25, -0.43, 6, 0, 0, PI)])],
  wandbehang: () => [C(0.015, 0.015, 0.7, WOOD, 0, 1.78, -0.43, 8, 0, 0, H), T(0.15, 0.004, 0xc8a06a, 0, 1.78, -0.44, 0, PI), X(0.56, 0.5, 0.02, CREAM, 0, 1.5, -0.44), ...[[1.65, TERRA], [1.55, 0xf2b84a], [1.45, SAGE]].map(([y, c]) => X(0.56, 0.06, 0.024, c, 0, y, -0.44)),
    ...heartAt(0, 1.36, -0.43, 0.06, TERRA), ...Array.from({ length: 12 }, (_, i) => X(0.012, 0.16, 0.012, CREAM, -0.26 + i * 0.047, 1.18, -0.44)), ...[-0.28, 0.28].map(x => C(0.02, 0.01, 0.1, TERRA, x, 1.68, -0.42, 6))],
  schluesselbrett: () => [X(0.44, 0.2, 0.025, WOODL, 0, 1.4, -0.46), X(0.25, 0.25, 0.025, WOODL, 0, 1.5, -0.46, 0, 0, PI / 4), X(0.07, 0.07, 0.03, WHITE, 0, 1.56, -0.452),
    ...[-0.15, -0.05, 0.05, 0.15].map(x => C(0.008, 0.008, 0.05, BRASS, x, 1.36, -0.43, 5, H)), ...[[-0.15, BRASS], [0.05, 0xc8c8d0]].flatMap(([x, c]) => [T(0.02, 0.005, c, x, 1.33, -0.41, 0), X(0.012, 0.07, 0.004, c, x, 1.27, -0.41)]), B(0.02, RED, 0.15, 1.31, -0.41)],
  hutablage: () => [X(0.7, 0.03, 0.22, WOOD, 0, 1.72, -0.36), ...[-1, 1].map(s => X(0.03, 0.14, 0.18, WOOD, s * 0.3, 1.65, -0.38)), ...[-0.2, 0, 0.2].map(x => C(0.008, 0.008, 0.07, BRASS, x, 1.6, -0.44, 5, H)),
    C(0.16, 0.16, 0.012, STRAW, -0.2, 1.48, -0.42, 18, H), C(0.08, 0.09, 0.06, STRAW, -0.2, 1.48, -0.38, 14, H), T(0.085, 0.012, 0xff8fab, -0.2, 1.48, -0.4, 0), C(0.1, 0.1, 0.12, 0xd8ccf2, 0.15, 1.8, -0.34, 16), C(0.105, 0.105, 0.025, WHITE, 0.15, 1.87, -0.34, 16)],
  wandbord: () => [X(0.66, 0.03, 0.18, WOOD, 0, 1.4, -0.38), ...[-1, 1].map(s => X(0.02, 0.12, 0.14, DARK, s * 0.25, 1.33, -0.4)), ...[[-0.22, 0.12, 0xb84a3a], [-0.08, 0.16, 0xf2d27a], [0.06, 0.1, 0x6a9a3a]].flatMap(([x, h, c]) => jar(x, -0.38, 0.045, h, c).map(q => (q.g.translate(0, 1.415, 0), q))),
    ...pot(0.05, 0.08, WHITE, 1.415).map(q => (q.g.translate(0.22, 0, -0.38), q)), B(0.06, LEAF, 0.22, 1.54, -0.38, 1, 0.8, 1)],
  weidenherz: () => [...Array.from({ length: 22 }, (_, i) => { const t = i / 22 * TAU, x = 16 * Math.sin(t) ** 3 * 0.017, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.017; return [B(0.03, i % 2 ? 0x9a7a5a : 0x8a6a4a, x, 1.5 + y, -0.43, 1.2, 1.2, 0.8, 6, 4)]; }).flat(),
    E(0.04, RED, -0.04, 1.62, -0.41, 1.2, 0.6, 0.4, 0, 0, 0.4), E(0.04, RED, 0.04, 1.62, -0.41, 1.2, 0.6, 0.4, 0, 0, -0.4), B(0.02, RED, 0, 1.62, -0.405), ...bloom(-0.12, 1.4, -0.4, 0.025, WHITE), ...bloom(0.13, 1.46, -0.4, 0.022, PINK)],
  ovalspiegel: () => [B(0.3, GOLD, 0, 1.45, -0.46, 0.75, 1, 0.08, 20, 14), E(0.27, 0xdcefff, 0, 1.45, -0.44, 0.72, 0.96, 0.04, 0, 0, 0, 20, 14), X(0.03, 0.25, 0.008, WHITE, -0.08, 1.5, -0.425, 0, 0, -0.4), ...[-1, 1].map(s => E(0.05, GOLD, s * 0.05, 1.77, -0.44, 1.3, 0.6, 0.4, 0, 0, s * -0.4)), B(0.025, GOLD, 0, 1.77, -0.435)],
  wandkerzen: () => [[soft(0.12, 0.3, 0.03, BRASS, 0, 1.45, -0.46, 0.5), ...[-1, 1].flatMap(s => [C(0.01, 0.01, 0.2, BRASS, s * 0.08, 1.38, -0.39, 6, 0, 0, -s * 1.1), C(0.04, 0.03, 0.03, BRASS, s * 0.16, 1.43, -0.34, 12), ...candle(s * 0.16, 1.445, -0.34, 0.16, 0.02, WHITE)])],
    [-1, 1].flatMap(s => flame(s * 0.16, 1.61, -0.34, 0.8))],
  kugellichter: () => [cord(0.9, 1.8, 0.18), sag(9, 0.82, 1.74, 0.17, (x, y, i) => [B(0.04, [0xffe8f0, 0xfff6d8, 0xe8f8ff, 0xf0ffe8, 0xf6e8ff][i % 5], x, y, -0.42, 1, 1, 1, 8, 6)])],
  blumenpresse: () => [X(0.5, 0.62, 0.03, WOODL, 0, 1.45, -0.46), X(0.42, 0.54, 0.008, 0xfffbf2, 0, 1.45, -0.443), ...[[-0.1, 1.55, RED], [0.08, 1.6, LILA], [0.0, 1.38, 0xffd23f]].flatMap(([x, y, c]) => [X(0.004, 0.2, 0.004, 0x7a9a5a, x, y - 0.12, -0.437), E(0.03, 0x8ab86a, x + 0.025, y - 0.13, -0.437, 1.4, 0.6, 0.12, 0, 0, 0.5), ...bloom(x, y, -0.437, 0.035, c)]),
    X(0.3, 0.06, 0.006, CREAM, 0, 1.22, -0.437)],
  // Am Boden
  zweigvase: () => [C(0.12, 0.16, 0.5, 0x5a6a7a, 0, 0.25, 0, 16), C(0.08, 0.12, 0.12, 0x5a6a7a, 0, 0.56, 0, 16), ...[-0.35, -0.1, 0.2, 0.45].flatMap((rz, i) => { const h = 0.8 + (i % 2) * 0.2, rx = (i - 1.5) * 0.15, [x, y, z] = tip(0, 0.6, 0, h, rz, rx);
    return [stem(0, 0.6, 0, h, 0x6a4a3a, rz, rx), ...[0.4, 0.6, 0.8, 1].map(f => { const [a, b, c] = tip(0, 0.6, 0, h * f, rz, rx); return B(0.035, i % 2 ? WHITE : PINK, a + 0.03, b, c, 1, 1, 1, 6, 4); }), B(0.03, PINK, x, y, z, 1, 1, 1, 6, 4)]; })],
  deckenkorb: () => [C(0.25, 0.2, 0.4, STRAW, 0, 0.2, 0, 20), ...[0.1, 0.2, 0.3].map(y => T(0.235 - y * 0.05, 0.01, 0xc8a04a, 0, y, 0, H)), T(0.25, 0.02, 0xc8a04a, 0, 0.4, 0, H),
    ...[[0xd8ccf2, -0.08, 0.3], [0xc8e8d8, 0.06, -0.4], [PINK, 0.04, 0.9]].map(([c, x, ry]) => C(0.08, 0.08, 0.36, c, x, 0.48, 0, 14, 0, ry, H)), soft(0.4, 0.04, 0.3, 0xf2e2c8, 0.12, 0.4, 0.16, 0.5), B(0.04, 0xf2e2c8, 0.3, 0.25, 0.2)],
  deckenleiter: () => [...[-1, 1].map(s => C(0.022, 0.022, 1.66, WOODL, s * 0.24, 0.82, -0.2, 8, -0.2)), ...[0.3, 0.65, 1.0, 1.35].map(y => C(0.016, 0.016, 0.48, WOODL, 0, y, -0.2 - (y - 0.82) * 0.2, 6, 0, 0, H)),
    soft(0.44, 0.04, 0.5, 0xd8ccf2, 0, 1.0, -0.13, 0.4), X(0.42, 0.4, 0.03, 0xd8ccf2, 0, 0.82, -0.07), soft(0.42, 0.04, 0.4, 0xffc8b8, 0, 0.65, -0.06, 0.4), X(0.4, 0.3, 0.03, 0xffc8b8, 0, 0.5, 0.0), ...[0, 1, 2, 3].map(i => B(0.02, WHITE, -0.15 + i * 0.1, 0.34, 0.01))],
  schirmstaender: () => [C(0.13, 0.12, 0.5, 0x6a8ab8, 0, 0.25, 0, 18), T(0.13, 0.012, 0x4a6a98, 0, 0.5, 0, H), ...[[-0.04, 0.03, RED, 0.12], [0.05, -0.02, 0x4fb8a8, -0.15]].flatMap(([x, z, c, rz]) => [C(0.008, 0.008, 0.75, DARK, x, 0.45, z, 5, 0, 0, rz), K(0.04, 0.4, c, x - Math.sin(rz) * 0.05, 0.62, z, 8, 0, 0, rz), T(0.03, 0.008, WOODD, x - Math.sin(rz) * 0.35 + 0.03, 0.83, z, 0, PI, PI)])],
  zeitungskorb: () => [soft(0.44, 0.32, 0.26, 0xc8a06a, 0, 0.16, 0, 0.3), T(0.1, 0.014, WOODD, 0, 0.34, 0, 0, PI), ...[[-0.08, 0xd8ccf2, 0.15], [0.02, 0xf2e2c8, -0.1], [0.12, 0xc8e8ff, 0.2]].map(([x, c, rz]) => X(0.02, 0.26, 0.2, c, x, 0.36, 0, 0, 0, rz)), C(0.03, 0.03, 0.26, 0xf0ece4, -0.15, 0.36, 0.05, 10, 0, 0, 0.3)],
  kissenstapel: () => [...[[0xd8ccf2, 0], [0xffc8b8, 0.3], [0xc8e8d8, -0.2], [PINK, 0.15]].flatMap(([c, ry], i) => [soft(0.62 - i * 0.06, 0.12, 0.62 - i * 0.06, c, 0, 0.06 + i * 0.12, 0, 0.45, ry), ...ring(4, (0.62 - i * 0.06) * 0.68, (x, z) => [B(0.018, WHITE, x, 0.06 + i * 0.12, z, 1, 1, 1, 6, 4)], PI / 4 + ry)]), ...heartAt(0, 0, 0, 0.06, RED).map(q => (q.g.rotateX(-H), q.g.translate(0, 0.5, 0), q))],
  kaufladen: () => [X(0.86, 0.6, 0.4, WOODL, 0, 0.3, 0.02), X(0.9, 0.03, 0.44, WOOD, 0, 0.615, 0.02), ...[-1, 1].map(s => X(0.04, 1.3, 0.04, WOOD, s * 0.42, 0.65, -0.32)), X(0.86, 0.6, 0.02, CREAM, 0, 0.95, -0.36),
    ...[0.8, 1.05].map(y => X(0.8, 0.02, 0.12, WOOD, 0, y, -0.3)), ...[0, 1, 2, 3, 4, 5].map(i => X(0.15, 0.03, 0.4, i % 2 ? WHITE : RED, -0.375 + i * 0.15, 1.34, -0.14, 0.35)), X(0.5, 0.12, 0.02, WHITE, 0, 1.18, -0.33),
    ...[RED, ORANGE, 0xc8d86a, RED].map((c, i) => B(0.035, c, -0.3 + i * 0.13, 0.84, -0.3)), ...[0x6a9ad8, YELLOW, 0x8fd694].map((c, i) => C(0.03, 0.03, 0.08, c, -0.2 + i * 0.16, 1.1, -0.3, 10)), X(0.18, 0.1, 0.12, 0x9ac8ff, 0.24, 0.68, 0.02), X(0.12, 0.05, 0.06, WHITE, 0.24, 0.75, -0.02, -0.4)],
  riesenhase: () => [B(0.24, 0xf0e2d0, 0, 0.26, -0.02, 1, 1.05, 0.95), B(0.17, 0xf0e2d0, 0, 0.6, 0.02), ...[-1, 1].flatMap(s => [E(0.12, 0xf0e2d0, s * 0.07, 0.84, 0, 0.32, 1.4, 0.2, 0, 0, -s * 0.2), E(0.08, PINK, s * 0.07, 0.84, 0.02, 0.22, 1.2, 0.1, 0, 0, -s * 0.2),
    B(0.06, 0xf0e2d0, s * 0.12, 0.06, 0.16, 1, 0.7, 1.4), B(0.06, 0xf0e2d0, s * 0.14, 0.3, 0.18, 0.9, 1.1, 0.9), B(0.018, DARK, s * 0.06, 0.64, 0.17)]), B(0.025, PINK, 0, 0.59, 0.18), E(0.12, WHITE, 0, 0.27, 0.15, 1, 1.2, 0.5),
    ...[-1, 1].map(s => E(0.06, ROSE, s * 0.07, 0.47, 0.17, 1.2, 0.7, 0.5, 0, 0, s * 0.4)), B(0.03, ROSE, 0, 0.47, 0.19)],
  bodenlaterne: () => [[X(0.42, 0.06, 0.42, DARK, 0, 0.03, 0), ...ring(4, 0.27, (x, z) => [C(0.012, 0.012, 0.7, DARK, x, 0.41, z, 6)], PI / 4), X(0.42, 0.03, 0.42, DARK, 0, 0.77, 0), K(0.3, 0.2, DARK, 0, 0.88, 0, 4, 0, PI / 4), T(0.05, 0.012, DARK, 0, 1.02, 0, 0),
    ...[-1, 1].map(s => X(0.006, 0.6, 0.3, 0xfff3e0, s * 0.19, 0.42, 0)), ...candle(0, 0.06, 0, 0.3, 0.06, CREAM)], [...flame(0, 0.37, 0, 1.6), B(0.05, 0xffe8b0, 0, 0.4, 0, 1, 1.3, 1, 8, 6)]],
  katzenhoehle: () => [B(0.3, 0x9a9aa8, 0, 0.17, 0, 1, 0.62, 1, 16, 10), C(0.12, 0.12, 0.04, 0x3a3440, 0, 0.15, 0.28, 18, 1.35), T(0.13, 0.02, 0xb8b8c8, 0, 0.15, 0.29, 1.35 - H), ...ring(6, 0.21, (x, z, i) => [B(0.025, [PINK, WHITE, 0xffd8a8][i % 3], x, 0.3, z, 1, 0.5, 1, 6, 4)]),
    B(0.06, ORANGE, 0, 0.13, 0.32), ...[-1, 1].flatMap(s => [K(0.02, 0.04, ORANGE, s * 0.035, 0.19, 0.32, 4, 0, 0, -s * 0.3), B(0.008, DARK, s * 0.02, 0.14, 0.375)]), B(0.008, PINK, 0, 0.125, 0.38)],
};

export const FURN_25 = {};
for (const [set] of SERIES25) for (const [t] of TYPES25) FURN_25[`${set}_${t}`] = () => BUILD[t](STYLE[set]);
Object.assign(FURN_25, DEKO);
