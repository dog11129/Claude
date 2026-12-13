// Inselleben 41 „Draußen daheim“ – was man davon sieht: Fußspuren in Sand und Schnee, die Verschenkkiste vor dem Rathaus,
// Blätter und Flocken in der Luft, in den Gebieten der Baumkronenpfad (Kiefernwald), Bach mit Wasserfall (Blütenwiese),
// Gleis und Lore (Kristallhöhle) und überall kleines Grün und Geröll, damit die Gebiete dichter wirken.
import * as THREE from '../vendor/three.module.min.js';
import * as M from './models.js';
import { bm, bmv } from './blend.js';
import { thing } from './world-35.js';
import { zoneOf } from './newleaf.js';
import { isBeach, walkable, grass, onPier, onBridge } from './island.js';
import { HOME_X } from './state.js';
import { itemModel } from './itemmodels.js';
import { AREAS, NODES, SOLID, areaOf, pathX, areaBlock, areaReserved, areaProps, KEEP, OBJ24, CANOPY, CANOPY_WAY, canopyY, BACH, bachX, TRACK, TRACK_LEN, trackAt, trackDist, LORE_AT, LORE_SPOTS } from './areas.js';
import { WORKS, CREATURES } from './features/areas2.js';
import { cableStop } from './features/cable.js';
import * as E from './extras41.js';

const PI = Math.PI, TAU = PI * 2;
const at = (parts, X, Z) => parts.map(q => (q.g.translate(X, 0, Z), q));
const lcg = seed => (i => () => ((i = (i * 48271) % 2147483647) / 2147483647))(seed);
// Stab von a nach b (wie seg() in models-31.js)
const stick = (a, b, r, c, n = 6) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); return M.cyl(r, r, L, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, n, Math.asin(d[2] / L), 0, Math.atan2(-d[0], d[1])); };
const WOOD = 0xc99260, WOODD = 0x8f603c, BARK = 0x7a5236, PINE = 0x3f7a34, PINEL = 0x4f8f3c, ROCK = 0x9a938c, ROCKL = 0xc8c0b8, CAVE = 0x6e6478, CAVEL = 0x7e748a, IRON = 0x4a4352;

// ---------- Fußspuren: in Sand (immer) und Schnee (im Winter auf dem Rasen) – ein einziges Netz für alle Spuren ----------
const PRINTS = 140, PRINT_LIFE = 16, dummy = new THREE.Object3D();
function printMesh(w) {
  if (w.prints41) return w.prints41;
  const geo = new THREE.CircleGeometry(0.085, 10).scale(1, 1.6, 1).rotateX(-PI / 2); // längliche Sohle, liegt flach
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: 0x3a3028, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), PRINTS);
  m.frustumCulled = false; m.count = PRINTS; m.renderOrder = 1;
  dummy.scale.setScalar(0); dummy.updateMatrix();
  for (let i = 0; i < PRINTS; i++) m.setMatrixAt(i, dummy.matrix);
  w.scene.add(m);
  return (w.prints41 = Object.assign(m, { list: Array.from({ length: PRINTS }, () => null), next: 0 }));
}
// Wo bleiben Spuren? 'sand' | 'schnee' | null (nur draußen auf der Insel, auf ebenem Boden)
export function printGround(s, x, z, season) {
  if (!(x > -150 && x < HOME_X / 2 && Math.abs(z) < 150) || onPier(x, z) || onBridge(x, z)) return null;
  const k = Math.round(x) + ',' + Math.round(z);
  if (s?.paths?.[k] || s?.terra?.[k]) return null;
  return isBeach(x, z) && walkable(x, z) ? 'sand' : season === 'winter' && grass(x, z) ? 'schnee' : null;
}
// aus world.syncPlayers: jede Figur, die zu Fuß unterwegs ist, hinterlässt alle 0,45 m einen Abdruck (links, rechts, …)
export function step41(w, e, p, s, heightAt) {
  if (w.animations === false || !(e.speed > 0.3) || p.sw || p.pose || p.bk || p.po || p.td || p.tp || p.tn || p.sl || p.fh > 0 || p.rh > 0) { e.pr41 = null; return; }
  const last = e.pr41;
  if (last && Math.hypot(e.x - last.x, e.z - last.z) < 0.45) return;
  const side = last ? -last.side : 1;
  e.pr41 = { x: e.x, z: e.z, side };
  const g = printGround(s, e.x, e.z, w.season);
  if (!g) return;
  const P = printMesh(w), i = P.next;
  P.next = (i + 1) % PRINTS;
  P.list[i] = { x: e.x + Math.cos(e.ry) * 0.09 * side, z: e.z - Math.sin(e.ry) * 0.09 * side, ry: e.ry, t: w.time, y: 0.022 + heightAt(e.x, e.z) };
}
function fadePrints(w) {
  const P = w.prints41;
  if (!P) return;
  let ch = false;
  for (let i = 0; i < PRINTS; i++) {
    const q = P.list[i];
    if (!q) continue;
    const age = w.time - q.t, k = age > PRINT_LIFE ? 0 : age > PRINT_LIFE - 4 ? (PRINT_LIFE - age) / 4 : 1; // die letzten vier Sekunden wehen sie zu
    if (q.k === k) continue;
    q.k = k; ch = true;
    dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(0, q.ry, 0); dummy.scale.setScalar(k); dummy.updateMatrix();
    P.setMatrixAt(i, dummy.matrix);
    if (!k) P.list[i] = null;
  }
  if (ch) P.instanceMatrix.needsUpdate = true;
}

