// Welt für Inselleben 24 „Inselzauber“: Andenkenstände, Wildkamera, Raupenkasten, Kristallbecken (mit wachsenden Kristallen),
// Flaschenpost-Pfahl (und angespülte Antworten), Vogelscheuchen-Platz, Laternenstand (und aufsteigende Wunschlaternen) –
// dazu glitzern die Entdeckungen, sobald man sie finden kann. Jeder Ort hat eine eigene Gruppe, sichtbar nur dort.
import * as THREE from '../vendor/three.module.min.js';
import * as M from './models.js';
import { bmv } from './blend.js';
import { placeable } from './nature.js';
import { makeFurniture } from './furniture.js';
import { model as asset } from './assets.js';
import { AREAS } from './areas.js';
import * as E19 from './extras19.js';
import * as E22 from './extras22.js';
import * as E from './extras24.js';

const PI = Math.PI;
const shadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };
const origin = id => (id === 'bluete' ? [E22.ISLE.x, E22.ISLE.z] : E19.PLACES[id] ? [E19.PLACES[id].x, E19.PLACES[id].z] : [AREAS[id].x, AREAS[id].z]);
const furn = k => asset(k) || makeFurniture(k);

// Farben und Ware je Stand: [Markise, Holz, Ware]
const LOOK = {
  wald: [0x4f9a52, 0x8f603c, (p, x) => p.push(M.cone(0.05, 0.12, 0x9a6a3a, x, 0.98, 0.25, 7, PI), M.ball(0.045, 0x8a5a2a, x, 1.04, 0.25))],
  wiese: [0xffd23f, 0xc99260, (p, x, i) => p.push(M.ball(0.06, [0xffffff, 0xff8fab, 0xb39cff][i % 3], x, 1.0, 0.25, 1, 0.5, 1), M.ball(0.03, 0xffd23f, x, 1.03, 0.25))],
  hoehle: [0x8a5ad8, 0x6a6472, (p, x, i) => p.push(M.cone(0.05, 0.16, [0xbfe8ff, 0xb39cff, 0xff8fab][i % 3], x, 1.02, 0.25, 6))],
  bucht: [0x4fb8a8, 0xd8c8a8, (p, x, i) => p.push(M.ball(0.06, [0xffd8c8, 0xff8a3d, 0xffffff][i % 3], x, 0.98, 0.25, 1, 0.5, 1))],
  hang: [0xe8404a, 0xc99260, (p, x, i) => p.push(M.ball(0.065, [0xe8445e, 0xc8d86a, 0xff8a3d][i % 3], x, 1.0, 0.25))],
  bluete: [0xff8fab, 0x6a3a2a, (p, x, i) => p.push(M.ball(0.06, [0xffc4d6, 0xffffff, 0xffa8c4][i % 3], x, 1.0, 0.25, 1, 0.7, 1))],
};
function stand(id) { // Marktstand: Theke, zwei Pfosten, gestreifte Markise, Ware, Schild, Laterne
  const [awn, wood, ware] = LOOK[id], p = [], g = [];
  p.push(M.box(1.5, 0.9, 0.7, wood, 0, 0.45, 0), M.box(1.6, 0.08, 0.8, 0xfff3e0, 0, 0.94, 0.02));
  for (const x of [-0.72, 0.72]) p.push(M.cyl(0.04, 0.04, 1.1, wood, x, 1.5, -0.3, 6));
  for (let i = 0; i < 6; i++) p.push(M.box(0.28, 0.05, 0.9, i % 2 ? 0xffffff : awn, -0.7 + i * 0.28, 2.02, 0.05, 0, 0.22));
  for (let i = 0; i < 6; i++) p.push(M.cone(0.13, 0.14, i % 2 ? 0xffffff : awn, -0.7 + i * 0.28, 1.84, 0.52, 3, PI));
  [-0.5, -0.2, 0.1, 0.4].forEach((x, i) => ware(p, x, i));
  p.push(M.box(0.7, 0.24, 0.04, 0xfff3e0, 0, 0.55, 0.36), M.box(0.74, 0.28, 0.03, awn, 0, 0.55, 0.35));
  p.push(M.cyl(0.012, 0.012, 0.3, 0x3a3440, 0.6, 1.72, 0.3, 4));
  g.push(M.ball(0.08, 0xfff0a8, 0.6, 1.52, 0.3, 1, 1.2, 1));
  return bmv('stand24_' + id, p, g);
}
// Werkstücke
const WORK = {
  wald: () => { // Wildkamera auf einem Dreibein, daneben ein Schild
    const p = [], g = [];
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; p.push(M.cyl(0.015, 0.02, 0.95, 0x3a3440, Math.cos(a) * 0.16, 0.45, Math.sin(a) * 0.16, 5, Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32)); }
    p.push(M.box(0.26, 0.2, 0.16, 0x5a6a4a, 0, 0.98, 0), M.cyl(0.06, 0.06, 0.08, 0x2a2a32, 0, 0.98, 0.11, 10, PI / 2), M.cyl(0.04, 0.04, 0.09, 0x6cc4ff, 0, 0.98, 0.12, 10, PI / 2), M.box(0.3, 0.04, 0.2, 0x4a5a3a, 0, 1.1, 0));
    p.push(M.cyl(0.03, 0.03, 0.8, 0x8f603c, 0.5, 0.4, 0.2, 6), M.box(0.4, 0.26, 0.04, 0xfff3e0, 0.5, 0.82, 0.22), M.box(0.1, 0.1, 0.045, 0x5a6a4a, 0.5, 0.82, 0.23));
    g.push(M.ball(0.02, 0x8fff8a, 0.09, 1.04, 0.09));
    return bmv('cam24', p, g);
  },
  wiese: () => { // Raupenkasten: Holzkasten mit Gaze-Seiten, Dächlein, Blätter darin
    const p = [];
    p.push(M.box(0.8, 0.08, 0.6, 0xc99260, 0, 0.44, 0));
    for (const [x, z] of [[-0.37, -0.27], [0.37, -0.27], [-0.37, 0.27], [0.37, 0.27]]) p.push(M.box(0.06, 0.9, 0.06, 0x8f603c, x, 0.45, z));
    p.push(M.box(0.74, 0.44, 0.02, 0xe8f6ea, 0, 0.7, 0.27), M.box(0.74, 0.44, 0.02, 0xe8f6ea, 0, 0.7, -0.27), M.box(0.02, 0.44, 0.52, 0xe8f6ea, 0.37, 0.7, 0), M.box(0.02, 0.44, 0.52, 0xe8f6ea, -0.37, 0.7, 0));
    p.push(M.box(0.9, 0.06, 0.44, 0x4f9a52, 0, 1.0, 0.12, 0, -0.5), M.box(0.9, 0.06, 0.44, 0x4f9a52, 0, 1.0, -0.12, 0, 0.5));
    for (let i = 0; i < 5; i++) p.push(M.ball(0.08, 0x6cc06a, -0.25 + i * 0.12, 0.54, (i % 2 ? 0.08 : -0.08), 1.4, 0.3, 0.8));
    return bmv('raupe24', p);
  },
  hoehle: () => { // Kristallbecken: Steinkranz, leuchtendes Wasser
    const p = [], g = [];
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; p.push(M.ball(0.22, i % 2 ? 0x7a7488 : 0x8a8498, Math.cos(a) * 0.95, 0.1, Math.sin(a) * 0.95, 1.2, 0.6, 1)); }
    p.push(M.cyl(0.9, 0.9, 0.05, 0x5a4a6a, 0, 0.02, 0, 20));
    g.push(M.cyl(0.82, 0.82, 0.02, 0x8fd8ff, 0, 0.08, 0, 20));
    return bmv('becken24', p, g);
  },
  bucht: () => { // Flaschenpost-Pfahl: Pfahl mit Glocke, Korb voller Flaschen, Kiste mit Papier
    const p = [], g = [];
    p.push(M.cyl(0.06, 0.07, 1.6, 0xb8a890, 0, 0.8, 0, 7), M.box(0.5, 0.05, 0.05, 0xb8a890, 0.18, 1.5, 0), M.cone(0.08, 0.12, 0xd8a84a, 0.36, 1.36, 0, 10), M.ball(0.025, 0xd8a84a, 0.36, 1.29, 0));
    p.push(M.cyl(0.24, 0.2, 0.26, 0xc8a06a, -0.4, 0.13, 0.2, 12));
    for (let i = 0; i < 4; i++) p.push(M.cyl(0.04, 0.045, 0.24, [0x8fd6b8, 0x9ad8f0, 0xb8e8c8, 0x6cc4ff][i], -0.46 + (i % 2) * 0.12, 0.34, 0.14 + Math.floor(i / 2) * 0.12, 8, 0.2, 0, (i - 1.5) * 0.15));
    p.push(M.box(0.34, 0.22, 0.26, 0x8f603c, 0.35, 0.11, 0.3), M.box(0.26, 0.02, 0.2, 0xfff3e0, 0.35, 0.23, 0.3));
    g.push(M.ball(0.05, 0xfff0a8, 0.2, 1.62, 0));
    return bmv('post24', p, g);
  },
  hang: () => { // Vogelscheuchen-Platz: Erdhügel, Schild
    const p = [];
    p.push(M.ball(0.55, 0x9a7a5a, 0, 0, 0, 1, 0.25, 1), M.cyl(0.03, 0.03, 0.7, 0x8f603c, 0.6, 0.35, 0.35, 6), M.box(0.42, 0.24, 0.04, 0xfff3e0, 0.6, 0.66, 0.37), M.box(0.18, 0.06, 0.045, 0xe8c86a, 0.6, 0.66, 0.38));
    return bmv('scare24', p);
  },
  bluete: () => { // Laternenstand: kleiner Holzpavillon, Laternen am Dachrand
    const p = [], g = [];
    for (const [x, z] of [[-0.55, -0.45], [0.55, -0.45], [-0.55, 0.45], [0.55, 0.45]]) p.push(M.cyl(0.04, 0.04, 1.5, 0x8a3a2a, x, 0.75, z, 6));
    p.push(M.box(1.3, 0.08, 1.1, 0x6a3a2a, 0, 1.52, 0), M.cone(0.95, 0.42, 0x8a3a3a, 0, 1.78, 0, 4, 0, PI / 4), M.ball(0.06, 0xe0b862, 0, 2.02, 0));
    p.push(M.box(1.0, 0.7, 0.5, 0xc99260, 0, 0.35, -0.1), M.box(1.04, 0.05, 0.54, 0xfff3e0, 0, 0.72, -0.1));
    for (const x of [-0.3, 0, 0.3]) p.push(M.ball(0.08, 0xffc4d6, x, 0.82, -0.1, 1, 1.2, 1));
    for (const [x, z] of [[-0.55, 0.5], [0.55, 0.5], [0, 0.55]]) { p.push(M.cyl(0.005, 0.005, 0.2, 0x3a3440, x, 1.38, z, 3)); g.push(M.ball(0.09, 0xffb8c8, x, 1.2, z, 1, 1.25, 1)); }
    return bmv('laterne24', p, g);
  },
};
const bottle = () => bmv('flasche24', [M.cyl(0.07, 0.07, 0.3, 0x8fd6b8, 0, 0.07, 0, 10, 0, 0, PI / 2), M.cyl(0.03, 0.04, 0.1, 0x8fd6b8, 0.19, 0.07, 0, 8, 0, 0, PI / 2), M.cyl(0.03, 0.03, 0.04, 0xa07a4a, 0.26, 0.07, 0, 8, 0, 0, PI / 2), M.box(0.14, 0.04, 0.06, 0xfff3e0, -0.02, 0.07, 0)]);

