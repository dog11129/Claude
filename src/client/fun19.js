// Inselleben 42 „Ohne Schnitt“: durch Türen und Tore geht es nicht mehr mit einem harten Bildwechsel. Die Figur läuft ein Stück
// hinein, die Kamera fährt näher, eine Kreisblende schließt sich um sie – drüben öffnet sie sich wieder und die Figur läuft heraus.
// Bei Boot, Seilbahn und Abtauchen (walk = false) blendet nur der Kreis. Mit „Animationen aus“ bleibt es beim alten Bildwechsel.
let C, P = null;
export function initFun19(ctx) { C = ctx; }
export const busy42 = () => !!P;
const IN = 0.34, OUT = 0.42, STEP_IN = 0.5, STEP_OUT = 0.6;
const ease = u => u * u * (3 - 2 * u);

// apply(): der eigentliche Ortswechsel. Liefert true, wenn der Übergang übernimmt (apply kommt dann gleich), sonst false.
export function passage(apply, walk = true) {
  if (P || !C.anim() || !C.G?.ready) return false;
  const me = C.G.players[C.G.me];
  P = { t: 0, apply, walk, gone: false, moved: 0, from: [me.x, me.z] };
  return true;
}
function iris(r) { // r: 1 = offen, 0 = zu
  const el = document.getElementById('fade'); if (!el) return;
  if (r >= 1) { el.style.cssText = ''; return; }
  const px = Math.round(Math.hypot(innerWidth, innerHeight) * 0.62 * r);
  el.style.cssText = `opacity:1;transition:none;background:radial-gradient(circle at 50% 56%, transparent ${px}px, #2b2238 ${px + 3}px)`;
}
export function tick42(dt) {
  if (!P) return;
  const G = C.G, me = G?.players?.[G.me];
  if (!me) { P = null; iris(1); C.world.push42 = 1; return; }
  P.t += dt;
  const fx = Math.sin(me.ry), fz = Math.cos(me.ry);
  if (!P.gone) {
    const u = Math.min(1, P.t / IN);
    if (P.walk && P.moved < STEP_IN) { const d = Math.min(STEP_IN - P.moved, 1.7 * dt); me.x += fx * d; me.z += fz * d; P.moved += d; me.m = true; }
    C.world.push42 = 1 - 0.2 * ease(u);
    iris(1 - ease(u));
    if (u >= 1) { P.gone = true; P.t = 0; P.moved = 0; iris(0); try { P.apply(); } catch (e) { console.error(e); } }
    return;
  }
  const u = Math.min(1, P.t / OUT);
  if (P.walk && P.moved < STEP_OUT) { const d = Math.min(STEP_OUT - P.moved, 1.7 * dt); if (C.free(me.x + fx * (d + 0.1), me.z + fz * (d + 0.1))) { me.x += fx * d; me.z += fz * d; me.m = true; } P.moved += d; }
  C.world.push42 = 0.8 + 0.2 * ease(u);
  iris(ease(u));
  if (u >= 1) { P = null; iris(1); C.world.push42 = 1; }
}
