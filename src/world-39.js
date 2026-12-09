// Inselleben 39 „Inselfieber“ – was man davon sieht: Sammler am Dorfplatz, der Otter im Wasser, der Wespenschwarm,
// bunte Lichter in den Winterbäumen.
import * as THREE from '../vendor/three.module.min.js';
import { RES_SPOTS } from './data.js';
import { resAt } from './state.js';
import { zoneOf } from './newleaf.js';
import { figure, thing } from './world-35.js';
import * as E from './extras39.js';
import { COLLECT } from './talk39.js';

const head = m => (m.userData.headTop || 1.3) + 0.3;
const LIGHTS = [0xff5a4a, 0xffd24a, 0x5ab4ff, 0x7fe07a, 0xff9ad0, 0xffffff];
export function sync39(w, s, dt) {
  const t = w.target, here = zoneOf(t) === 'island', kind = here ? E.colOf(s) : null, [cx, cz] = E.COL_AT;
  // Sammler am Dorfplatz
  for (const k of Object.keys(COLLECT)) {
    const c = COLLECT[k], m = figure(w, 'col39' + k, c.id, kind === k, cx, cz, -0.6, dt);
    if (m) w.tag('col39' + k, `${c.icon} ${c.name}`, cx, head(m), cz, 'name npc');
  }
  // Otter: treibt auf dem Rücken dort, wo getaucht wurde
  const o = E.otterNow(s), om = figure(w, 'otter39', 'ole', !!o && Number.isFinite(o.x) && Math.hypot(o.x - t.x, o.z - t.z) < 30, (o?.x || 0) + 0.9, (o?.z || 0) + 0.3, 0.6, dt, true);
  if (om) { om.position.y = -0.1 + Math.sin(w.time * 1.6) * 0.05; w.tag('otter39', '🦦 Ole', om.position.x, 0.8, om.position.z, 'name npc'); }
  // Wespen: der Schwarm kreist um den eigenen Kopf
  // shortcut: nur der Gejagte sieht ihn – Mitspieler brauchen ihn erst, wenn sie beim Fangen helfen können sollen
  const ws = thing(w, 'wasp39', E.waspOf(s, w.key35) ? 'w' : '', () => {
    const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.035, 6, 5);
    for (let i = 0; i < 7; i++) g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i % 2 ? 0x2a2420 : 0xf6c21a })));
    return g;
  });
  if (ws) { ws.position.set(t.x, 0, t.z); ws.children.forEach((b, i) => { const a = w.time * (5 + i * 0.6) + i * 0.9, r = 0.45 + (i % 3) * 0.12; b.position.set(Math.cos(a) * r, 1.15 + Math.sin(a * 1.7 + i) * 0.22, Math.sin(a) * r); }); }
  // Winter: bunte Lichter in den Bäumen ringsum (neu gesetzt, wenn man weiterzieht oder ein Baum dazukommt/verschwindet)
  const win = here && E.winter(s), sig = win ? `${Math.round(t.x / 6)},${Math.round(t.z / 6)},${s.day},${Object.keys(s.trees?.add || {}).length},${Object.keys(s.trees?.rm || {}).length}` : '';
  const lm = thing(w, 'lights39', sig, () => {
    const spots = [...new Set([...Object.keys(RES_SPOTS), ...Object.keys(s.trees?.add || {})])].filter(k => resAt(s, k) === 'tree').map(k => k.split(',').map(Number)).filter(([x, z]) => Math.abs(x - t.x) < 22 && Math.abs(z - t.z) < 22);
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 6, 5), new THREE.MeshBasicMaterial(), Math.max(1, spots.length * 7)), M = new THREE.Matrix4(), col = new THREE.Color();
    spots.forEach(([x, z], j) => { for (let i = 0; i < 7; i++) { const a = i * 0.9 + j, r = 0.75 - (i % 3) * 0.12; M.makeTranslation(x + Math.cos(a) * r, 1.25 + (i % 4) * 0.27, z + Math.sin(a) * r); im.setMatrixAt(j * 7 + i, M); im.setColorAt(j * 7 + i, col.setHex(LIGHTS[(i + j) % 6])); } });
    im.count = spots.length * 7; im.frustumCulled = false;
    return im;
  });
  if (lm) lm.material.color.setScalar(0.75 + Math.sin(w.time * 3) * 0.25); // gemeinsames Funkeln
}
