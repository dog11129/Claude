// Grafik für Inselleben 20 „Inseltrubel“: Treibgut-Kisten am Strand, Fähnchen über dem Dorfplatz an Ereignistagen,
// Picknickdecke bzw. Notenständer beim Treffen der Nachbarn – und wo die Nachbarn beim Treffen stehen.
import * as THREE from '../vendor/three.module.min.js';
import * as M from './models.js';
import { bmv } from './blend.js';
import { PLAZA } from './island.js';
import * as E from './extras20.js';

const PI = Math.PI;
const crate = () => bmv('drift20', [M.box(0.6, 0.42, 0.46, 0xb08a58, 0, 0.2, 0, 0.3), M.box(0.64, 0.05, 0.5, 0x8a6a4a, 0, 0.42, 0, 0.3), M.box(0.05, 0.42, 0.5, 0x8a6a4a, -0.22, 0.2, 0.07, 0.3), M.box(0.05, 0.42, 0.5, 0x8a6a4a, 0.22, 0.2, -0.07, 0.3),
  M.ball(0.1, 0x5fae7a, 0.34, 0.06, 0.2, 1.6, 0.4, 1), M.ball(0.07, 0xffc9d6, -0.36, 0.04, -0.16, 1.2, 0.5, 1), M.cyl(0.03, 0.03, 0.5, 0x7a5a3a, 0.3, 0.05, -0.3, 5, 0, 0, PI / 2.2)]);
// Wimpelkette quer über den Dorfplatz: zwei Masten, dazwischen bunte Fähnchen
function bunting() {
  const p = [], cols = [0xff8fab, 0xffe39a, 0xa8e2cf, 0xaed6f5, 0xcdb8f5, 0xffb37a], R = PLAZA.r + 0.3;
  for (const s of [-1, 1]) p.push(M.cyl(0.05, 0.06, 2.8, 0x8a6a4a, s * R, 1.4, 0, 6), M.ball(0.09, 0xe0b862, s * R, 2.85, 0));
  for (let i = 0; i <= 14; i++) { const u = i / 14, x = -R + u * 2 * R, y = 2.7 - Math.sin(u * PI) * 0.55; p.push(M.cone(0.13, 0.26, cols[i % cols.length], x, y - 0.14, 0, 3, PI, 0, 0), M.box(2 * R / 14 + 0.02, 0.015, 0.015, 0xf2e6d0, x, y, 0)); }
  return bmv('bunting20', p);
}
const blanket = () => bmv('picknick20', [M.box(2.2, 0.03, 1.6, 0xe8707a, 0, 0.02, 0), ...[-0.73, 0, 0.73].flatMap(x => [-0.4, 0.4].map(z => M.box(0.36, 0.034, 0.4, 0xffffff, x, 0.021, z))), M.box(0.5, 0.26, 0.36, 0xc89a66, 0.2, 0.17, 0.1), M.cyl(0.03, 0.03, 0.4, 0xc89a66, 0.2, 0.36, 0.1, 5, 0, 0, PI / 2),
  M.ball(0.09, 0xe8445e, -0.5, 0.1, -0.2), M.ball(0.09, 0xf2903a, -0.36, 0.1, -0.05), M.cyl(0.16, 0.16, 0.02, 0xffffff, -0.45, 0.045, 0.35, 10), M.ball(0.08, 0xe2a865, -0.45, 0.09, 0.35, 1.4, 0.7, 1)]);
const stage = () => bmv('musik20', [M.cyl(0.03, 0.03, 1.1, 0x4a3a3a, 0, 0.55, 0, 5), M.box(0.5, 0.36, 0.03, 0x4a3a3a, 0, 1.2, 0, 0, -0.3), M.box(0.42, 0.28, 0.01, 0xfff3e0, 0, 1.21, 0.02, 0, -0.3), ...[0, 1, 2].map(i => M.cyl(0.02, 0.02, 0.5, 0x4a3a3a, Math.cos(i * 2.1) * 0.18, 0.2, Math.sin(i * 2.1) * 0.18, 4, Math.sin(i * 2.1) * 0.5, 0, -Math.cos(i * 2.1) * 0.5))]);

// Beim Treffen stehen die Nachbarn im Kreis um den Treffpunkt (sonst null: sie folgen ihrem Tagesplan)
export const npcOverride20 = (world, s, id) => E.gatherSpot(s, id);

// Aus zonesW (world-extra.js), jedes Bild: alles nur auf der Hauptinsel sichtbar
export function trubel20(zones, world, s, t, target) {
  const U = (zones.t20 ||= { crates: [], sig: '' }), here = Math.abs(target.x) < 150 && Math.abs(target.z) < 150, D = s.t20?.drift, Ev = here ? E.eventOf(s.day) : null;
  const sig = here && D?.day === s.day ? D.list.map((p, i) => (D.got[i] ? '' : p.join())).join('|') : '';
  if (U.sig !== sig) { // Kisten neu setzen: was geöffnet ist, verschwindet
    U.sig = sig;
    for (const m of U.crates) zones.scene.remove(m);
    U.crates = sig ? D.list.flatMap((p, i) => { if (D.got[i]) return []; const m = crate(); m.position.set(p[0], 0, p[1]); zones.scene.add(m); return [m]; }) : [];
  }
  for (const [i, m] of U.crates.entries()) { m.position.y = Math.sin(t * 1.6 + i) * 0.02; if (Math.hypot(m.position.x - target.x, m.position.z - target.z) < 9) world.tag('drift20' + i, '📦', m.position.x, 1.1, m.position.z, 'bubble'); }
  if (Ev && !U.bunting) { U.bunting = bunting(); U.bunting.position.set(PLAZA.x, 0, PLAZA.z - PLAZA.r + 0.4); zones.scene.add(U.bunting); }
  if (U.bunting) U.bunting.visible = !!Ev;
  if (Ev && Math.hypot(PLAZA.x - target.x, PLAZA.z - target.z) < 14) world.tag('event20', `${Ev[1]} ${Ev[2]}`, PLAZA.x, 3.3, PLAZA.z - PLAZA.r + 0.4, 'name npc');
  const G = here ? E.gatherNow(s) : null, kind = G ? Ev[0] : '';
  if (U.kind !== kind) { // Picknickdecke bzw. Notenständer in der Mitte des Treffens
    U.kind = kind;
    if (U.prop) zones.scene.remove(U.prop);
    U.prop = null;
    if (G) { U.prop = kind === 'musik' ? stage() : blanket(); U.prop.position.set(G[2] + (kind === 'musik' ? 0.9 : 0), 0, G[3] + (kind === 'musik' ? 1.2 : 0)); zones.scene.add(U.prop); } // der Notenständer steht vor dem Dorfbaum, nicht darin
  }
  if (G && Math.random() < 0.06) world.burst(G[2] + (Math.random() - 0.5) * 2.4, G[3] + (Math.random() - 0.5) * 2.4, kind === 'musik' ? 'sparkle' : 'heart', 1.4);
}

// Bauplan für Blender (tools/capture-world.py)
export function __capture() { crate(); bunting(); blanket(); stage(); }
