// Kleine 3D-Modelle für Gegenstände, die sonst nur ein Emoji hätten (Fische, Meerestiere, Insekten, Fossilien,
// Samentüten, Essen …). Daraus rendert icons.js die Bilder fürs Inventar. Alle Formen sind eigene, einfache Entwürfe.
// Achsen: y = oben, Tiere schauen nach +x (die Icon-Kamera blickt von vorne auf die Seite).
import * as THREE from '../vendor/three.module.min.js';
import { ball, cyl, cone, box, model } from './models.js';
import { model as asset } from './assets.js';
import { CROPS } from './data.js';
import { ITEMS_21 } from './models-21.js';
import { ITEMS_22 } from './models-22.js';
import { ITEMS_23 } from './models-23.js';
import { ITEMS_24 } from './models-24.js';
import { ITEMS_39 } from './models-39.js';
import { ITEMS_41 } from './models-41.js';
import { FISH_LOOK37 } from './data37.js';
import { FISH_LOOK41 } from './data41.js';

const PI = Math.PI;
const EYE = 0x2b2222, WHITE = 0xffffff;
// gedrehtes Ellipsoid
const ell = (r, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, seg = 12) => {
  const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg - 3));
  g.scale(sx, sy, sz);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return { g, c };
};
const torus = (R, t, c, x, y, z, rx = 0, ry = 0, rz = 0, arc = PI * 2) => {
  const g = new THREE.TorusGeometry(R, t, 8, 20, arc);
  if (rx) g.rotateX(rx);
  if (ry) g.rotateY(ry);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  return { g, c };
};
// flaches Dreieck/Flosse in der x-y-Ebene
const fin = (pts, c, z = 0, th = 0.02) => {
  const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false });
  g.translate(0, 0, z - th / 2);
  return { g, c };
};
// dünnes Bein/Stab von (x0, y0) nach (x1, y1) in der Seitenansicht
const leg = (x0, y0, x1, y1, z, r, c) => cyl(r, r, Math.hypot(x1 - x0, y1 - y0), c, (x0 + x1) / 2, (y0 + y1) / 2, z, 3, 0, 0, Math.atan2(-(x1 - x0), y1 - y0));
const eye = (x, y, z, r = 0.035) => [ball(r * 1.25, WHITE, x, y, z, 1, 1, 0.6), ball(r, EYE, x + r * 0.15, y, z + r * 0.45, 1, 1, 0.6), ball(r * 0.3, WHITE, x + r * 0.35, y + r * 0.35, z + r * 0.9)];

// ---------- Fische ----------
// [Körper, Bauch, Flossen, Form, Muster-Farbe]
const FISH_LOOK = {
  barsch: [0x8bbf5a, 0xf3f0c8, 0xff8a5a, 'fish', 0x3f6b2a], forelle: [0x9cb7a0, 0xfff1e0, 0x86a08a, 'fish', 0xd86a8a],
  hecht: [0x6f9a54, 0xe8edc2, 0x8a9a50, 'long', 0xd9e6a0], lachs: [0xf29d86, 0xffe2d6, 0xe7826b, 'fish', 0xb9d0e0],
  karpfen: [0xd7a046, 0xfff0c8, 0xc58534, 'deep', 0x9a6a2a], goldfisch: [0xff8a2a, 0xffd39a, 0xffb36b, 'gold'],
  makrele: [0x5aa0c8, 0xf2f6fa, 0x4c88aa, 'long', 0x23506e], kugelfisch: [0xe8d27a, 0xfff6d6, 0xd9b85a, 'round', 0x8a6a2a],
  rochen: [0x8e9db0, 0xe8eef4, 0x7a8a9c, 'flat'], hai: [0x8597a8, 0xf2f4f6, 0x73879a, 'shark'],
  blitzaal: [0x3a4a8a, 0xfff6a0, 0xffe040, 'long', 0xffe040], nebelhecht: [0xb8c4cc, 0xf4f6f8, 0x9aa8b4, 'long', 0xe0e6ec], sternbarsch: [0x2f3f78, 0xc8d4ff, 0xffd23f, 'fish', 0xffe066],
  grottenforelle: [0xc4ccd4, 0xf6f6f2, 0xa8b2bc, 'fish', 0x8fa0b4], kristallgrundel: [0x8fd0ee, 0xeaf8ff, 0xc9a8ff, 'fish', 0xc9a8ff],
  leuchtsalmler: [0x2a6ad8, 0xff5a6a, 0x8fd4ff, 'long', 0x6affe8], thunfisch: [0x2c4c7c, 0xe8eef4, 0xffd23f, 'fish', 0x6a8ab8],
  schwertfisch: [0x4a6a9a, 0xe8eef4, 0x3a5a8a, 'long'], mondfisch: [0xb8c4d0, 0xeef2f6, 0x9aa8b8, 'deep', 0xd8e0e8],
  segelfisch: [0x3a5aa8, 0xeef2f8, 0x2a4a98, 'long', 0x8fd4ff], goldmakrele: [0xffc83a, 0xfff2b0, 0x6ac8a0, 'long', 0x4aa890],
  // Inselleben 29
  stichling: [0x7aa8a0, 0xff6a5a, 0x6a9890, 'fish', 0x3a6a8a], saibling: [0x6a8a7a, 0xff9a6a, 0xff7a4a, 'fish', 0xf2e6c8], wels: [0x5a5a4a, 0xd8d2b8, 0x4a4a3a, 'long', 0x3a3a2e],
  rotfeder: [0xc8c8a0, 0xf6f2dc, 0xe8402a, 'fish', 0xa8a880], schleie: [0x6a7a3a, 0xd8c878, 0x5a6a2e, 'deep', 0x8a9a4a], hering: [0x8ab0c8, 0xf4f8fa, 0x6a90a8, 'long', 0xc8dce8],
  scholle: [0xa8845a, 0xf2ead8, 0x8a6a44, 'flat'], dorsch: [0x8a8a5a, 0xf0ecd8, 0x7a7a4a, 'fish', 0x5a5a3a],
  // Inselleben 34: 30 weitere Fische
  elritze: [0x9aa88a, 0xe8ecd8, 0x7a8a6a, 'fish'], groppe: [0x8a7a5a, 0xd8cdb0, 0x6a5a3e, 'deep', 0x5a4a32], aesche: [0x8a9ab0, 0xe8eef2, 0xb86a8a, 'fish', 0x6a7a90],
  zander: [0x7a8a5a, 0xe8ead0, 0x5a6a42, 'long', 0x4a5a36], aal: [0x4a5a4a, 0xd8d8b8, 0x3a4a3a, 'long'], barbe: [0xa8925a, 0xf0e6c8, 0xd87a4a, 'fish'],
  regenbogenforelle: [0x8ab0a0, 0xf2ecf0, 0xe07a9a, 'fish', 0xe86a8a], stoer: [0x6a7078, 0xd8dce0, 0x5a6068, 'long', 0x4a5058], huchen: [0xb07a6a, 0xf0e0d8, 0x8a5a4a, 'long', 0x7a4a3a],
  karausche: [0xc8a04a, 0xf0e0a8, 0xa8803a, 'deep'], moderlieschen: [0xb8c8d0, 0xf2f6f8, 0x98a8b0, 'fish'], sonnenbarsch: [0x6aa8c8, 0xffc85a, 0xe8823a, 'deep', 0x3a7898],
  bitterling: [0xa8b8c8, 0xf0c8d8, 0xd87a9a, 'deep'], schlammpeitzger: [0x8a6a3a, 0xe8d090, 0x6a4a2a, 'long', 0x4a3420], spiegelkarpfen: [0xa88a4a, 0xf0deb0, 0x8a6a3a, 'deep', 0xd8c078],
  graskarpfen: [0x8aa07a, 0xe8f0d8, 0x6a8060, 'fish'], schleierschwanz: [0xff9a4a, 0xfff0e0, 0xffc890, 'gold'],
  sardine: [0x7a9ac8, 0xe8f0f8, 0x5a7aa8, 'fish'], wolfsbarsch: [0x8a98a8, 0xf0f4f6, 0x6a7888, 'fish'], seezunge: [0x9a8460, 0xf0e8d0, 0x7a6444, 'flat'],
  knurrhahn: [0xd8604a, 0xf8e0d0, 0x5a8ad8, 'deep', 0xb84030], hornhecht: [0x5a9a8a, 0xe8f4f0, 0x3a7a6a, 'long'], papageifisch: [0x3ac8b8, 0xffd86a, 0xff7ab0, 'deep', 0x2a98d8],
  clownfisch: [0xff8a2a, 0xffffff, 0x2a2a2a, 'deep'], doktorfisch: [0x3a7ae8, 0xffe04a, 0x2a2a4a, 'deep', 0x1a2a6a], muraene: [0x8a8a3a, 0xe0d890, 0x6a6a2a, 'long', 0x4a4a1a],
  zackenbarsch: [0x8a5a4a, 0xe8d0c0, 0x6a3a2a, 'deep', 0x5a2a1a], hammerhai: [0x8a98a8, 0xf0f4f6, 0x6a7888, 'shark'], mantarochen: [0x3a4a5a, 0xf0f4f8, 0x2a3a4a, 'flat'],
  seeteufel: [0x7a5a4a, 0xd8c0a8, 0x5a3a2a, 'round', 0x5a3a2a],
  // Inselleben 33: Legenden (nur mit der Köderdose)
  koenigslachs: [0xe07a6a, 0xf8ece2, 0xb8443a, 'long', 0xffd23f], kaiserkoi: [0xfff6ee, 0xfffaf4, 0xff7a2a, 'gold', 0xe8402a], quastenflosser: [0x3a5a8a, 0x8fb0d8, 0x2a4a7a, 'deep', 0xe8eef4],
};
// Besonderheiten einzelner Fische (Schwert, Segel, hohe Flossen)
const FISH_EXTRA = {
  hammerhai: (L, H, ty) => [box(0.09, 0.07, 0.4, 0x8a98a8, L * 0.92, ty + H * 0.2, 0)], // Hammerkopf
  clownfisch: (L, H, ty) => [0.12, -0.1].map(x => ell(0.2, 0xffffff, x, ty + H * 0.5, 0, 0.14, 1.3, 0.62)), // weiße Bänder
  seeteufel: (L, H, ty) => [cyl(0.008, 0.008, 0.24, 0x5a3a2a, 0.12, ty + H + 0.1, 0, 4, 0, 0, -0.5), ball(0.04, 0xfff0a0, 0.19, ty + H + 0.2, 0)], // Leuchtangel

  koenigslachs: (L, H, ty) => [-0.07, 0, 0.07].map((dx, i) => cone(0.03, i === 1 ? 0.1 : 0.07, 0xffd23f, L * 0.45 + dx, ty + H + 0.03, 0, 5)), // Krönchen
  kaiserkoi: (L, H, ty) => [ell(0.11, 0xe8402a, 0.12, ty + H * 0.45, 0, 1.2, 0.6, 1.5), ell(0.09, 0xff7a2a, -0.14, ty + H * 0.4, 0, 1.2, 0.6, 1.5), ell(0.05, 0x2a2222, -0.02, ty + H * 0.62, 0.02, 1.2, 0.5, 1.4)], // bunte Flecken
  quastenflosser: (L, H, ty) => [[0.12, -1], [-0.1, -1], [-0.16, 1]].map(([x, s]) => ell(0.07, 0x2a4a7a, x, ty + s * (H + 0.03), 0.02, 0.7, 1.3, 0.5, 0, 0, 0.5)), // fleischige Quastenflossen

  schwertfisch: (L, H, ty) => [cone(0.026, 0.3, 0x8a9ab8, L + 0.12, ty, 0, 8, 0, 0, -PI / 2)],
  segelfisch: (L, H, ty) => [fin([[L * 0.45, ty + H * 0.8], [L * 0.2, ty + H + 0.34], [-L * 0.45, ty + H + 0.28], [-L * 0.65, ty + H * 0.7]], 0x4a7ad8, 0, 0.02), cone(0.018, 0.14, 0x8a9ab8, L + 0.05, ty, 0, 6, 0, 0, -PI / 2)],
  mondfisch: (L, H, ty) => [fin([[-L * 0.45, ty + H * 0.8], [-L * 0.7, ty + H + 0.25], [-L * 0.95, ty + H * 0.55]], 0x9aa8b8, 0, 0.03), fin([[-L * 0.45, ty - H * 0.8], [-L * 0.7, ty - H - 0.05], [-L * 0.95, ty - H * 0.55]], 0x9aa8b8, 0, 0.03)],
};
function fish(id) {
  const [c, belly, fc, shape, pat] = FISH_LOOK[id] || [0x8ab0d0, 0xf4f8fa, 0x6a90b0, 'fish'];
  const p = [];
  if (shape === 'flat') { // Rochen: flache Raute mit Schwanz
    p.push(ell(0.42, c, 0, 0.08, 0, 1, 0.16, 1.15, 0, PI / 4), ell(0.3, belly, 0, 0.055, 0, 1, 0.08, 1.1, 0, PI / 4));
    p.push(cyl(0.012, 0.03, 0.5, c, -0.5, 0.1, 0, 6, 0, 0, PI / 2), ...eye(0.18, 0.14, 0.1, 0.03), ...eye(0.18, 0.14, -0.1, 0.03));
    return p;
  }
  const L = shape === 'long' ? 0.5 : shape === 'shark' ? 0.55 : shape === 'round' ? 0.3 : 0.38, H = shape === 'deep' ? 0.24 : shape === 'round' ? 0.3 : shape === 'long' ? 0.12 : 0.18;
  p.push(ell(1, c, 0, 0.3, 0, L, H, H * 0.75), ell(1, belly, 0.02, 0.27, 0, L * 0.85, H * 0.62, H * 0.62));
  const tx = -L * 0.92, ty = 0.3;
  if (shape === 'gold') p.push(fin([[tx + 0.08, ty], [tx - 0.3, ty + 0.25], [tx - 0.22, ty], [tx - 0.3, ty - 0.25]], fc, 0, 0.03), fin([[tx + 0.05, ty], [tx - 0.25, ty + 0.12], [tx - 0.25, ty - 0.12]], 0xffe0b0, 0.03, 0.02));
  else if (shape === 'shark') p.push(fin([[tx + 0.08, ty], [tx - 0.24, ty + 0.3], [tx - 0.12, ty], [tx - 0.2, ty - 0.18]], fc), fin([[-0.06, ty + H * 0.8], [-0.24, ty + H + 0.22], [-0.24, ty + H * 0.7]], fc));
  else p.push(fin([[tx + 0.06, ty], [tx - 0.2, ty + 0.17], [tx - 0.15, ty], [tx - 0.2, ty - 0.17]], fc));
  if (shape !== 'shark' && shape !== 'round') p.push(fin([[L * 0.25, ty + H * 0.85], [-L * 0.25, ty + H * 1.45], [-L * 0.5, ty + H * 0.75]], fc));
  p.push(fin([[0.02, ty - H * 0.5], [-0.12, ty - H - 0.08], [-0.16, ty - H * 0.5]], fc, H * 0.55));
  if (pat && shape !== 'round') for (let i = 0; i < 3; i++) p.push(ell(0.05, pat, -0.12 + i * 0.12, ty + H * 0.45, H * 0.6, 0.5, 1.4, 0.3));
  if (shape === 'round') for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; p.push(cone(0.025, 0.08, pat, Math.cos(a) * 0.3, ty + Math.sin(a) * 0.3, 0.05, 5, 0, 0, a - PI / 2)); }
  p.push(...eye(L * 0.62, ty + H * 0.25, H * 0.55, shape === 'shark' ? 0.025 : 0.04));
  if (shape !== 'shark') p.push(ell(0.03, 0xd86a6a, L * 0.95, ty - H * 0.1, 0, 0.6, 0.5, 0.7));
  if (FISH_EXTRA[id]) p.push(...FISH_EXTRA[id](L, H, ty));
  return p;
}
function crab(c, claw, big) {
  const s = big ? 1.15 : 1, p = [ell(0.24 * s, c, 0, 0.18, 0, 1.25, 0.55, 1)];
  for (const sz of [-1, 1]) {
    for (let i = 0; i < 3; i++) p.push(cyl(0.02, 0.016, 0.22, c, -0.05 + i * 0.1, 0.08, sz * 0.24, 6, sz * 0.9, 0, 0));
    p.push(ell(0.09 * s, claw, 0.26 * s, 0.22, sz * 0.2, 1.3, 0.8, 0.8), cone(0.04, 0.1, claw, 0.36 * s, 0.25, sz * 0.2, 6, 0, 0, -PI / 2));
  }
  p.push(cyl(0.012, 0.012, 0.12, c, 0.12, 0.3, 0.07, 5), cyl(0.012, 0.012, 0.12, c, 0.12, 0.3, -0.07, 5), ...eye(0.13, 0.37, 0.07, 0.03), ...eye(0.13, 0.37, -0.07, 0.03));
  return p;
}
function lobster(c) {
  const p = [ell(0.12, c, 0.08, 0.15, 0, 1.6, 0.8, 0.8)];
  for (let i = 0; i < 4; i++) p.push(ell(0.08 - i * 0.008, c, -0.12 - i * 0.09, 0.14, 0, 0.8, 0.7, 0.9));
  p.push(fin([[-0.45, 0.14], [-0.6, 0.26], [-0.6, 0.02]], 0xd85a3a, 0, 0.04));
  for (const sz of [-1, 1]) p.push(ell(0.08, c, 0.34, 0.16, sz * 0.12, 1.6, 0.8, 0.8), ell(0.06, 0xd85a3a, 0.48, 0.18, sz * 0.14, 1.2, 0.9, 0.7));
  p.push(...eye(0.22, 0.24, 0.05, 0.025), cyl(0.006, 0.006, 0.4, c, 0.4, 0.3, 0.04, 4, 0, 0, -1.1));
  return p;
}
// Inselleben 34: Bausteine für weitere Meerestiere
const stern34 = (c, c2, arms = 5, len = 1) => Array.from({ length: arms }, (_, i) => { const a = i / arms * PI * 2 + PI / 2; return ell(0.17 * len, c, Math.cos(a) * 0.16 * len, 0.06, Math.sin(a) * 0.16 * len, 1, 0.3, arms > 6 ? 0.25 : 0.42, 0, -a); }).concat([ball(0.1, c2, 0, 0.07, 0, 1, 0.4, 1)]);
const qualle34 = (c, c2) => [ell(0.22, c, 0, 0.45, 0, 1, 0.75, 1, 0, 0, 0, 14), ell(0.18, c2, 0, 0.36, 0, 1, 0.25, 1), ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * PI * 2; return cyl(0.012, 0.006, 0.32, c2, Math.cos(a) * 0.12, 0.18, Math.sin(a) * 0.12, 4, 0, 0, Math.sin(i) * 0.2); })];
const haus34 = (c, c2) => [...Array.from({ length: 5 }, (_, i) => ball(0.16 - i * 0.028, i % 2 ? c2 : c, -0.1 + i * 0.07, 0.16 + i * 0.045, 0, 1, 0.85, 1)), cone(0.05, 0.1, c2, 0.24, 0.4, 0, 6, 0, 0, -0.6)];
const SEA_MODELS = {
  miesmuschel: () => [ell(0.2, 0x2a3a5a, 0, 0.08, 0, 1.4, 0.4, 0.8), ell(0.19, 0x3a4a6a, 0, 0.15, -0.03, 1.35, 0.35, 0.75, -0.3), ell(0.12, 0xf0a86a, 0, 0.1, 0.04, 1.2, 0.25, 0.6)],
  venusmuschel: () => [ell(0.24, 0xf0c8a8, 0, 0.06, 0, 1.1, 0.3, 1), ...Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.3; return ell(0.03, 0xe89a7a, Math.sin(a) * 0.16, 0.11, -0.05 + Math.cos(a) * 0.14, 0.6, 0.5, 3.2, 0, a); }), box(0.2, 0.05, 0.06, 0xe8b898, 0, 0.06, -0.24)],
  wellhornschnecke: () => haus34(0xe8d8b8, 0xc8a878), schwimmkrabbe: () => crab(0x6a8a4a, 0x8aa85a), taschenkrebs: () => crab(0xb8603a, 0xd8804a), languste: () => lobster(0xd8783a),
  porzellankrebs: () => crab(0xf0e0d0, 0xe8b8a0),
  seespinne: () => [ball(0.14, 0xd8703a, 0, 0.2, 0, 1, 0.8, 1), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return cyl(0.014, 0.008, 0.4, 0xc8602a, Math.cos(a) * 0.24, 0.12, Math.sin(a) * 0.24, 4, Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0); }), ...eye(0.1, 0.28, 0.05, 0.025), ...eye(0.1, 0.28, -0.05, 0.025)],
  kammstern: () => stern34(0xe8a86a, 0xf0c090), sonnenstern: () => stern34(0xe8502a, 0xffa04a, 10), federstern: () => stern34(0x8a5a7a, 0xb07a9a, 9, 1.4),
  feuerqualle: () => qualle34(0xe85a4a, 0xffb0a0), kompassqualle: () => qualle34(0xf0d8a8, 0xb8703a),
  seepocken: () => Array.from({ length: 6 }, (_, i) => { const a = i * 1.1, r = i % 3 ? 0.12 : 0.04; return cyl(0.03, 0.07, 0.09, 0xd8d4c8, Math.cos(a) * r, 0.06, Math.sin(a) * r, 7); }).concat([ell(0.24, 0x8a8a82, 0, 0.02, 0, 1.1, 0.2, 1)]),
  seescheide: () => [ell(0.1, 0xa8d8e8, -0.07, 0.2, 0, 0.9, 1.8, 0.9), ell(0.085, 0xc8e8f4, 0.09, 0.17, 0.02, 0.9, 1.7, 0.9), ...[[-0.07, 0.39], [0.09, 0.33]].map(([x, y]) => torus(0.04, 0.012, 0x6aa8c8, x, y, 0, PI / 2))],
  federwurm: () => [cyl(0.04, 0.05, 0.26, 0xb89a7a, 0, 0.13, 0, 8), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * PI * 2; return ell(0.02, i % 2 ? 0xff7a5a : 0xffc0a0, Math.cos(a) * 0.1, 0.36, Math.sin(a) * 0.1, 1, 0.6, 4, 0, -a, 0.6); })],
  fadenschnecke: () => [ell(0.1, 0xfafafa, 0, 0.1, 0, 2.2, 0.8, 1), ...[-0.14, 0, 0.14].map(x => ball(0.035, 0xff8a2a, x, 0.19, 0)), ...[-1, 1].map(s => cyl(0.012, 0.008, 0.1, 0xff8a2a, 0.2, 0.2, s * 0.04, 4)), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * PI * 2; return ell(0.014, 0xffb060, -0.2 + Math.cos(a) * 0.04, 0.2, Math.sin(a) * 0.04, 1, 3, 1); })],
  sepia: () => [ell(0.16, 0xc8a078, 0, 0.26, 0, 1.7, 0.7, 1), ell(0.17, 0xe0c098, 0, 0.26, 0, 1.75, 0.12, 1.25), ...Array.from({ length: 6 }, (_, i) => cyl(0.02, 0.008, 0.2, 0xb88a60, 0.32, 0.22 + (i - 2.5) * 0.02, (i % 2 - 0.5) * 0.08, 5, 0, 0, -PI / 2 + (i - 2.5) * 0.1)), ...eye(0.2, 0.3, 0.12, 0.04), ...eye(0.2, 0.3, -0.12, 0.04)],
  seepferdchen: () => [ell(0.08, 0xf0b84a, 0, 0.3, 0, 1, 1.6, 0.9), ball(0.08, 0xf0b84a, 0.04, 0.5, 0), cyl(0.025, 0.015, 0.14, 0xf0b84a, 0.14, 0.48, 0, 6, 0, 0, -PI / 2), ...Array.from({ length: 5 }, (_, i) => ball(0.05 - i * 0.007, 0xe8a03a, -0.02 - Math.sin(i * 0.8) * 0.06, 0.16 - i * 0.03, 0)), fin([[-0.07, 0.36], [-0.2, 0.42], [-0.18, 0.24]], 0xffd88a, 0, 0.02), ...eye(0.08, 0.52, 0.06, 0.025), ...eye(0.08, 0.52, -0.06, 0.025)],
  perlboot: () => [...Array.from({ length: 6 }, (_, i) => { const a = i * 0.7; return ball(0.19 - i * 0.022, i % 2 ? 0xfaf0e0 : 0xd8703a, -Math.cos(a) * 0.06, 0.26 + Math.sin(a) * 0.06, 0, 1, 1, 0.55); }), ...Array.from({ length: 7 }, (_, i) => cyl(0.014, 0.006, 0.18, 0xf0d8c0, 0.2, 0.16 + (i - 3) * 0.015, (i % 2 - 0.5) * 0.07, 4, 0, 0, -PI / 2 + (i - 3) * 0.08)), ...eye(0.14, 0.22, 0.1, 0.03)],

  // Inselleben 33: Riesenmuschel (nur mit der Taucherlampe) – zwei gewellte Schalen, dazwischen der blaue Mantel
  riesenmuschel: () => [ell(0.32, 0xe8dcc8, 0, 0.1, 0, 1.2, 0.36, 1), ell(0.3, 0xf2e8d8, 0, 0.27, -0.1, 1.15, 0.3, 0.95, -0.55), ell(0.22, 0x5a7ae8, 0, 0.17, 0.05, 1.15, 0.28, 0.8), ...[-0.24, -0.12, 0, 0.12, 0.24].map(x => ball(0.045, 0x8fd4ff, x, 0.2, 0.2 - Math.abs(x) * 0.25)), ...[-0.2, -0.07, 0.07, 0.2].map(x => ell(0.05, 0xd8c8b0, x, 0.1, 0.26 - Math.abs(x) * 0.3, 0.6, 1, 1.2))],

  dublone: () => [cyl(0.15, 0.15, 0.03, 0xffd23f, 0, 0.16, 0, 18, PI / 2), cyl(0.11, 0.11, 0.035, 0xf0c020, 0, 0.16, 0, 18, PI / 2), box(0.04, 0.1, 0.04, 0xffe98a, 0, 0.16, 0.02)],
  seekarte: () => [box(0.5, 0.01, 0.36, 0xf2e0b8, 0, 0.02, 0), cyl(0.03, 0.03, 0.38, 0xe8d0a0, -0.25, 0.04, 0, 8, PI / 2), cyl(0.03, 0.03, 0.38, 0xe8d0a0, 0.25, 0.04, 0, 8, PI / 2), ...[[-0.1, -0.05], [0.05, 0.08], [0.15, -0.06]].map(([x, z]) => ball(0.025, 0x6cb4ff, x, 0.03, z, 1, 0.3, 1)), box(0.05, 0.012, 0.012, 0xe8283c, 0.12, 0.03, 0.08, 0, 0.8), box(0.05, 0.012, 0.012, 0xe8283c, 0.12, 0.03, 0.08, 0, -0.8)],
  seeglas: () => [ell(0.16, 0x8fe0d0, -0.06, 0.06, 0, 1.2, 0.35, 0.9, 0, 0.4), ell(0.12, 0xa8c8ff, 0.14, 0.05, 0.06, 1.1, 0.35, 0.8, 0, -0.6), ell(0.09, 0xc8f0e0, 0.02, 0.05, -0.14, 1, 0.3, 1)],
  riffkoralle: () => [ell(0.2, 0xe8d8c8, 0, 0.04, 0, 1.1, 0.3, 1), ...[[0, 0.36, 0, 0, 0xff7b8a], [0.12, 0.28, 0.05, -0.5, 0xffb36b], [-0.12, 0.3, -0.03, 0.5, 0xc9a8ff], [0.04, 0.22, 0.12, -0.2, 0xff9ad8], [-0.06, 0.24, -0.12, 0.3, 0x6cd4c8]].flatMap(([x, h, z, r, c]) => [cyl(0.03, 0.045, h, c, x, h / 2 + 0.04, z, 6, 0, 0, r), ball(0.045, c, x - Math.sin(r) * h * 0.5, h + 0.06, z)])],
  krebs: () => lobster(0xd2603a), hummer: () => lobster(0xc8402e), krabbe: () => crab(0xf07a4a, 0xf05a3a),
  frosch: () => [ell(0.2, 0x7cc65a, 0, 0.16, 0, 1.2, 0.8, 1), ell(0.12, 0xe8f2c0, 0.08, 0.12, 0, 1, 0.7, 0.9), ...[-1, 1].flatMap(sz => [ell(0.08, 0x6ab24a, -0.08, 0.08, sz * 0.17, 1.6, 0.6, 0.7), ball(0.07, 0x7cc65a, 0.12, 0.32, sz * 0.1), ...eye(0.15, 0.34, sz * 0.12, 0.035)]), torus(0.06, 0.008, 0x3f6b2a, 0.2, 0.2, 0, 0, PI / 2, 0, PI)],
  tintenfisch: () => [ell(0.14, 0xf2b8c8, 0.12, 0.3, 0, 1.6, 0.8, 0.8), cone(0.12, 0.12, 0xf2b8c8, 0.4, 0.3, 0, 8, 0, 0, -PI / 2), ...Array.from({ length: 6 }, (_, i) => cyl(0.018, 0.01, 0.28, 0xe8a0b4, -0.15, 0.24 + (i - 2.5) * 0.03, (i % 2 - 0.5) * 0.08, 5, 0, 0, PI / 2 + (i - 2.5) * 0.12)), ...eye(0.02, 0.33, 0.1, 0.035)],
  seestern: () => Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2 + PI / 2; return ell(0.17, 0xff8a5a, Math.cos(a) * 0.16, 0.06, Math.sin(a) * 0.16, 1, 0.3, 0.42, 0, -a); }).concat([ball(0.1, 0xff9a6a, 0, 0.07, 0, 1, 0.4, 1), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2; return ball(0.02, 0xffd2a0, Math.cos(a) * 0.15, 0.11, Math.sin(a) * 0.15); })]),
  seegurke: () => [ell(0.14, 0x9a6a4a, 0, 0.12, 0, 2.2, 0.85, 0.9), ...Array.from({ length: 8 }, (_, i) => cone(0.02, 0.06, 0xc89a6a, -0.25 + i * 0.07, 0.24, (i % 2 - 0.5) * 0.08, 5)), ...Array.from({ length: 6 }, (_, i) => cone(0.015, 0.06, 0xf0d8a0, 0.32, 0.12 + (i - 2.5) * 0.02, (i % 2 - 0.5) * 0.04, 5, 0, 0, -PI / 2 + (i - 2.5) * 0.2))],
  seeanemone: () => [cyl(0.12, 0.16, 0.18, 0xd84a7a, 0, 0.09, 0, 12), ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, r = i % 2 ? 0.08 : 0.12; return cyl(0.018, 0.01, 0.2, i % 3 ? 0xff7aa8 : 0xffc2d8, Math.cos(a) * r, 0.25, Math.sin(a) * r, 5, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); })],
  auster: () => [ell(0.24, 0x9aa0a6, 0, 0.06, 0, 1.2, 0.3, 1), ell(0.22, 0xb8bec4, 0, 0.14, -0.02, 1.15, 0.25, 0.95, -0.35), ell(0.16, 0xfaf0f4, 0, 0.09, 0.04, 1, 0.25, 0.8)],
  krake: () => [ell(0.2, 0xd8604a, 0, 0.4, 0, 1, 1.15, 1), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return ell(0.06, 0xe8705a, Math.cos(a) * 0.2, 0.14, Math.sin(a) * 0.2, 1, 2.6, 1, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }), ...eye(0.17, 0.42, 0.1, 0.04), ...eye(0.17, 0.42, -0.1, 0.04)],
  garnele: () => [...Array.from({ length: 6 }, (_, i) => ell(0.07 - i * 0.005, 0xff9a7a, 0.2 - i * 0.08, 0.18 + Math.sin(i * 0.6) * 0.08, 0, 0.9, 0.9, 0.8)), fin([[-0.24, 0.3], [-0.36, 0.42], [-0.34, 0.24]], 0xff7a5a, 0, 0.03), cyl(0.005, 0.005, 0.35, 0xff7a5a, 0.35, 0.25, 0, 4, 0, 0, -0.9), ...eye(0.24, 0.24, 0.05, 0.022)],
  seeigel: () => [ball(0.16, 0x4a2a5a, 0, 0.16, 0, 1, 0.8, 1, 12), ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, b = Math.acos(1 - 2 * ((i + 0.5) / 26)); if (b > 2.2) return null; return cyl(0.008, 0.002, 0.18, 0x6a3a8a, Math.sin(b) * Math.cos(a) * 0.2, 0.16 + Math.cos(b) * 0.17, Math.sin(b) * Math.sin(a) * 0.2, 4, Math.sin(a) * b, 0, -Math.cos(a) * b); }).filter(Boolean)],
  qualle: () => [ell(0.22, 0xc9b4f7, 0, 0.45, 0, 1, 0.75, 1, 0, 0, 0, 14), ell(0.18, 0xeee6ff, 0, 0.36, 0, 1, 0.25, 1), ...Array.from({ length: 7 }, (_, i) => { const a = i / 7 * PI * 2; return cyl(0.012, 0.006, 0.32, 0xd8c8ff, Math.cos(a) * 0.12, 0.18, Math.sin(a) * 0.12, 4, 0, 0, Math.sin(i) * 0.2); }), ...eye(0.17, 0.48, 0.12, 0.03), ...eye(0.17, 0.48, -0.0, 0.03)],
};

