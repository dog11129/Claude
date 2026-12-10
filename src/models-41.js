// Modelle für Inselleben 41 „Draußen daheim“: vier Sträucher (grün – und in ihrer Jahreszeit in Blüte), Herbst-, Frost- und
// Tang-Möbel, drei Bastelmaterialien für die Tasche. Format wie models-39.js (Grundformen, die blender/remaster.py nachbaut).
// Alles eigene Entwürfe.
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
const WOOD = 0xc99260, WOODD = 0x8f603c, CREAM = 0xfff4dc, LEAF = 0x5aa83a, LEAFD = 0x3f8a34, GLOSS = 0x2f7a3a, GOLD = 0xf2c84a, WHITE = 0xffffff, GLOWY = 0xfff0b0;
const AUTUMN = [0xe8502a, 0xf29a2a, 0xf2c83a, 0xc8382c, 0xe87a2a], ICE = 0xbfe6f8, ICED = 0x8fc8ea, SNOW = 0xf6fbff, TANG = 0x4f8a4a, TANGD = 0x3a6e3e, TANGL = 0x7ab05a, SHELL = 0xffc9d6;

// ---------- Sträucher: Stämmchen, vier Laubkugeln – und in ihrer Jahreszeit die Blüten (ready) ----------
// Die vier Laubkugeln: [x, y, z, rx, ry, rz]. Blüten sitzen außen darauf – n Stück, reihum auf die Kugeln verteilt,
// jeweils dort, wo keine andere Kugel sie verdeckt
const LOBES = [[0, 0.55, 0, 0.414, 0.306, 0.396], [0.22, 0.46, 0.14, 0.26, 0.26, 0.26], [-0.24, 0.45, -0.1, 0.26, 0.26, 0.26], [0.02, 0.76, 0.02, 0.24, 0.24, 0.24]];
const inLobe = (x, y, z, [cx, cy, cz, rx, ry, rz], k) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 < k;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function onBush(n, fn) { // je Kugel gleich viele, auf der Seite, die vom Strauch weg zeigt (die große Kugel in der Mitte: rundherum)
  const out = [], per = Math.ceil(n / LOBES.length);
  LOBES.forEach((L, li) => {
    const off = [L[0], L[1] - 0.55, L[2]], u = Math.hypot(...off) < 0.05 ? [0, 1, 0] : unit(off), v = unit(cross(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), w = cross(u, v);
    for (let j = 0, got = 0; got < per && out.length < n && j < per * 8; j++) {
      const th = (li ? 0.15 : 0.75) + ((j * 0.618) % 1) * (li ? 1.2 : 0.95), ph = j * 2.39996 + li, st = Math.sin(th), d = [0, 1, 2].map(k => u[k] * Math.cos(th) + (v[k] * Math.cos(ph) + w[k] * Math.sin(ph)) * st);
      const x = L[0] + d[0] * L[3] * 1.03, y = L[1] + d[1] * L[4] * 1.03, z = L[2] + d[2] * L[5] * 1.03;
      if (y < 0.3 || LOBES.some(M => M !== L && inLobe(x, y, z, M, 1.05))) continue;
      out.push(fn(x, y, z, out.length, ...d)); got++;
    }
  });
  return out.flat();
}
const bush = (leaf, leafD) => [C(0.05, 0.07, 0.3, WOODD, 0, 0.15, 0, 7), C(0.028, 0.035, 0.3, WOODD, 0.13, 0.22, 0.05, 6, 0, 0, -0.5), C(0.028, 0.035, 0.3, WOODD, -0.13, 0.22, -0.04, 6, 0, 0, 0.5),
  B(0.36, leaf, 0, 0.55, 0, 1.15, 0.85, 1.1), B(0.26, leafD, 0.22, 0.46, 0.14), B(0.26, leafD, -0.24, 0.45, -0.1), B(0.24, leaf, 0.02, 0.76, 0.02)];
export const PLACE_41 = {
  azalee: ready => [...bush(LEAF, LEAFD), ...(ready ? onBush(20, (x, y, z, i, dx, dy, dz) => [B(0.075, i % 3 ? 0xff8fb8 : 0xffb8d2, x, y, z, 1, 0.8, 1), B(0.025, 0xfff0a8, x + dx * 0.06, y + dy * 0.06, z + dz * 0.06)]) : [])],
  hibiskus: ready => [...bush(LEAF, GLOSS), ...(ready ? onBush(10, (x, y, z, i, dx, dy, dz) => [B(0.1, i % 2 ? 0xe8303a : 0xff5a4a, x, y, z, 1, 0.75, 1), B(0.035, 0xffd23f, x + dx * 0.1, y + dy * 0.1, z + dz * 0.1), B(0.022, 0xffe98a, x + dx * 0.15, y + dy * 0.15, z + dz * 0.15)]) : [])],
  duftbluete: ready => [...bush(LEAFD, GLOSS), ...(ready ? onBush(30, (x, y, z, i) => [B(0.045, i % 4 ? 0xf2a83a : 0xffd27a, x, y, z)]) : [])],
  kamelie: ready => [...bush(GLOSS, 0x2a6a34), ...(ready ? onBush(12, (x, y, z, i, dx, dy, dz) => [B(0.09, i % 3 ? 0xd8304a : 0xff9ab0, x, y, z, 1, 0.8, 1), B(0.055, i % 3 ? 0xe85068 : 0xffb8c8, x + dx * 0.045, y + dy * 0.045, z + dz * 0.045), B(0.025, GOLD, x + dx * 0.1, y + dy * 0.1, z + dz * 0.1)]) : [])],
};

// ---------- Möbel ----------
// Ahornblatt: fünf spitze Lappen (auf die Ecke gestellte Plättchen) und ein Stiel. leaf: steht in der Wandebene, um rot gedreht;
// flat: liegt auf einer Platte
const LEAF5 = [[0, 0.075, 0.15, 0], [-0.085, 0.03, 0.12, 0.55], [0.085, 0.03, 0.12, -0.55], [-0.06, -0.045, 0.085, 1.0], [0.06, -0.045, 0.085, -1.0]]; // [dx, dy, Größe, Drehung]
const leaf = (c, x, y, z, s = 1, rot = 0, thick = 0.03) => { const co = Math.cos(rot), si = Math.sin(rot); return [...LEAF5.map(([dx, dy, w, r]) => X(w * s, w * s, thick, c, x + (dx * co - dy * si) * s, y + (dx * si + dy * co) * s, z, 0, 0, Math.PI / 4 + r + rot)), X(0.018 * s, 0.11 * s, thick * 0.7, WOODD, x + 0.105 * si * s, y - 0.105 * co * s, z, 0, 0, rot)]; };
const flat = (c, x, y, z, s = 1, rot = 0) => { const co = Math.cos(rot), si = Math.sin(rot); return LEAF5.map(([dx, dy, w, r]) => X(w * s, 0.014, w * s, c, x + (dx * co + dy * si) * s, y, z + (-dx * si + dy * co) * s, 0, Math.PI / 4 + r + rot)); };
// Eiskristall: sechs Strahlen um die Mitte (in der Wandebene)
const star = (c, x, y, z, r = 0.14) => [B(r * 0.28, c, x, y, z), ...Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3; return K(r * 0.16, r, c, x + Math.sin(a) * r * 0.55, y + Math.cos(a) * r * 0.55, z, 5, 0, 0, -a); })];
export const FURN_41 = {
  ahornkranz: () => [T(0.3, 0.035, WOODD, 0, 1.3, 0.05), T(0.27, 0.02, WOOD, 0, 1.3, 0.07), ...Array.from({ length: 11 }, (_, i) => { const a = i / 11 * PI * 2; return leaf(AUTUMN[i % 5], Math.cos(a) * 0.3, 1.3 + Math.sin(a) * 0.3, 0.1 + (i % 2) * 0.025, 1.15, a - PI / 2); }).flat(),
    B(0.035, 0xc8382c, -0.08, 1.02, 0.12), B(0.035, 0xc8382c, 0.02, 1.0, 0.12), B(0.035, 0xc8382c, 0.1, 1.03, 0.12)],
  ahornlampe: () => [[C(0.13, 0.15, 0.05, WOODD, 0, 0.025, 0), C(0.03, 0.04, 0.16, WOOD, 0, 0.13, 0, 8), ...[-0.13, 0, 0.13].flatMap((x, i) => [...leaf(AUTUMN[i], x, 0.36 + (i === 1 ? 0.05 : 0), 0.12, 1.25, (i - 1) * -0.35), ...leaf(AUTUMN[i + 2], -x, 0.36 + (i === 1 ? 0.05 : 0), -0.12, 1.25, (i - 1) * 0.35)])],
    [B(0.11, 0xffc070, 0, 0.34, 0, 1, 1.15, 1)]],
  ahorntisch: () => [C(0.2, 0.26, 0.06, WOODD, 0, 0.03, 0), C(0.06, 0.08, 0.36, WOOD, 0, 0.24, 0, 10), C(0.44, 0.42, 0.06, WOOD, 0, 0.45, 0, 22), T(0.43, 0.018, WOODD, 0, 0.46, 0, PI / 2),
    ...flat(AUTUMN[0], -0.14, 0.487, 0.02, 1.25, 0.5), ...flat(AUTUMN[2], 0.15, 0.487, -0.1, 1.15, -0.9), ...flat(AUTUMN[1], 0.05, 0.487, 0.2, 0.95, 2.4)],
  ahornhocker: () => [C(0.25, 0.28, 0.34, WOOD, 0, 0.17, 0, 14), C(0.26, 0.26, 0.04, CREAM, 0, 0.36, 0, 16), T(0.14, 0.008, 0xd9b888, 0, 0.385, 0, PI / 2), T(0.07, 0.008, 0xd9b888, 0, 0.385, 0, PI / 2),
    ...leaf(AUTUMN[0], 0.1, 0.2, 0.275, 1.1, -0.4), ...leaf(AUTUMN[2], -0.1, 0.15, 0.27, 0.9, 0.7)],
  frostkranz: () => [T(0.3, 0.04, SNOW, 0, 1.3, 0.05), T(0.3, 0.02, ICED, 0, 1.3, 0.08), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * PI * 2 + 0.26; return star(i % 2 ? ICE : WHITE, Math.cos(a) * 0.3, 1.3 + Math.sin(a) * 0.3, 0.11, 0.13); }).flat(),
    ...star(ICED, 0, 1.3, 0.09, 0.2)],
  frostlampe: () => [[C(0.13, 0.15, 0.05, 0x9aa8b8, 0, 0.025, 0), C(0.1, 0.12, 0.03, SNOW, 0, 0.065, 0)], [K(0.07, 0.34, ICE, 0, 0.25, 0, 6), K(0.05, 0.24, 0xdff4ff, 0.08, 0.2, 0.03, 6, 0, 0, -0.45), K(0.05, 0.22, 0xdff4ff, -0.08, 0.19, -0.02, 6, 0, 0, 0.45), K(0.04, 0.18, ICE, 0.02, 0.17, 0.09, 6, 0.5), K(0.04, 0.18, ICE, -0.01, 0.17, -0.09, 6, -0.5)]],
  frosttisch: () => [...[-1, 1].flatMap(sx => [-1, 1].map(sz => K(0.09, 0.42, ICED, sx * 0.28, 0.21, sz * 0.28, 6, PI))), X(0.86, 0.07, 0.86, ICE, 0, 0.45, 0), X(0.8, 0.02, 0.8, 0xe6f6ff, 0, 0.495, 0), B(0.06, SNOW, 0.18, 0.51, -0.14, 1.4, 0.4, 1.2), B(0.05, SNOW, -0.2, 0.52, 0.18, 1.4, 0.5, 1.2)],
  frosthocker: () => [C(0.24, 0.27, 0.32, ICE, 0, 0.16, 0, 8), C(0.2, 0.22, 0.26, 0xdff4ff, 0, 0.16, 0, 8), B(0.27, SNOW, 0, 0.33, 0, 1, 0.32, 1), B(0.08, SNOW, 0.2, 0.3, 0.1, 1, 0.6, 1), B(0.07, SNOW, -0.18, 0.29, -0.12, 1, 0.6, 1)],
  tangvorhang: () => [C(0.025, 0.025, 0.96, WOODD, 0, 1.78, 0.05, 8, 0, 0, PI / 2), B(0.04, WOOD, -0.48, 1.78, 0.05), B(0.04, WOOD, 0.48, 1.78, 0.05),
    ...Array.from({ length: 9 }, (_, i) => { const x = -0.4 + i * 0.1, h = 0.78 + (i % 3) * 0.12, c = [TANG, TANGL, TANGD][i % 3]; return [C(0.022, 0.03, h, c, x, 1.76 - h / 2, 0.06 + (i % 2) * 0.02, 6, 0, 0, (i % 2 ? 1 : -1) * 0.04), B(0.035, c, x + (i % 2 ? 0.02 : -0.02), 1.76 - h, 0.07, 1, 1.5, 0.6), ...(i % 3 === 1 ? [B(0.03, SHELL, x, 1.76 - h * 0.55, 0.09)] : [])]; }).flat()],
  tanglampe: () => [[C(0.14, 0.16, 0.05, 0xd9c8a0, 0, 0.025, 0), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * PI * 2; return C(0.018, 0.024, 0.34, i % 2 ? TANG : TANGL, Math.sin(a) * 0.11, 0.2, Math.cos(a) * 0.11, 6, Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); }), T(0.1, 0.018, TANGD, 0, 0.36, 0, PI / 2), B(0.045, SHELL, 0.1, 0.07, 0.1, 1.2, 0.5, 1)],
    [B(0.095, 0xd8ffd0, 0, 0.21, 0, 1, 1.25, 1)]],
  tangkorb: () => [C(0.26, 0.2, 0.3, TANG, 0, 0.15, 0, 14), T(0.26, 0.028, TANGD, 0, 0.3, 0, PI / 2), T(0.235, 0.018, TANGL, 0, 0.2, 0, PI / 2), T(0.215, 0.018, TANGD, 0, 0.1, 0, PI / 2), T(0.2, 0.02, TANGD, 0, 0.36, 0),
    C(0.24, 0.24, 0.02, 0x3a5a3a, 0, 0.28, 0, 14), B(0.07, SHELL, -0.08, 0.31, 0.05, 1.2, 0.5, 1), B(0.06, 0xfff0d8, 0.08, 0.31, -0.04, 1.2, 0.5, 1), B(0.05, 0xf2a83a, 0.03, 0.32, 0.1)],
};