// ---------- Verschenkkiste ----------
const kiste = () => bm('kiste41', [M.box(0.78, 0.06, 0.56, WOODD, 0, 0.03, 0), M.box(0.72, 0.4, 0.5, WOOD, 0, 0.26, 0), ...[-0.33, 0.33].map(x => M.box(0.06, 0.42, 0.52, WOODD, x, 0.26, 0)),
  M.box(0.66, 0.03, 0.44, 0x6a4a3a, 0, 0.45, 0), M.box(0.72, 0.05, 0.5, 0xb07a48, 0, 0.66, -0.32, 0, -1.15), M.box(0.06, 0.05, 0.52, WOODD, -0.33, 0.66, -0.32, 0, -1.15), M.box(0.06, 0.05, 0.52, WOODD, 0.33, 0.66, -0.32, 0, -1.15),
  M.box(0.44, 0.24, 0.03, 0xfff4dc, 0, 0.27, 0.262), M.ball(0.055, 0xff6b8a, -0.045, 0.3, 0.28, 1, 1, 0.4), M.ball(0.055, 0xff6b8a, 0.045, 0.3, 0.28, 1, 1, 0.4), M.cone(0.085, 0.11, 0xff6b8a, 0, 0.225, 0.28, 4, PI, PI / 4)]);
const kisteVoll = () => bm('kiste41_voll', [M.box(0.24, 0.2, 0.22, 0xff8fab, -0.17, 0.56, 0.04, 0.3), M.box(0.25, 0.04, 0.05, 0xffffff, -0.17, 0.57, 0.04, 0.3), M.box(0.05, 0.04, 0.23, 0xffffff, -0.17, 0.57, 0.04, 0.3),
  M.box(0.22, 0.26, 0.2, 0x8fd4ff, 0.14, 0.59, -0.03, -0.25), M.box(0.23, 0.04, 0.05, 0xffd23f, 0.14, 0.6, -0.03, -0.25), M.ball(0.05, 0xffd23f, 0.14, 0.74, -0.03), M.ball(0.09, 0xffd23f, 0.0, 0.52, 0.15), M.ball(0.07, 0xa2e07c, 0.2, 0.5, 0.14)], [], false);

