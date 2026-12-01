// Welt für Inselleben 22 „Rund ums Haus“: die Blüteninsel (z = -2100). Jede Ausbaustufe baut die Insel neu und größer:
// Stufe 1 Kirschblütenhain mit Liebesbank und Steg, Stufe 2 Teehaus und Wunschbrunnen, Stufe 3 Lichtergarten mit goldenen
// Blüten und Sternenpavillon. Begehbar ist, was extras22.js (blocked22) sagt.
import * as THREE from '../vendor/three.module.min.js';
import * as M from './models.js';
import { placeable } from './nature.js';
import * as E from './extras22.js';
import { bmv } from './blend.js';

const PI = Math.PI;
function plane(g, w, d, col, y, x, z, opt = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, Math.ceil(w / 2.5), Math.ceil(d / 2.5)), new THREE.MeshLambertMaterial({ color: col, ...opt }));
  m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m);
  return m;
}
function disc(g, r, col, y, x, z) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.01, r, 48, Math.ceil(r / 1.5)), new THREE.MeshLambertMaterial({ color: col })); // in Ringen unterteilt, damit die Krümmung der Welt mitgeht
  m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m);
  return m;
}
const put = (g, m, x, z, ry = 0, s = 1) => { m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(s); m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.add(m); return m; };
const lantern = (x, z, p, gl) => { p.push(M.cyl(0.08, 0.1, 0.08, 0x6a5a4a, x, 0.04, z, 8), M.cyl(0.035, 0.035, 1.3, 0x8a6a4a, x, 0.7, z, 6), M.cone(0.16, 0.14, 0xb8735a, x, 1.48, z, 4, 0, PI / 4)); gl.push(M.ball(0.1, 0xffd0dc, x, 1.32, z, 1, 1.2, 1, 8)); };

