// Inselleben 35 in der Welt: Tiere und Fundstücke in den Becken und auf den Sockeln des Museums, Professor Grabowski,
// Fundsache, der Gestrandete und seine Funkteile, glitzernde Stelle und Geldbaum, Wahrsagerin, Fallgruben, Zeichen über Nachbarn.
import * as THREE from '../vendor/three.module.min.js';
import { itemModel } from './itemmodels.js';
import { makeFurniture } from './furniture.js';
import { makeNpc } from './npc.js';
import { HOME_X } from './state.js';
import { zoneOf } from './newleaf.js';
import { XROOMS } from './extras5.js';
import { CURATOR } from './features/museum35.js';
import * as E from './extras35.js';

const GLASS = new THREE.MeshLambertMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28, depthWrite: false });
const SOCKEL_TOP = 0.58;
// Modell auf eine handliche Größe bringen, längs der x-Achse ausrichten und mittig auf den Boden stellen
function exhibit(id, size) {
  const skel = id.startsWith('skelett_'), inner = skel ? makeFurniture(id) : itemModel(id), g = new THREE.Group();
  let b = new THREE.Box3().setFromObject(inner);
  if (b.max.z - b.min.z > b.max.x - b.min.x) inner.rotation.y = Math.PI / 2;
  inner.scale.multiplyScalar(size / (Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) || 1));
  b = new THREE.Box3().setFromObject(inner);
  inner.position.set(inner.position.x - (b.min.x + b.max.x) / 2, inner.position.y - b.min.y, inner.position.z - (b.min.z + b.max.z) / 2);
  g.add(inner);
  return g;
}
// Aus world-extra3.js (decorFurniture): was im Museum in diesem Becken schwimmt, krabbelt oder auf diesem Sockel steht
export function museumDecor(m, o, f) {
  const ids = o.a || [], tank = f.tank;
  if (tank === 'bug') { const box = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.6, 0.54), GLASS); box.position.y = 0.74; box.renderOrder = 2; m.add(box); }
  if (!ids.length) return null;
  const whole = ids[0].startsWith('skelett_'), list = ids.map((id, i) => { const g = exhibit(id, tank ? 0.25 : whole ? 1.05 : ids.length > 1 ? 0.3 : 0.44); m.add(g); return { g, i, ph: i * 1.9 + 0.3 }; });
  if (!tank) { // Sockel: ein Stück dreht sich langsam, mehrere Teile liegen im Kreis
    list.forEach((L, i) => { const a = i / list.length * Math.PI * 2 + 0.6; L.g.position.set(list.length > 1 ? Math.cos(a) * 0.18 : 0, SOCKEL_TOP, list.length > 1 ? Math.sin(a) * 0.18 : 0); });
    return list.length === 1 && !whole ? t => { list[0].g.rotation.y = t * 0.4; } : null;
  }
  const fish = tank === 'fish', y0 = fish ? 0.6 : 0.46;
  return t => {
    for (const L of list) {
      const a = t * (fish ? 0.55 : 0.8) + L.ph;
      if (fish) { L.g.position.set(Math.sin(a) * 0.24, y0 + 0.02 + (L.i % 3) * 0.11 + Math.sin(a * 2.3) * 0.02, 0.12); L.g.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI; }
      else { const fly = Math.sin(a * 0.7) > 0.3; L.g.position.set(Math.sin(a) * 0.22, y0 + (fly ? 0.2 + Math.sin(a * 3) * 0.05 : 0), Math.cos(a * 1.7) * 0.15); L.g.rotation.y = a; }
    }
  };
}

// Zeichen über einem Nachbarn: Streit, Angebot, wem die Fundsache gehören könnte (nichts = '')
export function mark35(s, id) {
  const f = E.feudNow(s);
  return f && (f.a === id || f.b === id) ? '💢' : E.reqNow(s, id) ? '💬' : '';
}
export const feud35 = (s, a, b) => { const f = E.feudNow(s); return !!f && [f.a, f.b].includes(a) && [f.a, f.b].includes(b); }; // diese zwei haben gerade Streit
// Versteckspiel: wo steht dieser Nachbar gerade versteckt? (null = spielt nicht mit oder ist gefunden)
export function hidePos35(s, id) {
  const h = E.hideNow(s), p = h?.spots[id];
  return p && !h.found.includes(id) ? { x: p[0], z: p[1], walking: false, face: 0, hidden: true } : null;
}

