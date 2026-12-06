// Inselleben 31 im Browser: kleine Handgriffe (Daten: src/features/little.js). Ein Symbol schwebt auf, ein Ton, ein Spruch –
// in der Wanne blubbert es, unter der Dusche plätschert es, solange jemand drin sitzt oder steht. Ändert keinen Spielstand.
import * as S from '../state.js';
import { FURNITURE } from '../furni-data.js';
import { littleOf, littleOut } from '../features/little.js';
import { instNote } from '../audio.js';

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
}
// Worin sitzt oder steht diese Figur gerade? (für beide Spieler, ohne dass etwas übers Netz muss)
function under(s, p) {
  if (S.inside(p)) {
    const R = S.roomOf(s, S.roomIdAt(p.z)), h = R && S.homeAt(s, Math.round(p.x - S.HOME_X), Math.round(p.z - R.z0), false, R);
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
  }
}
