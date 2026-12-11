// Inselleben 36 „Noch näher dran“ im Browser: Brief abschicken, Zauberstab (vier gemerkte Outfits, nur auf diesem Gerät),
// Glücksfarbe einlösen, Einladung zum Tee, Kescher beim Nachbarn (Floh fangen oder Streich).
import * as E from '../extras36.js';
import * as S from '../state.js';
import { PERSONA } from '../features/persona.js';
import { hueClass } from '../talk36.js';

let C, lucky = 0;
const $ = id => document.getElementById(id), me = () => C.G.players[C.G.me], myKey = () => me()?.key || 'host';
export function initFun16(ctx) { C = ctx; }
// Fenster-Knöpfe (data-ui="m:…")
export function ui36(kind, d) {
  const P = C.profile, O = P.outfits = Array.isArray(P.outfits) ? P.outfits : [], i = +d.i;
  if (kind === 'letter') { C.send({ t: 'letter36', id: d.id, text: $('letter36')?.value || '', gift: $('gift36')?.value || null }); C.panels.close(); }
  if (kind === 'save' && i >= 0 && i < 4) { O[i] = { ...P.look }; C.saveProfile(); C.panels.sig = null; C.toast(`🪄 Outfit ${i + 1} gemerkt.`); }
  if (kind === 'wear' && O[i]) { C.wear(O[i]); C.panels.close(); C.play('level'); C.toast(`🪄 Simsalabim – Outfit ${i + 1}!`); }
}
// Aus main.openTalk: wer eingeladen ist und im Haus des Nachbarn steht, bekommt seinen Tee
export function home36(id) {
  const G = C.G, m = me(), i = E.inviteNow(G.s);
  if (i?.id === id && !i.done[myKey()] && S.inside(m) && S.roomIdAt(m.z) === id) C.send({ t: 'invite36', id });
}
// Aus main (was liegt vor mir?): mit dem Kescher vor einem Nachbarn
export const net36 = n => (C.G.sel === 'net' && n && !n.visitor && PERSONA[n.id] ? { a: { t: 'net36', id: n.id }, label: E.fleaNow(C.G.s)?.id === n.id ? '🐜 Floh fangen' : '🥅 Anstupsen', tiles: [], px: n.x, pz: n.z } : null);
export function tick36() {
  const G = C.G, s = G?.s;
  if (!G?.ready || !s) return;
  G.outfits36 = C.profile.outfits; G.myKey = myKey(); // für die Fenster (ui-extra22.js)
  const c = E.luckyColor(s);
  if (c >= 0 && lucky !== s.day && s.u36?.lucky?.[myKey()] !== s.day && hueClass(C.profile.look?.topColor) === c) { lucky = s.day; C.send({ t: 'lucky36', c }); }
}
