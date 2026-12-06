// Grafik für Inselleben 19 „Neue Ufer“: die Sonnenbucht (Ferienhäuser, Rezeption, Palmen, Steg), der Sonnenhang (Obstterrassen,
// Schuppen, Hugos Marktwagen) und die Betriebe in Kiefernwald, Blütenwiese und Kristallhöhle. Aufbau wie world-extra4.js:
// alles Feste wird einmal zu einem Netz verschmolzen, nur was sich ändert (Häuser, Früchte, Betriebe) liegt in eigenen Gruppen.
import * as THREE from '../vendor/three.module.min.js';
import * as M from './models.js';
import { bmv } from './blend.js';
import { placeBorder } from './areaborder.js';
import * as E from './extras19.js';
import { XROOMS, xroomOpen } from './features/home2.js';
import { AREAS, NODES, pathX, areaBlock } from './areas.js';
import { WORKS } from './features/areas2.js';

const PI = Math.PI, at = (q, X, Z) => (q.g.translate(X, 0, Z), q);
const near = (tg, x, z, r) => Math.hypot(x - tg.x, z - tg.z) < r;
// Böden sind unterteilt, damit die Krümmung der Welt mitgeht (sonst kippen große Flächen weg)
function plane(g, w, d, col, y, x, z, opt = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d, Math.ceil(w / 2.5), Math.ceil(d / 2.5)), new THREE.MeshLambertMaterial({ color: col, ...opt }));
  m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m);
  return m;
}
const lantern = (x, z, parts, glow) => { parts.push(M.cyl(0.07, 0.09, 0.08, 0x6a5a4a, x, 0.04, z, 8), M.cyl(0.035, 0.035, 1.3, 0x8a6a4a, x, 0.7, z, 6), M.box(0.2, 0.04, 0.2, 0x6a5a4a, x, 1.36, z), M.cone(0.17, 0.14, 0x6a5a4a, x, 1.62, z, 4, 0, PI / 4)); glow.push(M.box(0.14, 0.18, 0.14, 0xffd890, x, 1.47, z)); };
function palm(x, z, i, parts) {
  const lean = (i % 2 ? 1 : -1) * 0.12, h = 2.6 + (i % 3) * 0.3;
  for (let k = 0; k < 6; k++) parts.push(M.cyl(0.11 - k * 0.008, 0.13 - k * 0.008, h / 6 + 0.03, k % 2 ? 0xb08a58 : 0xa07a4a, x + lean * k * 0.5, h / 12 + k * h / 6, z, 7));
  const tx = x + lean * 2.6;
  for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2 + i; parts.push({ g: new THREE.BoxGeometry(1.25, 0.05, 0.36).translate(0.6, 0, 0).rotateZ(-0.3).rotateY(-a).translate(tx, h, z), c: k % 2 ? 0x4fa156 : 0x5fb866 }); } // Wedel: hängen leicht nach außen
  parts.push(M.ball(0.16, 0x4a8a48, tx, h + 0.02, z), M.ball(0.1, 0x9a6a3a, tx + 0.12, h - 0.14, z + 0.1), M.ball(0.1, 0x9a6a3a, tx - 0.1, h - 0.16, z - 0.06));
}