function build(st) {
  const g = new THREE.Group(), X = E.ISLE.x, Z = E.ISLE.z, R = E.STAGES[st - 1][2], p = [], gl = [], lights = [];
  plane(g, 160, 160, 0x58bcd6, -0.06, X, Z);                // Meer
  disc(g, R + 1.4, 0x7fd6e8, -0.04, X, Z);                   // flaches Wasser
  disc(g, R + 0.6, 0xf3deb0, -0.02, X, Z);                   // Sandrand
  disc(g, R - 0.4, 0x9ad884, -0.01, X, Z);                   // Wiese
  let seed = 7 + st; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < R * 14; i++) { const a = rnd() * PI * 2, r = Math.sqrt(rnd()) * (R - 0.8); p.push(M.ball(0.05, rnd() < 0.5 ? 0xffc4d6 : 0xffffff, X + Math.cos(a) * r, 0.0, Z + Math.sin(a) * r, 1.2, 0.15, 0.9, 5)); } // Blütenblätter im Gras
  // Steg und Boot im Süden
  for (let z = R - 0.8; z <= R + 2.4; z += 0.46) p.push(M.box(1.5, 0.07, 0.4, Math.round(z * 10) % 2 ? 0xc89a66 : 0xb88a58, X, z > R ? 0.16 : 0.035, Z + z));
  for (const s of [-1, 1]) for (const z of [R + 0.3, R + 1.3, R + 2.3]) p.push(M.cyl(0.08, 0.09, 0.9, 0x8a6a4a, X + s * 0.8, 0.1, Z + z, 7));
  p.push(M.box(0.9, 0.34, 2.0, 0xffffff, X + 1.7, 0.1, Z + R + 1.5), M.box(0.94, 0.08, 2.04, 0xff8fab, X + 1.7, 0.28, Z + R + 1.5));
  // Weg vom Steg zur Liebesbank
  for (let z = R - 1.2; z > -1.2; z -= 0.7) p.push(M.cyl(0.32, 0.34, 0.05, 0xe6dccb, X + (Math.round(z) % 2 ? 0.15 : -0.15), 0.02, Z + z, 10));
  // Kirschbäume
  for (const t of E.TREES22) if (t.st <= st) put(g, placeable('kirschbaum'), X + t.x, Z + t.z, t.x, 1.35);
  // Liebesbank mit Herzbogen
  put(g, placeable('bank'), X + E.BENCH.x, Z + E.BENCH.z, 0);
  for (const s of [-1, 1]) p.push(M.cyl(0.04, 0.04, 1.8, 0xffffff, X + s * 0.95, 0.9, Z + E.BENCH.z - 0.35, 6));
  p.push(M.ball(0.26, 0xff8fab, X - 0.18, 1.95, Z + E.BENCH.z - 0.35, 1, 1, 0.4, 10), M.ball(0.26, 0xff8fab, X + 0.18, 1.95, Z + E.BENCH.z - 0.35, 1, 1, 0.4, 10), M.box(0.37, 0.37, 0.2, 0xff8fab, X, 1.79, Z + E.BENCH.z - 0.35, 0, 0, PI / 4));
  for (const s of [-1, 1]) lantern(X + s * 1.6, Z + E.BENCH.z, p, gl), lights.push([X + s * 1.6, Z + E.BENCH.z]);
  if (st >= 2) {
    const T = E.TEA, tx = X + T.x, tz = Z + T.z; // Teehaus: Holzpodest, helle Wände, geschwungenes Dach, Laternen
    p.push(M.box(T.w * 2 + 0.4, 0.2, T.d * 2 + 0.6, 0xb88a58, tx, 0.1, tz + 0.2), M.box(T.w * 2, 1.4, T.d * 2, 0xfff6ec, tx, 0.9, tz), M.box(T.w * 2 + 0.1, 0.12, T.d * 2 + 0.1, 0x8a4a3a, tx, 1.66, tz));
    p.push(M.cone(T.w * 1.7, 0.9, 0x6a3a3a, tx, 2.15, tz, 4, 0, PI / 4), M.ball(0.08, 0xe0b862, tx, 2.62, tz), M.box(0.7, 1.0, 0.06, 0x8a4a3a, tx, 0.7, tz + T.d + 0.01));
    for (const s of [-1, 1]) { p.push(M.box(0.6, 0.5, 0.05, 0xffe8ee, tx + s * 1.0, 1.0, tz + T.d + 0.01)); gl.push(M.ball(0.12, 0xff9a8a, tx + s * 1.3, 1.45, tz + T.d + 0.4, 1, 1.3, 1, 8)); lights.push([tx + s * 1.3, tz + T.d + 0.4]); }
    const W = E.WELL, wx = X + W.x, wz = Z + W.z; // Wunschbrunnen
    p.push(M.cyl(W.r, W.r + 0.05, 0.6, 0xc8c0b8, wx, 0.3, wz, 16), M.cyl(W.r - 0.12, W.r - 0.12, 0.02, 0x6cc4ff, wx, 0.55, wz, 16));
    for (const s of [-1, 1]) p.push(M.cyl(0.05, 0.05, 1.5, 0x8a6a4a, wx + s * (W.r - 0.1), 0.95, wz, 6));
    p.push(M.cone(W.r + 0.3, 0.5, 0xb8735a, wx, 1.85, wz, 4, 0, PI / 4), M.cyl(0.02, 0.02, W.r * 2 - 0.2, 0x8a6a4a, wx, 1.45, wz, 5, 0, 0, PI / 2), M.cyl(0.1, 0.08, 0.16, 0x8a6a4a, wx, 1.1, wz, 8));
    for (let i = 0; i < 6; i++) p.push(M.ball(0.05, 0xe0b862, wx + (rnd() - 0.5) * 0.8, 0.57, wz + (rnd() - 0.5) * 0.8, 1, 0.3, 1, 6)); // Taler im Brunnen
  }
  if (st >= 3) {
    for (const [x, z] of E.LAMPS22) { lantern(X + x, Z + z, p, gl); lights.push([X + x, Z + z]); }
    p.push(M.box(5.4, 0.18, 1.6, 0x8f603c, X, 0.09, Z + E.GOLD[1][1] + 0.2), M.box(5.2, 0.04, 1.4, 0x6a4a3a, X, 0.19, Z + E.GOLD[1][1] + 0.2));
    for (const [x, z] of E.GOLD) for (let i = 0; i < 3; i++) p.push(M.cyl(0.012, 0.012, 0.3, 0x4f9a52, X + x + (i - 1) * 0.2, 0.36, Z + z, 4), M.ball(0.08, 0xffc83a, X + x + (i - 1) * 0.2, 0.52, Z + z, 1, 0.5, 1, 8));
    put(g, placeable('gartenpavillon'), X + E.PAVILION.x, Z + E.PAVILION.z, 0, 1.7);
    lights.push([X + E.PAVILION.x, Z + E.PAVILION.z]);
  }
  if (st >= 4) { // Koi-Teich mit roter Brücke (Inselleben 23)
    const K = E.KOI, kx = X + K.x, kz = Z + K.z;
    disc(g, K.r + 0.25, 0xd8d2c8, -0.004, kx, kz); disc(g, K.r, 0x5fb8e0, 0.002, kx, kz);
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; p.push(M.ball(0.18, 0xb8b0a4, kx + Math.cos(a) * (K.r + 0.15), 0.03, kz + Math.sin(a) * (K.r + 0.15), 1.2, 0.5, 1, 6)); }
    for (let i = 0; i <= 8; i++) { const x = -2.6 + i * 0.65, y = 0.08 + Math.sin(i / 8 * PI) * 0.45; p.push(M.box(0.62, 0.06, 0.9, 0xb04040, kx + x, y, kz, 0, 0, -Math.cos(i / 8 * PI) * 0.33)); }
    for (const sz of [-0.45, 0.45]) for (let i = 0; i <= 8; i++) { const x = -2.6 + i * 0.65, y = 0.5 + Math.sin(i / 8 * PI) * 0.45; p.push(M.cyl(0.03, 0.03, 0.45, 0xd9485f, kx + x, y - 0.2, kz + sz, 5)); if (i < 8) p.push(M.box(0.66, 0.04, 0.04, 0xd9485f, kx + x + 0.32, y + 0.04 + (Math.sin((i + 1) / 8 * PI) - Math.sin(i / 8 * PI)) * 0.22, kz + sz, 0, 0, Math.atan2(Math.sin((i + 1) / 8 * PI) - Math.sin(i / 8 * PI), 1.4) * 0.6)); }
    for (const [dx, dz, c] of [[-1.0, 1.0, 0xff8a3d], [0.6, 1.3, 0xffffff], [1.2, -0.9, 0xff6b4a], [-0.6, -1.2, 0xffd23f], [0.2, 0.9, 0xff8a3d]]) p.push(M.ball(0.11, c, kx + dx, 0.02, kz + dz, 1.8, 0.35, 0.8, 7));
    for (const [dx, dz] of [[-1.4, -0.4], [1.5, 0.5], [0.4, -1.5]]) p.push(M.ball(0.28, 0x6cc06a, kx + dx, 0.008, kz + dz, 1, 0.08, 1, 10));
  }
  if (st >= 5) { // Himmelsgarten: der uralte Mutterbaum mit Wunschbändern, zweiter Laternenring
    const Mo = E.MOTHER, mx = X + Mo.x, mz = Z + Mo.z;
    p.push(M.cyl(0.55, 0.95, 3.2, 0x7a5040, mx, 1.6, mz, 10), M.cyl(0.25, 0.4, 2.2, 0x7a5040, mx - 0.9, 3.4, mz, 8, 0, 0, 0.7), M.cyl(0.25, 0.4, 2.2, 0x7a5040, mx + 0.9, 3.5, mz + 0.2, 8, 0, 0, -0.7));
    for (const [dx, dy, dz, r] of [[0, 5.0, 0, 2.3], [-2.0, 4.4, 0.4, 1.7], [2.1, 4.5, -0.2, 1.8], [0.4, 4.3, 1.8, 1.6], [-0.6, 4.6, -1.8, 1.6], [1.2, 5.6, 0.8, 1.3]]) p.push(M.ball(r, rnd() < 0.5 ? 0xffc4d6 : 0xffa8c4, mx + dx, dy, mz + dz, 1, 0.85, 1, 10));
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, r = 1.6 + rnd() * 1.2; gl.push(M.box(0.06, 0.5, 0.02, [0xff6b8a, 0xffd23f, 0x6cc4ff, 0x8fd694, 0xb39cff][i % 5], mx + Math.cos(a) * r, 3.0 + rnd() * 0.6, mz + Math.sin(a) * r)); }
    for (const [x, z] of E.LAMPS22B) { lantern(X + x, Z + z, p, gl); lights.push([X + x, Z + z]); }
    lights.push([mx, mz + 2]);
  }
  g.add(bmv('bluete22_' + st, p, gl, false)); // je Stufe ein Stück (world3.glb aus Blender, sonst Grundformen)
  g.userData = { st, lights };
  return g;
}

