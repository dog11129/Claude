// Inselleben 34 „Inselalltag“ im Browser: nachts lauern Vogelspinne und Skorpion (sie jagen einen – der Kescher fängt sie),
// und der Sprungstab trägt über ein Feld selbst gegrabenes Wasser.
import * as S from '../state.js';
import { ITEMS, BUILDINGS } from '../data.js';
import { itemModel } from '../itemmodels.js';
import { dangerNight, dangerKinds, dangerLeft } from '../extras34.js';
import * as E14 from '../extras14.js';

let C, D = null, jump = null; // D: das Tier, das gerade unterwegs ist { id, m, x, z, ry }
export function initFun14(ctx) { C = ctx; }
const drop = () => { if (D) { C.world.scene.remove(D.m); D = null; } };
const later = (a, b) => C.world.time + a + Math.random() * b;

// Kescherschwung: ist das gefährliche Tier in Reichweite, wird es gefangen (true = der Schwung ist verbraucht)
export function netSwing34(x, z) {
  if (!D || Math.hypot(D.x - x, D.z - z) > 1.7) return false;
  C.send({ t: 'danger34', op: 'catch', id: D.id });
  C.world.burst?.(D.x, D.z, 'star', 0.7);
  drop(); C.G.next34 = later(60, 60);
  return true;
}
// Sprungstab: wer ihn besitzt und gegen ein Feld selbst gegrabenes Wasser anläuft, springt nach kurzem Anlauf hinüber
let run = 0;
export function vaultTry34(m, wx, wz, dt) {
  const s = C.G.s;
  if (jump || !(s.inv.sprungstab > 0) || !s.terra || S.zoneOf(m) !== 'island') { run = 0; return; }
  const ax = Math.abs(wx) > Math.abs(wz) ? Math.sign(wx) : 0, az = ax ? 0 : Math.sign(wz), tx = Math.round(m.x) + ax, tz = Math.round(m.z) + az; // in Laufrichtung, achsengenau
  const over = s.terra[`${tx},${tz}`] === 'w' && E14.waterBlocked(s, tx, tz) && Math.abs(ax ? m.x - tx : m.z - tz) < 1.05, fx = tx + ax, fz = tz + az; // erst dicht am Ufer
  if (!over || !C.free(fx, fz) || E14.terraY(s, fx, fz) !== E14.terraY(s, Math.round(m.x), Math.round(m.z))) { run = 0; return; }
  if ((run += dt) < 0.3) return;
  run = 0; jump = { x0: m.x, z0: m.z, x1: fx, z1: fz, t: 0 };
  C.play('plopp');
}

export function tick34(dt) {
  const G = C.G, s = G?.s, me = G?.players?.[G.me];
  if (!G?.ready || !me) return;
  if (jump) { // ein Satz übers Wasser: halbe Sekunde, im Bogen
    jump.t = Math.min(1, jump.t + dt / 0.5);
    me.x = jump.x0 + (jump.x1 - jump.x0) * jump.t; me.z = jump.z0 + (jump.z1 - jump.z0) * jump.t; me.fh = Math.sin(jump.t * Math.PI) * 0.9;
    if (jump.t >= 1) { me.fh = 0; jump = null; C.world.burst?.(me.x, me.z, 'dust', 0.5); }
    return;
  }
  const on = dangerNight(s) && S.zoneOf(me) === 'island' && dangerLeft(s) > 0 && !me.sw;
  if (!on) { drop(); G.next34 = 0; return; }
  if (!D) {
    G.next34 ||= later(45, 75);
    if (C.world.time < G.next34) return;
    const kinds = dangerKinds(s);
    for (let i = 0; i < 12 && kinds.length && !D; i++) { // sieben bis neun Felder entfernt, auf freiem Boden
      const a = Math.random() * 6.283, r = 7 + Math.random() * 2, x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r;
      if (!C.free(x, z)) continue;
      const id = kinds[Math.floor(Math.random() * kinds.length)], m = itemModel(id);
      m.scale.setScalar(1.7); C.world.scene.add(m);
      D = { id, m, x, z, ry: 0, born: C.world.time };
    }
    if (!D) { G.next34 = later(10, 10); return; }
    C.toast(`${ITEMS[D.id].icon} Da raschelt etwas im Gras … Kescher raus – oder lauft!`);
  }
  // läuft auf einen zu, sobald man näher als sechs Felder ist; man ist schneller, wenn man rennt
  const dx = me.x - D.x, dz = me.z - D.z, d = Math.hypot(dx, dz);
  if (d > 16 || C.world.time - D.born > 90) { drop(); G.next34 = later(30, 40); return; }
  if (d < 6 && !me.pose) {
    const v = 2.6 * dt, nx = D.x + dx / d * v, nz = D.z + dz / d * v;
    if (C.free(nx, nz)) { D.x = nx; D.z = nz; }
    D.ry = Math.atan2(dx, dz);
  }
  D.m.position.set(D.x, 0.02 + Math.abs(Math.sin(C.world.time * 14)) * 0.03, D.z);
  D.m.rotation.y = D.ry - Math.PI / 2; // Modelle schauen nach +x
  C.world.tag('danger34', `${ITEMS[D.id].icon}❗`, D.x, 0.9, D.z, 'bubble');
  if (d < 0.6 && !me.pose) { // erwischt: man wacht vor dem Haus wieder auf
    C.send({ t: 'danger34', op: 'faint' });
    const h = BUILDINGS.house;
    me.x = (h.x0 + h.x1) / 2; me.z = h.z1 + 1.2; me.ry = 0;
    C.play('fail'); drop(); G.next34 = later(90, 60);
  }
}