// ---------- 🏖️ Sonnenbucht ----------
const COT_COL = { cot1: [0xffd0d8, 0xe8707a], cot2: [0xfff0b8, 0xf2a84a], cot3: [0xcfe6f7, 0x4f7fc4] };
function cottage(id, built, up = 0) { // up: Ausbaustufe 0–4 (Sonnenterrasse, Pool, Obergeschoss, Luxus-Resort)
  const p = [], gl = [], [wall, roof] = COT_COL[id], w = E.COT_W, d = E.COT_D, top = up >= 3 ? 1.3 : 0, sd = E.cotSide(id);
  if (!built) { // Bauplatz: abgesteckt, mit Schild
    for (const [x, z] of [[-w, -d], [w, -d], [-w, d], [w, d]]) p.push(M.cyl(0.05, 0.06, 0.6, 0xb08a58, x, 0.3, z, 6), M.ball(0.07, 0xe8707a, x, 0.64, z));
    p.push(M.box(w * 2, 0.02, 0.03, 0xf2e6d0, 0, 0.5, -d), M.box(w * 2, 0.02, 0.03, 0xf2e6d0, 0, 0.5, d), M.box(0.03, 0.02, d * 2, 0xf2e6d0, -w, 0.5, 0), M.box(0.03, 0.02, d * 2, 0xf2e6d0, w, 0.5, 0));
    p.push(M.cyl(0.04, 0.04, 0.9, 0x8a6a4a, 0, 0.45, d + 0.3, 6), M.box(0.8, 0.4, 0.05, 0xfff3e0, 0, 0.95, d + 0.3), M.box(0.5, 0.06, 0.06, roof, 0, 1.0, d + 0.33), M.box(0.5, 0.06, 0.06, roof, 0, 0.88, d + 0.33));
    return [p, gl];
  }
  p.push(M.box(w * 2 + 0.5, 0.18, d * 2 + 1.2, 0xc8a070, 0, 0.09, 0.3)); // Podest mit Veranda
  p.push(M.box(w * 2, 1.5, d * 2, wall, 0, 0.93, 0), M.box(w * 2 + 0.06, 0.1, d * 2 + 0.06, 0xffffff, 0, 1.7, 0));
  for (const s of [-1, 1]) p.push(M.box(w * 2 + 0.5, 0.1, d + 0.55, roof, 0, 2.08 + top, s * (d / 2 + 0.06), 0, s * 0.62));
  p.push(M.box(w * 2 + 0.52, 0.12, 0.16, 0xffffff, 0, 2.5 + top, 0), M.box(0.26, 0.5, 0.26, 0xf2e6d0, w - 0.6, 2.5 + top, -0.3));
  p.push(M.box(0.62, 1.1, 0.06, roof, 0, 0.74, d + 0.02), M.ball(0.045, 0xe0b862, 0.2, 0.74, d + 0.07), M.box(0.74, 0.08, 0.1, 0xffffff, 0, 1.33, d + 0.03));
  for (const x of [-w + 0.6, w - 0.6]) { p.push(M.box(0.6, 0.56, 0.05, 0xffffff, x, 1.05, d + 0.02), M.box(0.7, 0.12, 0.16, 0xb08a58, x, 0.72, d + 0.08), M.ball(0.08, 0xff8fab, x - 0.18, 0.84, d + 0.1), M.ball(0.08, 0xffe39a, x, 0.86, d + 0.1), M.ball(0.08, 0xff8fab, x + 0.18, 0.84, d + 0.1)); gl.push(M.box(0.48, 0.44, 0.02, 0xfff0c0, x, 1.05, d + 0.05)); }
  for (const x of [-w - 0.1, w + 0.1]) p.push(M.cyl(0.05, 0.05, 1.5, 0xffffff, x, 0.93, d + 0.75, 6));
  p.push(M.box(w * 2 + 0.5, 0.08, 0.5, roof, 0, 1.72, d + 0.55, 0, 0.18));
  if (up >= 1) { // Sonnenterrasse: Holzdeck mit zwei Liegen und Sonnenschirm
    const x = sd * E.COT_SIDE;
    p.push(M.box(1.9, 0.12, 1.8, 0xc8a070, x, 0.06, 0), M.cyl(0.03, 0.03, 1.9, 0xffffff, x, 1.0, -0.6, 6), M.cone(0.95, 0.4, roof, x, 2.05, -0.6, 8), M.ball(0.05, 0xffffff, x, 2.28, -0.6));
    [-0.42, 0.42].forEach((dx, i) => p.push(M.box(0.5, 0.08, 1.3, 0xffffff, x + dx, 0.3, 0.1, 0, 0.12), M.box(0.46, 0.04, 1.2, i ? 0x8fd6e8 : roof, x + dx, 0.36, 0.1, 0, 0.12), M.box(0.46, 0.06, 0.4, i ? 0x8fd6e8 : roof, x + dx, 0.5, -0.5, 0, -0.6)));
  }
  if (up >= 2) { // Pool mit Leiter, Schwimmring und Lichtern
    const x = -sd * E.COT_SIDE;
    p.push(M.box(1.9, 0.16, 1.8, 0xf2ead8, x, 0.08, 0), M.box(1.5, 0.05, 1.4, 0x5fc8e8, x, 0.15, 0), ...[-0.14, 0.14].map(dx => M.cyl(0.02, 0.02, 0.5, 0xc8c8d0, x + dx, 0.36, 0.72, 5)), M.box(0.3, 0.02, 0.04, 0xc8c8d0, x, 0.5, 0.72));
    p.push({ g: new THREE.TorusGeometry(0.17, 0.06, 6, 14).rotateX(Math.PI / 2).translate(x + 0.3, 0.2, -0.2), c: 0xff8fab });
    for (const i of [-1, 1]) for (const j of [-1, 1]) gl.push(M.ball(0.05, 0xfff0a8, x + i * 0.85, 0.2, j * 0.8));
  }
  if (up >= 3) { // Obergeschoss mit zwei Fenstern und Balkon
    p.push(M.box(w * 2, 1.3, d * 2, wall, 0, 2.4, 0), M.box(w * 2 + 0.06, 0.1, d * 2 + 0.06, 0xffffff, 0, 3.0, 0), M.box(2.2, 0.08, 0.7, 0xc8a070, 0, 1.79, d + 0.35), M.box(2.2, 0.06, 0.05, 0xffffff, 0, 2.25, d + 0.68));
    for (let i = 0; i < 7; i++) p.push(M.box(0.05, 0.42, 0.05, 0xffffff, -1.05 + i * 0.35, 2.02, d + 0.68));
    p.push(M.box(0.56, 0.9, 0.05, roof, 0, 2.28, d + 0.02));
    for (const x of [-w + 0.6, w - 0.6]) { p.push(M.box(0.6, 0.56, 0.05, 0xffffff, x, 2.4, d + 0.02)); gl.push(M.box(0.46, 0.42, 0.02, 0xfff0a8, x, 2.4, d + 0.05)); }
  }
  if (up >= 4) { // Luxus-Resort: Palmen in Kübeln, Lichterkette, goldene Wetterfahne
    for (const x of [-w - 0.45, w + 0.45]) { p.push(M.cyl(0.2, 0.16, 0.3, 0xfff3e0, x, 0.33, d + 0.75, 10), M.cyl(0.045, 0.06, 0.9, 0x9a7a52, x, 0.9, d + 0.75, 6)); for (let k = 0; k < 5; k++) p.push(M.ball(0.3, 0x4fa05a, x + Math.cos(k * 1.26) * 0.28, 1.4, d + 0.75 + Math.sin(k * 1.26) * 0.28, 1.3, 0.3, 0.7)); }
    for (let i = 0; i < 9; i++) gl.push(M.ball(0.05, i % 2 ? 0xfff0a8 : 0xffc9d6, -w + i * w / 4, 1.6 - Math.sin(i / 8 * Math.PI) * 0.12, d + 0.82));
    p.push(M.cyl(0.02, 0.02, 0.6, 0xe0b862, 0, 2.86 + top, 0, 5), M.box(0.5, 0.03, 0.03, 0xe0b862, 0, 3.0 + top, 0), M.cone(0.07, 0.18, 0xe0b862, 0.3, 3.0 + top, 0, 6, 0, 0, -Math.PI / 2), M.ball(0.06, 0xe0b862, 0, 3.18 + top, 0));
  }
  return [p, gl];
}
function buildBucht() {
  const g = new THREE.Group(), P = E.PLACES.bucht, X = P.x, Z = P.z, parts = [], glow = [];
  plane(g, 150, 150, 0x58bcd6, -0.06, X, Z);                                   // Meer ringsum
  plane(g, P.w * 2 + 5, P.d * 2 + 1.5, 0xf3deb0, -0.02, X, Z + 1.2);            // Sand
  plane(g, P.w * 2 + 5, 3, 0xe6cf9a, -0.012, X, Z - P.d + 2.4);                 // feuchter Sand am Wasser
  plane(g, P.w * 2 + 9, 13, 0x7fd6e8, -0.006, X, Z - P.d - 4.9, { transparent: true, opacity: 0.9 }); // flaches Wasser im Norden
  const foam = plane(g, P.w * 2 + 5, 0.34, 0xffffff, 0.004, X, Z - P.d + 1.6, { transparent: true, opacity: 0.85 });
  // Bohlenweg: vom Steg zur Mitte, Querweg zu den Häusern
  for (let z = -3.0; z <= P.d + 2.3; z += 0.46) parts.push(M.box(1.5, 0.07, 0.4, Math.round(z * 10) % 2 ? 0xc89a66 : 0xb88a58, 0, z > P.d ? 0.16 : 0.035, z));
  for (let x = -8; x <= 8; x += 0.46) if (Math.abs(x) > 0.8) parts.push(M.box(0.4, 0.07, 1.3, Math.round(x * 10) % 2 ? 0xc89a66 : 0xb88a58, x, 0.035, -1.2));
  for (const s of [-1, 1]) for (const z of [P.d + 0.3, P.d + 1.3, P.d + 2.3]) parts.push(M.cyl(0.08, 0.09, 0.9, 0x8a6a4a, s * 0.8, 0.1, z, 7));
  // Boot am Steg
  parts.push(M.box(0.9, 0.34, 2.0, 0xffffff, 1.7, 0.1, P.d + 1.5), M.box(0.94, 0.08, 2.04, 0xe8707a, 1.7, 0.28, P.d + 1.5), M.cone(0.47, 0.6, 0xffffff, 1.7, 0.1, P.d + 0.3, 4, -PI / 2, PI / 4), M.cyl(0.03, 0.03, 1.6, 0x8a6a4a, 1.7, 1.0, P.d + 1.4, 6), M.box(0.02, 0.9, 0.7, 0xfff3e0, 1.7, 1.25, P.d + 1.78));
  // Rezeption: Kiosk mit gestreifter Markise, Glocke und Rettungsring
  const R = E.RECEPTION;
  parts.push(M.box(R.w * 2, 1.3, R.d * 2, 0xfff3e0, R.x, 0.65, R.z), M.box(R.w * 2 + 0.3, 0.1, R.d * 2 + 0.3, 0x8a6a4a, R.x, 1.36, R.z), M.box(R.w * 2 - 0.3, 0.5, 0.06, 0x7a5a3a, R.x, 0.85, R.z + R.d + 0.01), M.box(R.w * 2 + 0.1, 0.08, 0.5, 0xc89a66, R.x, 0.6, R.z + R.d + 0.2));
  for (let i = 0; i < 6; i++) parts.push(M.box(R.w * 2 / 6 + 0.06, 0.06, 0.9, i % 2 ? 0xffffff : 0xe8707a, R.x - R.w + (i + 0.5) * R.w / 3, 1.52, R.z + R.d + 0.2, 0, 0.3));
  parts.push(M.ball(0.09, 0xe0b862, R.x - 0.5, 0.72, R.z + R.d + 0.3, 1, 0.8, 1), M.box(0.3, 0.04, 0.22, 0xffffff, R.x + 0.3, 0.66, R.z + R.d + 0.3), M.cyl(0.04, 0.04, 0.5, 0x8a6a4a, R.x, 1.66, R.z, 6), M.box(0.9, 0.3, 0.05, 0x4f7fc4, R.x, 1.95, R.z + 0.2));
  parts.push({ g: new THREE.TorusGeometry(0.2, 0.06, 6, 14).rotateY(PI / 2).translate(R.x - R.w - 0.04, 0.9, R.z + 0.2), c: 0xe8505a }); // Rettungsring
  // Palmen, Liegen mit Sonnenschirm, Strandkram
  E.PALMS.forEach(([x, z], i) => palm(x, z, i, parts));
  E.LOUNGERS.forEach(([x, z], i) => parts.push(M.box(0.6, 0.1, 1.5, 0xffffff, x, 0.26, z, 0.2), M.box(0.6, 0.1, 0.6, i ? 0x8fd6e8 : 0xffb7c8, x - 0.1, 0.42, z - 0.62, 0.2, -0.7), M.box(0.56, 0.04, 1.4, i ? 0x8fd6e8 : 0xffb7c8, x, 0.33, z, 0.2), ...[[-0.25, -0.6], [0.25, -0.6], [-0.25, 0.6], [0.25, 0.6]].map(([dx, dz]) => M.cyl(0.03, 0.03, 0.24, 0xc89a66, x + dx, 0.12, z + dz, 5))));
  const [ux, uz] = [-7.7, 2.5];
  parts.push(M.cyl(0.035, 0.035, 2.0, 0xffffff, ux, 1.0, uz, 6), M.cone(1.15, 0.5, 0xff8fab, ux, 2.08, uz, 8), M.cone(0.6, 0.27, 0xffffff, ux, 2.22, uz, 8), M.ball(0.06, 0xffffff, ux, 2.38, uz)); // Sonnenschirm
  parts.push(M.ball(0.26, 0xff8fab, -4.6, 0.26, 3.0), M.ball(0.262, 0xffffff, -4.6, 0.26, 3.0, 1, 1, 0.34), M.cone(0.4, 0.45, 0xe6cf9a, 3.4, 0.22, 2.6, 4, 0, PI / 4), M.cyl(0.14, 0.16, 0.3, 0xe6cf9a, 3.0, 0.15, 2.9, 7), M.cone(0.16, 0.2, 0xe6cf9a, 3.0, 0.4, 2.9, 7), M.box(0.02, 0.3, 0.02, 0x8a6a4a, 3.4, 0.6, 2.6), M.box(0.16, 0.1, 0.01, 0xe8707a, 3.48, 0.7, 2.6));
  for (const [x, z, c] of [[-10, -6.8, 0xffc9d6], [-1.5, -7.0, 0xffffff], [6.5, -7.1, 0xffe39a], [10, 4.2, 0xffc9d6], [-10.2, 5.2, 0xffffff], [2.2, 5.6, 0xf2a84a]]) parts.push(M.ball(0.1, c, x, 0.03, z, 1.2, 0.4, 1));
  for (const [x, z] of [[-1.3, 6.5], [1.3, 6.5], [-1.3, 2.4], [1.3, 2.4], [-8, 0.2], [8, 0.2], [-1.3, -2.4], [1.3, -2.4]]) lantern(x, z, parts, glow);
  g.add(bmv('zone_bucht19', parts.map(q => at(q, X, Z)), glow.map(q => at(q, X, Z))), placeBorder('bucht', P)); // Felsen & Seilzaun zeigen, wo die Bucht endet
  g.userData = { foam, cots: {}, lights: [[X, Z + 6.5], [X, Z + 2.4], [X - 8, Z + 0.2], [X + 8, Z + 0.2], [X, Z - 2.4]] };
  return g;
}
function updateBucht(zones, world, s, t) {
  const g = zones.bucht19, U = g.userData, P = E.PLACES.bucht, X = P.x, Z = P.z, tg = world.target;
  U.foam.position.z = Z - P.d + 1.6 + Math.sin(t * 0.9) * 0.22; U.foam.material.opacity = 0.55 + Math.sin(t * 0.9 + 1) * 0.3;
  for (const c of E.COTS) { // Bauplatz oder Haus
    const up = xroomOpen(s, c.id) ? E.cotUp(s, c.id) : 0, built = xroomOpen(s, c.id) ? 1 + up : 0, e = U.cots[c.id]; // 0 Bauplatz, 1 Haus, 2–5 Ausbaustufen
    if (!e || e.built !== built) {
      if (e) g.remove(e.m);
      const [p, gl] = cottage(c.id, built > 0, up), m = bmv(`cot19_${c.id}_${built}`, p, gl);
      m.position.set(X + c.x, 0, Z + c.z); g.add(m);
      U.cots[c.id] = { m, built };
    }
    if (near(tg, X + c.x, Z + c.z, 10)) world.tag('cot19' + c.id, built ? `${XROOMS[c.id].icon} ${XROOMS[c.id].name.replace('Ferienhaus ', '')}${up ? ' ' + E.COT_UP[up - 1][1] : ''}` : '🏗️ Bauplatz', X + c.x, built ? (up >= 3 ? 4.4 : 3.1) : 1.6, Z + c.z + E.COT_D, 'name npc');
  }
  if (near(tg, X + E.RECEPTION.x, Z + E.RECEPTION.z, 10)) world.tag('rez19', s.u19?.pension?.cash > 0 ? '🛎️ Rezeption 🪙' : '🛎️ Rezeption', X + E.RECEPTION.x, 2.6, Z + E.RECEPTION.z + E.RECEPTION.d, 'name npc');
  world.tag('pier19b', '⛵ Zur Insel', X, 1.5, Z + P.d + 2.2, 'name npc');
}

