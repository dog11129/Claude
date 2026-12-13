// Inselleben 42 „Gelenke“: Arme und Beine bekommen Ellbogen und Knie. Die Gliedmaße (ein Netz, Drehpunkt oben bei y = 0) wird
// auf Gelenkhöhe geteilt – der obere Teil bleibt, der untere hängt an einer eigenen Gruppe und dreht sich dort. Eine Kugel in
// der Farbe der Gliedmaße deckt die Naht. Zu kurze Stummel (kleine Tiere) bleiben, wie sie sind.
import * as THREE from '../vendor/three.module.min.js';

const CACHE = new WeakMap();
// g: Netz der Gliedmaße ➜ { up, lo, y } (lo liegt schon um das Gelenk, y = Gelenkhöhe) oder null
export function splitLimb(g, at = 0.42, least = 0.2) {
  if (CACHE.has(g)) return CACHE.get(g);
  let out = null;
  try {
    const src = g.index ? g.toNonIndexed() : g, P = src.attributes.position, C = src.attributes.color, Nn = src.attributes.normal, tris = Math.floor(P.count / 3);
    let minY = 0; for (let i = 0; i < P.count; i++) minY = Math.min(minY, P.getY(i));
    if (-minY >= least && tris >= 6) {
      const yJ = minY * at, cs = C ? C.itemSize : 3, up = { p: [], n: [], c: [] }, lo = { p: [], n: [], c: [] }, cut = [];
      // Ecke als [x, y, z, nx, ny, nz, r, g, b, a]; mix() liegt auf der Schnittebene
      const vert = v => [P.getX(v), P.getY(v), P.getZ(v), Nn ? Nn.getX(v) : 0, Nn ? Nn.getY(v) : 1, Nn ? Nn.getZ(v) : 0, C ? C.getX(v) : 1, C ? C.getY(v) : 1, C ? C.getZ(v) : 1, C && cs === 4 ? C.getW(v) : 1];
      const mix = (a, b) => { const k = (yJ - a[1]) / (b[1] - a[1]), m = a.map((x, i) => x + (b[i] - x) * k); cut.push(m); return m; };
      const put = (to, a, b, c) => { for (const q of [a, b, c]) { to.p.push(q[0], q[1] - (to === lo ? yJ : 0), q[2]); if (Nn) to.n.push(q[3], q[4], q[5]); if (C) { to.c.push(q[6], q[7], q[8]); if (cs === 4) to.c.push(q[9]); } } };
      for (let t = 0; t < tris; t++) {
        const V = [vert(t * 3), vert(t * 3 + 1), vert(t * 3 + 2)], above = V.map(q => q[1] >= yJ), n = above.filter(Boolean).length;
        if (n === 3) put(up, ...V);
        else if (n === 0) put(lo, ...V);
        else { // das Dreieck liegt über dem Gelenk: an der Ebene teilen (Umlaufsinn bleibt)
          const k = above.indexOf(n === 1), a = V[k], b = V[(k + 1) % 3], c = V[(k + 2) % 3], ab = mix(a, b), ac = mix(a, c), one = n === 1 ? up : lo, two = n === 1 ? lo : up;
          put(one, a, ab, ac); put(two, ab, b, c); put(two, ab, c, ac);
        }
      }
      if (up.p.length && lo.p.length && cut.length) {
        const cx = cut.reduce((s, q) => s + q[0], 0) / cut.length, cz = cut.reduce((s, q) => s + q[2], 0) / cut.length, col = [6, 7, 8].map(i => cut.reduce((s, q) => s + q[i], 0) / cut.length);
        const r = Math.max(...cut.map(q => Math.hypot(q[0] - cx, q[2] - cz)));
        const ball = new THREE.SphereGeometry(Math.max(0.02, r * 0.97), 10, 8).toNonIndexed(), bp = ball.attributes.position, bn = ball.attributes.normal;
        for (let v = 0; v < bp.count; v++) { // die Naht-Kugel gehört zum unteren Teil
          lo.p.push(bp.getX(v) + cx, bp.getY(v), bp.getZ(v) + cz);
          if (Nn) lo.n.push(bn.getX(v), bn.getY(v), bn.getZ(v));
          if (C) { lo.c.push(...col); if (cs === 4) lo.c.push(1); }
        }
        const geo = q => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); if (Nn) o.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); if (C) o.setAttribute('color', new THREE.Float32BufferAttribute(q.c, cs)); o.computeBoundingSphere(); return o; };
        out = { up: geo(up), lo: geo(lo), y: yJ };
      }
    }
  } catch { out = null; }
  CACHE.set(g, out);
  return out;
}
// Gliedmaße an parent hängen; liefert die Gelenk-Gruppe (userData.y = Gelenkhöhe) oder null, wenn sie ungeteilt bleibt
export function jointed(g, parent, mesh, grp) {
  const sp = splitLimb(g);
  if (!sp) { mesh(g, parent); return null; }
  mesh(sp.up, parent);
  const j = grp(parent, 0, sp.y);
  mesh(sp.lo, j); j.userData.y = sp.y;
  return j;
}
// Gang mit Knien und Ellbogen: ph = Schrittphase (Bein links schwingt mit sin(ph) nach hinten), s = Tempo 0…1
export function gait42(ph, s, run = false) {
  const k = run ? 1.5 : 1.0;
  return { kL: Math.max(0, -Math.cos(ph)) * k * s, kR: Math.max(0, Math.cos(ph)) * k * s,
    eL: run ? 1.25 * s : (0.25 + 0.5 * Math.max(0, Math.sin(ph))) * s, eR: run ? 1.25 * s : (0.25 + 0.5 * Math.max(0, -Math.sin(ph))) * s };
}