// ---------- Insekten ----------
function butterfly(top, bottom, spot, big = 1) {
  const p = [ell(0.035, 0x3a2e2e, 0, 0.3, 0, 1, 1, 3.2, PI / 2), ball(0.04, 0x3a2e2e, 0, 0.3, 0.14)];
  for (const s of [-1, 1]) {
    p.push(ell(0.17 * big, top, s * 0.15 * big, 0.36 + 0.06 * big, 0.04, 1, 0.82, 0.12, 0, 0, s * 0.35), ell(0.12 * big, bottom, s * 0.1 * big, 0.2, 0.03, 1, 0.9, 0.12, 0, 0, -s * 0.3));
    if (spot) p.push(ball(0.035 * big, spot, s * 0.18 * big, 0.4 + 0.06 * big, 0.07, 1, 1, 0.3));
    p.push(cyl(0.004, 0.004, 0.16, 0x3a2e2e, s * 0.04, 0.42, 0.15, 4, 0, 0, -s * 0.35), ball(0.012, 0x3a2e2e, s * 0.07, 0.49, 0.15));
  }
  return p;
}
function beetle(shell, body, spots, horn) {
  const p = [ell(0.2, shell, 0, 0.14, 0, 1.25, 0.7, 1), ell(0.09, body, 0.24, 0.12, 0, 1, 0.8, 1), ball(0.006, 0x222222, 0, 0.27, 0, 1.2, 1, 0.2)];
  p.push(box(0.46, 0.008, 0.012, 0x2a2222, -0.02, 0.27, 0));
  for (const [x, z] of spots || []) p.push(ball(0.04, 0x2a2222, x, 0.25, z, 1, 0.4, 1));
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.push(cyl(0.012, 0.008, 0.16, 0x2a2222, -0.1 + i * 0.12, 0.06, s * 0.2, 5, s * 1.0, 0, 0));
  if (horn === 'stag') for (const s of [-1, 1]) p.push(torus(0.09, 0.018, 0x5a3a2a, 0.38, 0.14, s * 0.05, 0, 0, s * 0.2, 2.2));
  p.push(...eye(0.3, 0.16, 0.06, 0.018), ...eye(0.3, 0.16, -0.06, 0.018));
  return p;
}
// Inselleben 34: Bausteine für weitere Insekten
// Käfer: ovaler Panzer mit Naht; horn 1 = Nashorn, 2 = lange Fühler
const kaefer = (c, c2, horn = 0, L = 1) => [ell(0.16, c, 0, 0.14, 0, 1.3 * L, 0.7, 1), ell(0.09, c2, 0.2 * L, 0.13, 0, 1, 0.75, 1.1), box(0.36 * L, 0.012, 0.012, c2, -0.02, 0.255, 0),
  ...[-1, 1].flatMap(s => [-0.1, 0.02, 0.14].map(x => cyl(0.012, 0.008, 0.18, 0x2a2222, x * L, 0.07, s * 0.16, 4, s * 0.9))),
  ...(horn === 1 ? [cone(0.03, 0.18, c2, 0.3 * L, 0.24, 0, 6, 0, 0, -0.9)] : horn === 2 ? [-1, 1].map(s => cyl(0.006, 0.004, 0.5, 0x2a2222, 0.36 * L, 0.26, s * 0.12, 4, s * 0.5, 0, -1.0)) : []),
  ...eye(0.26 * L, 0.17, 0.06, 0.02), ...eye(0.26 * L, 0.17, -0.06, 0.02)];
