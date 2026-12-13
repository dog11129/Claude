// Inselleben 41 „Draußen daheim“ – was nur beim Spieler läuft: Angeln im Bachbecken, der Gang über den Baumkronenpfad
// und die Lorenfahrt. Beide Fahrten laufen von selbst; solange sie dauern, ist die Figur nicht zu steuern (busy41).
import * as E from '../extras41.js';
import { AREAS, CANOPY, CANOPY_WAY, canopyY, BACH, TRACK_LEN, trackAt, LORE_AT, LORE_SPOTS } from '../areas.js';
import { LORE_N } from '../talk41.js';

let C, ride = null, cast = 0;
const me = () => C.G.players[C.G.me], myKey = () => me()?.key || 'host';
export function initFun18(ctx) { C = ctx; }
export const busy41 = () => !!ride;
export const usable41 = r => !!r && !!r.ride41;
export const context41 = () => (ride?.k === 'lore' ? { act41: 1, label: '💎 Greifen!', tiles: [] } : { act41: 1, label: '🌲 Über den Baumkronenpfad …', tiles: [] });

export function execute41(r, fresh) {
  if (r.bach41) { // Angel ins Becken: kurz warten, dann meldet der Gastgeber den Fang
    const now = performance.now();
    if (fresh && now > cast) {
      cast = now + 1700;
      C.animate('fish'); C.play('splash');
      C.world.burst(AREAS.wiese.x + BACH.pool[0], AREAS.wiese.z + BACH.pool[1], 'ripple', 0.02);
      setTimeout(() => { if (C.G?.ready) C.send({ t: 'bach41', name: C.profile.name }); }, 1100);
    }
    return true;
  }
  if (!r.ride41) return false;
  if (fresh && !ride) { if (r.ride41 === 'lore') startLore(); else startKrone(!!r.back); }
  return true;
}

// ---------- Baumkronenpfad: Leiter hinauf, über drei Hängebrücken, am anderen Ende wieder hinunter ----------
function startKrone(back) {
  const A = AREAS.wald, m = me(), idx = [-1, 0, 1, 2, 3, -2]; // -1 = Leiter im Süden, -2 = Leiter im Norden, sonst Baum
  let pts = [CANOPY.up, ...CANOPY_WAY, CANOPY.down].map(([x, z], i) => ({ x: A.x + x, z: A.z + z, tree: idx[i] }));
  if (back) pts = pts.reverse();
  C.interrupt();
  if (m.bike) C.setBike(false, true);
  ride = { k: 'krone', pts, i: 0, t: 0, wait: 0 };
  m.pose = null;
  C.play('plopp');
  C.toast('🌲 Hinauf in die Wipfel! Schau in die Nester – vielleicht liegt etwas drin.');
}
function tickKrone(dt, m) {
  const R = ride, a = R.pts[R.i], b = R.pts[R.i + 1], n = R.pts.length, climb = R.i === 0 || R.i === n - 2;
  if (R.wait > 0) { R.wait -= dt; Object.assign(m, { m: false, fh: CANOPY.h, run: false }); return; }
  const L = Math.hypot(b.x - a.x, b.z - a.z);
  R.t = Math.min(1, R.t + dt * (climb ? 1.5 : 2.3) / L);
  const k = R.t;
  Object.assign(m, { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, ry: Math.atan2(b.x - a.x, b.z - a.z), m: true, run: false, pose: null, fh: R.i === 0 ? CANOPY.h * k : R.i === n - 2 ? CANOPY.h * (1 - k) : canopyY(k) });
  if (k < 1) return;
  R.i++; R.t = 0;
  if (R.i >= n - 1) { endKrone(m, a, b); return; }
  if (CANOPY.nests.includes(b.tree)) { // Nest an dieser Plattform
    R.wait = 0.9;
    if (!E.nestGot(C.G.s, myKey(), b.tree)) C.send({ t: 'krone41', i: b.tree }); else C.world.float?.(b.x - 1.2, b.z, '🪹', 1.2 + CANOPY.h);
  }
  if (R.i === n - 2) { R.wait = 2.2; C.toast('🌲 Was für eine Aussicht! Von hier oben sieht man den ganzen Wald.'); C.play('found'); }
}
function endKrone(m, a, b) {
  const L = Math.hypot(b.x - a.x, b.z - a.z) || 1; // ein Schritt weg von der Leiter
  Object.assign(m, { x: b.x + (b.x - a.x) / L * 0.5, z: b.z + (b.z - a.z) / L * 0.5, fh: 0, m: false });
  ride = null;
}