// Bauplan für Blender (tools/capture-world.py): jedes Stück einmal bauen
export function __capture() { for (const id of E.PLACE_IDS) { stand(id); WORK[id](); } bottle(); }

function build(id) {
  const g = new THREE.Group(), [ox, oz] = origin(id), P = E.PL[id];
  g.position.set(ox, 0, oz);
  const st = shadow(stand(id)); st.position.set(P.stand[0], 0, P.stand[1]); g.add(st);
  const w = shadow(WORK[id]()); w.position.set(P.work[0], 0, P.work[1]); g.add(w);
  g.userData = { work: w, sig: '', crys: [], bottle: null, scare: null, fly: [], flyN: -1 };
  return g;
}
const GEM_COL = { klar: 0xbfe8ff, amethyst: 0x8a5ad8, rubin: 0xe8404a, saphir: 0x3f6fd8, opal: 0xf2e8ff, gold: 0xe0b862 };
const crystalMesh = k => M.model([0, 1, 2, 3].flatMap(i => { const a = i / 4 * PI * 2, r = i ? 0.09 : 0, h = i ? 0.22 : 0.34; return [M.cyl(h * 0.2, h * 0.22, h * 0.7, GEM_COL[k], Math.cos(a) * r, h * 0.35, Math.sin(a) * r, 6), M.cone(h * 0.2, h * 0.32, GEM_COL[k], Math.cos(a) * r, h * 0.86, Math.sin(a) * r, 6)]; }), [M.ball(0.05, 0xfff0a8, 0, 0.16, 0)]);