// ---------- 🍎 Sonnenhang ----------
const FRUIT_COL = { apfel: 0xe8445e, birne: 0xc8d86a, kirsche: 0xb8203a, pfirsich: 0xffb07a, orange: 0xf2903a };
function buildHang() {
  const g = new THREE.Group(), P = E.PLACES.hang, X = P.x, Z = P.z, parts = [], glow = [];
  plane(g, 150, 150, 0x8ccf6a, -0.06, X, Z - 30);                               // Hügelland ringsum
  plane(g, 150, 40, 0x58bcd6, -0.05, X, Z + P.d + 21.5);                        // Wasser im Süden
  plane(g, P.w * 2 + 4, P.d * 2 + 1.4, 0x9ad468, -0.02, X, Z);
  [-5.4, -1.8, 1.8].forEach((z, i) => plane(g, P.w * 2 + 2, 2.6, [0x86c85c, 0x92d066, 0x86c85c][i], -0.012, X, Z + z)); // Terrassen
  plane(g, 2.3, P.d * 2 + 1, 0xead9a8, -0.008, X, Z + 0.4);                     // Weg in der Mitte
  // Trockenmauern zwischen den Terrassen
  for (const z of [-3.6, 0, 3.6]) for (let x = -P.w; x <= P.w; x += 0.62) if (Math.abs(x) > 1.4) parts.push(M.box(0.56, 0.22 + ((x * 7 + z * 3) % 3 + 3) % 3 * 0.04, 0.34, [0xcfc6b8, 0xbdb4a6, 0xd8d0c2][Math.abs(Math.round(x * 3 + z)) % 3], x, 0.12, z));
  for (let z = -P.d + 1; z <= P.d + 2.3; z += 0.9) parts.push(M.cyl(0.32, 0.34, 0.05, 0xd8ccb0, (Math.round(z * 2) % 2) * 0.22 - 0.1, 0.02, z, 8));
  // Bäume (Kronen fest, Früchte kommen je nach Tag dazu)
  E.TREES.forEach((T, i) => parts.push(M.cyl(0.13, 0.17, 0.95, 0x9a6a44, T.x, 0.47, T.z, 7), M.ball(0.72, 0x5fb05a, T.x, 1.55, T.z, 1, 0.9, 1, 10), M.ball(0.5, 0x6cc06a, T.x - 0.36, 1.32 + (i % 2) * 0.1, T.z + 0.2, 1, 0.9, 1, 8), M.ball(0.5, 0x4fa156, T.x + 0.38, 1.38, T.z - 0.16, 1, 0.9, 1, 8)));
  // Schuppen des Erntehelfers: Scheune mit Leiter, Kisten und Schubkarre
  const S = E.SHED;
  parts.push(M.box(S.w * 2, 1.4, S.d * 2, 0xc8503a, S.x, 0.7, S.z), ...[-1, 1].map(k => M.box(S.w * 2 + 0.3, 0.1, S.d + 0.5, 0x7a5a4a, S.x, 1.72, S.z + k * (S.d / 2 + 0.04), 0, k * 0.62)), M.box(S.w * 2 + 0.32, 0.1, 0.14, 0x6a4a3a, S.x, 2.06, S.z));
  parts.push(M.box(0.9, 1.0, 0.05, 0xfff3e0, S.x, 0.5, S.z + S.d + 0.01), M.box(0.9, 0.06, 0.06, 0x7a5a4a, S.x, 0.5, S.z + S.d + 0.04, 0, 0, 0.84), M.box(0.9, 0.06, 0.06, 0x7a5a4a, S.x, 0.5, S.z + S.d + 0.04, 0, 0, -0.84));
  for (const [dx, c] of [[-2.0, 0xe8445e], [-2.5, 0xf2903a], [-2.2, 0xc8d86a]]) parts.push(M.box(0.46, 0.3, 0.4, 0xc89a66, S.x + dx, 0.15 + (dx === -2.2 ? 0.3 : 0), S.z + 0.6), ...[0, 1, 2].map(k => M.ball(0.09, c, S.x + dx - 0.12 + k * 0.12, 0.36 + (dx === -2.2 ? 0.3 : 0), S.z + 0.6 + (k % 2) * 0.08)));
  parts.push(M.box(0.7, 0.26, 0.5, 0x6a8a5a, S.x + 2.2, 0.36, S.z + 0.5), M.cyl(0.16, 0.16, 0.08, 0x4a3a3a, S.x + 2.2, 0.16, S.z + 0.86, 10, PI / 2), M.box(0.05, 0.05, 0.8, 0x8a6a4a, S.x + 1.95, 0.45, S.z + 0.05, 0, 0.2), M.box(0.05, 0.05, 0.8, 0x8a6a4a, S.x + 2.45, 0.45, S.z + 0.05, 0, 0.2));
  const L = E.TREES[2];
  parts.push(M.box(0.05, 1.7, 0.05, 0xc89a66, L.x + 0.55, 0.8, L.z + 0.5, 0, -0.3), M.box(0.05, 1.7, 0.05, 0xc89a66, L.x + 0.9, 0.8, L.z + 0.5, 0, -0.3), ...[0.3, 0.7, 1.1, 1.5].map(y => M.box(0.4, 0.04, 0.05, 0xc89a66, L.x + 0.72, y, L.z + 0.74 - y * 0.3)));
  // Hugos Marktwagen: Wagen mit gestreifter Plane, Kisten, Waage und Schild
  const C = E.CART;
  parts.push(M.box(C.w * 2, 0.5, C.d * 2, 0xc89a66, C.x, 0.65, C.z), M.box(C.w * 2 + 0.2, 0.06, C.d * 2 + 0.2, 0x8a6a4a, C.x, 0.93, C.z), ...[-1, 1].map(k => M.cyl(0.32, 0.32, 0.08, 0x6a4a3a, C.x + k * (C.w - 0.4), 0.32, C.z + C.d + 0.05, 12, PI / 2)), ...[[-C.w, -C.d], [C.w, -C.d], [-C.w, C.d], [C.w, C.d]].map(([x, z]) => M.cyl(0.04, 0.04, 1.2, 0x8a6a4a, C.x + x, 1.5, C.z + z, 6)));
  for (let i = 0; i < 7; i++) parts.push(M.box(C.w * 2 / 7 + 0.05, 0.06, C.d * 2 + 0.7, i % 2 ? 0xffffff : 0x5fae7a, C.x - C.w + (i + 0.5) * C.w * 2 / 7, 2.12, C.z + 0.1, 0, 0.14));
  [[-0.9, 0xe8445e], [-0.3, 0xf2903a], [0.3, 0xffe39a], [0.9, 0x8fd07a]].forEach(([dx, c]) => parts.push(M.box(0.46, 0.14, 0.5, 0xb08a58, C.x + dx, 1.03, C.z + 0.2), ...[0, 1, 2, 3].map(k => M.ball(0.09, c, C.x + dx - 0.13 + (k % 2) * 0.26, 1.14, C.z + 0.08 + Math.floor(k / 2) * 0.24))));
  parts.push(M.box(1.3, 0.34, 0.05, 0xfff3e0, C.x, 2.5, C.z + C.d + 0.3), M.box(0.9, 0.06, 0.06, 0x5fae7a, C.x, 2.5, C.z + C.d + 0.33), M.cyl(0.14, 0.1, 0.06, 0xe0b862, C.x + 1.1, 1.0, C.z - 0.4, 10), M.cyl(0.02, 0.02, 0.24, 0xe0b862, C.x + 1.1, 1.14, C.z - 0.4, 5));
  // Vogelscheuche, Sonnenblumen am Zaun, Lattenzaun, Steg
  parts.push(M.cyl(0.04, 0.04, 1.6, 0x8a6a4a, 1.9, 0.8, -3.4, 6), M.box(1.1, 0.05, 0.05, 0x8a6a4a, 1.9, 1.2, -3.4), M.ball(0.2, 0xf2deb0, 1.9, 1.62, -3.4), M.cone(0.3, 0.28, 0xc89a66, 1.9, 1.86, -3.4, 8), M.box(0.5, 0.5, 0.2, 0xe8707a, 1.9, 1.1, -3.4), M.ball(0.03, 0x4a3a3a, 1.83, 1.66, -3.22), M.ball(0.03, 0x4a3a3a, 1.97, 1.66, -3.22));
  for (let x = -P.w - 0.5; x <= P.w + 0.5; x += 0.55) { parts.push(M.box(0.12, 0.7, 0.05, 0xfff3e0, x, 0.35, -P.d - 0.5), M.cone(0.07, 0.12, 0xfff3e0, x, 0.76, -P.d - 0.5, 4, 0, PI / 4)); if (Math.abs(x) > 1.6) parts.push(M.box(0.12, 0.7, 0.05, 0xfff3e0, x, 0.35, P.d + 0.5), M.cone(0.07, 0.12, 0xfff3e0, x, 0.76, P.d + 0.5, 4, 0, PI / 4)); }
  parts.push(M.box(P.w * 2 + 1, 0.05, 0.03, 0xf2e6d0, 0, 0.5, -P.d - 0.52), M.box(P.w - 1.1, 0.05, 0.03, 0xf2e6d0, -(P.w + 1.6) / 2 - 0.3, 0.5, P.d + 0.48), M.box(P.w - 1.1, 0.05, 0.03, 0xf2e6d0, (P.w + 1.6) / 2 + 0.3, 0.5, P.d + 0.48));
  for (let x = -P.w + 0.6; x <= P.w - 0.6; x += 1.9) if (Math.abs(x) > 2) parts.push(M.cyl(0.03, 0.03, 1.3, 0x5fae7a, x, 0.65, -P.d + 0.2, 5), M.cyl(0.2, 0.2, 0.05, 0xffd23f, x, 1.34, -P.d + 0.26, 12, PI / 2), M.cyl(0.09, 0.09, 0.06, 0x7a5a3a, x, 1.34, -P.d + 0.29, 10, PI / 2), M.ball(0.12, 0x6cc06a, x + 0.12, 0.7, -P.d + 0.2, 1.4, 0.4, 0.8));
  for (let z = P.d + 0.5; z <= P.d + 2.3; z += 0.46) parts.push(M.box(1.5, 0.07, 0.4, Math.round(z * 10) % 2 ? 0xc89a66 : 0xb88a58, 0, 0.14, z));
  for (const s of [-1, 1]) for (const z of [P.d + 0.9, P.d + 2.2]) parts.push(M.cyl(0.08, 0.09, 0.8, 0x8a6a4a, s * 0.8, 0.1, z, 7));
  for (const [x, z] of [[-1.5, 6.6], [1.5, 6.6], [-1.5, 0], [1.5, 0], [-1.5, -6.4], [1.5, -6.4]]) lantern(x, z, parts, glow);
  g.add(bmv('zone_hang19', parts.map(q => at(q, X, Z)), glow.map(q => at(q, X, Z))), placeBorder('hang', P)); // Zaun auch an den Seiten
  // Früchte je Baum: sichtbar, solange heute noch nicht gepflückt wurde
  const fruits = E.TREES.map((T, i) => {
    const c = FRUIT_COL[T.fruit], m = bmv('hangfruit19_' + T.fruit, [[0.5, 1.3, 0.45], [-0.45, 1.55, 0.4], [0.15, 1.9, 0.5], [-0.2, 1.25, 0.62], [0.62, 1.7, -0.05], [-0.62, 1.4, -0.2]].map(([x, y, z]) => M.ball(0.11, c, x, y, z)));
    m.position.set(X + T.x, 0, Z + T.z); g.add(m);
    return m;
  });
  g.userData = { fruits, sig: '', lights: [[X, Z + 6.6], [X, Z], [X, Z - 6.4]] };
  return g;
}
function updateHang(zones, world, s) {
  const U = zones.hang19.userData, P = E.PLACES.hang, H = s.u19?.hang || {}, sig = s.day + '|' + E.TREES.map((_, i) => (H.pick?.[i] === s.day ? 1 : 0)).join(''), tg = world.target;
  if (U.sig !== sig) { U.sig = sig; U.fruits.forEach((m, i) => { m.visible = H.pick?.[i] !== s.day; }); }
  if (near(tg, P.x + E.SHED.x, P.z + E.SHED.z, 10)) world.tag('shed19', '🧺 Erntehelfer', P.x + E.SHED.x, 2.7, P.z + E.SHED.z + E.SHED.d, 'name npc');
  if (near(tg, P.x + E.CART.x, P.z + E.CART.z, 10)) world.tag('cart19', '🛒 Hugos Ankauf', P.x + E.CART.x, 3.0, P.z + E.CART.z + E.CART.d, 'name npc');
  world.tag('pier19h', '⛵ Zur Insel', P.x, 1.5, P.z + P.d + 2.2, 'name npc');
}