// ---------- Lorenfahrt: zum Kristallstollen und zurück; wer im richtigen Moment zugreift, erwischt die Kristalle am Gleis ----------
const LORE_D0 = 1.6, LORE_SPEED = 4.3, GRAB = 1.25;
function startLore() {
  const m = me();
  C.interrupt();
  ride = { k: 'lore', d: LORE_D0, dir: 1, n: 0, got: LORE_SPOTS.map(() => false), wait: 0 };
  C.world.gems41 = ride.got;
  C.play('gondola');
  C.toast(`⛏️ Festhalten! ${C.touch ? 'Tippen' : 'Aktionstaste'}, wenn neben dem Gleis ein Kristall leuchtet (${LORE_N} Stück, hin und zurück).`);
  tickLore(0, m);
}
function tickLore(dt, m) {
  const R = ride, A = AREAS.hoehle, end = TRACK_LEN - 1.0;
  if (R.wait > 0) R.wait -= dt;
  else {
    R.d += R.dir * LORE_SPEED * dt;
    if (R.dir > 0 && R.d >= end) { R.d = end; R.dir = -1; R.wait = 0.9; C.play('click'); }
    if (R.dir < 0 && R.d <= LORE_D0) { endLore(m, true); return; }
  }
  const p = trackAt(R.d);
  Object.assign(m, { x: A.x + p.x, z: A.z + p.z, ry: p.a, m: false, run: false, pose: 'sit', fh: 0.3 });
}
function grab() {
  const R = ride, A = AREAS.hoehle, i = LORE_SPOTS.findIndex((q, j) => !R.got[j] && Math.abs(q[2] - R.d) < GRAB);
  if (i < 0) { C.play('click'); return; }
  R.got[i] = true; R.n++;
  C.world.burst(A.x + LORE_SPOTS[i][0], A.z + LORE_SPOTS[i][1], 'sparkle', 0.5);
  C.play('found');
}
function endLore(m, pay) {
  const A = AREAS.hoehle, R = ride, p = trackAt(LORE_D0);
  ride = null; C.world.gems41 = null;
  // neben der Lore aussteigen (die freie Seite)
  const spot = [1, -1].map(s => [A.x + LORE_AT[0] + Math.cos(p.a) * 1.0 * s, A.z + LORE_AT[1] - Math.sin(p.a) * 1.0 * s]).find(([x, z]) => C.freeAt(x, z)) || [A.x + LORE_AT[0], A.z + LORE_AT[1] + 1.2];
  Object.assign(m, { x: spot[0], z: spot[1], pose: null, fh: 0, m: false });
  if (pay) { if (E.loreDone(C.G.s, myKey())) C.toast(`⛏️ ${R.n} von ${LORE_N} Kristallen – heute gab es schon eine Belohnung. Morgen wieder!`); else C.send({ t: 'lore41', n: R.n }); }
}

// Aktionstaste / Tippen während einer Fahrt
export function act41() { if (ride?.k === 'lore') grab(); }
// Ortswechsel mitten in der Fahrt (Fest, Einladung …): ohne Belohnung absteigen
export function abort41() {
  if (!ride) return;
  const m = me();
  if (ride.k === 'lore') { ride = null; C.world.gems41 = null; if (m) Object.assign(m, { pose: null, fh: 0 }); }
  else { ride = null; if (m) m.fh = 0; }
}
// pro Bild (nach der Bewegung aus main.js)
export function tick41(dt) {
  if (!ride || !C?.G?.ready) return;
  const m = me();
  if (!m || m.x > -150) { abort41(); return; } // nicht mehr im Gebiet
  if (ride.k === 'krone') tickKrone(dt, m); else tickLore(dt, m);
}
