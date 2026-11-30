// Welt für Inselleben 21 „Aufstieg“: die Läden der Neuen Gasse (Baustelle, dann drei Stufen), Stufen-Deko vor den alten
// Läden, die Absperrung bis Level 5 und der Metalldetektor (Ring um die Figur, der schneller pulsiert, je näher ein Schatz ist).
// Den Boden der Neuen Gasse baut zones.js (buildStreet) gleich mit.
import * as THREE from '../vendor/three.module.min.js';
import { building } from './buildings.js';
import { STREET, STREET_SHOPS, shopOpen } from './newleaf.js';
import { zoneOf } from './newleaf.js';
import * as E from './extras21.js';

const posOf = B => [STREET.x + (B.x0 + B.x1) / 2, STREET.z + (B.z0 + B.z1) / 2 + (B.z0 < 0 ? -0.2 : 0.2), B.z0 < 0 ? 0 : Math.PI];
const shadow = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };

function barrier() { // rot-weiße Absperrung quer über die Gasse mit Schild
  const g = new THREE.Group(), red = new THREE.MeshLambertMaterial({ color: 0xe8505a }), white = new THREE.MeshLambertMaterial({ color: 0xffffff }), wood = new THREE.MeshLambertMaterial({ color: 0x8f603c });
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.4, 0.9), i % 2 ? red : white); b.position.set(0, 0.55, -3.15 + i * 0.9); g.add(b); }
  for (const z of [-3.5, -1.2, 1.2, 3.5]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 6), wood); p.position.set(0, 0.45, z); g.add(p); }
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 1.2), new THREE.MeshLambertMaterial({ color: 0xffe39a })); sign.position.set(0.05, 1.05, 0); g.add(sign);
  return shadow(g);
}

// Aus zones.js, jedes Bild in der Bummelgasse
export function street21(zones, world, s) {
  const g = zones.street;
  if (!g) return;
  const U = g.userData.u21 ||= { shops: {}, deko: {}, bar: null };
  for (const [id, B] of Object.entries(E.SHOPS21)) {
    const tier = B.soon ? 0 : E.tierOf(s, id), [x, z, ry] = posOf(B);
    if (U.shops[id]?.t !== tier) {
      if (U.shops[id]) g.remove(U.shops[id].m);
      const m = shadow(building(id + '21', tier, 'summer'));
      m.position.set(x, 0, z); m.rotation.y = ry; g.add(m);
      U.shops[id] = { m, t: tier };
    }
    if (Math.abs(world.target.x - x) < 16) world.tag('shop21' + id, `${B.who.split(' ')[0]} ${B.name}${B.soon ? ' · 🚧 bald' : !tier ? ` · 🚧 ab Level ${B.lvl}` : shopOpen(s, id) ? ` · ${E.TIER_NAME[tier]}` : ' · 🔒'}`, x, 3.5, STREET.z + (B.z0 < 0 ? -3.4 : 3.4), 'name npc');
  }
  for (const [id, B] of Object.entries(STREET_SHOPS)) { // Stufe II/III vor Schneiderei, Gärtnerei und Club
    const t = E.tierOf(s, id), cur = U.deko[id];
    if (cur?.t === t) continue;
    if (cur) g.remove(cur.m);
    U.deko[id] = { t, m: null };
    if (t < 2) continue;
    const m = shadow(building('shopdeko', t, 'summer'));
    m.position.set(STREET.x + (B.x0 + B.x1) / 2, 0, STREET.z + (B.z0 + B.z1) / 2 - 0.2); g.add(m);
    U.deko[id].m = m;
  }
  if (!U.bar) { U.bar = barrier(); U.bar.position.set(STREET.x - 13.9, 0, STREET.z); g.add(U.bar); }
  U.bar.visible = !E.wingOpen(s);
  if (U.bar.visible && world.target.x - STREET.x < -6) world.tag('wing21', `🚧 Neue Gasse · ab Level ${E.WING.lvl}`, STREET.x - 13.9, 1.9, STREET.z, 'name npc');
}

// Metalldetektor: Ring um die eigene Figur – blau und langsam = weit weg, rot und schnell = ganz nah; ganz nah glitzert der Schatz
export function detect21(w, s, me, dt) {
  const on = w.sel21 === 'detect' && me && zoneOf(me) === 'island' && !(me.x > 150);
  if (!w.det21) {
    w.det21 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 32), new THREE.MeshBasicMaterial({ color: 0x6cc4ff, transparent: true, opacity: 0.7, depthWrite: false }));
    w.det21.rotation.x = -Math.PI / 2; w.det21.renderOrder = 3; w.scene.add(w.det21); w.det21.userData.t = 0;
  }
  const R = w.det21;
  R.visible = !!on;
  if (!on) return;
  const { d, at } = E.treNear(s, me.x, me.z), near = Math.max(0, Math.min(1, 1 - d / 16));
  R.userData.t += dt * (0.6 + near * 4);
  const ph = R.userData.t % 1;
  R.position.set(me.x, 0.06, me.z);
  R.scale.setScalar(0.6 + ph * 1.4);
  R.material.opacity = (1 - ph) * 0.8;
  R.material.color.setHSL(0.58 - near * 0.58, 0.85, 0.6);
  if (at && d < 2.6 && Math.random() < dt * 3) w.burst(at[0], at[1], 'sparkle', 0.3);
}