// ---------- 🏭 Betriebe in den Gebieten (Bauplatz oder Gebäude nach Stufe) ----------
function betrieb(id, lv) {
  const p = [], gl = [];
  if (!lv) { // Bauplatz
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.push(M.cyl(0.05, 0.06, 0.6, 0xb08a58, x, 0.3, z, 6), M.ball(0.07, 0xf2a84a, x, 0.64, z));
    p.push(M.box(2, 0.02, 0.03, 0xf2e6d0, 0, 0.5, -1), M.box(2, 0.02, 0.03, 0xf2e6d0, 0, 0.5, 1), M.box(0.03, 0.02, 2, 0xf2e6d0, -1, 0.5, 0), M.box(0.03, 0.02, 2, 0xf2e6d0, 1, 0.5, 0), M.cyl(0.04, 0.04, 0.9, 0x8a6a4a, 0, 0.45, 1.25, 6), M.box(0.8, 0.4, 0.05, 0xfff3e0, 0, 0.95, 1.25));
    return [p, gl];
  }
  if (id === 'wald') { // Sägewerk: offener Schuppen, Sägeblatt, Stämme und Bretterstapel
    for (const [x, z] of [[-1, -0.8], [1, -0.8], [-1, 0.8], [1, 0.8]]) p.push(M.cyl(0.07, 0.08, 1.5, 0x8a6a4a, x, 0.75, z, 6));
    p.push(M.box(2.4, 0.1, 1.3, 0x7a5a4a, 0, 1.72, -0.5, 0, -0.5), M.box(2.4, 0.1, 1.3, 0x7a5a4a, 0, 1.72, 0.5, 0, 0.5), M.box(1.5, 0.5, 0.7, 0xb08a58, 0, 0.4, 0), M.cyl(0.36, 0.36, 0.04, 0xc8d0d8, 0.2, 0.78, 0, 16, 0, 0, PI / 2), M.cyl(0.14, 0.14, 1.3, 0x9a6a44, -0.2, 0.8, 0.02, 8, PI / 2));
    for (let i = 0; i < lv + 1; i++) p.push(M.cyl(0.15, 0.15, 1.4, 0x9a6a44, -1.75, 0.15 + (i % 2) * 0.27, -0.5 + Math.floor(i / 2) * 0.34 + (i % 2) * 0.17, 8, PI / 2), M.cyl(0.11, 0.11, 0.02, 0xe6c595, -1.75, 0.15 + (i % 2) * 0.27, 0.21 + Math.floor(i / 2) * 0.34 + (i % 2) * 0.17 - 0.5 + 0.5, 8, PI / 2));
    for (let i = 0; i < lv * 3; i++) p.push(M.box(0.3, 0.05, 1.3, i % 2 ? 0xe6c595 : 0xdcb983, 1.72 + (i % 2) * 0.02, 0.03 + i * 0.055, 0));
  } else if (id === 'wiese') { // Imkerei: Honighäuschen und bunte Bienenkästen
    p.push(M.box(1.4, 1.1, 1.1, 0xfff0b8, 0, 0.55, -0.3), M.box(1.6, 0.1, 0.9, 0xf2a84a, 0, 1.3, -0.62, 0, -0.6), M.box(1.6, 0.1, 0.9, 0xf2a84a, 0, 1.3, 0.02, 0, 0.6), M.box(0.5, 0.8, 0.05, 0xb08a58, 0, 0.4, 0.26), M.cyl(0.22, 0.22, 0.04, 0xf2a84a, 0, 1.25, 0.28, 6, PI / 2), M.cyl(0.14, 0.14, 0.05, 0xffd23f, 0, 1.25, 0.3, 6, PI / 2));
    for (let i = 0; i < lv + 1; i++) { const x = -1.6 + i * 0.75 + (i > 1 ? 1.0 : 0), c = [0xffb7c8, 0xaed6f5, 0xa8e2cf, 0xffe39a, 0xcdb8f5, 0xffc9a8][i % 6]; p.push(M.box(0.5, 0.26, 0.5, c, x, 0.34, 0.9), M.box(0.5, 0.26, 0.5, 0xfff3e0, x, 0.6, 0.9), M.box(0.6, 0.06, 0.6, 0x8a6a4a, x, 0.76, 0.9), M.box(0.04, 0.2, 0.04, 0x8a6a4a, x - 0.2, 0.1, 0.9), M.box(0.04, 0.2, 0.04, 0x8a6a4a, x + 0.2, 0.1, 0.9), M.box(0.2, 0.03, 0.02, 0x4a3a3a, x, 0.3, 1.16)); }
    p.push(M.cyl(0.12, 0.1, 0.18, 0xe58e66, 1.0, 0.09, 0.3, 8), M.ball(0.12, 0xff8fab, 1.0, 0.26, 0.3), M.cyl(0.12, 0.1, 0.18, 0xe58e66, -1.0, 0.09, 0.3, 8), M.ball(0.12, 0xffe39a, -1.0, 0.26, 0.3));
  } else { // Schmelzhütte: Ofen mit Schornstein und Glut, Amboss, Erzlore
    p.push(M.cyl(0.75, 0.85, 1.1, 0x8a8490, 0, 0.55, -0.2, 9), M.cyl(0.5, 0.75, 0.5, 0x7a7480, 0, 1.3, -0.2, 9), M.cyl(0.22, 0.26, 0.9, 0x6a6470, 0.1, 1.95, -0.3, 8), M.box(0.5, 0.42, 0.1, 0x3a3440, 0, 0.42, 0.56));
    gl.push(M.box(0.38, 0.3, 0.06, 0xff9a3a, 0, 0.42, 0.6), M.ball(0.1, 0xffd060, 0.1, 2.44, -0.3));
    p.push(M.box(0.5, 0.2, 0.26, 0x55505a, 1.3, 0.5, 0.5), M.box(0.26, 0.4, 0.2, 0x6a6470, 1.3, 0.2, 0.5), M.box(0.7, 0.06, 0.3, 0x55505a, 1.3, 0.63, 0.5));
    p.push(M.box(0.8, 0.4, 0.6, 0x6a4a3a, -1.4, 0.4, 0.5), ...[[-0.3, 0.28], [0.3, 0.28], [-0.3, -0.28], [0.3, -0.28]].map(([x, z]) => M.cyl(0.12, 0.12, 0.06, 0x3a3440, -1.4 + x, 0.14, 0.5 + z, 10, PI / 2)), ...Array.from({ length: lv * 2 + 1 }, (_, i) => M.ball(0.13, [0x9a948a, 0xc8a070, 0x8a7ad8][i % 3], -1.6 + (i % 3) * 0.2, 0.66 + Math.floor(i / 3) * 0.12, 0.4 + (i % 2) * 0.2, 1, 0.8, 1, 6)));
  }
  if (lv >= 4) p.push(M.cyl(0.04, 0.04, 2.4, 0x8a6a4a, 2.1, 1.2, -1.1, 6), M.box(0.62, 0.36, 0.03, lv >= 5 ? 0xffd23f : 0xff8fab, 2.43, 2.15, -1.1), M.box(0.9, 0.5, 0.05, 0xfff3e0, -0.2, 0.25, 1.5)); // Wimpel und Lieferschild (Stufe 4)
  if (lv >= 5) gl.push(M.ball(0.15, 0xffd23f, 2.1, 2.48, -1.1)); // goldene Leuchtkugel (Stufe 5)
  return [p, gl];
}
// Verschönerung der bestehenden Gebiete: Laternen entlang des Wegs (leuchten nachts), zwei Bänke und eine Tafel am Eingang
function areaDeko(id) {
  const A = AREAS[id], p = [], gl = [], cave = !!A.cave, lights = [];
  for (let z = A.d - 2.5, k = 0; z > -A.d + 2; z -= 4.4, k++) {
    const x = pathX(id, z) + (k % 2 ? 1.45 : -1.45);
    if (NODES[id].some(n => Math.hypot(n.x - x, n.z - z) < 0.9) || areaBlock(id, x, z, 0.5)) continue;
    if (cave) { p.push(M.cyl(0.16, 0.2, 0.14, 0x6a6470, x, 0.07, z, 7), M.cone(0.13, 0.5, 0x8a7ad8, x, 0.4, z, 5)); gl.push(M.cone(0.09, 0.36, 0xb8a8ff, x, 0.42, z, 5)); }
    else lantern(x, z, p, gl);
    lights.push([A.x + x, A.z + z]);
  }
  for (const [z, s] of [[A.d - 5.5, 1], [-A.d + 6, -1]]) { // Bänke am Weg, dem Weg zugewandt
    const x = pathX(id, z) + s * 2.1;
    if (NODES[id].some(n => Math.hypot(n.x - x, n.z - z) < 1.3) || areaBlock(id, x, z, 0.8)) continue;
    p.push(M.box(0.3, 0.07, 1.2, cave ? 0x8a8490 : 0xc89a66, x, 0.4, z), M.box(0.07, 0.5, 1.2, cave ? 0x7a7480 : 0xb08a58, x + s * 0.17, 0.62, z), ...[-0.45, 0.45].map(dz => M.box(0.26, 0.4, 0.08, cave ? 0x6a6470 : 0x8a6a4a, x, 0.2, z + dz)));
  }
  const [bx, bz] = E.boardAt(id); // Tafel am Eingang
  p.push(M.cyl(0.05, 0.05, 1.3, 0x8a6a4a, bx - 0.45, 0.65, bz, 6), M.cyl(0.05, 0.05, 1.3, 0x8a6a4a, bx + 0.45, 0.65, bz, 6), M.box(1.1, 0.7, 0.06, 0xfff3e0, bx, 1.05, bz), M.box(1.2, 0.1, 0.16, 0x8a6a4a, bx, 1.45, bz, 0, 0.5), M.box(0.7, 0.06, 0.02, cave ? 0x8a7ad8 : 0x5fae7a, bx, 1.2, bz + 0.04), M.box(0.5, 0.05, 0.02, 0xd9a0a0, bx - 0.1, 1.05, bz + 0.04), M.box(0.6, 0.05, 0.02, 0xd9a0a0, bx - 0.05, 0.92, bz + 0.04));
  const m = bmv('areadeko19_' + id, p.map(q => at(q, A.x, A.z)), gl.map(q => at(q, A.x, A.z)));
  m.userData.lights = lights;
  return m;
}
// in jedem Gebiet, in dem die Kamera gerade ist: Bauplatz bzw. Gebäude der aktuellen Stufe
function betriebe19(zones, world, s, target) {
  const B = (zones.betr19 ||= {});
  if (!(target.x < -150)) return;
  let id = null, bd = Infinity;
  for (const [k, A] of Object.entries(AREAS)) { const d = Math.abs(target.z - A.z); if (d < bd) { bd = d; id = k; } }
  if (!WORKS[id] || !s.areas?.[id]) return;
  const D = (zones.deko19 ||= {});
  if (!D[id]) { D[id] = areaDeko(id); zones.scene.add(D[id]); zones.areas?.[id]?.userData?.lights?.push(...D[id].userData.lights); } // die Laternen leuchten nachts mit
  for (const [k, q] of Object.entries(D)) q.visible = k === id;
  const lv = E.betrLv(s, id), A = AREAS[id], x = A.x + WORKS[id][0], z = A.z + WORKS[id][1], e = B[id];
  if (!e || e.lv !== lv) {
    if (e) zones.scene.remove(e.m);
    const [p, gl] = betrieb(id, lv), m = bmv(`betrieb19_${id}_${lv}`, p, gl);
    m.position.set(x, 0, z); zones.scene.add(m);
    B[id] = { m, lv };
  }
  for (const [k, q] of Object.entries(B)) q.m.visible = k === id;
  if (near(target, A.x + E.boardAt(id)[0], A.z + E.boardAt(id)[1], 6)) world.tag('board19' + id, '📋', A.x + E.boardAt(id)[0], 1.9, A.z + E.boardAt(id)[1], 'bubble');
  if (near(target, x, z, 9)) world.tag('betr19' + id, lv ? `${E.BETRIEBE[id].icon} ${E.BETRIEBE[id].name}` : '🏗️ Bauplatz', x, lv ? 2.7 : 1.5, z, 'name npc');
}