const schwaermer = (top, bottom, spot) => [...butterfly(top, bottom, spot, 0.9), ell(0.05, 0x5a4a3a, 0, 0.26, 0, 1, 2.4, 1)]; // Falter mit dickem Leib
const huepfer = (c, c2) => [ell(0.07, c, 0, 0.16, 0, 3, 1, 1), ball(0.07, c, 0.22, 0.2, 0), ...[-1, 1].flatMap(s => [cyl(0.02, 0.012, 0.3, c2, -0.1, 0.2, s * 0.09, 5, 0, 0, 0.9), cyl(0.008, 0.008, 0.26, c2, -0.2, 0.1, s * 0.1, 4, 0, 0, -0.7), cyl(0.006, 0.004, 0.3, c2, 0.3, 0.3, s * 0.04, 4, 0, 0, -0.9)]), ...eye(0.26, 0.23, 0.05, 0.02), ...eye(0.26, 0.23, -0.05, 0.02)];
const BUG_MODELS = {
  aurorafalter: () => butterfly(0xffffff, 0xf4f4ea, 0xff8a2a, 0.9), distelfalter: () => butterfly(0xe8904a, 0xd8a070, 0x2a2222), kaisermantel: () => butterfly(0xf08a2a, 0xe8a04a, 0x3a2a1a, 1.15),
  apollofalter: () => butterfly(0xfafaf2, 0xf2f2e8, 0xe8402a, 1.15), schachbrettfalter: () => butterfly(0xf4f4f0, 0xe8e8e0, 0x2a2a2a), c_falter: () => butterfly(0xe07a2a, 0xc86a2a, 0x4a2a1a, 0.95),
  landkaertchen: () => butterfly(0x4a2a1a, 0x5a3a2a, 0xf0a04a, 0.85), segelfalter: () => butterfly(0xfff6c8, 0xfff0b0, 0x2a2a2a, 1.25),
  hummel: () => [ell(0.13, 0x2a2222, 0, 0.2, 0, 1.3, 1, 1), ell(0.135, 0xffc83a, 0.02, 0.2, 0, 0.5, 1, 1), ell(0.1, 0xfafafa, -0.14, 0.2, 0, 0.6, 0.9, 0.9), ball(0.07, 0x2a2222, 0.2, 0.21, 0), ...[-1, 1].map(s => ell(0.11, 0xe8f4ff, -0.02, 0.34, s * 0.1, 1.2, 0.25, 0.6, 0, 0, s * 0.5)), ...eye(0.24, 0.23, 0.04, 0.02), ...eye(0.24, 0.23, -0.04, 0.02)],
  heidelibelle: () => dragonfly(0xd8402a, 0xfff0e8, 0x8a2a1a), heupferd: () => huepfer(0x6ab84a, 0x4a9838), feldgrille: () => huepfer(0x3a2a22, 0x2a1a14),
  gottesanbeterin: () => [...huepfer(0x8ac85a, 0x6aa84a), ...[-1, 1].map(s => cyl(0.018, 0.012, 0.22, 0x8ac85a, 0.26, 0.3, s * 0.07, 5, 0, 0, -0.4))],
  streifenwanze: () => [...kaefer(0xd8302a, 0x2a2222, 0, 0.8), ...[-0.08, 0, 0.08].map(z => box(0.3, 0.014, 0.025, 0x2a2222, -0.02, 0.252, z))],
  mistkaefer: () => kaefer(0x2a2a3a, 0x1a1a2a), nashornkaefer: () => kaefer(0x5a3a2a, 0x3a2418, 1, 1.15), alpenbock: () => kaefer(0x8ab0d8, 0x2a2a3a, 2), prachtkaefer: () => kaefer(0x2ac88a, 0xd8a03a, 0, 0.9),
  zikade: () => [...kaefer(0x5a6a4a, 0x3a4a32, 0, 0.9), ...[-1, 1].map(s => ell(0.14, 0xe8f4f0, -0.08, 0.2, s * 0.1, 1.6, 0.2, 0.6, 0, s * 0.3))],
  wasserlaeufer: () => [ell(0.05, 0x4a4a42, 0, 0.14, 0, 3, 0.8, 0.9), ...[-1, 1].flatMap(s => [-0.12, 0.12].map(x => cyl(0.006, 0.006, 0.4, 0x3a3a32, x, 0.1, s * 0.2, 4, s * 1.2)))],
  ohrwurm: () => [ell(0.06, 0x8a4a2a, 0, 0.1, 0, 3.2, 0.8, 1), ball(0.055, 0x6a3418, 0.2, 0.11, 0), ...[-1, 1].map(s => cyl(0.01, 0.004, 0.14, 0x4a2410, -0.26, 0.1, s * 0.04, 4, 0, s * 0.4, PI / 2))],
  taubenschwaenzchen: () => schwaermer(0x8a6a4a, 0xe8903a, 0xfafafa), nachtpfauenauge: () => schwaermer(0x9a8a7a, 0x8a7a6a, 0x2a2a4a),
  totenkopfschwaermer: () => [...schwaermer(0x4a3a2a, 0xd8a83a, 0x2a2222), ball(0.035, 0xf0e8c8, 0, 0.33, 0.05)],
  vogelspinne: () => [ell(0.15, 0x3a2a22, -0.1, 0.16, 0, 1.1, 0.9, 1), ball(0.1, 0x4a342a, 0.1, 0.15, 0), ...[-1, 1].flatMap(s => [-0.5, -0.15, 0.2, 0.55].map(a => cyl(0.022, 0.012, 0.36, 0x2a1c16, 0.06 + a * 0.12, 0.13, s * 0.2, 5, s * 1.1, a * 0.6))), ...eye(0.18, 0.2, 0.04, 0.02), ...eye(0.18, 0.2, -0.04, 0.02)],
  skorpion: () => [ell(0.1, 0x8a5a2a, 0, 0.1, 0, 1.8, 0.7, 1), ...Array.from({ length: 5 }, (_, i) => ball(0.045 - i * 0.004, 0x9a6a32, -0.2 - i * 0.05, 0.12 + i * i * 0.022, 0)), cone(0.03, 0.09, 0x4a2a12, -0.4, 0.5, 0, 5, 0, 0, 1.2),
    ...[-1, 1].flatMap(s => [cyl(0.02, 0.014, 0.2, 0x8a5a2a, 0.22, 0.1, s * 0.1, 5, s * 0.5, 0, -PI / 2 + 0.4), ell(0.06, 0x9a6a32, 0.36, 0.1, s * 0.16, 1.3, 0.6, 0.8), ...[-0.08, 0.02, 0.1].map(x => cyl(0.01, 0.008, 0.16, 0x6a4420, x, 0.06, s * 0.14, 4, s * 0.9))])],

  // Inselleben 33: Legenden (nur mit dem Lockstoff)
  regenbogenfalter: () => [...butterfly(0xff6a8a, 0x6ab8ff, 0xffe066, 1.3), ...[-1, 1].flatMap(s => [ball(0.035, 0x8fe07a, s * 0.3, 0.42, 0.07, 1, 1, 0.3), ball(0.03, 0xc9a8ff, s * 0.14, 0.2, 0.06, 1, 1, 0.3), ball(0.03, 0xffa64a, s * 0.1, 0.44, 0.07, 1, 1, 0.3)])],
  mondspinner: () => [...butterfly(0xc8f0c0, 0xb0e8b0, 0xfff0a0, 1.3), ...[-1, 1].map(s => ell(0.03, 0xb0e8b0, s * 0.13, 0.03, 0.03, 1, 3.2, 0.25, 0, 0, s * 0.18))], // lange Schwänzchen

  // Inselleben 29
  pfauenauge: () => butterfly(0xb8402a, 0x8a2a1a, 0x4a8aff, 1.05),
  admiral: () => butterfly(0x2a2222, 0x3a2a2a, 0xff5a2a, 1.05),
  trauermantel: () => butterfly(0x4a1a22, 0x5a2a2a, 0xfff0b0, 1.15),
  schwalbenschwanz: () => butterfly(0xffe066, 0xfff0a0, 0x2a2222, 1.25),
  feuerkaefer: () => beetle(0xe8302a, 0x2a2222, [[0.02, 0.06], [0.02, -0.06]]),
  maikaefer: () => beetle(0x8a5a2a, 0x2a2222, []),
  rosenkaefer: () => beetle(0x3aa86a, 0x2a6a4a, []),
  goldlaufkaefer: () => beetle(0xc8a83a, 0x3a6a3a, []),
  kohlweissling: () => butterfly(0xfaf8f0, 0xf0eee0, 0x3a3a3a),
  zitronenfalter: () => butterfly(0xfff070, 0xf8e860, 0xff9a3a),
  blaeuling: () => butterfly(0x6aa8ff, 0x9ac4ff, 0xffffff, 0.85),
  vogelfalter: () => butterfly(0x2a3a2a, 0x3ad08a, 0x7affb0, 1.2),
  atlasspinner: () => butterfly(0xc8743a, 0xa85a2a, 0xffe8c0, 1.3),
  nachtfalter: () => butterfly(0xb0a690, 0x9a907a, 0x6a5a4a, 0.95),
  marienkaefer: () => beetle(0xe8302a, 0x2a2222, [[-0.08, 0.1], [0.08, -0.1], [-0.12, -0.08], [0.06, 0.1]]),
  hirschkaefer: () => beetle(0x6a3a22, 0x3a2418, [], 'stag'),
  gewitterkaefer: () => beetle(0x2a3a6a, 0x1a2244, [[0.04, 0.07], [-0.08, -0.07], [0.04, -0.07], [-0.08, 0.07]]),
  nebelfalter: () => butterfly(0xe6ecf2, 0xc8d2dc, 0x9aa8b8, 1.05),
  sternenfalter: () => butterfly(0x2a3470, 0x4a5aa8, 0xffe066, 1.1),
  tulpenfalter: () => butterfly(0xff5d7a, 0xffb0c0, 0xffffff, 0.95),
  lavendelfalter: () => butterfly(0xa98bff, 0xd2c0ff, 0x5a3aa8, 1.0),
  glockenfalter: () => butterfly(0x6f8cff, 0xb8c8ff, 0xffffff, 1.0),
  himmelsblaeuling: () => butterfly(0x8fd0ff, 0xd8f0ff, 0xffe066, 0.9),
  sonnenfalter: () => butterfly(0xffb020, 0xffd860, 0x6a3a1a, 1.1),
  rosenschwaermer: () => butterfly(0xd8283c, 0xff8fa0, 0x2a1a1a, 1.15),
  dahlienpfau: () => butterfly(0xc02a7a, 0xff9ad8, 0x2a6aff, 1.2),
  eisfalter: () => butterfly(0xeaf6ff, 0xbfe4ff, 0x8fc8ff, 1.15),
  goliathkaefer: () => [...beetle(0xf0ecdf, 0x2a2222, [[0.0, 0.08], [0.0, -0.08], [-0.12, 0.1], [-0.12, -0.1]])],
  biene: () => [ell(0.13, 0xffc83a, 0, 0.25, 0, 1.4, 1, 1), ...[-0.07, 0.03].map(x => cyl(0.125, 0.125, 0.04, 0x2a2222, x, 0.25, 0, 12, 0, 0, PI / 2)), ball(0.08, 0x2a2222, 0.18, 0.27, 0), cone(0.02, 0.06, 0x2a2222, -0.21, 0.25, 0, 5, 0, 0, PI / 2), ...[-1, 1].map(s => ell(0.1, 0xe8f4ff, -0.02, 0.4, s * 0.08, 0.7, 0.3, 1, s * 0.4)), ...eye(0.23, 0.3, 0.05, 0.022)],
  raupe: () => [...Array.from({ length: 6 }, (_, i) => ball(0.07, i % 2 ? 0x8ad45a : 0x6ab83a, -0.3 + i * 0.11, 0.08 + Math.sin(i * 1.1) * 0.03, 0)), ball(0.09, 0x8ad45a, 0.36, 0.12, 0), ...eye(0.42, 0.15, 0.05, 0.022), ...eye(0.42, 0.15, -0.05, 0.022), cyl(0.008, 0.008, 0.08, 0x3a2e2e, 0.38, 0.22, 0.03, 4)],
  grashuepfer: () => [ell(0.08, 0x7cc65a, 0, 0.16, 0, 3.2, 0.9, 0.9), ell(0.06, 0x6ab24a, 0.26, 0.18, 0, 1.2, 1.1, 1), ...[-1, 1].map(s => ell(0.04, 0x5aa03a, -0.08, 0.24, s * 0.07, 3.6, 0.7, 0.6, 0, 0, 0.6)), ...eye(0.3, 0.22, 0.05, 0.022), cyl(0.005, 0.005, 0.28, 0x4a8a2a, 0.36, 0.34, 0.02, 4, 0, 0, -0.8)],
  ameise: () => [ball(0.08, 0x3a2622, -0.18, 0.12, 0, 1.3, 1, 1), ball(0.05, 0x3a2622, 0, 0.12, 0), ball(0.07, 0x3a2622, 0.13, 0.15, 0), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => cyl(0.008, 0.006, 0.16, 0x3a2622, -0.06 + i * 0.06, 0.07, s * 0.08, 4, s * 1.1, 0, 0))), ...eye(0.18, 0.17, 0.04, 0.018)],
  blattschneider: () => [ball(0.06, 0xa0502a, -0.14, 0.1, 0, 1.3, 1, 1), ball(0.04, 0xa0502a, 0, 0.1, 0), ball(0.055, 0xa0502a, 0.1, 0.12, 0), fin([[0.08, 0.16], [0.0, 0.5], [-0.2, 0.42], [-0.12, 0.2]], 0x6ab83a, 0, 0.015)],
  schnecke: () => [ell(0.08, 0xd8c09a, 0, 0.06, 0, 4, 0.7, 1), torus(0.11, 0.06, 0xc8843a, -0.04, 0.2, 0, 0, 0, 0), ball(0.06, 0xb8742a, -0.04, 0.2, 0, 1, 1, 0.9), cyl(0.01, 0.01, 0.12, 0xd8c09a, 0.26, 0.15, 0.03, 4, 0, 0, -0.3), ball(0.02, EYE, 0.28, 0.21, 0.03)],
  gluehwuermchen: () => [[ell(0.07, 0x3a3a2a, 0, 0.2, 0, 2, 0.9, 1), ball(0.05, 0xd8302a, 0.16, 0.21, 0), ...[-1, 1].map(s => ell(0.07, 0xe8f4ff, 0.02, 0.29, s * 0.06, 1.2, 0.25, 0.8, s * 0.3))], [ball(0.08, 0, -0.12, 0.19, 0, 1.3, 1, 1)]],
  spinne: () => [ball(0.13, 0x4a3a3a, -0.06, 0.16, 0), ball(0.08, 0x5a4a4a, 0.12, 0.15, 0), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => cyl(0.01, 0.006, 0.26, 0x4a3a3a, 0.04 - i * 0.06 + 0.06, 0.12, s * 0.15, 4, s * 0.9, -0.3 + i * 0.2, 0))), ...eye(0.18, 0.2, 0.04, 0.02), ...eye(0.18, 0.2, -0.04, 0.02)],
  wintermuecke: () => [ell(0.05, 0x6a6a7a, -0.12, 0.3, 0, 2.4, 0.9, 0.9), ball(0.05, 0x5a5a6a, 0.02, 0.32, 0), ball(0.032, 0x4a4a5a, 0.09, 0.33, 0), ...eye(0.1, 0.345, 0.02, 0.014), leg(0.11, 0.32, 0.2, 0.28, 0, 0.004, 0x4a4a5a),
    ...[-1, 1].map(s => ell(0.11, 0xe4eeff, -0.1, 0.42, s * 0.03, 1.6, 0.14, 0.5, 0, 0, 0.35)), ...[-1, 1].flatMap(s => [[0.03, 0.18], [0, 0.02], [-0.05, -0.16]].map(([x, dx]) => leg(x, 0.3, x + dx, 0.02, s * 0.035, 0.004, 0x5a5a6a)))], // Mücke von der Seite: lange Beine, Flügel nach hinten
  schneefloh: () => [ell(0.07, 0x8a8aa0, 0, 0.1, 0, 1.6, 1, 1), ball(0.05, 0x9a9ab0, 0.12, 0.11, 0), ...[-1, 1].map(s => ell(0.03, 0x7a7a90, -0.06, 0.07, s * 0.06, 2.6, 0.6, 0.6, 0, 0, 0.5)), ...eye(0.15, 0.13, 0.03, 0.015)],
  orchideenmantis: () => [ell(0.06, 0xffc8dc, 0, 0.2, 0, 3, 1, 1), ...[-1, 1].map(s => ell(0.08, 0xffb0cc, -0.06, 0.1, s * 0.1, 1.4, 0.4, 1, s * 0.4)), ell(0.05, 0xffd8e8, 0.18, 0.3, 0, 1, 1.2, 1), ...[-1, 1].map(s => ell(0.03, 0xffa8c4, 0.28, 0.28, s * 0.04, 2.2, 0.6, 0.6, 0, 0, -0.6)), ...eye(0.21, 0.34, 0.03, 0.018)],
  stabschrecke: () => [cyl(0.02, 0.016, 0.7, 0x8a7a4a, 0, 0.12, 0, 6, 0, 0, PI / 2), ...[-1, 1].flatMap(s => [0, 1, 2].map(i => cyl(0.006, 0.006, 0.2, 0x7a6a3a, -0.15 + i * 0.15, 0.06, s * 0.08, 4, s * 1.0, 0, 0))), ball(0.025, 0x8a7a4a, 0.36, 0.12, 0)],
};

// ---------- Fossilien, Fundstücke, Muscheln ----------
const STONE = 0xd8cbb4, STONED = 0xb4a68e;
// Inselleben 34: Skelett-Teile (Schnauze nach +x). Jedes Urzeit-Tier hat Schädel, Rumpf, Schwanz (oder Flügel, Stoßzähne) und Beine.
const BONE = 0xe8dcc0, BONE_D = 0xc8b898, TOOTH = 0xfaf6ea;
const wirbel = (n, x0, dx, y, r0, dr = 0, dy = 0) => Array.from({ length: n }, (_, i) => ball(Math.max(0.02, r0 - i * dr), i % 2 ? BONE_D : BONE, x0 + i * dx, y + i * dy, 0));
const KOPF34 = {
  trex: () => [ell(0.16, BONE, 0, 0.26, 0, 1.2, 1, 0.9), box(0.3, 0.1, 0.18, BONE, 0.24, 0.24, 0), box(0.26, 0.05, 0.16, BONE_D, 0.22, 0.13, 0), ...Array.from({ length: 6 }, (_, i) => cone(0.015, 0.05, TOOTH, 0.12 + i * 0.045, 0.17, 0.07 * (i % 2 ? 1 : -1), 4, PI))],
  trice: () => [ell(0.15, BONE, 0, 0.22, 0, 1.3, 0.9, 0.9), ell(0.24, BONE_D, -0.2, 0.3, 0, 0.35, 1, 1.1), ...[-1, 1].map(s => cone(0.035, 0.26, TOOTH, 0.08, 0.42, s * 0.09, 6, 0, 0, -0.5)), cone(0.03, 0.12, TOOTH, 0.26, 0.3, 0, 6, 0, 0, -0.4), cone(0.05, 0.1, BONE, 0.3, 0.16, 0, 6, 0, 0, -PI / 2)],
  stego: () => [ell(0.1, BONE, 0, 0.2, 0, 1.9, 0.8, 0.8), box(0.16, 0.04, 0.1, BONE_D, 0.14, 0.13, 0)],
  brachio: () => [ell(0.1, BONE, 0, 0.2, 0, 1.4, 0.9, 0.8), ell(0.07, BONE, -0.04, 0.32, 0, 1, 1, 0.8), box(0.14, 0.04, 0.1, BONE_D, 0.1, 0.12, 0)],
  ptera: () => [ell(0.08, BONE, 0, 0.24, 0, 1.2, 1, 0.8), cone(0.045, 0.4, BONE, 0.26, 0.22, 0, 6, 0, 0, -PI / 2), cone(0.04, 0.3, BONE_D, -0.2, 0.34, 0, 6, 0, 0, PI / 2 - 0.3)],
  plesio: () => [ell(0.09, BONE, 0, 0.18, 0, 1.6, 0.7, 1), ...Array.from({ length: 5 }, (_, i) => cone(0.012, 0.05, TOOTH, 0.04 + i * 0.03, 0.12, 0.05 * (i % 2 ? 1 : -1), 4, PI))],
  mammut: () => [ell(0.17, BONE, 0, 0.3, 0, 0.9, 1.1, 0.9), box(0.1, 0.16, 0.12, BONE_D, 0.1, 0.16, 0)],
  saebel: () => [ell(0.13, BONE, 0, 0.26, 0, 1.2, 0.9, 0.9), box(0.14, 0.06, 0.12, BONE, 0.14, 0.2, 0), ...[-1, 1].map(s => cone(0.02, 0.2, TOOTH, 0.18, 0.08, s * 0.05, 5, PI))],
};
const rumpf34 = (L = 1, H = 1) => [...wirbel(7, -0.24 * L, 0.08 * L, 0.34 * H, 0.04), ...Array.from({ length: 5 }, (_, i) => torus(0.13 * H - Math.abs(i - 2) * 0.012, 0.014, i % 2 ? BONE_D : BONE, -0.16 * L + i * 0.08 * L, 0.22 * H, 0, 0, PI / 2))];
const SCHWANZ34 = {
  stego: () => [...wirbel(8, -0.28, 0.075, 0.1, 0.05, 0.004), ...[-0.18, 0, 0.16].map(x => cone(0.07, 0.16, BONE_D, x, 0.2, 0, 4)), ...[-1, 1].map(s => cone(0.02, 0.16, TOOTH, 0.3, 0.14, s * 0.06, 5, 0, 0, -0.9))],
  ptera: () => [cyl(0.02, 0.016, 0.34, BONE, -0.14, 0.24, 0, 6, 0, 0, 0.9), cyl(0.016, 0.01, 0.4, BONE, 0.14, 0.26, 0, 6, 0, 0, -1.1), ...[0, 1, 2].map(i => cyl(0.008, 0.006, 0.3, BONE_D, i * 0.08, 0.14, 0, 4, 0, 0, -0.5 - i * 0.2))],
  mammut: () => [-1, 1].flatMap(s => Array.from({ length: 6 }, (_, i) => ball(0.05 - i * 0.005, TOOTH, -0.2 + i * 0.09, 0.08 + i * i * 0.012, s * (0.1 + i * 0.012)))),
};
const bein34 = flosse => (flosse ? [-1, 1].flatMap(s => [ell(0.16, BONE, 0, 0.06, s * 0.14, 1.5, 0.25, 0.55, 0, s * 0.3), ...[0, 1, 2].map(i => ball(0.03, BONE_D, 0.22 + i * 0.03, 0.06, s * (0.1 + i * 0.05)))])
  : [-1, 1].flatMap(s => [cyl(0.04, 0.03, 0.26, BONE, -0.02, 0.33, s * 0.12, 6, 0, 0, 0.25), ball(0.05, BONE_D, -0.06, 0.46, s * 0.12), cyl(0.03, 0.025, 0.22, BONE, 0.03, 0.12, s * 0.12, 6, 0, 0, -0.2), ...[-1, 0, 1].map(t => cone(0.018, 0.09, BONE_D, 0.1, 0.02, s * 0.12 + t * 0.035, 4, 0, 0, -PI / 2))]));
const SKEL34 = Object.fromEntries(Object.keys(KOPF34).flatMap(id => [
  [`fx_${id}_kopf`, KOPF34[id]], [`fx_${id}_rumpf`, () => rumpf34(id === 'brachio' ? 1.25 : id === 'ptera' ? 0.75 : 1, id === 'brachio' || id === 'mammut' ? 1.2 : id === 'ptera' ? 0.8 : 1)],
  [`fx_${id}_schwanz`, SCHWANZ34[id] || (() => wirbel(9, -0.3, 0.075, 0.1, 0.055, 0.005, 0.012))], [`fx_${id}_bein`, () => bein34(id === 'plesio')]]));
const FOSSIL_MODELS = {
  ...SKEL34,
  ammonit: () => [cyl(0.24, 0.24, 0.12, STONE, 0, 0.24, 0, 20, PI / 2), ...Array.from({ length: 4 }, (_, i) => torus(0.2 - i * 0.05, 0.02, STONED, 0, 0.24, 0.06 + i * 0.002, 0, 0, i)), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * PI * 2; return box(0.008, 0.06, 0.02, STONED, Math.cos(a) * 0.17, 0.24 + Math.sin(a) * 0.17, 0.065, 0, 0, a); })],
  knochen: () => [cyl(0.05, 0.05, 0.5, 0xf4eedc, 0, 0.1, 0, 10, 0, 0, PI / 2), ...[-1, 1].flatMap(s => [ball(0.07, 0xf4eedc, s * 0.26, 0.1, 0.05), ball(0.07, 0xf4eedc, s * 0.26, 0.1, -0.05)])],
  zahn: () => [cone(0.12, 0.42, 0xf4eedc, 0, 0.25, 0, 12, 0, 0, -0.25), ell(0.12, 0xe0d4b8, 0.04, 0.05, 0, 1, 0.35, 1)],
  abdruck: () => [ell(0.3, STONE, 0, 0.3, 0, 1, 0.9, 0.22), ell(0.09, STONED, 0, 0.23, 0.055, 1.25, 1, 0.35), ...[[-0.14, 0.37], [-0.05, 0.43], [0.05, 0.43], [0.14, 0.37]].map(([x, y]) => ell(0.045, STONED, x, y, 0.055, 1, 1.25, 0.35))], // Steinplatte steht, Pfote zeigt nach vorn
  schaedel: () => [ell(0.2, 0xeadcc0, -0.05, 0.25, 0, 1.3, 0.85, 0.75), ell(0.14, 0xeadcc0, 0.24, 0.19, 0, 1.6, 0.6, 0.6), ell(0.12, 0xd8c8a4, 0.18, 0.07, 0, 2, 0.35, 0.6), ell(0.065, 0x4a3a30, 0, 0.3, 0.12, 1.1, 1, 0.4), ell(0.03, 0x4a3a30, 0.36, 0.22, 0.07, 1.4, 1, 0.4), ell(0.05, 0x5a4a3a, -0.16, 0.2, 0.12, 1.4, 0.8, 0.4),
    ...Array.from({ length: 6 }, (_, i) => cone(0.018, 0.06, 0xffffff, 0.08 + i * 0.055, 0.115, 0.06, 5, PI))], // Saurierschädel: Augenhöhle, Nasenloch, Zahnreihe
  bernstein: () => [[ell(0.2, 0xffa63a, 0, 0.2, 0, 1, 1.15, 0.8), ball(0.04, 0x5a3a1a, 0, 0.2, 0.05, 1.4, 0.7, 0.6)], []],
  amphore: () => [ell(0.2, 0xd8834a, 0, 0.3, 0, 1, 1.4, 1), cyl(0.06, 0.09, 0.18, 0xd8834a, 0, 0.6, 0, 12), torus(0.08, 0.02, 0xc0703a, 0, 0.7, 0, PI / 2), cone(0.1, 0.12, 0xd8834a, 0, 0.04, 0, 12, PI), ...[-1, 1].map(s => torus(0.08, 0.018, 0xc0703a, s * 0.12, 0.52, 0, 0, 0, s * 0.3, PI)), box(0.3, 0.03, 0.02, 0x2a2222, 0, 0.34, 0.2), box(0.3, 0.03, 0.02, 0x2a2222, 0, 0.24, 0.2)],
  kristall: () => [[...[[0, 0.34, 0, 0], [0.12, 0.22, 0.04, -0.4], [-0.12, 0.2, -0.02, 0.45], [0.04, 0.16, 0.12, -0.2]].map(([x, h, z, r]) => cyl(0.06, 0.06, h * 2, 0xbfa8ff, x, h, z, 6, 0, 0, r)), ...[[0, 0.72, 0, 0], [0.24, 0.44, 0.04, -0.4], [-0.22, 0.4, -0.02, 0.45]].map(([x, y, z, r]) => cone(0.06, 0.1, 0xd8c8ff, x, y, z, 6, 0, 0, r)), ell(0.2, STONED, 0, 0.03, 0, 1.2, 0.3, 1)], []],
};