// ---------- Baumkronenpfad (Kiefernwald) ----------
function canopy() {
  const p = [], H = CANOPY.h, T = CANOPY.trees, W = CANOPY_WAY;
  T.forEach(([x, z], i) => {
    // uralte Kiefer: dicker Stamm, Wurzeln, hohe Krone
    // (die Krone ist ein eigenes Modell je Baum – sie wird durchsichtig, wenn sie zwischen Kamera und Figur gerät: wipfel())
    p.push(M.cyl(0.3, 0.46, 11, BARK, x, 5.5, z, 10), ...[0, 1, 2].map(k => M.ball(0.3, BARK, x + Math.cos(k * 2.1 + i) * 0.44, 0.1, z + Math.sin(k * 2.1 + i) * 0.44, 1.5, 0.6, 1, 7)));
    p.push(stick([x, 6.2, z], [x - 0.9, 6.9, z + 0.3], 0.05, BARK), M.cone(0.5, 0.9, PINEL, x - 1.0, 7.2, z + 0.34, 7), stick([x, 7.6, z], [x - 0.8, 8.2, z - 0.3], 0.05, BARK), M.cone(0.45, 0.8, PINE, x - 0.9, 8.5, z - 0.34, 7)); // Seitenäste nur nach Westen (weg vom Steg)
    // Plattform rund um den Stamm, vier Streben
    p.push(M.cyl(1.28, 1.28, 0.1, WOOD, x, H - 0.05, z, 16), M.cyl(1.32, 1.32, 0.05, WOODD, x, H - 0.11, z, 16));
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.4; p.push(stick([x + Math.cos(a) * 0.36, H - 1.1, z + Math.sin(a) * 0.36], [x + Math.cos(a) * 1.1, H - 0.1, z + Math.sin(a) * 1.1], 0.045, WOODD)); }
    // Geländer: Pfosten ringsum, offen, wo Brücke oder Leiter ansetzt
    const open = [i > 0 ? W[i - 1] : CANOPY.up, i < T.length - 1 ? W[i + 1] : CANOPY.down].map(([ox, oz]) => Math.atan2(oz - W[i][1], ox - W[i][0]));
    let prev = null;
    for (let k = 0; k <= 12; k++) {
      const a = k / 12 * TAU, gap = open.some(o => Math.abs(Math.atan2(Math.sin(a - o), Math.cos(a - o))) < 0.62), q = [x + Math.cos(a) * 1.2, z + Math.sin(a) * 1.2];
      if (gap) { prev = null; continue; }
      if (k < 12) p.push(M.cyl(0.035, 0.04, 0.72, WOODD, q[0], H + 0.36, q[1], 6));
      if (prev) p.push(stick([prev[0], H + 0.68, prev[1]], [q[0], H + 0.68, q[1]], 0.028, WOOD));
      prev = q;
    }
    // Nest am Geländer (westlich), zwei Eier
    if (CANOPY.nests.includes(i)) p.push(M.cyl(0.24, 0.17, 0.12, 0xb88a5a, x - 0.85, H + 0.06, z + 0.25, 10), M.cyl(0.2, 0.2, 0.03, 0xe8cf8a, x - 0.85, H + 0.1, z + 0.25, 10), M.ball(0.06, 0xdff2fb, x - 0.9, H + 0.15, z + 0.22, 1, 1.25, 1, 7), M.ball(0.06, 0xfff0d8, x - 0.79, H + 0.15, z + 0.3, 1, 1.25, 1, 7));
  });
  // Hängebrücken: Planken quer zur Laufrichtung, zwei Seile als Handlauf
  for (let i = 0; i < W.length - 1; i++) {
    const [ax, az] = W[i], [bx, bz] = W[i + 1], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), n = Math.round(L / 0.36), nx = Math.cos(ry) * 0.46, nz = -Math.sin(ry) * 0.46;
    for (let k = 1; k < n; k++) { const t = k / n; if (t * L < 0.5 || (1 - t) * L < 0.5) continue; p.push(M.box(0.92, 0.05, 0.26, k % 2 ? WOOD : 0xb8824e, ax + (bx - ax) * t, canopyY(t) - 0.03, az + (bz - az) * t, ry)); }
    for (const s of [-1, 1]) for (let k = 0; k < 8; k++) {
      const t0 = k / 8, t1 = (k + 1) / 8, a = [ax + (bx - ax) * t0 + nx * s, canopyY(t0) + 0.72, az + (bz - az) * t0 + nz * s], b = [ax + (bx - ax) * t1 + nx * s, canopyY(t1) + 0.72, az + (bz - az) * t1 + nz * s];
      p.push(stick(a, b, 0.022, 0xd9c08a, 5));
      if (k) p.push(stick([a[0], a[1] - 0.72, a[2]], a, 0.014, 0xd9c08a, 4));
    }
  }
  // Leitern: hinauf im Süden, hinunter im Norden
  for (const [G, top] of [[CANOPY.up, W[0]], [CANOPY.down, W.at(-1)]]) {
    const d = [top[0] - G[0], top[1] - G[1]], L = Math.hypot(...d), ux = d[0] / L, uz = d[1] / L, e = [G[0] + ux * (L - 0.55), G[1] + uz * (L - 0.55)], px = -uz * 0.24, pz = ux * 0.24;
    for (const s of [-1, 1]) p.push(stick([G[0] + px * s, 0, G[1] + pz * s], [e[0] + px * s, H + 0.5, e[1] + pz * s], 0.04, WOODD));
    for (let k = 1; k <= 8; k++) { const t = k / 9.6; p.push(stick([G[0] + (e[0] - G[0]) * t + px, (H + 0.5) * t, G[1] + (e[1] - G[1]) * t + pz], [G[0] + (e[0] - G[0]) * t - px, (H + 0.5) * t, G[1] + (e[1] - G[1]) * t - pz], 0.028, WOOD)); }
  }
  return p;
}

