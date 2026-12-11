// Inselleben 31 im Browser: kleine Handgriffe (Daten: src/features/little.js). Ein Symbol schwebt auf, ein Ton, ein Spruch –
// in der Wanne blubbert es, unter der Dusche plätschert es, solange jemand drin sitzt oder steht. Ändert keinen Spielstand.
import * as S from '../state.js';
import { FURNITURE } from '../furni-data.js';
import { littleOf, littleOut } from '../features/little.js';
import { ITEMS } from '../data.js';
import { instNote } from '../audio.js';
import { openMeal32 } from './fun13.js';

let C = null, drip = 0, mine = null; // mine: mein laufender Handgriff ohne Möbel darunter (Pool am Ferienhaus)
export function initFun12(ctx) { C = ctx; }
const TUNE = { glocken: [72, 76, 79, 84], gitarre: [52, 59, 64, 68], trommel: [45, 45, 52, 45], floete: [72, 74, 76, 79], keys: [60, 64, 67, 72] };
const clock = () => { const h = 6 + C.G.s.dayTime * 18, hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 6) * 10; return `${hh}:${String(mm).padStart(2, '0')} Uhr`; };

// L = { kind, fx, snd, say, x, z } aus resolveHome/resolveDeco
export function doLittle(L) {
  C.world.float(L.x, L.z, L.fx, 1.5);
  if (TUNE[L.snd]) TUNE[L.snd].forEach((n, i) => setTimeout(() => instNote(L.snd, n, 0.35, 0.5), i * 170));
  else if (L.snd) C.play(L.snd);
  if (L.say?.length) C.toast(`${L.fx} ${L.say[Math.floor(Math.random() * L.say.length)].replace('{zeit}', clock())}`);
  mine = L.kind === 'bath' || L.kind === 'wash' ? L : null;
  if (L.hold) C.G.cup32 = performance.now() + 25000; // die Tasse bleibt eine Weile in der Hand
  if (/Singen/.test(L.label || '')) C.sendEmote?.('🎤'); // wer daneben steht, klatscht (main.js)
}
// Inselleben 32: Was geht noch, während ich sitze oder liege? (statt gleich aufzustehen)
const tableNear = m => { const s = C.G.s; if (!S.inside(m)) return false; const R = S.roomOf(s, S.roomIdAt(m.z)); return Object.entries(R.items).some(([q, o]) => { const f = FURNITURE[o?.k]; if (f?.cat !== 'tische') return false; const [ax, az] = q.split(',').map(Number), [ox, oz] = S.offs(o), [w, d] = o.r % 2 ? [f.d, f.w] : [f.w, f.d]; return Math.hypot(m.x - S.HOME_X - (ax + ox + (w - 1) / 2), m.z - R.z0 - (az + oz + (d - 1) / 2)) < 1.0 + Math.max(w, d) / 2; }); };
export function poseAct(m) {
  const G = C.G, st = G.seat32;
  // Gerichte liegen in der Tasche, nicht in der Leiste: am Tisch ein Blatt zum Auswählen (so isst niemand aus Versehen etwas Wertvolles)
  const dishes = () => Object.keys(G.s.inv).filter(id => ITEMS[id]?.cat === 'dish' && G.s.inv[id] > 0);
  if (m.pose === 'sit' && !st?.nap && tableNear(m) && dishes().length) return { label: '🍽️ Etwas essen', run: () => openMeal32(dishes().map(id => [id, ITEMS[id].icon, ITEMS[id].name, G.s.inv[id]]), id => {
    const two = Object.values(G.players).some(p => p !== m && p.pose === 'sit' && Math.hypot(p.x - m.x, p.z - m.z) < 2.6);
    C.send({ t: 'eat32', item: id, two }); C.animate('use'); C.world.float(m.x, m.z, ITEMS[id].icon, 1.5);
  }, () => C.standUp(m)) };
  if (m.pose === 'sit' && st?.nap) return { label: '😴 Hinlegen', run: () => Object.assign(m, { x: st.x, z: st.z, ry: (st.r + (st.nap === 2 ? 0 : 1)) * Math.PI / 2, pose: 'sleep' }) };
  if (m.pose === 'sleep' && st?.bunk && !m.fh) return { label: '🪜 Nach oben klettern', run: () => { m.fh = 0.82; C.play('plopp'); } };
  return null;
}
let both = 0, bathDay = 0;
// Worin sitzt oder steht diese Figur gerade? (für beide Spieler, ohne dass etwas übers Netz muss)
function under(s, p) {
  if (S.inside(p)) {
    const R = S.roomOf(s, S.roomIdAt(p.z)), h = R && S.homeAt(s, p.x - S.HOME_X, p.z - R.z0, false, R);
    return h ? littleOf(h.o.k, FURNITURE[h.o.k]) : null;
  }
  const o = s.obj?.[`${Math.round(p.x)},${Math.round(p.z)}`];
  return o ? littleOut(o.k) : null;
}
export function tick31(dt) {
  const G = C.G, s = G?.s;
  if (!s || (drip -= dt) > 0) return;
  drip = 1.1;
  const me = G.players[G.me];
  if (mine && !me?.pose) mine = null;
  for (const p of Object.values(G.players)) {
    if (p.pose !== 'sit' && p.pose !== 'wash') continue;
    const L = under(s, p), fx = L && (L[1] === 'bath' || L[1] === 'wash') ? L[3] : p === me && mine ? mine.fx : null;
    if (fx) C.world.float(p.x + (Math.random() - 0.5) * 0.5, p.z + (Math.random() - 0.5) * 0.4, fx, 0.9 + Math.random() * 0.7);
    // zu zweit im Wasser: nach ein paar Sekunden einmal am Tag Herzpunkte
    if (fx && p === me && L?.[1] !== 'wash' && Object.values(G.players).some(q => q !== me && q.pose === 'sit' && Math.hypot(q.x - me.x, q.z - me.z) < 1.3)) {
      C.world.float(me.x, me.z, '💗', 1.7);
      if (++both >= 4 && bathDay !== s.day) { bathDay = s.day; C.send({ t: 'bath32' }); }
    } else if (p === me) both = 0;
  }
}