// ---------- Essen, Zutaten, Kleinkram ----------
const PLATE = 0xfffaf2;
const bowl = (soup, extras = []) => [cyl(0.22, 0.14, 0.14, 0xf2e6d6, 0, 0.07, 0, 18), cyl(0.2, 0.2, 0.01, soup, 0, 0.13, 0, 18), torus(0.215, 0.02, 0xe8dccc, 0, 0.14, 0, PI / 2), ...extras];
const plate = extras => [cyl(0.3, 0.24, 0.04, PLATE, 0, 0.02, 0, 22), ...extras];
const DISH_MODELS = {
  grillfisch: () => [ell(0.24, 0xe8d8c8, 0, 0.03, 0, 1.3, 0.1, 0.9), ell(0.12, 0xc88a4a, 0, 0.1, 0, 2.2, 0.6, 0.8), cone(0.08, 0.14, 0xb8783a, -0.32, 0.1, 0, 4, 0, 0, PI / 2), ...[-0.12, 0, 0.12].map(x => box(0.02, 0.015, 0.16, 0x5a3a2a, x, 0.17, 0, 0, 0.3)), ball(0.025, 0xffd23f, 0.25, 0.1, 0.06)],
  grillmais: () => [ell(0.08, 0xffc830, 0, 0.12, 0, 3, 1, 1), ...Array.from({ length: 10 }, (_, i) => ball(0.02, 0x6a4a2a, -0.18 + i * 0.04, 0.2, (i % 2 - 0.5) * 0.06)), cyl(0.012, 0.012, 0.3, 0xd9a86c, 0.32, 0.12, 0, 6, 0, 0, PI / 2)],
  quellenei: () => [cyl(0.13, 0.1, 0.1, 0xc8a070, 0, 0.05, 0, 12), torus(0.125, 0.012, 0x9a7448, 0, 0.1, 0, PI / 2), ell(0.11, 0xfff6e8, 0, 0.2, 0, 1, 1.3, 1), ...[[0.1, 0.42], [-0.06, 0.5], [0.02, 0.6]].map(([x, y], i) => ball(0.03 + i * 0.008, 0xeaf4ff, x, y, 0))],
  ofenkartoffel: () => [ell(0.16, 0xc8c8d0, 0, 0.1, 0, 1.4, 0.7, 1.1), ell(0.12, 0xd8a85a, 0, 0.15, 0, 1.2, 0.6, 1), ell(0.06, 0xfff8e8, 0, 0.21, 0, 1.3, 0.5, 1), ball(0.015, 0x6cc04a, 0.03, 0.24, 0.02)],
  grillgemuese: () => [cyl(0.008, 0.008, 0.6, 0xd9a86c, 0, 0.15, 0, 6, 0, 0, PI / 2), ...[[0xff8a2a, -0.2], [0x6cc04a, -0.08], [0xe8283c, 0.04], [0xffd23f, 0.16]].map(([c, x]) => box(0.09, 0.09, 0.09, c, x, 0.15, 0, 0, 0.3))],
  bratapfel: () => [ell(0.17, 0xc8402e, 0, 0.17, 0, 1, 0.9, 1), cyl(0.012, 0.015, 0.08, 0x6a4a2a, 0, 0.34, 0, 5), ell(0.06, 0xfff0d0, 0, 0.3, 0, 1, 0.4, 1), ell(0.22, 0xffffff, 0, 0.02, 0, 1.1, 0.12, 1.1)],
  stockbrot: () => [cyl(0.012, 0.012, 0.7, 0x8a5a36, 0, 0.12, 0, 6, 0, 0, PI / 2 - 0.2), ...Array.from({ length: 5 }, (_, i) => ell(0.06, i % 2 ? 0xe8b86a : 0xd8a050, 0.1 + i * 0.04, 0.16 + i * 0.008, 0, 1, 0.8, 0.8))],
  goldei: () => [[ell(0.13, 0xffd23f, 0, 0.17, 0, 1, 1.3, 1)], [ball(0.025, 0, 0.05, 0.24, 0.11), ball(0.018, 0, -0.06, 0.12, 0.11)]],
  kaese: () => [cyl(0.26, 0.26, 0.22, 0xffd34a, 0, 0.13, 0, 3, PI / 2, 0, PI), ...[[-0.1, 0.06], [0.08, 0.1], [0, 0.22], [0.13, 0.04], [-0.04, 0.13]].map(([x, y], i) => ball(0.022 + (i % 2) * 0.01, 0xe0a820, x, y, 0.112, 1, 1, 0.3))], // Käseecke mit Löchern
  brot: () => [ell(0.24, 0xd8944a, 0, 0.14, 0, 1.4, 0.65, 0.9), ...[-0.12, 0, 0.12].map(x => box(0.03, 0.02, 0.16, 0xf2c88a, x, 0.29, 0, 0, 0, 0.4))],
  pfannkuchen: () => plate([...[0, 1, 2].map(i => cyl(0.2, 0.2, 0.04, 0xf2c070, 0, 0.07 + i * 0.045, 0, 18)), cyl(0.2, 0.17, 0.02, 0xa8542a, 0, 0.2, 0, 18), box(0.08, 0.04, 0.06, 0xfff2b0, 0, 0.23, 0)]),
  apfelkuchen: () => plate([cyl(0.24, 0.22, 0.1, 0xe0a050, 0, 0.09, 0, 20), ...Array.from({ length: 5 }, (_, i) => box(0.46, 0.015, 0.03, 0xf4c47a, 0, 0.145, -0.16 + i * 0.08, i % 2 ? 0.8 : -0.8))]),
  herzkekse: () => { // zwei Herzkekse mit rosa Zuckerguss
    const hk = (s, c, x, y, z, h) => [cyl(s * 0.3, s * 0.3, h, c, x - s * 0.2, y, z - s * 0.08, 16), cyl(s * 0.3, s * 0.3, h, c, x + s * 0.2, y, z - s * 0.08, 16), box(s * 0.42, h, s * 0.42, c, x, y, z + s * 0.12, PI / 4)];
    return plate([...hk(0.5, 0xe2a868, -0.04, 0.07, 0.02, 0.05), ...hk(0.4, 0xff9ac4, -0.04, 0.1, 0.02, 0.02), ...hk(0.36, 0xd99858, 0.12, 0.13, -0.08, 0.05), ...hk(0.28, 0xfff0f5, 0.12, 0.16, -0.08, 0.02), ...[[-0.1, 0.0], [0.03, 0.06], [-0.05, 0.12]].map(([x, z]) => ball(0.012, 0xe23a4e, x, 0.115, z))]);
  },
  cupcake: () => [cyl(0.15, 0.11, 0.18, 0xffc6dc, 0, 0.09, 0, 16), ...Array.from({ length: 8 }, (_, i) => box(0.02, 0.18, 0.012, 0xff9ac4, Math.cos(i / 8 * PI * 2) * 0.135, 0.09, Math.sin(i / 8 * PI * 2) * 0.135, -i / 8 * PI * 2 + PI / 2)),
    ell(0.17, 0xfff0f5, 0, 0.22, 0, 1, 0.45, 1), ell(0.13, 0xffd0e0, 0, 0.28, 0, 1, 0.5, 1), ell(0.08, 0xfff0f5, 0, 0.33, 0, 1, 0.7, 1), ell(0.05, 0xe23a4e, 0, 0.41, 0, 0.9, 1.1, 0.9), cone(0.025, 0.04, 0x5fae4c, 0, 0.46, 0, 5),
    ...Array.from({ length: 6 }, (_, i) => ball(0.012, [0xffe066, 0x6cc4ff, 0xb39cff][i % 3], Math.cos(i) * 0.1, 0.27, Math.sin(i) * 0.1))],
  macarons: () => plate([[0, 0.08, 0, 0xffb3cf], [-0.14, 0.08, 0.08, 0xc9b3ff], [0.14, 0.08, 0.06, 0xa8e8cf], [0.0, 0.17, 0.02, 0xffe39a]].flatMap(([x, y, z, c]) => [ell(0.085, c, x, y - 0.025, z, 1, 0.38, 1), cyl(0.075, 0.075, 0.025, 0xfff6ee, x, y, z, 14), ell(0.085, c, x, y + 0.025, z, 1, 0.38, 1)])),
  herzchentorte: () => plate([...[[-0.09, 0.03], [0.09, 0.03]].map(([x, z]) => cyl(0.13, 0.13, 0.17, 0xfff0f5, x, 0.13, z, 18)), box(0.2, 0.17, 0.2, 0xfff0f5, 0, 0.13, 0.1, PI / 4),
    ...[[-0.09, 0.03], [0.09, 0.03]].map(([x, z]) => cyl(0.135, 0.135, 0.035, 0xff9ac4, x, 0.225, z, 18)), box(0.205, 0.035, 0.205, 0xff9ac4, 0, 0.225, 0.1, PI / 4),
    ...[[-0.12, 0.0], [0.12, 0.0], [0, 0.18], [-0.04, 0.05]].map(([x, z]) => ell(0.035, 0xe23a4e, x, 0.27, z, 0.9, 1.1, 0.9)), ...Array.from({ length: 10 }, (_, i) => ball(0.018, 0xffffff, Math.cos(i / 10 * PI * 2) * 0.2, 0.25, 0.04 + Math.sin(i / 10 * PI * 2) * 0.17))]),
  // Inselleben 12
  gurkensalat: () => [cyl(0.2, 0.12, 0.12, 0xf7f1e6, 0, 0.06, 0, 16), cyl(0.18, 0.18, 0.02, 0xe8f5d0, 0, 0.115, 0, 14), ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.03 + (i % 3) * 0.05; return [cyl(0.045, 0.045, 0.012, 0x4f9a3c, Math.cos(a) * r, 0.13 + (i % 2) * 0.012, Math.sin(a) * r, 10), cyl(0.036, 0.036, 0.014, 0xd8f0b0, Math.cos(a) * r, 0.131 + (i % 2) * 0.012, Math.sin(a) * r, 10)]; }).flat(),
    ...[[0.06, 0.05], [-0.08, -0.03], [0.0, -0.09]].map(([x, z]) => ball(0.02, 0xe8324a, x, 0.15, z)), ...[[-0.04, 0.08], [0.09, -0.04]].map(([x, z]) => ell(0.03, 0x6cc04a, x, 0.155, z, 1.4, 0.3, 0.8))],
  paprikapfanne: () => [cyl(0.22, 0.19, 0.06, 0x3b3340, 0, 0.03, 0, 16), cyl(0.2, 0.2, 0.02, 0xc8502c, 0, 0.055, 0, 14), box(0.2, 0.025, 0.045, 0x3b3340, 0.3, 0.04, 0), ...Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = 0.03 + (i % 4) * 0.04; return box(0.05, 0.03, 0.035, [0xe8322c, 0xf2b01e, 0x5fae3c, 0xf2e2a0][i % 4], Math.cos(a) * r, 0.075 + (i % 2) * 0.01, Math.sin(a) * r, a); }),
    ...[[0.05, 0.02], [-0.07, 0.06]].map(([x, z]) => ball(0.028, 0xff4632, x, 0.09, z))],
  ofengemuese: () => [box(0.42, 0.08, 0.3, 0xf2ead8, 0, 0.04, 0), box(0.37, 0.02, 0.25, 0xe8c890, 0, 0.075, 0), ...[-0.2, 0.2].map(x => box(0.04, 0.03, 0.12, 0xf2ead8, x * 1.15, 0.07, 0)),
    ...Array.from({ length: 14 }, (_, i) => { const x = -0.14 + (i % 5) * 0.07, z = -0.08 + Math.floor(i / 5) * 0.08; return i % 3 === 0 ? cyl(0.035, 0.035, 0.02, 0x5a2a7a, x, 0.095, z, 9) : i % 3 === 1 ? box(0.05, 0.03, 0.04, i % 2 ? 0xe8322c : 0xf2b01e, x, 0.095, z, i) : ball(0.03, 0xe8c070, x, 0.098, z, 1, 0.8, 1); }),
    ...[[-0.05, 0.02], [0.1, -0.05]].map(([x, z]) => ell(0.025, 0x5a9a48, x, 0.12, z, 1.6, 0.3, 0.7))],
  blaubeermuffin: () => [cyl(0.14, 0.1, 0.16, 0xc9a070, 0, 0.08, 0, 14), ...Array.from({ length: 8 }, (_, i) => box(0.018, 0.16, 0.012, 0xb08a5c, Math.cos(i / 8 * PI * 2) * 0.125, 0.08, Math.sin(i / 8 * PI * 2) * 0.125, -i / 8 * PI * 2 + PI / 2)),
    ell(0.17, 0xe8c48a, 0, 0.2, 0, 1, 0.55, 1), ell(0.13, 0xf2d6a0, 0, 0.25, 0, 1, 0.55, 1), ...[[0.08, 0.26, 0.05], [-0.07, 0.27, 0.06], [0.0, 0.31, -0.02], [0.05, 0.25, -0.1], [-0.1, 0.23, -0.06], [0.12, 0.21, -0.03], [-0.02, 0.27, 0.11]].map(([x, y, z]) => ball(0.026, 0x4a5aa8, x, y, z))],
  kirschtorte: () => plate([cyl(0.22, 0.22, 0.2, 0xfff2f4, 0, 0.14, 0, 20), cyl(0.225, 0.225, 0.04, 0xff9ab0, 0, 0.1, 0, 20), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * PI * 2; return ball(0.04, 0xd8102c, Math.cos(a) * 0.15, 0.28, Math.sin(a) * 0.15); })]),
  saft: () => [cyl(0.11, 0.09, 0.32, 0xeaf6ff, 0, 0.16, 0, 16), cyl(0.1, 0.085, 0.24, 0xffa630, 0, 0.13, 0, 16), cyl(0.012, 0.012, 0.3, 0xff6b8a, 0.04, 0.3, 0, 6, 0, 0, -0.25), ell(0.05, 0x8ad45a, -0.08, 0.33, 0, 1, 0.4, 1)],
  sorbet: () => [cyl(0.16, 0.06, 0.12, 0xfff2f4, 0, 0.12, 0, 16), cyl(0.04, 0.06, 0.06, 0xfff2f4, 0, 0.03, 0, 12), ball(0.09, 0xffb0c8, -0.05, 0.22, 0), ball(0.09, 0xfff0a0, 0.06, 0.22, 0.03), ball(0.08, 0xb0f0c8, 0, 0.3, -0.02), ell(0.04, 0x6ab83a, 0.02, 0.38, 0, 1, 0.4, 1)],
  kokosmilch: () => [ball(0.2, 0x7a4e2e, 0, 0.2, 0, 1, 0.95, 1), cyl(0.15, 0.15, 0.01, 0xfffaf0, 0, 0.36, 0, 16), cyl(0.012, 0.012, 0.3, 0x6cc4ff, 0.04, 0.45, 0, 6, 0, 0, -0.3), ell(0.06, 0xff8ab0, -0.12, 0.38, 0.05, 1, 0.4, 1)],
  fischsuppe: () => bowl(0xf0d8a8, [ell(0.06, 0x8ab0d0, 0, 0.15, 0, 2, 0.5, 0.8), ball(0.02, 0xff7a4a, 0.08, 0.145, 0.06), ball(0.02, 0x6ab83a, -0.06, 0.145, -0.05)]),
  suppe: () => bowl(0xe8603a, [ball(0.02, 0xfff2e0, 0.05, 0.145, 0.03), ball(0.02, 0x6ab83a, -0.04, 0.145, -0.04)]),
  eintopf: () => [cyl(0.24, 0.22, 0.22, 0x8a8e98, 0, 0.11, 0, 18), cyl(0.22, 0.22, 0.01, 0xa8643a, 0, 0.215, 0, 18), ...[[0.06, 0.04, 0xff9a3a], [-0.07, 0.02, 0xf2d070], [0, -0.08, 0x6ab83a]].map(([x, z, c]) => ball(0.04, c, x, 0.225, z)), ...[-1, 1].map(s => torus(0.05, 0.015, 0x6a6e78, s * 0.25, 0.18, 0, 0, PI / 2, 0))],
  salat: () => bowl(0x8ad45a, [...Array.from({ length: 6 }, (_, i) => ell(0.07, i % 2 ? 0x6ab83a : 0x9ae06a, Math.cos(i) * 0.08, 0.17, Math.sin(i) * 0.08, 1, 0.4, 1)), ball(0.035, 0xff3b3b, 0.05, 0.2, 0.04), ball(0.03, 0xffa630, -0.06, 0.2, 0.0)]),
  mehl: () => [ell(0.2, 0xf6eedf, 0, 0.22, 0, 1, 1.2, 0.8), cyl(0.07, 0.1, 0.1, 0xf6eedf, 0, 0.46, 0, 10), torus(0.07, 0.015, 0xd8a86a, 0, 0.44, 0, PI / 2), ...[0, 1, 2].map(i => ell(0.03, 0xe8c070, -0.04 + i * 0.04, 0.24, 0.16, 0.6, 1.4, 0.3, 0, 0, (i - 1) * 0.4))],
  zucker: () => [cyl(0.15, 0.15, 0.3, 0xeaf6ff, 0, 0.15, 0, 16), cyl(0.155, 0.155, 0.04, 0xff9ab0, 0, 0.32, 0, 16), ...[[0, 0.06], [0.06, -0.04], [-0.06, -0.02], [0, 0.0]].map(([x, z], i) => box(0.07, 0.07, 0.07, 0xffffff, x, 0.06 + (i === 3 ? 0.07 : 0), z, i))],
  milch: () => [cyl(0.1, 0.12, 0.34, 0xffffff, 0, 0.17, 0, 16), cyl(0.06, 0.1, 0.1, 0xffffff, 0, 0.39, 0, 16), cyl(0.065, 0.065, 0.04, 0x6cb4ff, 0, 0.46, 0, 12), cyl(0.121, 0.121, 0.1, 0x6cb4ff, 0, 0.14, 0, 16)],
  neopren: () => [ell(0.13, 0x2a3a5a, 0, 0.36, 0, 1, 1.35, 0.4), ...[-1, 1].flatMap(s => [ell(0.05, 0x2a3a5a, s * 0.17, 0.35, 0, 0.9, 2.4, 0.8, 0, 0, s * 0.35), ell(0.06, 0x2a3a5a, s * 0.07, 0.12, 0, 1, 2.2, 0.8), box(0.05, 0.02, 0.03, 0x6cc4ff, s * 0.07, 0.0, 0.03)]),
    box(0.24, 0.04, 0.03, 0x6cc4ff, 0, 0.42, 0.045), cyl(0.006, 0.006, 0.24, 0xffd23f, 0, 0.33, 0.052, 4), ell(0.05, 0x6cc4ff, 0, 0.53, 0, 1.3, 0.45, 0.8)], // Taucheranzug mit Armen und Beinen
  bonbon: () => [ell(0.13, 0xff6b8a, 0, 0.13, 0, 1.3, 1, 1), ...[-1, 1].map(s => cone(0.09, 0.14, 0xffb0c8, s * 0.22, 0.13, 0, 8, 0, 0, s * PI / 2)), ...[-0.06, 0.06].map(x => box(0.025, 0.24, 0.2, 0xffffff, x, 0.13, 0))],
  goldnugget: () => [ell(0.16, 0xffc83a, 0, 0.12, 0, 1.2, 0.75, 1, 0, 0.4, 0.2, 7), ell(0.1, 0xffe080, 0.08, 0.17, 0.05, 1, 0.8, 1, 0.3, 0, 0, 6), ball(0.03, 0xffffff, -0.04, 0.22, 0.08)],
  perle: () => [ell(0.24, 0xc8d4e0, 0, 0.05, 0, 1.15, 0.25, 1), ell(0.22, 0xdce6f0, 0, 0.18, -0.12, 1.1, 0.22, 0.9, -1.0), ball(0.08, 0xfff8fb, 0, 0.12, 0.04), ball(0.025, 0xffffff, 0.025, 0.16, 0.08)],
  ruebe: () => [ell(0.16, 0xf6f0ff, 0, 0.18, 0, 1, 1, 1), ell(0.15, 0xb06ad8, 0, 0.22, 0, 1.02, 0.6, 1.02), cone(0.05, 0.12, 0xf6f0ff, 0, 0.03, 0, 8, PI), ...[-1, 0, 1].map(i => ell(0.05, 0x6ab83a, i * 0.05, 0.42, 0, 0.5, 1.5, 0.3, 0, 0, i * 0.4))],
  faule_ruebe: () => [ell(0.16, 0xa8a070, 0, 0.16, 0, 1.1, 0.85, 1), ell(0.15, 0x6a5a7a, 0, 0.2, 0, 1.08, 0.5, 1.05), cone(0.05, 0.1, 0xa8a070, 0, 0.03, 0, 8, PI), ...[-1, 1].map(i => ell(0.05, 0x8a7a4a, i * 0.06, 0.36, 0, 0.5, 1.2, 0.3, 0, 0, i * 0.9)), ball(0.025, 0x4a4a4a, 0.12, 0.42, 0.05)],
  schatz: () => [[box(0.42, 0.22, 0.28, 0xa8643a, 0, 0.11, 0), cyl(0.14, 0.14, 0.42, 0xb8743a, 0, 0.22, -0.0, 14, 0, 0, PI / 2), ...[-0.15, 0.15].map(x => box(0.04, 0.24, 0.3, 0xffc83a, x, 0.12, 0)), box(0.08, 0.08, 0.04, 0xffc83a, 0, 0.18, 0.15)], [ball(0.1, 0, 0, 0.32, 0.08, 1.6, 0.5, 0.6)]],
  sternfrucht: () => Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2; return ell(0.15, 0xf6d23a, Math.cos(a) * 0.08, 0.2 + Math.sin(a) * 0.08, 0, 1.1, 0.55, 1.8, 0, 0, a); }).concat([cyl(0.015, 0.015, 0.08, 0x6a8a3a, 0, 0.2, -0.3, 5, PI / 2)]),
  ei: () => [ell(0.13, 0xfff4e6, 0, 0.17, 0, 1, 1.3, 1), ball(0.02, 0xf4e4cc, 0.05, 0.2, 0.12)],
  // Aus den Insel-Erweiterungen
  harz: () => [[ell(0.14, 0xffb02a, 0, 0.14, 0, 1, 1.15, 0.9), ell(0.08, 0xffc85a, 0.1, 0.08, 0.04, 1, 0.8, 1)], []],
  kiefernzapfen: () => [ell(0.13, 0x8a5a36, 0, 0.2, 0, 1, 1.5, 1), ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, y = 0.06 + (i / 14) * 0.3; return ell(0.05, i % 2 ? 0xa86a3a : 0x7a4a2a, Math.cos(a) * 0.1, y, Math.sin(a) * 0.1, 1, 0.5, 1, 0, -a, 0.6); }), cyl(0.015, 0.015, 0.06, 0x5a3a1a, 0, 0.42, 0, 5)],
  steinpilz: () => [cyl(0.09, 0.12, 0.24, 0xfff2dc, 0, 0.12, 0, 12), ell(0.2, 0x9a5a2a, 0, 0.27, 0, 1, 0.6, 1)],
  pfifferling: () => [cone(0.16, 0.24, 0xffb02a, 0, 0.18, 0, 12, PI), cyl(0.05, 0.06, 0.12, 0xffc85a, 0, 0.06, 0, 8), cyl(0.16, 0.16, 0.03, 0xffa21f, 0, 0.3, 0, 12)],
  morchel: () => [cyl(0.06, 0.08, 0.14, 0xf2e6cc, 0, 0.07, 0, 10), ell(0.12, 0x8a6a4a, 0, 0.28, 0, 1, 1.5, 1), ...Array.from({ length: 10 }, (_, i) => ball(0.035, 0x6a4a30, Math.cos(i * 2.1) * 0.1, 0.2 + (i % 4) * 0.05, Math.sin(i * 2.1) * 0.1))],
  fliegenpilz: () => [cyl(0.07, 0.09, 0.22, 0xfff6ee, 0, 0.11, 0, 12), ell(0.21, 0xe8302a, 0, 0.27, 0, 1, 0.6, 1), ...Array.from({ length: 7 }, (_, i) => ball(0.03, 0xffffff, Math.cos(i * 0.9) * 0.13, 0.36 - (i % 3) * 0.02, Math.sin(i * 0.9) * 0.13 + 0.02))],
  blaubeere: () => Array.from({ length: 7 }, (_, i) => ball(0.08, 0x4a5aff, Math.cos(i * 1.1) * 0.12 * (i ? 1 : 0), 0.08 + (i > 4 ? 0.12 : 0), Math.sin(i * 1.1) * 0.12 * (i ? 1 : 0), 1, 1, 1, 10)).concat([ell(0.08, 0x5fb84a, 0.06, 0.28, 0, 1.5, 0.3, 0.8)]),
  himbeere: () => [...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, y = 0.08 + (i % 5) * 0.05; return ball(0.045, 0xe8304a, Math.cos(a) * 0.08, y, Math.sin(a) * 0.08); }), cone(0.08, 0.06, 0x5fb84a, 0, 0.33, 0, 6)],
  honig: () => [cyl(0.14, 0.15, 0.26, 0xffb02a, 0, 0.13, 0, 16), cyl(0.155, 0.155, 0.06, 0xfff2dc, 0, 0.29, 0, 16), torus(0.12, 0.015, 0xd86a3a, 0, 0.27, 0, PI / 2), box(0.16, 0.1, 0.01, 0xfff6e6, 0, 0.14, 0.15)],
  amethyst: () => [[...[[0, 0.3, 0, 0], [0.1, 0.2, 0.04, -0.4], [-0.1, 0.18, -0.02, 0.45]].map(([x, h, z, r]) => cyl(0.07, 0.07, h * 2, 0xa87af0, x, h, z, 6, 0, 0, r)), ...[[0, 0.64, 0, 0], [0.2, 0.4, 0.04, -0.4], [-0.18, 0.37, -0.02, 0.45]].map(([x, y, z, r]) => cone(0.07, 0.1, 0xc9a8ff, x, y, z, 6, 0, 0, r))], []],
  rubin: () => [[cyl(0.18, 0.1, 0.12, 0xe8203a, 0, 0.2, 0, 8), cone(0.1, 0.16, 0xd8102c, 0, 0.06, 0, 8, PI), cyl(0.12, 0.18, 0.05, 0xff5a6a, 0, 0.28, 0, 8)], []],
  saphir: () => [[cyl(0.16, 0.1, 0.12, 0x2a6aff, 0, 0.2, 0, 6), cone(0.1, 0.16, 0x1a4ad8, 0, 0.06, 0, 6, PI), cyl(0.1, 0.16, 0.05, 0x6aa8ff, 0, 0.28, 0, 6)], []],
  mondstein: () => [[ell(0.17, 0xdfe8ff, 0, 0.15, 0, 1.15, 0.85, 1), ell(0.1, 0xbfd0ff, 0.05, 0.22, 0.08, 1, 0.5, 1)], [ell(0.05, 0xf4f8ff, -0.06, 0.24, 0.11, 1, 0.5, 1)]],
  topas: () => [[cyl(0.15, 0.1, 0.14, 0xffa02a, 0, 0.21, 0, 8), cone(0.1, 0.16, 0xe8801a, 0, 0.06, 0, 8, PI), cyl(0.09, 0.15, 0.05, 0xffc86a, 0, 0.3, 0, 8)], []],
  smaragd: () => [[cyl(0.13, 0.13, 0.26, 0x1ab86a, 0, 0.17, 0, 4, 0, PI / 4), cyl(0.09, 0.13, 0.05, 0x5ae89a, 0, 0.32, 0, 4, 0, PI / 4), cyl(0.13, 0.09, 0.05, 0x0a8a4a, 0, 0.02, 0, 4, 0, PI / 4)], []],
  regenbogenkristall: () => [[cyl(0.14, 0.16, 0.06, 0x6a6080, 0, 0.03, 0, 8)], [cone(0.07, 0.42, 0xff7a9a, 0, 0.27, 0, 6), cone(0.05, 0.3, 0xffd96a, 0.1, 0.18, 0.03, 6, 0, 0, -0.4), cone(0.05, 0.3, 0x7affc8, -0.1, 0.18, -0.02, 6, 0, 0, 0.4), cone(0.045, 0.26, 0x7ac4ff, 0.02, 0.16, 0.1, 6, 0.4, 0, 0), cone(0.045, 0.24, 0xc9a8ff, -0.02, 0.15, -0.1, 6, -0.4, 0, 0)]],
  opal: () => [[ell(0.18, 0xf2f6ff, 0, 0.16, 0, 1.2, 0.8, 1), ball(0.05, 0xff9ad8, 0.06, 0.24, 0.12, 1, 0.4, 1), ball(0.05, 0x8fd4ff, -0.07, 0.22, 0.13, 1, 0.4, 1), ball(0.04, 0xb8ff9a, 0, 0.28, 0.08, 1, 0.4, 1)], []],
  pilzpfanne: () => [cyl(0.26, 0.22, 0.08, 0x4a4a52, 0, 0.06, 0, 18), cyl(0.03, 0.03, 0.3, 0x8a5a36, 0.4, 0.08, 0, 6, 0, 0, PI / 2), cyl(0.23, 0.23, 0.01, 0xf2d070, 0, 0.1, 0, 18), ...[[0.08, 0.05, 0x9a5a2a], [-0.08, 0.06, 0xffb02a], [0, -0.09, 0x9a5a2a], [-0.1, -0.06, 0xffb02a]].map(([x, z, c]) => ell(0.06, c, x, 0.12, z, 1, 0.5, 1)), ball(0.02, 0x6ab83a, 0.03, 0.13, 0.12)],
  beerenkuchen: () => plate([cyl(0.24, 0.22, 0.1, 0xe0a050, 0, 0.09, 0, 20), ...Array.from({ length: 14 }, (_, i) => ball(0.035, i % 2 ? 0x4a5aff : 0xe8304a, Math.cos(i * 2.4) * (0.06 + (i % 4) * 0.04), 0.15, Math.sin(i * 2.4) * (0.06 + (i % 4) * 0.04)))]),
  honigbrot: () => [box(0.36, 0.28, 0.07, 0xc8843a, 0, 0.14, -0.006), ell(0.19, 0xc8843a, 0, 0.29, -0.006, 1, 0.5, 0.2), box(0.32, 0.25, 0.07, 0xf4dcae, 0, 0.14, 0), ell(0.17, 0xf4dcae, 0, 0.28, 0, 1, 0.48, 0.2),
    ell(0.13, 0xffb02a, 0, 0.22, 0.036, 1.1, 0.9, 0.12), ell(0.025, 0xffb02a, 0.07, 0.1, 0.036, 1, 2, 0.4), ell(0.02, 0xffb02a, -0.06, 0.12, 0.036, 1, 1.8, 0.4)], // Brotscheibe mit Honig
  waldtee: () => [cyl(0.12, 0.1, 0.2, 0xffffff, 0, 0.1, 0, 16), cyl(0.11, 0.11, 0.01, 0x9a6a3a, 0, 0.19, 0, 16), torus(0.06, 0.018, 0xffffff, 0.14, 0.11, 0, 0, 0, 0), cyl(0.18, 0.16, 0.02, 0xfff2dc, 0, 0.01, 0, 18), ell(0.04, 0x8a5a36, -0.08, 0.2, 0.05, 1, 1.4, 1)],
};
// Inselleben 16: Eis in der Waffel – eine Form, zwölf Farben
const ICE_COLORS = { vanille: 0xfff3d6, erdbeer: 0xff9db5, kirsch: 0xe0567a, pfirsich: 0xffc49a, apfel: 0xe6d08a, schoko: 0x8a5a3a, blaubeer: 0x8a8ad8, himbeer: 0xf06aa0, banane: 0xffe680, mango: 0xffb347, kokos: 0xffffff, lavendel: 0xc8a8f0 };
for (const [id, c] of Object.entries(ICE_COLORS)) DISH_MODELS['eis_' + id] = () => [cone(0.11, 0.3, 0xe8b96a, 0, 0.15, 0, 12, PI), ball(0.135, c, 0, 0.37, 0, 1, 0.9, 1, 12), ball(0.1, c, 0.02, 0.5, 0, 1, 0.9, 1, 10), box(0.03, 0.14, 0.012, 0xd9a86c, 0.09, 0.56, 0, 0, 0, -0.4)];