// Krone einer der vier Kiefern (um den Stamm bei x = z = 0)
const WIPFEL_Y = 11.2, WIPFEL_R = 3.9; // Mitte und Reichweite der Krone (großzügig: auch der Kronenrand zur Kamera hin zählt)
const wipfel = () => bm('a41_wipfel', [M.cone(2.0, 2.6, PINE, 0, 10.7, 0, 9), M.cone(1.5, 2.3, PINEL, 0, 12.1, 0, 9), M.cone(1.0, 2.0, PINE, 0, 13.4, 0, 8), M.cone(0.7, 1.1, PINEL, -1.3, 9.6, 0.5, 7), M.cone(0.6, 1.0, PINE, -1.2, 9.9, -0.6, 7)]);
// Abstand eines Punkts von der Strecke a–b (alle [x, y, z])
const segDist3 = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1))); return Math.hypot(p[0] - a[0] - d[0] * k, p[1] - a[1] - d[1] * k, p[2] - a[2] - d[2] * k); };

// ---------- Bach mit Wasserfall (Blütenwiese) ----------
function bach(X, Z) {
  const g = new THREE.Group(), p = [], rnd = lcg(4141), [fx, fz, fr] = BACH.fall, [px, pz, pr] = BACH.pool;
  const bed = [], shine = [];
  for (let z = BACH.z0 - 0.4; z <= BACH.z1 + 0.5; z += 0.5) bed.push([X + bachX(z), Z + z]);
  for (let z = BACH.z0 - 0.2; z <= BACH.z1 + 0.3; z += 0.3) shine.push([X + bachX(z) + Math.sin(z * 1.7) * 0.16, Z + z]);
  g.add(M.ribbon([[bed, 0.9, 0x8fd0f0, 0x7cc0e4, 0.006], [shine, 0.44, 0xb8e6fa, 0x9fdaf6, 0.009]]));
  for (let i = 0; i < 26; i++) { const z = BACH.z0 + rnd() * (BACH.z1 - BACH.z0), s = i % 2 ? 1 : -1, r = 0.12 + rnd() * 0.15; p.push(M.ball(r, i % 3 ? ROCK : ROCKL, bachX(z) + s * (0.62 + rnd() * 0.22), r * 0.3, z, 1.2, 0.6, 1, 7)); }
  for (let i = 0; i < 12; i++) { const z = BACH.z0 + 1 + rnd() * (BACH.z1 - BACH.z0 - 2), s = i % 2 ? 1 : -1, x = bachX(z) + s * (0.8 + rnd() * 0.3), h = 0.5 + rnd() * 0.3; p.push(M.cyl(0.012, 0.016, h, 0x6fae52, x, h / 2, z, 4), M.cyl(0.028, 0.028, 0.14, 0x7a4e2e, x, h, z, 5)); } // Schilf
  // Wasserfall: Felsstufe, über die das Wasser in den Bach fällt
  p.push(M.ball(1.15, ROCK, fx, 0.75, fz - 0.35, 1.2, 1.5, 0.85, 9), M.ball(0.8, ROCKL, fx - 0.85, 0.5, fz + 0.1, 1, 1.3, 0.9, 8), M.ball(0.75, 0xa9a199, fx + 0.85, 0.45, fz + 0.15, 1, 1.25, 0.9, 8),
    M.ball(0.5, ROCKL, fx, 1.85, fz - 0.55, 1.6, 0.6, 1, 8), M.ball(0.34, 0x6fae52, fx - 0.7, 1.2, fz - 0.1, 1.4, 0.45, 1, 7), M.ball(0.3, 0x7fbf5c, fx + 0.75, 1.05, fz, 1.4, 0.45, 1, 7),
    M.ball(0.3, ROCK, fx - 0.6, 0.14, fz + 1.1, 1.2, 0.6, 1, 7), M.ball(0.26, ROCKL, fx + 0.62, 0.12, fz + 1.15, 1.2, 0.6, 1, 7));
  const fall = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.9, 1, 6), new THREE.MeshBasicMaterial({ color: 0xcdeeff, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }));
  fall.position.set(X + fx, 0.98, Z + fz + 0.72); fall.rotation.x = -0.16; g.add(fall);
  // Becken am Ende: Steine ringsum, Seerosen
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; if (Math.abs(a - 4.71) < 0.35) continue; const r = 0.2 + (i % 3) * 0.07; p.push(M.ball(r, i % 2 ? ROCKL : ROCK, px + Math.cos(a) * pr, r * 0.3, pz + Math.sin(a) * pr, 1.2, 0.6, 1, 7)); }
  for (let i = 0; i < 4; i++) { const a = i * 1.9 + 0.5, r = 0.5 + (i % 2) * 0.5, x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r; p.push(M.cyl(0.2, 0.2, 0.012, 0x4fa156, x, 0.03, z, 9)); if (i % 2) p.push(M.ball(0.075, 0xffb7c8, x, 0.08, z, 1, 0.7, 1, 7), M.ball(0.03, 0xffe066, x, 0.12, z)); }
  const pool = new THREE.Mesh(new THREE.CircleGeometry(pr - 0.08, 36), new THREE.MeshLambertMaterial({ color: 0x6fc0ea, transparent: true, opacity: 0.9 }));
  pool.rotation.x = -PI / 2; pool.position.set(X + px, 0.015, Z + pz); g.add(pool);
  g.add(bm('a41_bach', at(p, X, Z)));
  return g;
}