// Ein Ding in der Welt: bauen, wenn sig sich ändert; wegräumen, wenn sig leer ist
export function thing(w, key, sig, make) {
  const T = w.x35 ||= {}, e = T[key], ep = w.assetEpoch | 0; // assetEpoch: nachgeladene Modelle (Möbel) ➜ einmal neu bauen
  if (e && e.sig === sig && e.ep === ep) return e.m;
  if (e) { w.scene.remove(e.m); delete T[key]; }
  if (!sig) return null;
  const m = make(); w.scene.add(m); T[key] = { sig, m, ep };
  return m;
}
export const figure = (w, key, id, on, x, z, ry, dt, lying) => {
  const m = thing(w, key, on ? id : '', () => makeNpc(id));
  if (!m) return null;
  m.position.set(x, lying ? 0.28 : 0, z); m.rotation.set(lying ? -Math.PI / 2 : 0, ry, 0);
  if (!lying) m.userData.update(dt, { speed: 0, talking: false, time: w.time });
  return m;
};
export const xz = k => k.split(',').map(Number);
export function sync35(w, s, dt) {
  const u = s.u35, t = w.target, here = zoneOf(t) === 'island', R = XROOMS.museum, inMus = t.x > 150 && Math.abs(t.z - R.z0) < 20;
  // Museum: der Professor am Eingang
  const pr = figure(w, 'grabo', 'grabo', inMus, HOME_X + CURATOR[0], R.z0 + CURATOR[1], -0.5, dt);
  if (pr) w.tag('grabo35', '🧐 Professor Grabowski', pr.position.x, (pr.userData.headTop || 1.3) + 0.3, pr.position.z, 'name npc');
  if (!u) return;
  // Fundsache
  const l = here && E.lostNow(s), lm = thing(w, 'lost', l && !l.held ? 'l' + l.k : '', () => itemModel('fundsache'));
  if (lm) { const [x, z] = xz(l.k); lm.position.set(x, 0.02, z); lm.rotation.y = 0.6; w.tag('lost35', '✨', x, 0.7, z, 'bubble'); }
  // Der Gestrandete und seine Funkteile
  const c = here && E.castNow(s);
  if (c) {
    const [x, z] = xz(c.k), j = figure(w, 'jonte', 'jonte', true, x, z, 0.4, dt, c.woke < 3);
    w.tag('jonte35', c.woke < 3 ? '💤' : '🕊️ Jonte', x, c.woke < 3 ? 0.9 : (j.userData.headTop || 1.3) + 0.3, z, c.woke < 3 ? 'bubble' : 'name npc');
  } else figure(w, 'jonte', 'jonte', false);
  for (let i = 0; i < E.CAST_PARTS; i++) {
    const k = c && c.woke >= 3 && !c.got.includes(i) ? c.parts[i] : '', pm = thing(w, 'part' + i, k, () => itemModel('funkteil'));
    if (pm) { const [x, z] = xz(k); pm.position.set(x, 0.01, z); pm.rotation.set(0.3, i * 1.3, 0.2); w.tag('part35' + i, '✨', x, 0.6, z, 'bubble'); }
  }
  // Glitzernde Stelle und Geldbaum
  if (here && u.glow?.day === s.day && !u.tree) { const [x, z] = xz(u.glow.k); w.tag('glow35', '✨', x, 0.45 + Math.sin(w.time * 3) * 0.06, z, 'bubble'); }
  const tr = here && u.tree, ripe = E.treeRipe(s), tm = thing(w, 'tree', tr ? (ripe ? 'r' : 's') + tr.k : '', () => { const m = itemModel(ripe ? 'talerbaum' : 'talersaat'); m.scale.setScalar(ripe ? 1.9 : 1.3); return m; });
  if (tm) { const [x, z] = xz(tr.k); tm.position.set(x, 0, z); if (ripe) w.tag('tree35', '💰', x, 2 + Math.sin(w.time * 2) * 0.05, z, 'bubble'); }
  // Wahrsagerin Fenja (freitags)
  const fe = figure(w, 'fenja', 'fenja', here && E.tellOpen(s), E.TELL_AT[0], E.TELL_AT[1], -0.2, dt);
  if (fe) w.tag('fenja35', '🔮 Fenja', E.TELL_AT[0], (fe.userData.headTop || 1.3) + 0.3, E.TELL_AT[1], 'name npc');
  // Eigene Fallgruben: nur wer sie vergraben hat, sieht das Kreuzchen
  if (here) for (const [k, by] of Object.entries(u.pit || {})) if (by === w.key35) { const [x, z] = xz(k); if (Math.hypot(x - t.x, z - t.z) < 14) w.tag('pit35' + k, '✖', x, 0.12, z, 'bubble'); }
}
