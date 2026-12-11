// Modelle für Inselleben 34 „Inselalltag“: Fotos der Nachbarn, 14 Kunstwerke (echt und gefälscht), acht Mini-Skelette.
// Format wie models-31.js (Grundformen, die blender/remaster.py in Blender nachbaut – siehe ART.md).
// Ursprung = Mitte der Grundfläche am Boden, vorne = +z, Wand bei z ≈ -0.47. Alles eigene Entwürfe.
import * as THREE from '../vendor/three.module.min.js';
import { PHOTO34, ART34 } from './furni-data34.js';

const PI = Math.PI, H = PI / 2;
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
const WOOD = 0xc99260, WOODD = 0x8f603c, GOLD = 0xe0b862, STONE = 0xd8d2c8, MARBLE = 0xece8e0, BONE = 0xe8dcc0, BONED = 0xc8b898, WHITE = 0xfafafa, DARK = 0x2a2a32;

// ---------- Fotos: kleiner Stellrahmen mit Porträt ----------
const foto = ([fur, face, cloth, ear]) => [X(0.34, 0.4, 0.03, WOOD, 0, 0.2, -0.02), X(0.28, 0.34, 0.012, 0xfff6e8, 0, 0.2, -0.002), X(0.05, 0.3, 0.14, WOODD, 0, 0.15, -0.09, 0.35),
  X(0.22, 0.1, 0.012, cloth, 0, 0.085, 0.006), B(0.095, fur, 0, 0.22, 0.012, 1, 0.95, 0.2), B(0.058, face, 0, 0.195, 0.022, 1.15, 0.8, 0.2),
  ...(ear === 'r' ? [-1, 1].map(s => B(0.035, fur, s * 0.075, 0.305, 0.01, 1, 1, 0.3)) : ear === 'p' ? [-1, 1].map(s => K(0.035, 0.09, fur, s * 0.065, 0.325, 0.008, 4)) : ear === 's' ? [-1, 1].map(s => B(0.035, fur, s * 0.115, 0.24, 0.008, 1.3, 0.6, 0.3)) : []),
  ...(ear === 'b' ? [K(0.03, 0.05, 0xffa53a, 0, 0.2, 0.05, 6, H)] : [B(0.014, DARK, 0, 0.2, 0.036)]), ...[-1, 1].map(s => B(0.013, DARK, s * 0.038, 0.245, 0.03))];