// ---------- Werkzeuge & Ballen ----------
const FRUIT_COL = { apfel: 0xe8302a, kirsche: 0xc8102c, orange: 0xff9a1a, pfirsich: 0xffa880, birne: 0xc8d83a, kokosnuss: 0x7a4e2e };
const sapling = (fruit, palm) => {
  const p = [ell(0.2, 0xc8a06a, 0, 0.12, 0, 1, 0.65, 1), torus(0.17, 0.025, 0x9a7040, 0, 0.17, 0, PI / 2), ...[0, 1, 2].map(i => box(0.02, 0.14, 0.02, 0xa8804a, Math.cos(i * 2.1) * 0.18, 0.12, Math.sin(i * 2.1) * 0.18, i))];
  if (palm) {
    p.push(cyl(0.035, 0.05, 0.42, 0xa8784a, 0.02, 0.38, 0, 7, 0, 0, -0.12));
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; p.push(ell(0.16, 0x4aa84a, Math.cos(a) * 0.14 + 0.04, 0.6, Math.sin(a) * 0.14, 1.6, 0.18, 0.5, 0, -a, -0.35)); }
    p.push(ball(0.045, FRUIT_COL.kokosnuss, 0.06, 0.55, 0.04), ball(0.045, FRUIT_COL.kokosnuss, 0.0, 0.54, -0.05));
  } else {
    p.push(cyl(0.03, 0.045, 0.26, 0x8a5a36, 0, 0.3, 0, 7));
    p.push(ball(0.2, 0x5fb84a, 0, 0.52, 0), ball(0.14, 0x6ec85a, 0.12, 0.6, 0.06), ball(0.13, 0x4aa040, -0.12, 0.58, -0.04));
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + 0.4; p.push(ball(0.04, FRUIT_COL[fruit] || 0xe8302a, Math.cos(a) * 0.17, 0.48 + (i % 2) * 0.1, Math.sin(a) * 0.17)); }
  }
  return p;
};
const GEAR_MODELS = {
  grubenlaterne: () => [[cyl(0.12, 0.13, 0.04, 0x4a3a3a, 0, 0.02, 0, 10), cyl(0.1, 0.12, 0.05, 0x4a3a3a, 0, 0.42, 0, 10), cone(0.1, 0.08, 0x4a3a3a, 0, 0.48, 0, 10), torus(0.07, 0.012, 0x8a8e98, 0, 0.56, 0),
    ...[0, 1, 2, 3].map(i => cyl(0.012, 0.012, 0.36, 0x4a3a3a, Math.cos(i * PI / 2 + PI / 4) * 0.1, 0.22, Math.sin(i * PI / 2 + PI / 4) * 0.1, 5))], [cyl(0.08, 0.08, 0.34, 0xffd27a, 0, 0.22, 0, 10)]],
  drache: () => [cone(0.3, 0.38, 0xff6b8a, 0, 0.58, 0, 4, 0, 0, 0), cone(0.3, 0.2, 0x6cb4ff, 0, 0.29, 0, 4, PI, 0, 0), cyl(0.008, 0.008, 0.58, 0xffffff, 0, 0.47, 0.03, 4), ...[0, 1, 2].map(i => box(0.08, 0.05, 0.02, [0xffd23f, 0x8ad45a, 0xff8a3a][i], Math.sin(i * 1.5) * 0.04, 0.12 - i * 0.09, 0))],
  fahrrad: () => [...[-0.3, 0.3].flatMap(x => [torus(0.18, 0.025, 0x3a3a44, x, 0.2, 0), cyl(0.03, 0.03, 0.04, 0x8a8e98, x, 0.2, 0, 8, PI / 2)]), cyl(0.02, 0.02, 0.55, 0xff6b8a, 0, 0.32, 0, 6, 0, 0, 1.25), cyl(0.02, 0.02, 0.32, 0xff6b8a, -0.14, 0.3, 0, 6, 0, 0, -0.4), cyl(0.02, 0.02, 0.3, 0xff6b8a, 0.22, 0.32, 0, 6, 0, 0, 0.35),
    box(0.16, 0.04, 0.1, 0x4a3a3a, -0.17, 0.46, 0), cyl(0.015, 0.015, 0.26, 0x8a8e98, 0.27, 0.48, 0, 6, PI / 2), box(0.08, 0.06, 0.12, 0xf2d27a, 0.33, 0.4, 0)],
  baumschaufel: () => [cyl(0.025, 0.025, 0.56, 0xb8864a, -0.06, 0.38, 0, 8, 0, 0, 0.5), box(0.14, 0.03, 0.04, 0x8a5a36, -0.2, 0.64, 0, 0, 0, 0.5), cyl(0.03, 0.03, 0.12, 0x5fb84a, -0.2, 0.64, 0, 8, PI / 2),
    ell(0.15, 0x9aa8b8, 0.1, 0.12, 0, 0.85, 1.3, 0.25, 0, 0, 0.5), ell(0.1, 0xc8d4e0, 0.09, 0.15, 0.03, 0.7, 1, 0.15, 0, 0, 0.5), ell(0.05, 0x5fb84a, 0.08, 0.14, 0.05, 1, 1.4, 0.2, 0, 0, 0.9)],
  baum_apfel: () => sapling('apfel'), baum_kirsche: () => sapling('kirsche'), baum_orange: () => sapling('orange'),
  baum_pfirsich: () => sapling('pfirsich'), baum_birne: () => sapling('birne'), baum_palme: () => sapling('kokosnuss', true),
  // Edelstein-Werkzeuge
  goldangel: () => [cyl(0.02, 0.025, 0.8, 0xffc83a, -0.05, 0.38, 0, 8, 0, 0, 0.45), cyl(0.05, 0.05, 0.06, 0xd8a020, -0.2, 0.12, 0.04, 12, PI / 2), cyl(0.004, 0.004, 0.5, 0xffffff, 0.18, 0.5, 0, 4), ball(0.04, 0xff6b6b, 0.18, 0.25, 0), ball(0.03, 0xffffff, 0.18, 0.29, 0)],
  kristallaxt: () => [[cyl(0.025, 0.03, 0.66, 0xb8864a, 0, 0.33, 0, 8), box(0.06, 0.08, 0.06, 0x8a5a36, 0, 0.6, 0)], [cone(0.13, 0.26, 0xc9a8ff, 0.12, 0.62, 0, 6, 0, 0, -PI / 2), cone(0.06, 0.14, 0xb08cff, -0.08, 0.64, 0, 6, 0, 0, PI / 2)]],
  rubinschaufel: () => [cyl(0.025, 0.025, 0.56, 0xb8864a, -0.06, 0.38, 0, 8, 0, 0, 0.5), ell(0.15, 0xc0c8d4, 0.1, 0.12, 0, 0.85, 1.3, 0.25, 0, 0, 0.5), ...[[0.06, 0.16], [0.13, 0.08]].map(([x, y]) => ell(0.035, 0xe8203a, x, y, 0.04, 1, 1, 0.5))],
  saphirkescher: () => [cyl(0.02, 0.02, 0.6, 0xb8864a, 0, 0.3, 0, 8), torus(0.16, 0.015, 0x2a6aff, 0, 0.72, 0, 0, 0, 0), ell(0.15, 0xeaf2ff, 0, 0.62, 0, 1, 0.9, 0.3), ell(0.035, 0x6aa8ff, 0, 0.88, 0, 1, 1, 0.6)],
  opalkanne: () => [[cyl(0.16, 0.18, 0.26, 0xf2f6ff, 0, 0.13, 0, 16), cyl(0.03, 0.04, 0.3, 0xf2f6ff, 0.22, 0.24, 0, 8, 0, 0, -0.9), torus(0.08, 0.02, 0xd8e0f0, -0.17, 0.18, 0, 0, 0, 0)], [ell(0.05, 0, 0.0, 0.18, 0.15, 1, 1, 0.4), ell(0.035, 0, -0.07, 0.1, 0.15, 1, 1, 0.4)]],
  faelschung: () => [ell(0.22, 0xf2e6d6, 0, 0.2, 0, 1, 1.1, 0.4), ball(0.04, 0x2a2222, -0.07, 0.25, 0.08), ball(0.04, 0x2a2222, 0.07, 0.25, 0.08), torus(0.06, 0.012, 0x2a2222, 0, 0.13, 0.08, 0, 0, PI, PI)],
  sternentorte: () => plate([cyl(0.22, 0.22, 0.24, 0x2f3f78, 0, 0.14, 0, 20), cyl(0.225, 0.225, 0.04, 0xffe066, 0, 0.27, 0, 20), ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2; return ball(0.035, 0xffe066, Math.cos(a) * 0.14, 0.31, Math.sin(a) * 0.14); }), cone(0.06, 0.1, 0xffd23f, 0, 0.35, 0, 5)]),
  inselcurry: () => bowl(0xf0a030, [ell(0.07, 0xfff2e0, 0.04, 0.15, 0.02, 1, 0.4, 1), ball(0.025, 0x6ab83a, -0.05, 0.15, -0.04), ball(0.025, 0xff5a3a, 0.08, 0.15, -0.06)]),
  mondpudding: () => plate([cyl(0.15, 0.19, 0.2, 0xfff0b0, 0, 0.13, 0, 18), cyl(0.15, 0.15, 0.03, 0xa8642a, 0, 0.24, 0, 18), torus(0.06, 0.02, 0xffffff, 0.05, 0.3, 0, 0, 0, 0.4, PI * 1.3)]),
  regenbogeneis: () => [cyl(0.05, 0.1, 0.12, 0xfff2f4, 0, 0.06, 0, 12), ...[0xff7b7b, 0xffe066, 0x8ad45a, 0x6cb4ff].map((c, i) => ball(0.085, c, Math.cos(i * 1.6) * 0.06, 0.18 + (i > 1 ? 0.1 : 0), Math.sin(i * 1.6) * 0.06)), ball(0.03, 0xff3b5a, 0, 0.38, 0)],
};

// ---------- Neu: Dinge, die bisher nur ein Emoji hatten ----------
const GLASS = 0xeef6fa, LABEL = 0xfff6e6;
// Einmachglas: Inhalt, Deckel, Etikett mit kleinem Bild
const jar = (fill, lid, pic = []) => [cyl(0.13, 0.13, 0.24, fill, 0, 0.12, 0, 16), cyl(0.135, 0.13, 0.03, GLASS, 0, 0.255, 0, 16), cyl(0.145, 0.145, 0.05, lid, 0, 0.29, 0, 16),
  torus(0.14, 0.012, lid, 0, 0.27, 0, PI / 2), box(0.16, 0.1, 0.012, LABEL, 0, 0.13, 0.128), ...pic];
// Honigtopf in einer Farbe, mit Schleife und Blüte auf dem Etikett
const honeyPot = (c, deco) => [cyl(0.14, 0.15, 0.26, c, 0, 0.13, 0, 16), cyl(0.155, 0.155, 0.06, 0xfff2dc, 0, 0.29, 0, 16), torus(0.12, 0.015, deco, 0, 0.27, 0, PI / 2),
  box(0.16, 0.1, 0.012, LABEL, 0, 0.14, 0.148), ...[0, 1, 2, 3, 4].map(i => ball(0.016, deco, Math.cos(i * 1.257) * 0.022, 0.14 + Math.sin(i * 1.257) * 0.022, 0.156, 1, 1, 0.4)), ball(0.012, 0xffe08a, 0, 0.14, 0.16),
  cyl(0.012, 0.012, 0.22, 0xc8864a, 0.07, 0.38, 0, 6, 0, 0, -0.35), ell(0.03, 0xc8864a, 0.11, 0.48, 0, 1, 1.3, 1)];
// Tasse auf Untertasse
const cup = (drink, c, top = []) => [cyl(0.18, 0.16, 0.02, 0xfff2dc, 0, 0.01, 0, 18), cyl(0.12, 0.1, 0.2, c, 0, 0.12, 0, 16), cyl(0.11, 0.11, 0.01, drink, 0, 0.215, 0, 16), torus(0.06, 0.018, c, 0.14, 0.13, 0, 0, 0, 0), ...top];
// Frosch (schaut nach +x)
const frog = (c, belly, dots) => [ell(0.2, c, 0, 0.16, 0, 1.2, 0.8, 1), ell(0.12, belly, 0.08, 0.12, 0, 1, 0.7, 0.9),
  ...[-1, 1].flatMap(sz => [ell(0.08, c, -0.08, 0.08, sz * 0.17, 1.6, 0.6, 0.7), ell(0.045, c, 0.16, 0.05, sz * 0.13, 1.2, 0.5, 0.9), ball(0.07, c, 0.12, 0.32, sz * 0.1), ...eye(0.15, 0.34, sz * 0.12, 0.035)]),
  torus(0.06, 0.008, 0x3a3a2a, 0.2, 0.2, 0, 0, PI / 2, 0, PI), ...(dots ? [[-0.1, 0.3, 0.08], [-0.02, 0.32, -0.1], [-0.16, 0.24, -0.06]].map(([x, y, z]) => ball(0.03, dots, x, y, z, 1, 0.5, 1)) : [])];
// Libelle (schaut nach +x)
const dragonfly = (body, wing, eyeC) => [ell(0.026, body, -0.16, 0.26, 0, 7.5, 1, 1), ell(0.05, body, 0.1, 0.26, 0, 1.4, 1, 1), ball(0.04, body, 0.18, 0.27, 0),
  ...[-1, 1].flatMap(s => [ball(0.032, eyeC, 0.2, 0.29, s * 0.03), ell(0.17, wing, 0.12, 0.3, s * 0.17, 0.28, 0.05, 1, 0, s * 0.15), ell(0.15, wing, 0.02, 0.3, s * 0.15, 0.26, 0.05, 1, 0, -s * 0.12)]),
  ...[0, 1, 2, 3].map(i => box(0.008, 0.026, 0.056, i % 2 ? 0x2a2a3a : body, -0.06 - i * 0.07, 0.26, 0))];
const hybrid = (c, blush, pear, leaf = 0x6ab83a) => [ell(0.16, c, 0, 0.16, 0, 1, 0.92, 1), ...(pear ? [ell(0.1, c, 0, 0.3, 0, 1, 1.1, 1)] : []), ell(0.12, blush, 0.06, 0.17, 0.09, 1, 0.8, 0.5),
  cyl(0.01, 0.014, 0.1, 0x6a4a2a, 0, pear ? 0.44 : 0.34, 0, 5), ell(0.05, leaf, 0.05, pear ? 0.45 : 0.35, 0, 1.4, 0.3, 0.7, 0, 0, -0.4), ball(0.025, 0xffffff, -0.06, pear ? 0.34 : 0.24, 0.1)];