// Aus zonesW (world-extra.js), jedes Bild
export function zones24(zones, world, s, t, target) {
  const here = E.placeAt(target.x, target.z), Z = (zones.p24 ||= {});
  for (const [k, g] of Object.entries(Z)) g.visible = !!here && here.id === k && E.open24(s, k);
  if (!here || !E.open24(s, here.id)) return;
  const id = here.id, P = E.PL[id], U = s.u24 || {};
  if (!Z[id]) { Z[id] = build(id); zones.scene.add(Z[id]); }
  const g = Z[id], D = g.userData, [ox, oz] = origin(id), near = (x, z, r = 7) => Math.hypot(here.lx - x, here.lz - z) < r;
  D.work.visible = E.workOn(s, id);
  // Zustand, der neue Teile braucht (Kristalle, Flasche, Vogelscheuche)
  const sig = JSON.stringify([U.crys, E.postBack(s).length, E.scareOn(s), s.day]);
  if (D.sig !== sig) {
    D.sig = sig;
    for (const m of D.crys) g.remove(m);
    D.crys = [];
    if (id === 'hoehle') (U.crys || []).forEach((c, i) => {
      if (!c) return;
      const m = crystalMesh(c.k), f = Math.min(1, (s.day - c.day) / E.CRYS_DAYS);
      m.scale.setScalar(0.35 + 0.65 * f);
      m.position.set(P.work[0] + E.SLOTS[i][0], 0.06, P.work[1] + E.SLOTS[i][1]);
      g.add(m); D.crys.push(m);
    });
    if (D.bottle) { g.remove(D.bottle); D.bottle = null; }
    if (id === 'bucht' && E.postBack(s).length) { D.bottle = shadow(bottle()); D.bottle.position.set(E.BOTTLE[0], 0, E.BOTTLE[1]); D.bottle.rotation.y = 0.7; g.add(D.bottle); }
    if (D.scare) { g.remove(D.scare); D.scare = null; }
    if (id === 'hang' && E.scareOn(s)) { D.scare = shadow(placeable('scheuche_' + E.scareOn(s), false)); D.scare.position.set(P.work[0], 0.05, P.work[1]); g.add(D.scare); }
  }
  // Wunschlaternen steigen auf (jeder sieht sie, sobald der Zustand ankommt)
  if (id === 'bluete') {
    const F = U.fly?.day === s.day ? Object.values(U.fly.who || {}) : [], night = U.fly?.day ?? -1;
    if (D.flyN < 0) { D.flyN = F.length; D.flyDay = night; } // beim Ankommen keine alten Laternen nachholen
    if (D.flyDay !== night) { D.flyDay = night; D.flyN = 0; } // neue Nacht: wieder von vorn zählen
    for (let i = D.flyN; i < F.length; i++) {
      const m = furn('laterne_' + F[i]);
      m.position.set(P.work[0] + (i ? 0.6 : -0.4), 1.2, P.work[1] + 0.4);
      g.add(m); D.fly.push({ m, t0: t, sx: (Math.random() - 0.5) * 0.6 });
    }
    D.flyN = F.length;
    D.fly = D.fly.filter(L => {
      const a = t - L.t0;
      if (a > 30) { g.remove(L.m); return false; }
      L.m.position.y = 1.2 + a * 0.55;
      L.m.position.x += Math.sin(a * 0.8) * 0.004 + L.sx * 0.004;
      return true;
    });
  }
  // Entdeckungen glitzern, solange man sie finden kann
  for (const d of E.D24) if (d.place === id && near(d.x, d.z, 9) && E.discNow(s, d) && Math.random() < 0.05) world.burst(ox + d.x + (Math.random() - 0.5) * 0.4, oz + d.z + (Math.random() - 0.5) * 0.4, 'sparkle', 0.15);
  // Namen über Stand und Werkstück
  if (near(P.stand[0], P.stand[1])) world.tag('stand24' + id, `${P.keeper.split(' ')[0]} Andenken`, ox + P.stand[0], 2.5, oz + P.stand[1], 'name npc');
  if (D.work.visible && near(P.work[0], P.work[1])) {
    const ready = id === 'wald' ? E.camReady(s) : id === 'wiese' ? E.larvaReady(s) : id === 'hoehle' ? (U.crys || []).some(c => E.crysReady(s, c)) : id === 'bucht' ? E.postBack(s).length > 0 : false;
    world.tag('work24' + id, `${P.wicon} ${P.wname}${(s.level | 0) < P.lvl ? ` · ab Level ${P.lvl}` : ready ? ' ✨' : ''}`, ox + P.work[0], id === 'hang' && E.scareOn(s) ? 2.6 : 1.9, oz + P.work[1], 'name npc');
  }
  if (id === 'bucht' && D.bottle && near(E.BOTTLE[0], E.BOTTLE[1])) world.tag('bottle24', '🍾', ox + E.BOTTLE[0], 0.8, oz + E.BOTTLE[1], 'bubble');
  if (id === 'wiese' && U.larva && near(P.work[0], P.work[1], 4) && Math.random() < 0.03) world.burst(ox + P.work[0], oz + P.work[1], E.larvaReady(s) ? 'sparkle' : 'leaf', 0.7);
}