// ---------- Gemälde: Goldrahmen, darin ein Motiv aus flachen Formen. f = Fälschung (ein Unterschied) ----------
const P = (w, h, c, x = 0, y = 0, z = 0) => X(w, h, 0.006, c, x, 1.5 + y, -0.426 + z * 0.004);
const D = (r, c, x = 0, y = 0, z = 1, sx = 1, sy = 1) => put(plain(new THREE.CylinderGeometry(r, r, 0.006, 16).rotateX(H).scale(sx, sy, 1)), c, x, 1.5 + y, -0.426 + z * 0.004);
const Q = (a, c, x, y, z = 1) => X(a, a, 0.006, c, x, 1.5 + y, -0.426 + z * 0.004, 0, 0, PI / 4); // Raute (Segel, Berg, Ohr)
const rahmen = bg => [X(0.92, 0.72, 0.04, GOLD, 0, 1.5, -0.452), X(0.8, 0.6, 0.012, bg, 0, 1.5, -0.432)];
const BILD = {
  abendhafen: f => [...rahmen(0xffc88a), D(0.09, 0xff7a3a, 0.18, 0.1), P(0.8, 0.26, 0x5a8ac8, 0, -0.17, 2), P(0.24, 0.05, 0x7a4a2a, -0.12, -0.07, 3), Q(0.12, f ? 0xe8402a : WHITE, -0.12, 0.06, 3)],
  seerosenteich: f => [...rahmen(0x4a9a8a), ...[[-0.24, 0.12], [0.05, 0.16], [0.26, -0.02], [-0.1, -0.12], [0.16, -0.18]].flatMap(([x, y]) => [D(0.075, 0x3a7a4a, x, y, 1, 1, 0.7), D(0.03, f ? 0xffd23f : 0xff9ac8, x + 0.01, y + 0.01, 2)])],
  apfelstill: f => [...rahmen(0xd8c8a8), P(0.8, 0.2, 0x8a5a3a, 0, -0.2, 1), D(0.17, 0xf4f0e8, 0, -0.1, 2, 1, 0.5), ...[-0.1, 0, 0.1].map((x, i) => D(0.055, f && i === 1 ? 0x4a7ae8 : 0xd8402a, x, -0.02 + (i === 1 ? 0.04 : 0), 3))],
  bergsee: f => [...rahmen(0xa8d8f0), Q(0.3, 0x8a9aa8, -0.16, -0.1, 1), Q(0.34, 0x7a8a98, 0.14, -0.1, 1), ...(f ? [Q(0.22, 0x9aaab8, 0, -0.12, 2)] : []), Q(0.08, WHITE, 0.14, 0.1, 2), P(0.8, 0.22, 0x4a8ac8, 0, -0.19, 3), D(0.05, 0xfff0a0, -0.28, 0.2, 1)],
  mohnfeld: f => [...rahmen(0xb8e0f8), P(0.8, 0.36, 0x6ab84a, 0, -0.12, 1), ...[[-0.3, -0.05], [-0.18, -0.2], [-0.06, -0.08], [0.06, -0.22], [0.16, -0.04], [0.28, -0.16], [-0.26, -0.24], [0.3, -0.26], [0, -0.16]].map(([x, y]) => D(0.032, f ? 0x9a5ad8 : 0xe8402a, x, y, 2))],
  fensterkatze: f => { const c = f ? WHITE : DARK; return [...rahmen(0xf0d8b8), P(0.4, 0.44, 0x8ac8f0, 0, 0.02, 1), P(0.02, 0.44, WHITE, 0, 0.02, 2), P(0.4, 0.02, WHITE, 0, 0.02, 2), D(0.09, c, 0, -0.14, 3, 1, 1.1), D(0.06, c, 0, -0.01, 3), ...[-1, 1].map(s => Q(0.045, c, s * 0.035, 0.045, 3))]; },
  leuchtturmnacht: f => [...rahmen(0x2a3a6a), P(0.8, 0.14, 0x1a2a4a, 0, -0.23, 1), P(0.09, 0.38, WHITE, -0.12, -0.05, 2), P(0.09, 0.06, 0xe8402a, -0.12, -0.12, 3), P(0.09, 0.06, 0xe8402a, -0.12, 0.02, 3), D(0.045, 0xffe27a, -0.12, 0.17, 3), ...(f ? [D(0.06, WHITE, 0.24, 0.18, 2)] : [P(0.42, 0.04, 0xffe27a, 0.14, 0.17, 2)])],
  kraniche: f => [...rahmen(0xe8c878), ...[[-0.16, -0.04, 1], [0.14, 0.02, 0.9], ...(f ? [[0.0, -0.16, 0.6]] : [])].flatMap(([x, y, k]) => [D(0.08 * k, WHITE, x, y, 2, 1.3, 0.8), P(0.02 * k, 0.16 * k, WHITE, x + 0.07 * k, y + 0.1 * k, 2), D(0.028 * k, 0xe8402a, x + 0.07 * k, y + 0.19 * k, 3), P(0.012, 0.14 * k, DARK, x - 0.02 * k, y - 0.12 * k, 2)])],
  herbstallee: f => [...rahmen(0xf0e0c0), P(0.8, 0.2, 0xb8a070, 0, -0.2, 1), P(0.18, 0.36, 0xd8c098, 0, -0.12, 2), ...[-0.3, -0.16, 0.16, 0.3].flatMap((x, i) => [P(0.03, 0.22, 0x6a4a2a, x, -0.08, 3), D(i % 3 ? 0.1 : 0.08, f ? 0x5aa84a : (i % 2 ? 0xe8822a : 0xd85a2a), x, 0.08, 4)])],
  sternennacht: f => [...rahmen(0x1a2a5a), P(0.5, 0.1, 0x2a4a3a, 0, -0.25, 1), D(0.14, 0x2a4a3a, 0, -0.22, 1, 1.4, 0.5), D(0.06, 0xfff6d8, 0.26, 0.18, 2), ...[[-0.3, 0.2], [-0.2, 0.08], [-0.08, 0.22], [0.04, 0.12], [0.12, 0.24], [-0.32, 0.0], [0.3, 0.0], [0.2, 0.1], [-0.12, 0.02], [0.0, 0.0]].map(([x, y]) => D(0.018, f ? 0xff6a5a : 0xffe27a, x, y, 2))],
};
// ---------- Statuen auf Sockel ----------
const sockel = () => [C(0.3, 0.34, 0.2, STONE, 0, 0.1, 0, 16)];
const STATUE = {
  denkerfrosch: f => [...sockel(), B(0.2, MARBLE, 0, 0.42, 0, 1, 0.9, 0.9), B(0.16, MARBLE, 0, 0.68, 0.04, 1.2, 0.8, 1), ...[-1, 1].flatMap(s => [B(0.06, MARBLE, s * 0.09, 0.78, 0.06), B(0.1, MARBLE, s * 0.14, 0.27, 0.1, 1, 0.6, 1.4)]), C(0.04, 0.04, 0.22, MARBLE, 0.1, 0.52, 0.12, 8, 0.5), ...(f ? [K(0.09, 0.1, GOLD, 0, 0.88, 0.04, 5)] : [])],
  muschelfee: f => [...sockel(), put(plain(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 16).rotateX(H)), MARBLE, 0, 0.52, -0.12), K(0.15, 0.46, MARBLE, 0, 0.44, 0.02, 10), B(0.085, MARBLE, 0, 0.74, 0.02), ...[-1, 1].map(s => C(0.025, 0.025, 0.2, MARBLE, s * 0.12, 0.56, 0.06, 6, 0.6, 0, s * 0.5)), f ? B(0.06, 0xe8823a, 0.17, 0.58, 0.14, 1.5, 0.8, 0.6) : B(0.05, WHITE, 0.17, 0.58, 0.14)],
  steinhase: f => [...sockel(), B(0.18, MARBLE, 0, 0.42, 0, 1.4, 0.9, 0.9), B(0.11, MARBLE, 0.2, 0.58, 0), B(0.05, MARBLE, -0.24, 0.46, 0), ...[-1, 1].map(s => B(0.045, MARBLE, 0.19, f ? 0.69 : 0.76, s * 0.045, 0.6, f ? 1 : 2.4, 0.5))],
  wellenreiter: f => [...sockel(), B(0.3, MARBLE, -0.04, 0.38, 0, 1, 0.7, 0.6), B(0.16, MARBLE, -0.2, 0.62, 0, 1, 1, 0.6), K(0.08, 0.3, MARBLE, 0.08, 0.76, 0, 8), B(0.06, MARBLE, 0.08, 0.95, 0), ...(f ? [] : [X(0.36, 0.03, 0.1, MARBLE, 0.08, 0.6, 0, 0, 0, 0.15)])],
};
// ---------- Mini-Skelette auf Holzsockel (Kopf nach +x) ----------
const wirbel = (n, x0, dx, y0, dy, r = 0.035) => Array.from({ length: n }, (_, i) => B(r, i % 2 ? BONED : BONE, x0 + i * dx, y0 + i * dy, 0));
const bein = (x, y, z, h) => [C(0.022, 0.018, h, BONE, x, y - h / 2, z, 6), B(0.03, BONED, x + 0.02, y - h, z, 1.6, 0.6, 1)];
const skelett = (v = {}) => {
  const { L = 0.44, y = 0.42, neck = 3, up = 0.05, head = 0.09, tail = 6, two = false } = v;
  return [X(0.92, 0.06, 0.4, WOODD, 0, 0.03, 0), X(0.86, 0.02, 0.34, WOOD, 0, 0.07, 0),
    ...wirbel(Math.round(L / 0.06), -L / 2, 0.06, y, 0), ...[-0.1, 0, 0.1].map(x => put(plain(new THREE.TorusGeometry(0.09, 0.012, 5, 14).rotateY(H)), BONED, x, y - 0.08, 0)),
    ...wirbel(neck, L / 2, 0.05, y, up), B(head, BONE, L / 2 + neck * 0.05 + head * 0.7, y + neck * up + 0.01, 0, 1.3, 0.9, 0.85),
    ...wirbel(tail, -L / 2 - 0.04, -0.045, y, -0.035, 0.028),
    ...[-1, 1].flatMap(s => [...bein(-L / 2 + 0.06, y - 0.04, s * 0.08, y - 0.14), ...(two ? [C(0.012, 0.01, 0.1, BONE, L / 2 - 0.04, y - 0.1, s * 0.06, 5, 0, 0, -0.5)] : bein(L / 2 - 0.06, y - 0.04, s * 0.08, y - 0.14))])];
};
const hx = (L, neck, head) => L / 2 + neck * 0.05 + head * 0.7; // wo der Kopf sitzt
const SKELETT = {
  trex: () => [...skelett({ y: 0.5, neck: 2, up: 0.04, head: 0.13, two: true }), ...Array.from({ length: 4 }, (_, i) => K(0.012, 0.04, WHITE, hx(0.44, 2, 0.13) + i * 0.03, 0.5, 0.05 * (i % 2 ? 1 : -1), 4, PI))],
  trice: () => [...skelett({ y: 0.38, neck: 1, head: 0.11 }), put(plain(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 12).rotateZ(H)), BONED, 0.3, 0.46, 0), ...[-1, 1].map(s => K(0.022, 0.18, WHITE, 0.38, 0.54, s * 0.06, 6, 0, 0, -0.6)), K(0.02, 0.08, WHITE, 0.46, 0.44, 0, 6, 0, 0, -0.5)],
  stego: () => [...skelett({ y: 0.38, neck: 2, up: -0.02, head: 0.06 }), ...[-0.16, -0.06, 0.04, 0.14].map(x => K(0.05, 0.12, BONED, x, 0.5, 0, 4)), ...[-1, 1].map(s => K(0.012, 0.1, WHITE, -0.5, 0.24, s * 0.04, 5, 0, 0, 0.9))],
  brachio: () => skelett({ y: 0.4, neck: 7, up: 0.06, head: 0.06, tail: 7 }),
  ptera: () => [...skelett({ L: 0.24, y: 0.5, neck: 2, up: 0.03, head: 0.07, tail: 2, two: true }), K(0.03, 0.26, BONE, 0.42, 0.56, 0, 6, 0, 0, -H), ...[-1, 1].flatMap(s => [C(0.014, 0.01, 0.34, BONE, 0, 0.58, s * 0.14, 5, s * 1.2), C(0.01, 0.006, 0.3, BONED, -0.04, 0.62, s * 0.24, 5, s * 1.35, 0, 0.2)])],
  plesio: () => [...skelett({ y: 0.3, neck: 6, up: 0.03, head: 0.055, tail: 4 }), ...[-1, 1].flatMap(s => [-0.14, 0.14].map(x => B(0.09, BONED, x, 0.2, s * 0.16, 1.3, 0.2, 0.6)))],
  mammut: () => [...skelett({ y: 0.46, neck: 1, head: 0.13, tail: 2 }), ...[-1, 1].flatMap(s => Array.from({ length: 5 }, (_, i) => B(0.028 - i * 0.003, WHITE, 0.36 + i * 0.045, 0.36 - Math.sin(i * 0.7) * 0.1, s * (0.06 + i * 0.012))))],
  saebel: () => [...skelett({ L: 0.38, y: 0.36, neck: 1, head: 0.09, tail: 5 }), ...[-1, 1].map(s => K(0.013, 0.12, WHITE, 0.34, 0.27, s * 0.035, 5, PI))],
};

export const FURN_34 = {
  ...Object.fromEntries(Object.entries(PHOTO34).map(([id, v]) => ['foto_' + id, () => foto(v)])),
  ...Object.fromEntries(ART34.flatMap(([id, , kind]) => { const fn = kind === 'bild' ? BILD[id] : STATUE[id]; return [['kunst_' + id, () => fn(false)], [`kunst_${id}_f`, () => fn(true)]]; })),
  ...Object.fromEntries(Object.entries(SKELETT).map(([id, fn]) => ['skelett_' + id, fn])),
};