const NEW_MODELS = {
  // Inselleben 35: Müll von der Angel, Fallgrube, Sachen für die Hand, Fundsache, Funkteil, Geldbaum
  alterstiefel: () => [cyl(0.1, 0.11, 0.26, 0x8a5a3a, 0, 0.2, -0.04, 10), ell(0.12, 0x7a4e30, 0, 0.08, 0.06, 0.9, 0.6, 1.5), box(0.2, 0.03, 0.36, 0x4a3424, 0, 0.015, 0.04), torus(0.1, 0.015, 0x5a3c26, 0, 0.33, -0.04, PI / 2)],
  blechdose: () => [cyl(0.11, 0.11, 0.26, 0xb8c0c8, 0, 0.13, 0, 14), cyl(0.113, 0.113, 0.1, 0xd85a4a, 0, 0.13, 0, 14), cyl(0.1, 0.1, 0.012, 0x8a9098, 0, 0.262, 0, 14), box(0.09, 0.008, 0.1, 0xc8d0d8, 0.05, 0.29, 0)],
  altreifen: () => [torus(0.2, 0.08, 0x2e2e34, 0, 0.09, 0, PI / 2), torus(0.2, 0.03, 0x4a4a52, 0, 0.1, 0, PI / 2)],
  fallgrube: () => [cyl(0.22, 0.24, 0.05, 0x6e4a2a, 0, 0.025, 0, 14), cyl(0.16, 0.16, 0.02, 0x2a1e16, 0, 0.055, 0, 14), cyl(0.012, 0.012, 0.22, 0xc99260, 0.14, 0.16, 0, 5), box(0.1, 0.07, 0.012, 0xd84a4a, 0.19, 0.24, 0)],
  luftballon: () => [ell(0.2, 0xff5d7a, 0, 0.62, 0, 1, 1.2, 1), cone(0.03, 0.05, 0xd84a64, 0, 0.37, 0, 6), cyl(0.005, 0.005, 0.36, 0xf4f4f0, 0, 0.18, 0, 4), ball(0.03, 0xffffff, -0.07, 0.72, 0.13)],
  handwindrad: () => [cyl(0.012, 0.012, 0.5, 0xc99260, 0, 0.25, 0, 5), ball(0.03, 0xffd23f, 0, 0.5, 0.035), ...[0, 1, 2, 3].map(i => ell(0.11, [0xff5d7a, 0x5ab8ff, 0xffd23f, 0x7cd96a][i], Math.cos(i * PI / 2) * 0.1, 0.5 + Math.sin(i * PI / 2) * 0.1, 0.02, 1, 0.45, 0.12, 0, 0, i * PI / 2))],
  seifenblasen: () => [cyl(0.07, 0.08, 0.16, 0x7cc6e8, 0, 0.08, 0, 10), cyl(0.05, 0.05, 0.04, 0xff7ab8, 0, 0.18, 0, 10), cyl(0.008, 0.008, 0.2, 0xff7ab8, 0.1, 0.24, 0, 4, 0, 0, -0.4), torus(0.04, 0.008, 0xff7ab8, 0.14, 0.36, 0), ball(0.05, 0xdff4ff, 0.2, 0.46, 0.02), ball(0.03, 0xdff4ff, 0.12, 0.54, -0.03)],
  wunderkerze: () => [cyl(0.008, 0.008, 0.5, 0x8a8a92, 0, 0.25, 0, 4), cyl(0.016, 0.016, 0.24, 0x5a5a62, 0, 0.4, 0, 6), ball(0.035, 0xfff4b0, 0, 0.53, 0), ...[0, 1, 2, 3, 4, 5].map(i => cone(0.012, 0.09, 0xffe066, Math.cos(i * 1.05) * 0.05, 0.56 + (i % 2) * 0.02, Math.sin(i * 1.05) * 0.05, 4))],
  fundsache: () => [ell(0.16, 0xc98a5a, 0, 0.13, 0, 1, 0.85, 0.9), cyl(0.07, 0.1, 0.06, 0xb07848, 0, 0.26, 0, 10), torus(0.075, 0.012, 0xffd23f, 0, 0.25, 0, PI / 2), ball(0.03, 0xffd23f, 0, 0.14, 0.14)],
  // Inselleben 36
  fossil_roh: () => [ell(0.17, 0x9a8f80, 0, 0.12, 0, 1.1, 0.72, 0.9, 0, 0, 0, 7), ell(0.08, 0x857a6c, 0.09, 0.2, 0.04, 1, 0.8, 1, 0, 0, 0, 6), cyl(0.02, 0.02, 0.14, 0xf0e8d8, -0.04, 0.2, 0.08, 6, PI / 2.4), ball(0.03, 0xf0e8d8, -0.04, 0.24, 0.14)],
  perfektfrucht: () => [ell(0.16, 0xffd23f, 0, 0.17, 0, 1, 0.95, 1), cyl(0.012, 0.012, 0.08, 0x8a5a3a, 0, 0.36, 0, 5), ell(0.05, 0x7cc65a, 0.05, 0.38, 0, 1.6, 0.4, 0.8), ball(0.025, 0xffffff, 0.09, 0.26, 0.1), ball(0.018, 0xffffff, -0.1, 0.12, 0.09)],
  ...Object.fromEntries([['rot', 0xe8404a], ['blau', 0x4a8fe8], ['gold', 0xf2c84a]].map(([n, c]) => ['feder_' + n, () => [cyl(0.008, 0.008, 0.36, 0xfff4dc, 0, 0.18, 0, 4, 0, 0, 0.35), ell(0.06, c, -0.03, 0.22, 0, 0.55, 2.2, 0.16, 0, 0, 0.35, 8), ell(0.03, 0xfff4dc, 0.04, 0.05, 0, 0.6, 1.4, 0.2, 0, 0, 0.35, 6)]])),
  zeichensplitter: () => [ell(0.11, 0x7fd0ff, 0, 0.17, 0, 0.8, 1.45, 0.8, 0, 0, 0, 6), ell(0.05, 0xc8f0ff, 0.1, 0.1, 0.03, 0.8, 1.4, 0.8, 0, 0, 0.5, 6), ball(0.02, 0xffffff, 0.03, 0.26, 0.07)],
  zauberstab: () => [cyl(0.012, 0.016, 0.4, 0x5a3c26, 0, 0.2, 0, 6, 0, 0, 0.3), ball(0.05, 0xffd23f, -0.06, 0.4, 0), cone(0.02, 0.06, 0xffd23f, -0.06, 0.47, 0, 5), ball(0.016, 0xffffff, 0.0, 0.46, 0.03), ball(0.012, 0xffffff, -0.12, 0.44, -0.02)],
  floh: () => [ell(0.07, 0x5a3424, 0, 0.08, 0, 1, 0.85, 1.3), ball(0.035, 0x4a2a1c, 0, 0.1, 0.09), box(0.2, 0.012, 0.012, 0x3a2014, 0, 0.04, 0.02), box(0.22, 0.012, 0.012, 0x3a2014, 0, 0.05, -0.04)],
  funkteil: () => [box(0.2, 0.12, 0.14, 0x6a7a8a, 0, 0.06, 0), cyl(0.035, 0.035, 0.02, 0xd84a4a, -0.04, 0.13, 0.03, 10), cyl(0.006, 0.006, 0.22, 0xb8c0c8, 0.07, 0.22, -0.03, 4), ball(0.016, 0xffd23f, 0.07, 0.34, -0.03), box(0.06, 0.04, 0.012, 0x9adcff, 0.04, 0.07, 0.072)],
  talersaat: () => [ell(0.2, 0x8a5a3a, 0, 0.03, 0, 1, 0.3, 1), cyl(0.012, 0.012, 0.16, 0x6ab83a, 0, 0.12, 0, 5), ell(0.06, 0x7cd96a, 0.05, 0.2, 0, 1.4, 0.3, 0.7), ell(0.06, 0x7cd96a, -0.05, 0.17, 0, 1.4, 0.3, 0.7), cyl(0.05, 0.05, 0.012, 0xffd23f, 0, 0.27, 0, 12, PI / 2)],
  talerbaum: () => [cyl(0.06, 0.08, 0.5, 0x8a5a3a, 0, 0.25, 0, 8), ell(0.36, 0x5ab04a, 0, 0.78, 0, 1, 0.85, 1), ell(0.22, 0x7cd96a, 0.12, 0.92, 0.1, 1, 0.8, 1),
    ...[[0.26, 0.6, 0.14], [-0.28, 0.66, 0.05], [0.02, 0.56, 0.32]].flatMap(([x, y, z]) => [ell(0.09, 0xe8c878, x, y, z, 1, 1.05, 1), cyl(0.03, 0.045, 0.04, 0xc9a85a, x, y + 0.1, z, 8), ball(0.022, 0xffd23f, x, y, z + 0.085)])],
  // Inselleben 34: Kopfschmuck (Ursprung = Unterkante, sitzt so auf dem Kopf der Nachbarn), Medizin, Leiter, Sprungstab
  strohhut: () => [cyl(0.34, 0.36, 0.03, 0xe8c878, 0, 0.02, 0, 16), cyl(0.16, 0.2, 0.16, 0xe8c878, 0, 0.11, 0, 14), cyl(0.205, 0.205, 0.04, 0xd85a6a, 0, 0.06, 0, 14)],
  bommelmuetze: () => [cyl(0.21, 0.22, 0.08, 0xfafafa, 0, 0.04, 0, 14), ball(0.2, 0xd84a5a, 0, 0.1, 0, 1, 1.1, 1), ball(0.07, 0xfafafa, 0, 0.34, 0)],
  blumenkranz: () => [torus(0.2, 0.03, 0x6ab84a, 0, 0.04, 0, PI / 2), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return ball(0.055, [0xff7aa8, 0xffd23f, 0xfafafa, 0xc9a8ff][i % 4], Math.cos(a) * 0.2, 0.07, Math.sin(a) * 0.2); })],
  zylinder: () => [cyl(0.3, 0.3, 0.025, 0x2a2a32, 0, 0.012, 0, 16), cyl(0.18, 0.17, 0.3, 0x2a2a32, 0, 0.17, 0, 14), cyl(0.185, 0.185, 0.05, 0xb83a4a, 0, 0.05, 0, 14)],
  schleife: () => [ball(0.05, 0xe85a8a, 0, 0.09, 0), ell(0.11, 0xff7aa8, 0.13, 0.11, 0, 1, 0.7, 0.4, 0, 0, 0.3), ell(0.11, 0xff7aa8, -0.13, 0.11, 0, 1, 0.7, 0.4, 0, 0, -0.3), ell(0.05, 0xff7aa8, 0.06, 0.0, 0, 0.6, 1.4, 0.4, 0, 0, 0.4), ell(0.05, 0xff7aa8, -0.06, 0.0, 0, 0.6, 1.4, 0.4, 0, 0, -0.4)],
  kochmuetze: () => [cyl(0.17, 0.17, 0.14, 0xfafafa, 0, 0.07, 0, 14), ball(0.2, 0xfafafa, 0, 0.24, 0, 1.1, 0.7, 1.1), ...[0, 1, 2, 3].map(i => ball(0.1, 0xf2f2f2, Math.cos(i * 1.57) * 0.12, 0.28, Math.sin(i * 1.57) * 0.12))],
  medizin: () => [cyl(0.1, 0.1, 0.2, 0xf4f4f0, 0, 0.1, 0, 12), cyl(0.06, 0.06, 0.06, 0xd84a4a, 0, 0.23, 0, 10), box(0.12, 0.03, 0.01, 0xd84a4a, 0, 0.11, 0.1), box(0.03, 0.12, 0.01, 0xd84a4a, 0, 0.11, 0.1)],
  leiter: () => [...[-1, 1].map(s => box(0.04, 0.7, 0.04, 0xc99260, s * 0.14, 0.35, 0)), ...[0.12, 0.27, 0.42, 0.57].map(y => box(0.28, 0.03, 0.03, 0xa87848, 0, y, 0))],
  sprungstab: () => [cyl(0.02, 0.02, 0.8, 0xe8d090, 0, 0.4, 0, 6, 0, 0, 0.5), cyl(0.026, 0.026, 0.12, 0xd84a4a, -0.12, 0.22, 0, 6, 0, 0, 0.5)],

  // Inselleben 33 „Meisterbeute“
  schwarzeperle: () => [ell(0.24, 0xc8d4e0, 0, 0.05, 0, 1.15, 0.25, 1), ell(0.22, 0xdce6f0, 0, 0.18, -0.12, 1.1, 0.22, 0.9, -1.0), ball(0.085, 0x2e2a40, 0, 0.125, 0.04), ball(0.025, 0xc8c8ff, 0.03, 0.165, 0.085)],
  diamant: () => [[cyl(0.2, 0.11, 0.1, 0x6cc4ff, 0, 0.26, 0, 8), cone(0.11, 0.2, 0x3f9be8, 0, 0.11, 0, 8, PI), cyl(0.12, 0.2, 0.07, 0x9adcff, 0, 0.345, 0, 8), cyl(0.1, 0.1, 0.01, 0xc8ecff, 0, 0.385, 0, 8), ball(0.03, 0xffffff, 0.06, 0.39, 0.06)], []],
  goldharz: () => [ell(0.18, 0xffc83a, 0, 0.19, 0, 1, 1.2, 1), ell(0.08, 0xfff0a0, -0.06, 0.27, 0.1, 1, 1, 0.5), ball(0.03, 0xffffff, 0.05, 0.31, 0.11), ell(0.035, 0xb8741a, 0.04, 0.12, 0.08, 1, 0.6, 1)],
  sonnenfrucht: () => [ell(0.2, 0xffb82a, 0, 0.2, 0, 1, 0.95, 1), ell(0.12, 0xffe07a, 0.06, 0.26, 0.1, 1, 0.8, 0.5), cyl(0.012, 0.012, 0.08, 0x7a4e2e, 0, 0.42, 0, 5), ell(0.07, 0x6ab83a, 0.07, 0.44, 0, 1.4, 0.3, 0.7, 0, 0, 0.4), ...[0, 1, 2, 3, 4].map(i => ball(0.022, 0xfff6c0, Math.cos(i * 1.26) * 0.13, 0.2 + Math.sin(i * 1.26) * 0.12, 0.16))],

  ...ITEMS_21, // Inselleben 21: Fundstücke und Metalldetektor (models-21.js)
  ...ITEMS_22, // Inselleben 22: Blüten von der Blüteninsel (models-22.js)
  ...ITEMS_23, // Inselleben 23: Mondperle, Phönixfeder, Sternenherz (models-23.js)
  ...ITEMS_24, // Inselleben 24: die 30 Entdeckungen (models-24.js)
  ...ITEMS_39, // Inselleben 39: Geschenkpapier, Wespe, Zierkugel, Perlmutt (models-39.js)
  ...ITEMS_41, // Inselleben 41: Ahornblatt, Schneeflocke, Seetang (models-41.js)
  // Inselleben 9: Fundstücke aus den Gebieten
  waldmoos: () => [ell(0.24, 0x5fa84a, 0, 0.08, 0, 1.2, 0.45, 1), ell(0.16, 0x7cc85a, 0.1, 0.13, 0.05, 1, 0.5, 1), ell(0.12, 0x4f9a3c, -0.12, 0.12, -0.04, 1, 0.55, 1), ...[0, 1, 2].map(i => cyl(0.008, 0.008, 0.1, 0xc8a06a, -0.06 + i * 0.07, 0.2, 0.06 - i * 0.04, 4)), ...[0, 1, 2].map(i => ball(0.018, 0xd86a3a, -0.06 + i * 0.07, 0.25, 0.06 - i * 0.04))],
  harzperle: () => [ell(0.17, 0xffa82a, 0, 0.17, 0, 1, 1.15, 1), ell(0.07, 0xffe08a, -0.06, 0.24, 0.1, 1, 1, 0.5), ell(0.03, 0x8a5a2a, 0.03, 0.12, 0.05, 1, 0.6, 1)],
  eulenfeder: () => [ell(0.11, 0xd8bc94, 0, 0.3, 0, 0.75, 2.4, 0.1, 0, 0, -0.45), ...[-0.16, -0.08, 0, 0.08, 0.16].map(t => ell(0.085, 0x9a7454, 0.435 * t, 0.3 + 0.9 * t, 0.006, 1, 0.18, 0.12, 0, 0, -0.45)), cyl(0.008, 0.012, 0.64, 0xf2e6d0, -0.01, 0.28, 0.014, 5, 0, 0, -0.45)], // Feder mit Querstreifen
  geweihstange: () => [cyl(0.035, 0.05, 0.6, 0xf2e2c0, 0, 0.06, 0, 6, 0, 0, PI / 2 - 0.2), cyl(0.025, 0.03, 0.24, 0xf2e2c0, 0.08, 0.15, 0, 5, 0, 0, -0.5), cyl(0.022, 0.028, 0.2, 0xf2e2c0, -0.12, 0.12, 0, 5, 0, 0, -0.7), ball(0.06, 0xd8c8a0, -0.29, 0.03, 0)],
  pusteblume: () => [cyl(0.012, 0.014, 0.5, 0x7cb850, 0, 0.25, 0, 5), ball(0.035, 0xd8e8b0, 0, 0.5, 0), ...Array.from({ length: 14 }, (_, i) => { const a = i / 14 * PI * 2, b = (i % 3) * 0.5 - 0.4; return cyl(0.004, 0.004, 0.13, 0xffffff, Math.cos(a) * Math.cos(b) * 0.07, 0.5 + Math.sin(b) * 0.07, Math.sin(a) * Math.cos(b) * 0.07, 3, Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); }), ball(0.14, 0xffffff, 0, 0.52, 0, 1, 1, 1, 10)],
  gluecksklee: () => [cyl(0.012, 0.014, 0.28, 0x5aa84a, 0, 0.14, 0, 5), ...[0, 1, 2, 3].flatMap(i => { const a = i / 4 * PI * 2 + 0.4; return [ell(0.07, 0x4fb84a, Math.cos(a) * 0.08 - 0.03, 0.29, Math.sin(a) * 0.08, 1, 0.25, 0.8, 0, -a, 0), ell(0.07, 0x4fb84a, Math.cos(a) * 0.08 + 0.03, 0.29, Math.sin(a) * 0.08 + 0.03, 1, 0.25, 0.8, 0, -a, 0)]; }), ball(0.02, 0xffe066, 0, 0.3, 0)],
  morgentau: () => [ell(0.14, 0x8fd4ff, 0, 0.13, 0, 1, 0.95, 1), cone(0.08, 0.16, 0x8fd4ff, 0, 0.3, 0, 12), ell(0.04, 0xffffff, -0.05, 0.19, 0.08, 1, 1.3, 0.6), ell(0.22, 0x8fd068, 0.05, 0.01, 0, 1.3, 0.08, 0.7, 0, 0.4)],
  goldstaub: () => [cyl(0.12, 0.1, 0.22, 0xe8f6ff, 0, 0.11, 0, 12), cyl(0.07, 0.07, 0.05, 0xc8905a, 0, 0.25, 0, 10), ...Array.from({ length: 9 }, (_, i) => ball(0.022, 0xffd23f, Math.cos(i * 2.4) * 0.06, 0.06 + i * 0.016, Math.sin(i * 2.4) * 0.06)), ...[0, 1, 2].map(i => ball(0.02, 0xffe98a, 0.16 + i * 0.03, 0.3 + i * 0.05, 0.02))],
  leuchtmoos: () => [ell(0.22, 0x4fd0a0, 0, 0.07, 0, 1.2, 0.4, 1), ell(0.14, 0x7affd0, 0.08, 0.12, 0.05, 1, 0.5, 1), ...Array.from({ length: 6 }, (_, i) => ball(0.025, 0xc8fff0, Math.cos(i) * 0.15, 0.15, Math.sin(i) * 0.12))],
  tropfstein: () => [cone(0.12, 0.42, 0xb8aec8, 0, 0.21, 0, 8), cone(0.07, 0.24, 0xc8bed8, 0.12, 0.12, 0.05, 7, 0, 0, -0.3), ell(0.16, 0x9a90aa, 0, 0.03, 0, 1.2, 0.25, 1)],
  geode: () => [ell(0.2, 0x8a7a6a, 0, 0.18, 0, 1.1, 0.9, 1), ell(0.15, 0x6a5a8a, 0.08, 0.2, 0.12, 0.8, 0.8, 0.4), ...[0, 1, 2, 3].map(i => cone(0.03, 0.08, 0xc9a8ff, 0.08 + Math.cos(i * 1.6) * 0.06, 0.2 + Math.sin(i * 1.6) * 0.06, 0.17, 4, PI / 2))],
  kristallblume: () => [cyl(0.014, 0.016, 0.3, 0x8fd4c8, 0, 0.15, 0, 5), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * PI * 2; return cone(0.05, 0.2, i % 2 ? 0xc9e8ff : 0xe8c8ff, Math.cos(a) * 0.08, 0.36, Math.sin(a) * 0.08, 5, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1); }), ball(0.045, 0xffffff, 0, 0.35, 0)],
  ehering: () => [torus(0.16, 0.045, 0xffd23f, 0, 0.18, 0, 0.3), ball(0.06, 0xd8f0ff, 0, 0.36, 0.05, 1, 1.1, 1, 8), torus(0.13, 0.035, 0xe8e8f0, 0.12, 0.13, 0.05, -0.4, 0.5)],
  traumstern: () => [cone(0.2, 0.2, 0xfff2a0, 0, 0.32, 0, 4), cone(0.2, 0.2, 0xfff2a0, 0, 0.12, 0, 4, PI), ball(0.06, 0xffffff, 0.06, 0.26, 0.1), ell(0.05, 0xc9b8ff, -0.2, 0.08, 0.1, 1, 1, 1), ell(0.04, 0xffc8e0, 0.2, 0.36, -0.1, 1, 1, 1)],
  // Meer & Strand
  einsiedlerkrebs: () => [ball(0.15, 0xf2dcc0, -0.07, 0.17, 0, 1, 0.95, 1, 14), ell(0.1, 0xe8cca8, -0.15, 0.29, 0, 1, 0.9, 1), cone(0.06, 0.12, 0xd8b890, -0.21, 0.39, 0, 10, 0, 0, 0.5),
    torus(0.1, 0.018, 0xd8b890, -0.07, 0.17, 0.1, 0, 0, 0, PI * 1.5), ball(0.05, 0xfff2e0, 0.05, 0.16, 0, 1, 1, 1), ell(0.08, 0xf07a4a, 0.12, 0.09, 0, 1.2, 0.8, 1),
    ...[-1, 1].flatMap(sz => [ell(0.055, 0xe85a3a, 0.22, 0.08, sz * 0.08, 1.3, 0.8, 0.8), ...[0, 1].map(i => cyl(0.012, 0.01, 0.12, 0xf07a4a, 0.06 + i * 0.06, 0.04, sz * 0.1, 5, sz * 0.9, 0, 0)), cyl(0.01, 0.01, 0.09, 0xf07a4a, 0.16, 0.17, sz * 0.035, 5), ...eye(0.17, 0.22, sz * 0.035, 0.02)])],
  strandkrabbe: () => crab(0xb8683a, 0xd8804a), // rotbraun – oliv sah im Icon aus wie ein Käfer
  napfschnecke: () => [cone(0.2, 0.14, 0xc8b89a, 0, 0.09, 0, 18), ...[0.04, 0.08].map((y, i) => torus(0.16 - i * 0.05, 0.012, 0xa89878, 0, y, 0, PI / 2)), ball(0.025, 0xe8dcc8, 0, 0.16, 0), ell(0.18, 0xd8c8a8, 0, 0.02, 0, 1.05, 0.12, 1.05)],
  seepocke: () => [ell(0.24, 0x8a8e98, 0, 0.08, 0, 1.2, 0.45, 1), ...[[0, 0.2, 0, 0.07], [0.13, 0.17, 0.06, 0.05], [-0.12, 0.16, 0.05, 0.055], [0.06, 0.15, -0.12, 0.05], [-0.07, 0.15, -0.1, 0.045]].flatMap(([x, y, z, r]) => [cyl(r * 0.6, r, r * 1.2, 0xeae4d6, x, y, z, 10), cyl(r * 0.35, r * 0.35, 0.01, 0x5a4a4a, x, y + r * 0.6, z, 8)])],
  schlangenstern: () => [ball(0.07, 0x9a6ab8, 0, 0.05, 0, 1, 0.45, 1), ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2; return Array.from({ length: 7 }, (_, k) => { const t = (k + 1) * 0.05, b = a + Math.sin(k * 0.7 + i) * 0.35 * (k / 7); return ball(0.024 - k * 0.002, k % 2 ? 0xb88ad8 : 0x9a6ab8, Math.cos(b) * (0.05 + t), 0.035, Math.sin(b) * (0.05 + t), 1, 0.6, 1); }); }).flat()],
  glasgarnele: () => [...Array.from({ length: 6 }, (_, i) => ell(0.065 - i * 0.005, i % 2 ? 0xd8f0f4 : 0xc8e8f0, 0.2 - i * 0.08, 0.18 + Math.sin(i * 0.6) * 0.08, 0, 0.9, 0.9, 0.8)), ...[0, 1, 2, 3].map(i => ball(0.012, 0xffa060, 0.16 - i * 0.08, 0.2 + Math.sin(i * 0.6) * 0.08, 0)),
    fin([[-0.24, 0.3], [-0.36, 0.42], [-0.34, 0.24]], 0xa8d8e8, 0, 0.03), cyl(0.005, 0.005, 0.35, 0xa8d8e8, 0.36, 0.3, 0.03, 4, 0, 0, -1.0), ...eye(0.26, 0.24, 0.04, 0.02)],
  // Insekten & Frösche
  feuerfalter: () => butterfly(0xff5a1a, 0xffb03a, 0xffe066, 1.05),
  glutkaefer: () => beetle(0xc8301a, 0x2a1a12, [[-0.06, 0.08], [0.06, -0.08], [-0.1, -0.06], [0.05, 0.09]]),
  laubfrosch: () => frog(0x5ad84a, 0xf2f8d0),
  moorfrosch: () => frog(0x7a92d0, 0xe8eef6, 0x5a6a9a),
  goldfrosch: () => frog(0xffc83a, 0xfff2c0, 0xffe58a),
  azurjungfer: () => dragonfly(0x2a8aff, 0xe8f4ff, 0x1a3a8a),
  mosaikjungfer: () => dragonfly(0x3aa05a, 0xeef8f0, 0x2a6a3a),
  feuerlibelle: () => dragonfly(0xe8302a, 0xfff0e8, 0xa01a1a),
  // Material & Fundstücke
  bambus: () => [...[[-0.06, 0.55, 0.05], [0.05, 0.62, -0.1], [0.0, 0.48, 0.1]].flatMap(([x, h, r]) => [cyl(0.032, 0.035, h, 0x8ac84a, x, h / 2, 0, 10, 0, 0, r), ...[0.15, 0.32, 0.48].filter(y => y < h).map(y => torus(0.035, 0.008, 0x6aa83a, x - Math.sin(r) * y, y, Math.sin(0) * 0, PI / 2, 0, r))]),
    ell(0.06, 0x6ab83a, 0.1, 0.5, 0, 1.6, 0.25, 0.6, 0, 0, -0.5), ell(0.06, 0x5aa83a, -0.12, 0.42, 0.04, 1.6, 0.25, 0.6, 0, 0, 0.5)],
  bambussprosse: () => [cone(0.11, 0.34, 0xd8c070, 0, 0.17, 0, 12), cone(0.08, 0.26, 0xc0b060, 0.01, 0.24, 0.02, 10, 0, 0, -0.1), cone(0.05, 0.16, 0x9ac85a, 0.02, 0.38, 0, 8, 0, 0, -0.15), ell(0.12, 0x8a6a4a, 0, 0.02, 0, 1, 0.2, 1)],
  obsidian: () => [[...[[0, 0.34, 0, 0, 0.07], [0.12, 0.22, 0.05, -0.45, 0.055], [-0.11, 0.2, -0.03, 0.5, 0.05]].flatMap(([x, h, z, r, w]) => [cyl(w, w * 1.1, h * 1.6, 0x2a2236, x, h * 0.8, z, 5, 0, 0, r), cone(w, h * 0.6, 0x4a3a62, x - Math.sin(r) * h * 1.9, h * 1.9, z, 5, 0, 0, r)]), ell(0.16, 0x3a3046, 0, 0.04, 0, 1.2, 0.3, 1)], []],
  schwefel: () => [ell(0.2, 0xb8a888, 0, 0.03, 0, 1, 0.25, 0.9), ...[[0, 0.3, 0, 0, 0.07], [0.12, 0.2, 0.05, -0.45, 0.055], [-0.11, 0.18, -0.03, 0.5, 0.05]].flatMap(([x, h, z, r, w]) => [
    cyl(w, w * 1.1, h, 0xf2d23a, x - Math.sin(r) * h / 2, Math.cos(r) * h / 2, z, 6, 0, 0, r), cone(w, h * 0.4, 0xffe66a, x - Math.sin(r) * h * 1.2, Math.cos(r) * h * 1.2, z, 6, 0, 0, r)])],
  lavastein: () => [[ell(0.2, 0x4a3a38, 0, 0.16, 0, 1.15, 0.8, 1, 0.3, 0.5, 0, 7), ell(0.12, 0x5a4642, 0.1, 0.22, 0.06, 1, 0.8, 1, 0, 0.3, 0, 6)], [box(0.16, 0.012, 0.014, 0xff7a2a, -0.02, 0.24, 0.17, 0.3), box(0.1, 0.012, 0.014, 0xffa040, 0.06, 0.18, 0.19, -0.5), box(0.08, 0.012, 0.014, 0xff5a1a, -0.1, 0.14, 0.18, 0.9)]],
  kompost: () => [ell(0.2, 0x8a6a3a, 0, 0.2, 0, 1, 1.1, 0.8), cyl(0.08, 0.12, 0.08, 0x8a6a3a, 0, 0.42, 0, 10), torus(0.09, 0.016, 0xd8a86a, 0, 0.4, 0, PI / 2), ball(0.09, 0x4a3424, 0, 0.48, 0, 1, 0.5, 1), ell(0.05, 0x6ab83a, 0.04, 0.53, 0, 1.5, 0.3, 0.8, 0, 0, -0.5), box(0.16, 0.12, 0.01, 0xf2e2c0, 0, 0.22, 0.165)],
  regenwurm: () => [...Array.from({ length: 9 }, (_, i) => ball(0.045, i % 2 ? 0xe89a9a : 0xf0aaa8, -0.32 + i * 0.075, 0.05 + Math.max(0, Math.sin(i * 0.8)) * 0.08, Math.sin(i * 0.9) * 0.05)), ...eye(0.3, 0.12, 0.03, 0.016), ...eye(0.3, 0.12, -0.03, 0.016)],
  duenger: () => [ball(0.15, 0x6ad04a, 0, 0.15, 0), cyl(0.05, 0.06, 0.14, GLASS, 0, 0.32, 0, 10), cyl(0.04, 0.045, 0.06, 0xb8864a, 0, 0.41, 0, 8), torus(0.11, 0.014, 0x3a8a2a, 0, 0.22, 0, PI / 2), box(0.12, 0.08, 0.01, LABEL, 0, 0.13, 0.145), ball(0.03, 0xffd23f, 0, 0.14, 0.15, 1, 1, 0.4)],
  wolle: () => [ball(0.17, 0xff8fb0, 0, 0.17, 0, 1, 1, 1, 14), ...[0, 0.7, 1.4, 2.1].map((r, i) => torus(0.17, 0.014, i % 2 ? 0xff7aa0 : 0xffa8c4, 0, 0.17, 0, r, 0.5 * i, 0.3)), ...[-1, 1].map(s => cyl(0.008, 0.008, 0.5, 0xe8d0a0, s * 0.06, 0.3, 0.05, 6, 0, 0, s * 0.6)), ...[-1, 1].map(s => ball(0.02, 0xffd23f, s * 0.2, 0.48, 0.05))],
  feder: () => [ell(0.2, 0xf2f6ff, 0, 0.24, 0, 0.35, 1, 0.08, 0, 0, -0.35), ell(0.08, 0x8fd4ff, 0.06, 0.36, 0, 0.45, 1, 0.1, 0, 0, -0.35), cyl(0.008, 0.006, 0.48, 0xe8e0d0, 0.0, 0.22, 0.01, 5, 0, 0, -0.35)],
  schilf: () => [...[-0.05, 0, 0.05, -0.02, 0.03].map((x, i) => cyl(0.009, 0.01, 0.6 + i * 0.03, 0xb8a860, x, 0.34, (i % 2 - 0.5) * 0.05, 5, 0, 0, x * 1.5)), ...[-0.05, 0.03, 0.0].map((x, i) => ell(0.03, 0x7a4a2a, x * 1.6, 0.62 + i * 0.04, 0, 1, 2.8, 1)), torus(0.05, 0.012, 0xd8a86a, 0, 0.18, 0, PI / 2), ell(0.04, 0x8ab04a, 0.08, 0.4, 0, 0.4, 3, 0.3, 0, 0, -0.3)],
  blitzstein: () => [[ell(0.18, 0x9aa0b0, 0, 0.15, 0, 1.2, 0.85, 1, 0.2, 0.4, 0, 8), ell(0.1, 0xb4bac8, 0.08, 0.22, 0.06, 1, 0.8, 1, 0, 0, 0, 7)], [box(0.03, 0.12, 0.015, 0xffe040, -0.02, 0.2, 0.16, 0, 0, 0.5), box(0.03, 0.1, 0.015, 0xffe040, 0.02, 0.12, 0.17, 0, 0, -0.5), box(0.03, 0.08, 0.015, 0xffe040, -0.01, 0.05, 0.17, 0, 0, 0.5)]],
  irrlicht: () => [[], [ball(0.12, 0xd8f4ff, 0, 0.32, 0, 1, 1, 1, 14), ball(0.07, 0xb8e8ff, -0.13, 0.24, 0.02), ball(0.045, 0x9adcff, -0.22, 0.18, 0.04), ball(0.025, 0x8ad0ff, -0.28, 0.13, 0.05), ...[[0.14, 0.42], [0.1, 0.18], [-0.05, 0.48]].map(([x, y]) => ball(0.018, 0xffffff, x, y, 0.04))]],
  seerose: () => [cyl(0.26, 0.26, 0.02, 0x4aa04a, 0, 0.01, 0, 20, 0, 0, 0), box(0.12, 0.024, 0.06, 0x8ad0e8, 0.2, 0.012, 0, 0.3), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return ell(0.07, i % 2 ? 0xffb0d0 : 0xff8fc0, Math.cos(a) * 0.07, 0.07, Math.sin(a) * 0.07, 1, 0.45, 0.6, 0, -a, 0.6); }),
    ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * PI * 2 + 0.3; return ell(0.05, 0xffc8dc, Math.cos(a) * 0.035, 0.1, Math.sin(a) * 0.035, 1, 0.6, 0.6, 0, -a, 1.0); }), ball(0.035, 0xffd23f, 0, 0.11, 0)],
  papierlaterne: () => [[cyl(0.1, 0.1, 0.04, 0x3a2a2a, 0, 0.5, 0, 12), cyl(0.1, 0.1, 0.04, 0x3a2a2a, 0, 0.12, 0, 12), torus(0.05, 0.01, 0x3a2a2a, 0, 0.56, 0, 0, 0, 0), ...[0, 1, 2].map(i => cyl(0.008, 0.008, 0.08, 0xffc83a, -0.02 + i * 0.02, 0.06, 0, 4)), cyl(0.02, 0.02, 0.03, 0xffc83a, 0, 0.1, 0, 6)],
    [ell(0.18, 0xff5a4a, 0, 0.31, 0, 1, 1.1, 1, 0, 0, 0, 16), ...[0.22, 0.31, 0.4].map(y => torus(0.17 - Math.abs(y - 0.31) * 0.6, 0.006, 0xffb070, 0, y, 0, PI / 2))]],
  partydeko: () => [box(0.36, 0.2, 0.26, 0xffd0e0, 0, 0.1, 0), box(0.38, 0.04, 0.28, 0xff8fab, 0, 0.21, 0), cyl(0.006, 0.006, 0.5, 0xffffff, 0, 0.34, 0.1, 4, 0, 0, PI / 2 - 0.25),
    ...[0, 1, 2, 3, 4].map(i => cone(0.04, 0.08, [0xff6b8a, 0xffd23f, 0x6cb4ff, 0x8ad45a, 0xc9a8ff][i], -0.2 + i * 0.1, 0.27 + i * 0.025, 0.1, 3, 0, 0, PI)), ...[[-0.12, 0xff6b8a], [0.1, 0x6cb4ff]].flatMap(([x, c]) => [ell(0.08, c, x, 0.55, -0.04, 1, 1.15, 1), cyl(0.004, 0.004, 0.28, 0xffffff, x, 0.33, -0.04, 4)])],
  // Werkzeuge & Fahrzeuge
  fernglas: () => [...[-0.075, 0.075].flatMap(z => [cyl(0.06, 0.07, 0.26, 0x3a3a44, 0, 0.12, z, 14, 0, 0, PI / 2), cyl(0.05, 0.05, 0.01, 0x8fd4ff, 0.135, 0.12, z, 14, 0, 0, PI / 2), cyl(0.045, 0.045, 0.06, 0x2a2a32, -0.15, 0.12, z, 12, 0, 0, PI / 2)]),
    box(0.1, 0.04, 0.12, 0x5a5a66, 0, 0.17, 0), cyl(0.02, 0.02, 0.06, 0x8a8e98, 0, 0.2, 0, 8), torus(0.16, 0.008, 0x8a5a36, 0, 0.12, 0, PI / 2, 0, 0, PI)],
  schlitten: () => [box(0.62, 0.04, 0.32, 0xd8402a, 0, 0.2, 0), ...[-0.2, 0, 0.2].map(x => box(0.04, 0.045, 0.34, 0xb8301a, x, 0.225, 0)), ...[-1, 1].flatMap(s => [box(0.66, 0.025, 0.025, 0x8a8e98, -0.02, 0.03, s * 0.14), torus(0.08, 0.013, 0x8a8e98, 0.31, 0.11, s * 0.14, 0, 0, -PI / 2, PI), ...[-0.18, 0.18].map(x => box(0.025, 0.16, 0.025, 0x8a8e98, x, 0.11, s * 0.14))]),
    cyl(0.006, 0.006, 0.3, 0xf2e2c0, 0.38, 0.24, 0, 4, PI / 2, 0, 0)],
  kanu: () => [ell(1, 0xd8743a, 0, 0.1, 0, 0.62, 0.12, 0.17), ell(1, 0x7a4a2a, 0, 0.14, 0, 0.55, 0.04, 0.13), ell(1, 0xe8945a, 0, 0.13, 0, 0.63, 0.03, 0.175), box(0.06, 0.03, 0.28, 0xb8864a, 0.12, 0.16, 0),
    cyl(0.012, 0.012, 0.7, 0xb8864a, -0.05, 0.24, 0.05, 6, 0, 0.4, PI / 2 - 0.1), ell(0.08, 0xe8c070, 0.28, 0.27, 0.14, 1.5, 0.15, 0.6, 0, 0.4)],
  tandem: () => [...[-0.44, 0.44].flatMap(x => [torus(0.17, 0.024, 0x3a3a44, x, 0.19, 0), cyl(0.03, 0.03, 0.04, 0x8a8e98, x, 0.19, 0, 8, PI / 2)]), cyl(0.02, 0.02, 0.86, 0x6cb4ff, 0, 0.36, 0, 6, 0, 0, PI / 2),
    ...[-0.18, 0.18].flatMap(x => [cyl(0.02, 0.02, 0.32, 0x6cb4ff, x, 0.3, 0, 6, 0, 0, 0.25), box(0.14, 0.04, 0.09, 0x4a3a3a, x - 0.05, 0.47, 0)]), cyl(0.015, 0.015, 0.22, 0x8a8e98, 0.38, 0.5, 0, 6, PI / 2), cyl(0.015, 0.015, 0.16, 0x8a8e98, 0.05, 0.46, 0, 6, PI / 2), box(0.08, 0.06, 0.12, 0xf2d27a, 0.46, 0.42, 0)],
  farbpinsel: () => [cyl(0.022, 0.028, 0.42, 0xd8a86a, -0.08, 0.28, 0, 8, 0, 0, 0.55), cyl(0.03, 0.03, 0.08, 0xc0c8d4, 0.07, 0.17, 0, 10, 0, 0, 0.55), cone(0.035, 0.12, 0xff6b8a, 0.13, 0.12, 0, 10, 0, 0, 0.55 + PI),
    ...[[0xffd23f, -0.14], [0x6cb4ff, 0.0], [0x8ad45a, 0.14]].map(([c, z]) => ell(0.05, c, 0.2, 0.02, z, 1, 0.25, 1)), ball(0.03, 0xff6b8a, 0.24, 0.03, 0.08, 1, 0.3, 1)],
  veredelmesser: () => [ell(0.05, 0x8a5a36, -0.12, 0.08, 0, 2.6, 0.7, 0.8), ...[-0.2, -0.04].map(x => ball(0.012, 0xc0c8d4, x, 0.1, 0.035)), ell(0.05, 0xd8e0ea, 0.16, 0.09, 0, 2.6, 0.55, 0.15, 0, 0, 0.12), box(0.3, 0.01, 0.012, 0xb8c0cc, 0.15, 0.065, 0),
    cyl(0.01, 0.014, 0.26, 0x8a6a3a, 0.02, 0.18, -0.12, 5, 0, 0, PI / 2 + 0.3), ell(0.04, 0x6ab83a, 0.15, 0.24, -0.12, 1.5, 0.3, 0.7, 0, 0, -0.3)],
  // Essen & Trinken
  erdbeermarmelade: () => jar(0xd8283c, 0xff8fab, [ball(0.025, 0xe8302a, 0, 0.13, 0.136, 1, 1.15, 0.5), ell(0.02, 0x6ab83a, 0, 0.16, 0.138, 1.4, 0.5, 0.4)]),
  apfelmus: () => jar(0xf2dc9a, 0xe8302a, [ball(0.026, 0xe8302a, 0, 0.13, 0.136, 1, 1, 0.5), cyl(0.004, 0.004, 0.02, 0x6a4a2a, 0, 0.16, 0.138, 4)]),
  kirschkompott: () => jar(0x9a1028, 0xffffff, [ball(0.02, 0xd8102c, -0.02, 0.12, 0.136, 1, 1, 0.5), ball(0.02, 0xd8102c, 0.02, 0.12, 0.136, 1, 1, 0.5), cyl(0.003, 0.003, 0.05, 0x4a7a2a, 0, 0.15, 0.138, 4)]),
  moehrenglas: () => jar(0xffa040, 0x6ab83a, [cone(0.014, 0.06, 0xff8a2a, 0, 0.12, 0.136, 6, 0, 0, PI), ell(0.012, 0x6ab83a, 0, 0.16, 0.138, 1, 1.6, 0.5)]),
  traubensaft: () => [cyl(0.1, 0.11, 0.34, 0x7a2a8a, 0, 0.17, 0, 16), cyl(0.04, 0.09, 0.1, 0x7a2a8a, 0, 0.39, 0, 14), cyl(0.04, 0.04, 0.08, GLASS, 0, 0.47, 0, 10), cyl(0.035, 0.035, 0.05, 0xb8864a, 0, 0.53, 0, 8),
    box(0.14, 0.12, 0.012, LABEL, 0, 0.17, 0.104), ...[[0, 0.19], [-0.018, 0.17], [0.018, 0.17], [0, 0.15]].map(([x, y]) => ball(0.014, 0x7a3a9a, x, y, 0.112, 1, 1, 0.5))],
  popcorn: () => [cyl(0.17, 0.12, 0.3, 0xffffff, 0, 0.15, 0, 16), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return box(0.05, 0.3, 0.012, 0xe8303a, Math.sin(a) * 0.145, 0.15, Math.cos(a) * 0.145, a, 0, 0); }),
    ...Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = 0.04 + (i % 4) * 0.035; return ball(0.045, i % 3 ? 0xfff6d6 : 0xffe9a0, Math.cos(a) * r, 0.32 + (i % 5) * 0.02, Math.sin(a) * r); })],
  kakao: () => cup(0x8a5030, 0xff9ab0, [box(0.04, 0.03, 0.04, 0xffffff, 0.03, 0.225, 0.02, 0.4), box(0.035, 0.03, 0.035, 0xffd8e4, -0.04, 0.225, -0.02, 0.9)]),
  milchkaffee: () => cup(0xd8b080, 0x6cb4ff, [ell(0.05, 0xfff8ee, 0, 0.222, 0.01, 1, 0.12, 0.9)]),
  kraeutertee: () => cup(0xc8d070, 0xffffff, [cyl(0.003, 0.003, 0.16, 0xffffff, 0.08, 0.28, 0.04, 4, 0, 0, -0.3), box(0.04, 0.05, 0.006, 0x8ad45a, 0.13, 0.33, 0.05), ell(0.04, 0x6ab83a, -0.12, 0.03, 0.1, 1.5, 0.3, 0.8, 0, 0.5)]),
  gruener_tee: () => [cyl(0.18, 0.16, 0.02, 0xd8c8a0, 0, 0.01, 0, 18), cyl(0.1, 0.085, 0.16, 0x6a9a6a, 0, 0.1, 0, 16), cyl(0.095, 0.095, 0.01, 0x9ad070, 0, 0.175, 0, 16), torus(0.1, 0.01, 0x5a8a5a, 0, 0.18, 0, PI / 2), ell(0.035, 0x5aa83a, 0.13, 0.03, 0.08, 1.5, 0.3, 0.7, 0, 0.6)],
  inselmelange: () => [cyl(0.1, 0.085, 0.3, 0x8a5030, 0, 0.15, 0, 16), cyl(0.102, 0.1, 0.1, 0xf2e2c8, 0, 0.26, 0, 16), ball(0.09, 0xfffaf2, 0, 0.32, 0, 1, 0.6, 1), ball(0.02, 0xd8102c, 0, 0.37, 0), cyl(0.008, 0.008, 0.3, 0xc8864a, 0.04, 0.36, 0, 5, 0, 0, -0.25), ell(0.05, 0x6ab83a, -0.07, 0.36, 0, 1, 0.35, 0.7)],
  beerenschorle: () => [cyl(0.11, 0.09, 0.32, GLASS, 0, 0.16, 0, 16), cyl(0.1, 0.085, 0.24, 0xff6a8a, 0, 0.13, 0, 16), ...[[0.03, 0.2], [-0.04, 0.14], [0.02, 0.08]].map(([x, y]) => ball(0.015, 0xffffff, x, y, 0.09)), cyl(0.012, 0.012, 0.3, 0x6cb4ff, 0.04, 0.3, 0, 6, 0, 0, -0.25), ball(0.035, 0x4a5aff, -0.08, 0.32, 0.03), ball(0.03, 0xe8304a, -0.03, 0.33, 0.07)],
  sprossenpfanne: () => [cyl(0.26, 0.22, 0.08, 0x4a4a52, 0, 0.06, 0, 18), cyl(0.03, 0.03, 0.3, 0x8a5a36, 0.4, 0.08, 0, 6, 0, 0, PI / 2), cyl(0.23, 0.23, 0.01, 0xf2e0a0, 0, 0.1, 0, 18),
    ...Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = 0.05 + (i % 4) * 0.04; return cone(0.022, 0.08, i % 3 ? 0x9ad05a : 0xe8f0c0, Math.cos(a) * r, 0.13, Math.sin(a) * r, 6); }), ...[[0.1, 0.06, 0xff8a3a], [-0.1, -0.05, 0xe8303a]].map(([x, z, c]) => ball(0.03, c, x, 0.115, z, 1, 0.6, 1))],
  zuckerwatte: () => [cyl(0.012, 0.012, 0.42, 0xf6ecd8, 0, 0.21, 0, 6), ...[[0, 0.5, 0, 0.14], [0.08, 0.45, 0.04, 0.1], [-0.08, 0.46, -0.02, 0.11], [0.02, 0.58, -0.03, 0.1], [-0.04, 0.56, 0.06, 0.09]].map(([x, y, z, r], i) => ball(r, i % 2 ? 0xffc8e4 : 0xffb0d8, x, y, z, 1, 1, 1, 12))],
  kandisapfel: () => [cyl(0.012, 0.012, 0.32, 0xd8b088, 0, 0.42, 0, 6), ell(0.15, 0xd8202c, 0, 0.17, 0, 1, 0.9, 1), ell(0.13, 0xe8303c, 0, 0.06, 0, 1.15, 0.3, 1.15), ball(0.04, 0xffffff, -0.06, 0.24, 0.09, 1, 0.7, 0.6), ell(0.04, 0xb8101c, 0.08, 0.05, 0.1, 0.6, 1.2, 0.6)],
  lutscher: () => [cyl(0.008, 0.008, 0.34, 0xffffff, 0, 0.17, 0, 6), cyl(0.15, 0.15, 0.04, 0xff6ab0, 0, 0.46, 0, 22, PI / 2), ...[[0.12, 0xffffff], [0.085, 0x8fd4ff], [0.05, 0xffe066], [0.02, 0xffffff]].map(([R, c]) => torus(R, 0.012, c, 0, 0.46, 0.022, 0, 0, 0))],
  // Honig
  rosenhonig: () => honeyPot(0xff9ab0, 0xff5a8a), bluetenhonig: () => honeyPot(0xffc84a, 0xff8fab), sonnenhonig: () => honeyPot(0xffa820, 0xffd23f),
  bernsteinhonig: () => honeyPot(0xd8801a, 0x8a4a1a), lavendelhonig: () => honeyPot(0xd0b4f4, 0x8a5ad8), himmelshonig: () => honeyPot(0xa8d8ff, 0x4a8ad8), kleehonig: () => honeyPot(0xece07a, 0x6ab83a),
  // Riesengemüse & neue Obstsorten
  riesenkuerbis: () => [ball(0.3, 0xff9a2a, 0, 0.28, 0, 1.25, 0.85, 1.25, 14), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return ell(0.24, i % 2 ? 0xf08a1a : 0xffa63a, Math.cos(a) * 0.2, 0.28, Math.sin(a) * 0.2, 0.75, 1.05, 0.75, 0, -a); }),
    cyl(0.04, 0.06, 0.16, 0x6a8a3a, 0, 0.6, 0, 8, 0, 0, 0.25), ell(0.12, 0x5aa83a, -0.1, 0.56, 0.08, 1.4, 0.25, 1, 0, 0.6)],
  riesenmelone: () => [ell(0.36, 0x4a9a3a, 0, 0.3, 0, 1.3, 0.82, 1), ...Array.from({ length: 7 }, (_, i) => ell(0.362, 0x2f7a2a, 0, 0.3, 0, 1.3, 0.83, 0.16, (i - 3) * 0.42)), cyl(0.02, 0.03, 0.08, 0x6a8a3a, 0.46, 0.34, 0, 6, 0, 0, -PI / 2)],
  riesenkartoffel: () => [ell(0.3, 0xc8955a, 0, 0.22, 0, 1.3, 0.72, 0.95), ell(0.18, 0xd0a066, 0.24, 0.26, 0.06, 1, 0.8, 1), ell(0.16, 0xc08a50, -0.26, 0.2, -0.05, 1, 0.8, 1), ...[[0.1, 0.42, 0.12], [-0.12, 0.38, 0.16], [0.28, 0.36, -0.06], [-0.2, 0.3, -0.2]].map(([x, y, z]) => ball(0.02, 0x8a5a30, x, y, z, 1, 0.5, 1))],
  birnapfel: () => hybrid(0x9ad04a, 0xe8483a, true),
  kirschpfirsich: () => [ball(0.13, 0xff8a8a, -0.1, 0.13, 0), ball(0.13, 0xff9a90, 0.1, 0.13, 0.02), ell(0.08, 0xffc0a0, -0.06, 0.16, 0.08, 1, 0.8, 0.5), ell(0.08, 0xffc0a0, 0.14, 0.16, 0.1, 1, 0.8, 0.5),
    cyl(0.008, 0.008, 0.26, 0x6a8a3a, -0.05, 0.36, 0, 5, 0, 0, 0.4), cyl(0.008, 0.008, 0.26, 0x6a8a3a, 0.05, 0.36, 0, 5, 0, 0, -0.4), ell(0.06, 0x6ab83a, 0.02, 0.48, 0, 1.6, 0.3, 0.8)],
  sonnenpfirsich: () => hybrid(0xffc040, 0xff8a3a, false),
  rubinapfel: () => hybrid(0xb0102c, 0xe8203a, false, 0x4aa04a),
  goldbirne: () => hybrid(0xffd040, 0xffe890, true),
};