// ---------- Gegenstände in der Tasche / im Symbol ----------
export const ITEMS_41 = {
  ahornblatt: () => [...leaf(AUTUMN[0], 0, 0.26, 0, 2.3, 0.25, 0.035), ...leaf(AUTUMN[1], 0, 0.26, 0.02, 1.3, 0.25, 0.02).slice(0, 3)],
  schneeflocke: () => [...star(ICE, 0, 0.22, 0, 0.2), ...Array.from({ length: 6 }, (_, i) => { const a = i * PI / 3; return B(0.025, WHITE, Math.sin(a) * 0.2, 0.22 + Math.cos(a) * 0.2, 0); })],
  seetang: () => [C(0.03, 0.04, 0.34, TANG, -0.06, 0.17, 0, 6, 0, 0, 0.18), C(0.03, 0.04, 0.4, TANGL, 0.02, 0.2, 0.02, 6, 0, 0, -0.1), C(0.026, 0.035, 0.3, TANGD, 0.09, 0.15, -0.02, 6, 0, 0, -0.3),
    B(0.05, TANG, -0.1, 0.36, 0, 1, 1.5, 0.6), B(0.05, TANGL, 0.04, 0.42, 0.02, 1, 1.5, 0.6), B(0.045, TANGD, 0.14, 0.31, -0.02, 1, 1.5, 0.6), B(0.06, 0xd9c8a0, 0, 0.03, 0, 1.6, 0.5, 1.2)],
};