// ---------- Gleis der Lore (Kristallhöhle) ----------
const lore = () => bm('lore41', [M.box(0.98, 0.5, 0.72, 0x8a6a4a, 0, 0.45, 0), M.box(1.04, 0.07, 0.78, 0x5a4a3a, 0, 0.72, 0), M.box(0.9, 0.04, 0.64, 0x4a3a2e, 0, 0.5, 0), M.box(1.0, 0.06, 0.06, 0x5a4a3a, 0, 0.3, 0.37), M.box(1.0, 0.06, 0.06, 0x5a4a3a, 0, 0.3, -0.37),
  ...[[-0.3, -0.33], [0.3, -0.33], [-0.3, 0.33], [0.3, 0.33]].map(([dx, dz]) => M.cyl(0.14, 0.14, 0.06, 0x3d3f4a, dx, 0.15, dz, 10, PI / 2)), M.cyl(0.03, 0.03, 0.5, 0x3d3f4a, 0.56, 0.62, 0, 6), M.ball(0.06, 0xffd27a, 0.56, 0.9, 0)]);
function gleis() {
  const p = [], gl = [];
  TRACK.slice(1).forEach((b, i) => {
    const a = TRACK[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(b[0] - a[0], b[1] - a[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = Math.cos(ry) * 0.3, nz = -Math.sin(ry) * 0.3;
    for (const s of [-1, 1]) p.push(M.box(0.06, 0.05, L + 0.06, IRON, mx + nx * s, 0.05, mz + nz * s, ry));
    for (let k = 0, n = Math.round(L / 0.56); k <= n; k++) p.push(M.box(0.86, 0.03, 0.14, 0x7a5a3a, a[0] + (b[0] - a[0]) * k / n, 0.016, a[1] + (b[1] - a[1]) * k / n, ry));
  });
  // Prellbock am Ende, dahinter der Kristallstollen: Felsen mit großen Kristallen
  const [ex, ez] = TRACK.at(-1), e = trackAt(TRACK_LEN), bx = ex - Math.sin(e.a) * 0.5, bz = ez - Math.cos(e.a) * 0.5;
  p.push(M.box(0.9, 0.16, 0.14, 0x8a6a4a, bx, 0.42, bz, e.a), M.box(0.12, 0.5, 0.12, 0x5a4a3a, bx + Math.cos(e.a) * 0.36, 0.25, bz - Math.sin(e.a) * 0.36, e.a), M.box(0.12, 0.5, 0.12, 0x5a4a3a, bx - Math.cos(e.a) * 0.36, 0.25, bz + Math.sin(e.a) * 0.36, e.a));
  p.push(M.ball(0.75, CAVE, ex + 0.25, 0.4, ez - 0.2, 1.2, 0.9, 1, 8), M.ball(0.5, CAVEL, ex - 0.55, 0.26, ez + 0.2, 1.2, 0.7, 1, 7));
  [[0, 1.5, 0xc9a8ff, 0], [0.35, 1.1, 0x8fd4ff, -0.35], [-0.3, 1.0, 0xff9ad8, 0.4], [0.1, 0.8, 0x9ff0ff, 0.2], [-0.55, 0.7, 0xc9a8ff, 0.7]].forEach(([dx, h, c, tilt], k) => gl.push(M.cone(0.2 - k * 0.02, h, c, ex + 0.2 + dx, 0.55 + h / 2, ez - 0.2 + (k % 2) * 0.15, 6, 0, 0, tilt)));
  return [p, gl];
}
const gem = i => bmv('a41_gem_' + (i % 3), [M.ball(0.18, CAVE, 0, 0.08, 0, 1.2, 0.5, 1, 7)], [M.cone(0.11, 0.5, [0xffd96a, 0x9ff0ff, 0xff9ad8][i % 3], 0, 0.36, 0, 6), M.cone(0.07, 0.3, [0xfff0b0, 0xdff8ff, 0xffd0ec][i % 3], 0.1, 0.24, 0.04, 6, 0, 0, -0.5)], false);

// ---------- dichter: kleines Grün, Steine, Kristallsplitter an den Feldecken (nie auf Sammelstellen, Wegen oder Fundplätzen) ----------
function dense(id) {
  const A = AREAS[id], rnd = lcg(id.length * 4111 + 41), p = [], gl = [], P = areaProps(id), busy = [WORKS[id], OBJ24[id].stand, OBJ24[id].work, CREATURES[id].at, cableStop(id).map((v, i) => v - (i ? A.z : A.x))];
  for (let j = -A.d; j < A.d; j++) for (let i = -A.w; i < A.w; i++) {
    const r = rnd(), x = i + 0.5, z = j + 0.5;
    if (r > (A.cave ? 0.2 : 0.24)) continue;
    if (Math.abs(x - pathX(id, z)) < 1.4 || (z > A.d - 2.5 && Math.abs(x) < 3) || areaBlock(id, x, z, 0.7) || areaReserved(id, x, z, 0.4)) continue;
    if (NODES[id].some(n => Math.hypot(n.x - x, n.z - z) < (SOLID.includes(n.kind) ? 1.2 : 0.6)) || KEEP[id].some(([kx, kz, kr]) => Math.hypot(kx - x, kz - z) < kr) || busy.some(([bx, bz]) => Math.hypot(bx - x, bz - z) < 2.6)) continue;
    if ([...P.lamps, ...P.posts, P.board, ...P.benches].some(([lx, lz]) => Math.hypot(lx - x, lz - z) < 1)) continue;
    const k = Math.floor(rnd() * 5), s = 0.8 + rnd() * 0.5, ox = (rnd() - 0.5) * 0.3, oz = (rnd() - 0.5) * 0.3, qx = x + ox, qz = z + oz;
    if (id === 'wald') {
      if (k < 2) for (let f = 0; f < 5; f++) { const a = f * 1.26 + r * 9; p.push(M.cone(0.05 * s, 0.34 * s, f % 2 ? 0x4f9f44 : 0x5fb84a, qx + Math.cos(a) * 0.09, 0.13 * s, qz + Math.sin(a) * 0.09, 4, Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7)); } // Farn
      else if (k === 2) p.push(M.ball(0.16 * s, 0x8a8e88, qx, 0.05, qz, 1.3, 0.55, 1, 6), M.ball(0.1 * s, 0x6cb04a, qx - 0.03, 0.11, qz, 1.3, 0.35, 1, 6)); // Moosstein
      else if (k === 3) p.push(M.cyl(0.03, 0.035, 0.09, 0xfff2dc, qx, 0.045, qz, 6), M.ball(0.075 * s, [0x9a5a2a, 0xe8302a, 0xffb02a][Math.floor(r * 40) % 3], qx, 0.1, qz, 1, 0.6, 1, 7)); // kleiner Pilz
      else p.push(M.cyl(0.03, 0.035, 0.5 * s, 0x8a5a36, qx, 0.03, qz, 5, PI / 2, r * 20), M.cone(0.05, 0.09, 0x7a5a3a, qx + 0.12, 0.04, qz + 0.1, 5)); // Ast und Zapfen
    } else if (id === 'wiese') {
      if (k < 2) for (let f = 0; f < 4; f++) { const a = f * 1.6 + r * 9; p.push(M.cone(0.03, 0.26 * s, f % 2 ? 0x6cc85a : 0x8ad65c, qx + Math.cos(a) * 0.06, 0.12 * s, qz + Math.sin(a) * 0.06, 4, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)); } // Grasbüschel
      else if (k === 2) { const c = [0xffffff, 0xffe066, 0xff8fab, 0xb39cff, 0x8fd4ff][Math.floor(r * 50) % 5]; for (let f = 0; f < 3; f++) p.push(M.cyl(0.01, 0.012, 0.16, 0x58b04c, qx + (f - 1) * 0.1, 0.08, qz + (f % 2) * 0.08, 4), M.ball(0.05, c, qx + (f - 1) * 0.1, 0.18, qz + (f % 2) * 0.08, 1, 0.6, 1, 6), M.ball(0.02, 0xffd23f, qx + (f - 1) * 0.1, 0.2, qz + (f % 2) * 0.08, 1, 0.6, 1, 5)); } // Gänseblümchen & Co.
      else if (k === 3) p.push(M.ball(0.13 * s, ROCKL, qx, 0.04, qz, 1.3, 0.55, 1, 6)); // Kiesel
      else for (let f = 0; f < 3; f++) p.push(M.cyl(0.07, 0.07, 0.012, 0x5fb84a, qx + Math.cos(f * 2.1) * 0.07, 0.012 + f * 0.002, qz + Math.sin(f * 2.1) * 0.07, 7)); // Klee
    } else {
      if (k < 2) p.push(M.ball(0.14 * s, k ? CAVE : CAVEL, qx, 0.04, qz, 1.3, 0.55, 1, 6), M.ball(0.08 * s, CAVEL, qx + 0.14, 0.03, qz + 0.06, 1.2, 0.5, 1, 6)); // Geröll
      else if (k === 2) gl.push(M.cone(0.05, 0.26 * s, [0xc9a8ff, 0x8fd4ff, 0xff9ad8, 0x9ff0ff][Math.floor(r * 40) % 4], qx, 0.12 * s, qz, 5, 0, 0, (r - 0.1) * 3), M.cone(0.035, 0.16 * s, 0xdfd0ff, qx + 0.07, 0.07 * s, qz + 0.03, 5, 0, 0, -0.5)); // Kristallsplitter
      else if (k === 3) p.push(M.cone(0.1 * s, 0.36 * s, 0x8e84a0, qx, 0.18 * s, qz, 6)); // kleiner Tropfstein
      else { p.push(M.cyl(0.02, 0.03, 0.09, 0xe8e0f0, qx, 0.045, qz, 5)); gl.push(M.ball(0.07, 0x9ff0ff, qx, 0.11, qz, 1, 0.55, 1, 7)); } // Leuchtpilz
    }
  }
  const m = M.model(at(p, A.x, A.z), at(gl, A.x, A.z), false); // nicht aus Blender: viele winzige Teile, bleibt bewusst leicht
  return m;
}

// alles Feste eines Gebiets (wird gebaut, wenn man es betritt)
function areaExtra(id) {
  const A = AREAS[id], g = new THREE.Group();
  g.add(dense(id));
  if (id === 'wald') {
    g.add(bm('a41_krone', at(canopy(), A.x, A.z)));
    g.userData.wipfel = CANOPY.trees.map(([x, z], i) => { const m = wipfel(); m.position.set(A.x + x, 0, A.z + z); m.userData.op = 1; m.userData.see = []; m.traverse(o => { if (o.isMesh) { const c = o.material.clone(); c.transparent = true; m.userData.see.push([o, o.material, c]); } }); g.add(m); return m; });
  }
  if (id === 'wiese') g.add(bach(A.x, A.z));
  if (id === 'hoehle') { const [p, gl] = gleis(); g.add(bmv('a41_gleis', at(p, A.x, A.z), at(gl, A.x, A.z))); }
  g.traverse(o => { if (o.isMesh && o.material?.transparent !== true) o.receiveShadow = true; });
  return g;
}

// ---------- pro Bild ----------
export function sync41(w, s, dt, players) {
  const t = w.target, here = zoneOf(t) === 'island', id = t.x < -150 ? areaOf(t) : null;
  fadePrints(w);
  // Verschenkkiste
  const [kx, kz] = E.kisteAt(s), n = E.kisteOf(s).length, near = here && Math.hypot(kx - t.x, kz - t.z) < 26;
  const km = thing(w, 'kiste41', near ? 'k' : '', kiste), kv = thing(w, 'kiste41v', near && n ? 'v' : '', kisteVoll);
  if (km) { km.position.set(kx, 0, kz); if (kv) kv.position.set(kx, 0, kz); if (Math.hypot(kx - t.x, kz - t.z) < 7) w.tag('kiste41', `🎁 Verschenkkiste${n ? ` · ${n}` : ''}`, kx, 1.5, kz, 'name npc'); }
  // Blätter und Flocken: schweben, drehen sich, sinken ein Stück und steigen wieder
  const kind = here ? E.driftKind(s) : null, keys = kind ? Object.keys(E.drifts(s)) : [];
  const dm = thing(w, 'drift41', keys.length ? kind[0] + keys.join('|') : '', () => { const g = new THREE.Group(); for (const k of keys) { const m = itemModel(kind[0]); m.scale.setScalar(1.5); m.userData.at = k.split(',').map(Number); g.add(m); } return g; });
  if (dm) dm.children.forEach((m, i) => { const [x, z] = m.userData.at, a = w.time * 0.9 + i * 2.1; m.position.set(x + Math.sin(a) * 0.35, 1.05 + Math.sin(a * 1.7) * 0.3, z + Math.cos(a * 0.8) * 0.35); m.rotation.set(Math.sin(a) * 0.5, a * 1.4, Math.cos(a * 1.3) * 0.5); });
  // Gebiete: Baumkronenpfad, Bach, Gleis, kleines Grün
  let ag = null;
  for (const k of Object.keys(AREAS)) { const m = thing(w, 'area41' + k, id === k ? k : '', () => areaExtra(k)); if (m) ag = m; }
  // Kronen des Baumkronenpfads: durchsichtig, solange sie zwischen Kamera und der eigenen Figur hängen
  const pl = players?.[w.meId], cam = w.camera.position;
  if (pl) for (const m of ag?.userData.wipfel || []) {
    const want = segDist3([m.position.x, WIPFEL_Y, m.position.z], [cam.x, cam.y, cam.z], [pl.x, 1 + (pl.fh || 0), pl.z]) < WIPFEL_R ? 0.16 : 1, u = m.userData;
    if (Math.abs(u.op - want) < 0.01) { if (want === 1 && u.thru) { u.thru = false; for (const [o, orig] of u.see) o.material = orig; } continue; } // wieder ganz da: zurück zum normalen Material
    if (!u.thru) { u.thru = true; for (const [o, , c] of u.see) o.material = c; } // eigenes, von Anfang an durchsichtiges Material (wie seeThrough in world-extra6.js)
    u.op += (want - u.op) * Math.min(1, dt * 6);
    for (const [, , c] of u.see) { c.opacity = u.op; c.depthWrite = u.op > 0.95; }
  }
  if (id === 'wiese' && Math.random() < dt * 6) w.burst(AREAS.wiese.x + BACH.fall[0] + (Math.random() - 0.5) * 0.6, AREAS.wiese.z + BACH.fall[1] + 1.05, 'water', 0.1); // Gischt am Fuß des Wasserfalls
  // Lore: steht leer am Einstieg – oder fährt mit dem, der drinsitzt
  if (id === 'hoehle') {
    const A = AREAS.hoehle, riders = Object.values(players || {}).filter(p => p.pose === 'sit' && p.x < -150 && areaOf(p) === 'hoehle' && trackDist(p.x - A.x, p.z - A.z) < 0.5);
    const L = (w.lore41m ||= []);
    while (L.length < Math.max(1, riders.length)) { const m = lore(); w.scene.add(m); L.push(m); }
    L.forEach((m, i) => {
      const r = riders[i]; m.visible = !!r || i === 0;
      if (r) { m.position.set(r.x, 0, r.z); m.rotation.y = r.ry + PI / 2; } else if (i === 0) { m.position.set(A.x + LORE_AT[0], 0, A.z + LORE_AT[1]); m.rotation.y = trackAt(1.6).a + PI / 2; }
    });
    // Kristalle am Gleis: nur während der eigenen Fahrt (client/fun18.js setzt w.gems41 = [erwischt?])
    const G = (w.gems41m ||= LORE_SPOTS.map((q, i) => { const m = gem(i); m.position.set(A.x + q[0], 0, A.z + q[1]); m.rotation.y = i; w.scene.add(m); return m; }));
    G.forEach((m, i) => { m.visible = !!w.gems41 && !w.gems41[i]; if (m.visible) m.position.y = Math.sin(w.time * 3 + i) * 0.04; });
  } else { for (const m of w.lore41m || []) m.visible = false; for (const m of w.gems41m || []) m.visible = false; }
}

// Bauplan-Modus (tools/capture-world.py): alles, was sonst nur in bestimmten Momenten gebaut wird
export function __capture() { kiste(); kisteVoll(); lore(); wipfel(); for (let i = 0; i < 3; i++) gem(i); }