// ---------- Samentüten ----------
const SEED_COL = { gurke: 0x3f8f3a, paprika: 0xe8402a, aubergine: 0x5a2a7a, radieschen: 0xe8384a, gaensebluemchen: 0xffffff, ringelblume: 0xff9a2a, vergissmeinnicht: 0x6fa8ff, narzisse: 0xffe14a, nelke: 0xff7fa8, margerite: 0xfffbea, krokus: 0xb07bff, dahlie: 0xe0408a, schneegloeckchen: 0xf0f4ff, christrose: 0xf8e2ec, salatkopf: 0x8fd06a, erdbeere: 0xe8283c, mais: 0xffc830, brokkoli: 0x4a9e3c, traube: 0x8a4ab0, melone: 0x5aa84a, lavendel: 0xa98bff, pfingstrose: 0xff9ac4, glockenblume: 0x6f8cff, orchidee: 0xf2a0ff, tulpe: 0xff6b8a, kosmee: 0xff9ad8, stiefmuetterchen: 0x9b7be0, rose: 0xe8304a, hyazinthe: 0x7a8aff, sonnenblume: 0xffd23f, lilie: 0xfff0f6, mohn: 0xff4a2a, kornblume: 0x4a7aff, weizen: 0xf0c860, karotte: 0xff8a2a, kartoffel: 0xc8965a, tomate: 0xf0402a, kuerbis: 0xff9a2a };
// Geerntetes Gemüse: die Frucht statt der ganzen Pflanze (vorher zeigte z. B. die Tomate einen Strauch). Seitenansicht wie die Tiere.
const LEAF = 0x4fa156;
const PRODUCE = {
  karotte: () => [cone(0.075, 0.38, 0xff8a2a, 0.02, 0.2, 0, 10, 0, 0, PI * 0.75), ...[-0.5, -0.8, -1.1].map(r => cone(0.022, 0.2, LEAF, 0.2 + Math.sin(-r) * 0.06, 0.38 + Math.cos(r) * 0.04, 0, 5, 0, 0, r))],
  kartoffel: () => [ell(0.15, 0xc8965a, -0.05, 0.13, 0, 1.3, 0.85, 0.9, 0, 0, 0.3), ell(0.11, 0xb8864a, 0.16, 0.1, 0.06, 1.2, 0.9, 0.9), ...[[-0.1, 0.18], [0.02, 0.12], [0.18, 0.13]].map(([x, y]) => ball(0.012, 0x7a5a3a, x, y, 0.13))],
  tomate: () => [ell(0.17, 0xe8402a, 0, 0.16, 0, 1, 0.85, 1), ...[0, 1, 2, 3, 4].map(i => ell(0.05, LEAF, Math.cos(i * 1.26) * 0.05, 0.3, Math.sin(i * 1.26) * 0.05, 1.4, 0.25, 0.5, 0, -i * 1.26, 0)), cyl(0.012, 0.014, 0.07, 0x3f8a3a, 0, 0.33, 0, 5)],
  gurke: () => [ell(0.08, 0x3f8f3a, 0, 0.12, 0, 2.7, 1, 1, 0, 0, 0.2), ...[-0.12, -0.04, 0.04, 0.12].map((x, i) => ball(0.012, 0x2f6f2a, x, 0.12 + x * 0.2 + (i % 2) * 0.03, 0.075)), cyl(0.012, 0.014, 0.05, 0x6a8a3a, 0.23, 0.17, 0, 5, 0, 0, -1.2)],
  mais: () => [ell(0.08, 0xffd040, 0.02, 0.22, 0, 1, 2.4, 1, 0, 0, -0.5), ...[-1, 1].map(s => ell(0.07, 0x8fc85a, -0.06, 0.13, s * 0.05, 1, 2.2, 0.4, 0, 0, -0.5 + s * 0.3)), ...Array.from({ length: 6 }, (_, i) => ball(0.02, 0xffe070, 0.02 + (i - 2.5) * 0.04, 0.22 + (i - 2.5) * 0.075, 0.075))],
  paprika: () => [...[[-0.06, 0], [0.06, 0], [0, 0.05]].map(([x, z]) => ell(0.1, 0xe8402a, x, 0.15, z, 1, 1.3, 1)), cyl(0.04, 0.05, 0.04, 0x3f8a3a, 0, 0.29, 0, 8), cyl(0.012, 0.014, 0.08, 0x3f8a3a, 0.01, 0.34, 0, 5, 0, 0, -0.3)],
  aubergine: () => [ell(0.12, 0x5a2a7a, -0.04, 0.12, 0, 1.3, 1, 1), ell(0.08, 0x5a2a7a, 0.1, 0.22, 0, 1.5, 1, 1, 0, 0, -0.6), cone(0.07, 0.08, LEAF, 0.19, 0.3, 0, 6, 0, 0, -0.9), cyl(0.012, 0.014, 0.07, 0x3f8a3a, 0.24, 0.34, 0, 5, 0, 0, -0.9)],
  erdbeere: () => [ell(0.13, 0xe8283c, 0, 0.19, 0, 1, 1, 1), cone(0.115, 0.14, 0xe8283c, 0, 0.07, 0, 10, PI), ...[[-0.06, 0.2], [0.05, 0.22], [0, 0.13], [-0.05, 0.1], [0.06, 0.12], [0, 0.26]].map(([x, y]) => ball(0.012, 0xffe08a, x, y, 0.12)), ...[0, 1, 2, 3, 4].map(i => ell(0.05, LEAF, Math.cos(i * 1.26) * 0.06, 0.31, Math.sin(i * 1.26) * 0.06, 1.4, 0.25, 0.5, 0, -i * 1.26, 0))],
  radieschen: () => [ball(0.12, 0xe8384a, 0, 0.16, 0), cone(0.045, 0.12, 0xfff4f0, 0, 0.03, 0, 6, PI), ...[-0.4, 0, 0.4].map(r => ell(0.05, LEAF, Math.sin(r) * 0.08, 0.36, 0, 0.8, 1.8, 0.3, 0, 0, -r)), cyl(0.008, 0.008, 0.1, 0x6aa84a, 0, 0.3, 0, 4)],
  traube: () => [...[[0, 0.36], [-0.08, 0.3], [0.08, 0.3], [-0.12, 0.22], [0, 0.24], [0.12, 0.22], [-0.06, 0.15], [0.06, 0.15], [0, 0.08], [-0.04, 0.29, 0.06], [0.04, 0.18, 0.06], [0, 0.32, -0.05]].map(([x, y, z = 0]) => ball(0.055, 0x7a3aa0, x, y, z)), cyl(0.01, 0.012, 0.1, 0x7a5a3a, 0, 0.44, 0, 5), ell(0.08, LEAF, 0.08, 0.44, 0, 1.4, 0.3, 1)],
  weizen: () => [-0.3, 0, 0.3].flatMap(r => [cyl(0.008, 0.008, 0.36, 0xd8b050, Math.sin(r) * 0.18, 0.18, 0, 4, 0, 0, -r), ell(0.035, 0xf0c860, Math.sin(r) * 0.4, 0.4 + Math.cos(r) * 0.02, 0, 1, 2.6, 1, 0, 0, -r)]),
};
function seedBag(k) {
  const c = SEED_COL[k] || CROPS[k]?.flower || 0x8ad45a, p = [box(0.34, 0.44, 0.06, 0xf6ecd8, 0, 0.24, 0), box(0.36, 0.06, 0.07, 0xe8d8b8, 0, 0.47, 0), box(0.3, 0.26, 0.02, 0xffffff, 0, 0.22, 0.035)];
  for (let i = 0; i < 3; i++) p.push(ell(0.02, 0x8a5a36, -0.1 + i * 0.1, 0.02, 0.12, 1, 0.5, 1.4));
  // Gemüse: die Frucht als kleines Bild vorne drauf (vorher eine Blume), sonst eine Kugel in Gemüsefarbe mit Blatt
  if (CROPS[k]?.cat === 'veg') {
    if (!PRODUCE[k]) return [...p, ball(0.07, c, 0, 0.21, 0.06, 1, 0.9, 0.5), ell(0.03, LEAF, 0.04, 0.29, 0.06, 1.4, 0.5, 0.4)];
    for (const q of PRODUCE[k]()) { q.g.scale(0.55, 0.55, 0.2); q.g.translate(0, 0.11, 0.055); p.push(q); }
    return p;
  }
  // Blumen: kleines Bild der Pflanze in Blütenfarbe vorne drauf
  p.push(cyl(0.008, 0.008, 0.12, 0x6ab83a, 0, 0.16, 0.05, 4), ell(0.03, 0x6ab83a, 0.04, 0.16, 0.05, 1.3, 0.6, 0.3, 0, 0, -0.5));
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; p.push(ball(0.035, c, Math.cos(a) * 0.04, 0.26 + Math.sin(a) * 0.04, 0.055, 1, 1, 0.35)); }
  p.push(ball(0.025, 0xffe08a, 0, 0.26, 0.065, 1, 1, 0.4));
  return p;
}