// Aus zonesW (world-extra.js), jedes Bild
export function zones22(zones, world, s, t, target) {
  const on = target.x > -150 && target.x < 150 && E.zone22(target.z) === 'bluete', st = E.stage(s);
  if (zones.bluete22) zones.bluete22.visible = on && zones.bluete22.userData.st === st;
  if (!on || !st) return on;
  if (zones.bluete22?.userData.st !== st) { if (zones.bluete22) zones.scene.remove(zones.bluete22); zones.bluete22 = build(st); zones.scene.add(zones.bluete22); }
  zones.bluete22.visible = true;
  const X = E.ISLE.x, Z = E.ISLE.z, near = (x, z, r = 7) => Math.hypot(target.x - x, target.z - z) < r;
  if (near(X, Z + E.BENCH.z)) world.tag('bench22', '💞 Liebesbank', X, 2.5, Z + E.BENCH.z - 0.35, 'name npc');
  if (st >= 2 && near(X + E.TEA.x, Z + E.TEA.z, 9)) world.tag('tea22', '🍵 Teehaus', X + E.TEA.x, 3.0, Z + E.TEA.z, 'name npc');
  if (st >= 2 && near(X + E.WELL.x, Z + E.WELL.z, 9)) world.tag('well22', '🪙 Wunschbrunnen', X + E.WELL.x, 2.4, Z + E.WELL.z, 'name npc');
  if (st >= 4 && near(X + E.KOI.x, Z + E.KOI.z, 9)) world.tag('koi22', '🐟 Koi-Teich', X + E.KOI.x, 1.6, Z + E.KOI.z, 'name npc');
  if (st >= 5 && near(X + E.MOTHER.x, Z + E.MOTHER.z, 11)) world.tag('mother22', '🎐 Mutterbaum', X + E.MOTHER.x, 7.2, Z + E.MOTHER.z, 'name npc');
  if (st >= 3 && near(X + E.PAVILION.x, Z + E.PAVILION.z, 9)) world.tag('pav22', '🌠 Sternenpavillon', X + E.PAVILION.x, 4.3, Z + E.PAVILION.z, 'name npc');
  if (Math.random() < 0.12) world.burst(target.x + (Math.random() - 0.5) * 14, target.z + (Math.random() - 0.5) * 10, 'petal', 3 + Math.random() * 2); // Blüten im Wind
  return true;
}
export const lights22 = zones => zones.bluete22?.userData.lights || null;

// Bauplan für Blender (tools/capture-world.py): alle fünf Stufen einmal bauen, blend.js merkt sich die Teile
export function __capture() { for (let st = 1; st <= E.STAGES.length; st++) build(st); }