// Aus zonesW (world-extra.js): true, wenn die Kamera in der Sonnenbucht oder am Sonnenhang ist
export function zones19(zones, world, s, t, target) {
  betriebe19(zones, world, s, target);
  if (!(target.x < -150)) { for (const q of Object.values(zones.betr19 || {})) q.m.visible = false; for (const q of Object.values(zones.deko19 || {})) q.visible = false; }
  const mid = target.x > -150 && target.x < 150, z = mid ? E.zone19(target.z) : null;
  if (zones.bucht19) zones.bucht19.visible = z === 'bucht';
  if (zones.hang19) zones.hang19.visible = z === 'hang';
  if (!z) return false;
  if (z === 'bucht') { if (!zones.bucht19) { zones.bucht19 = buildBucht(); zones.scene.add(zones.bucht19); } updateBucht(zones, world, s, t); }
  else { if (!zones.hang19) { zones.hang19 = buildHang(); zones.scene.add(zones.hang19); } updateHang(zones, world, s); }
  return true;
}
export const lights19 = (zones, target) => (target.z < -1650 ? zones.hang19 : zones.bucht19)?.userData.lights || null;

// Bauplan für Blender (tools/capture-world.py): jede Variante einmal bauen – Bucht, Hang (mit Früchten), Häuschen als Bauplatz
// und fertig, Betriebe auf jeder Stufe und die Verschönerung jedes Gebiets
export function __capture() {
  buildBucht(); buildHang();
  for (const c of E.COTS) for (let n = 0; n <= 1 + E.COT_UP.length; n++) bmv(`cot19_${c.id}_${n}`, ...cottage(c.id, n > 0, Math.max(0, n - 1)));
  for (const id of Object.keys(WORKS)) { areaDeko(id); for (let lv = 0; lv <= E.BETRIEB_COST.length; lv++) bmv(`betrieb19_${id}_${lv}`, ...betrieb(id, lv)); }
}