// Liefert eine Gruppe (oder null, wenn es kein eigenes Modell gibt)
export function itemModel(id) {
  const own = asset('item_' + id); // schöneres Modell aus Blender (assets/models/*.glb, Name item_<id>) hat Vorrang
  if (own) return own;
  let r = null;
  if (id.startsWith('s_')) r = seedBag(id.slice(2));
  else if (FISH_LOOK[id]) r = fish(id);
  else r = (SEA_MODELS[id] || BUG_MODELS[id] || FOSSIL_MODELS[id] || DISH_MODELS[id] || GEAR_MODELS[id] || NEW_MODELS[id] || PRODUCE[id])?.() || null;
  if (!r) return null;
  const [parts, glow] = Array.isArray(r[0]) ? r : [r, []];
  return model(parts.filter(Boolean), glow, false);
}
// Inselleben 37: 22 Fische (nur Farben und Form), 6 Insekten, 10 Meerestiere
Object.assign(FISH_LOOK, FISH_LOOK37, FISH_LOOK41); // Inselleben 41: drei Bachfische
Object.assign(BUG_MODELS, {
  zipfelfalter: () => butterfly(0x6a4a2a, 0x8a6a3a, 0xf29a3a, 0.8), schillerfalter: () => butterfly(0x3a4ac8, 0x5a3a8a, 0xf4f4f0, 1.1), baerenspinner: () => schwaermer(0x4a3424, 0xe8502a, 0xf4f0e0),
  junikaefer: () => kaefer(0xb8884a, 0x8a6030), florfliege: () => dragonfly(0x8fd670, 0xe8f8e0, 0xf2c84a),
  weinbergschnecke: () => [...haus34(0xc8a070, 0xa88050), ell(0.09, 0xe8d8b8, 0.04, 0.06, 0, 2.8, 0.6, 0.9), ball(0.02, 0x3a3434, 0.27, 0.18, 0.03), ball(0.02, 0x3a3434, 0.27, 0.18, -0.03)],
});
Object.assign(SEA_MODELS, {
  strandschnecke: () => haus34(0x8a7a6a, 0xc8b8a0), ohrenqualle: () => qualle34(0xd8e8ff, 0xc0a0e8), springkrebs: () => crab(0xe8703a, 0xf2903a), kaisergranat: () => lobster(0xf29a6a),
  herzigel: () => [ell(0.2, 0xb89ac8, 0, 0.14, 0, 1.1, 0.7, 1), ...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * PI * 2; return ball(0.035, 0x8a6aa0, Math.cos(a) * 0.17, 0.2 + (i % 2) * 0.05, Math.sin(a) * 0.15); })],
  seehase: () => [ell(0.17, 0x8a5a7a, 0, 0.12, 0, 1.6, 0.7, 0.9), ell(0.04, 0xa87a98, 0.2, 0.26, 0.05, 0.7, 1.8, 0.7), ell(0.04, 0xa87a98, 0.2, 0.26, -0.05, 0.7, 1.8, 0.7), ball(0.05, 0x6a3a5a, -0.1, 0.2, 0)],
  messermuschel: () => [ell(0.07, 0xd8c8a0, 0, 0.06, 0, 5, 0.6, 1), ell(0.06, 0xa89870, 0, 0.09, 0.01, 4.6, 0.3, 0.8)],
  seefeder: () => [cyl(0.02, 0.03, 0.5, 0xf2b8a0, 0, 0.25, 0, 6), ...Array.from({ length: 6 }, (_, i) => ell(0.05, 0xf29a8a, (i % 2 ? 1 : -1) * 0.09, 0.2 + i * 0.05, 0, 1.8, 0.5, 0.5, 0, 0, (i % 2 ? 1 : -1) * 0.5))],
  seelilie: () => [cyl(0.03, 0.04, 0.3, 0xc88aa0, 0, 0.15, 0, 8), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * PI * 2; return ell(0.035, i % 2 ? 0xf2a0c0 : 0xe07aa0, Math.cos(a) * 0.12, 0.38, Math.sin(a) * 0.12, 2.6, 0.6, 0.6, 0, -a, 0.5); })],
  pfeilschwanzkrebs: () => [ell(0.24, 0x7a6a4a, 0.05, 0.1, 0, 1.2, 0.5, 1), ell(0.15, 0x6a5a3e, -0.2, 0.08, 0, 1, 0.5, 0.9), cyl(0.012, 0.004, 0.36, 0x5a4a32, -0.5, 0.07, 0, 5, 0, 0, PI / 2), ball(0.02, 0x2a2222, 0.16, 0.19, 0.1), ball(0.02, 0x2a2222, 0.16, 0.19, -0.1)],
});
export const ITEM_MODEL_IDS = [...Object.keys(FISH_LOOK), ...Object.keys(SEA_MODELS), ...Object.keys(BUG_MODELS), ...Object.keys(FOSSIL_MODELS), ...Object.keys(DISH_MODELS), ...Object.keys(GEAR_MODELS), ...Object.keys(NEW_MODELS), ...Object.keys(PRODUCE)];
