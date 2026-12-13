// Inselleben 39 „Inselfieber“ – was nur beim Spieler läuft: Wespenjagd, Otter-Fenster, Hinweis auf den Tagesstempel,
// Raumklang und der Fotomodus mit Filtern, Rahmen und Selfie.
import * as S from '../state.js';
import * as E from '../extras39.js';
import { XROOMS } from '../features/home2.js';
import { FILTERS, FRAMES } from '../talk39.js';
import { roomAmb } from '../audio.js';

let C, waspSent = 0, hinted = false, fi = 0, fr = 0, shown = '';
const $ = id => document.getElementById(id), me = () => C.G.players[C.G.me], myKey = () => me()?.key || 'host';
export function initFun17(ctx) {
  C = ctx;
  $('photofilter').onclick = () => { fi = (fi + 1) % FILTERS.length; C.toast(`🎨 Filter: ${FILTERS[fi][1]}`); C.play('click'); };
  $('photoframe').onclick = () => { fr = (fr + 1) % FRAMES.length; C.toast(`🖼️ Rahmen: ${FRAMES[fr][1]}`); C.play('click'); };
  $('photoselfie').onclick = () => { C.world.selfie39 = !C.world.selfie39; $('photoselfie').classList.toggle('on', C.world.selfie39); C.play('click'); };
}
// Aus main (Kescher geschwungen): solange die Wespen hinter mir her sind, fängt der Schwung den Schwarm
export function net39() {
  if (!E.waspOf(C.G.s, myKey())) return false;
  C.send({ t: 'wasp39', op: 'catch' });
  return true;
}
// Aus main (Antwort auf eine eigene Aktion): der Otter taucht auf
export function result39(r) { if (r.otter) C.panels.show('otter39'); }

// ---------- Fotomodus ----------
const CSS = { warm: 'sepia(0.25) saturate(1.15)', kuehl: 'hue-rotate(-12deg) saturate(1.05) brightness(1.03)', kraeftig: 'saturate(1.4) contrast(1.08)', sw: 'grayscale(1)', alt: 'sepia(0.85) contrast(0.92) brightness(1.05)', traum: 'brightness(1.1) contrast(0.85) saturate(1.15)' };
const cl = v => (v < 0 ? 0 : v > 255 ? 255 : v);
// Dieselben Filter Bildpunkt für Bildpunkt (die CSS-Fassung oben ist nur die Vorschau – ins gespeicherte Foto muss es hineingerechnet werden)
export function filterPixels(d, kind) {
  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], g = d[i + 1], b = d[i + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    if (kind === 'warm') { r = r * 1.08 + 6; g *= 1.02; b *= 0.9; }
    else if (kind === 'kuehl') { r *= 0.92; b = b * 1.1 + 6; }
    else if (kind === 'kraeftig') { r = (l + (r - l) * 1.35 - 128) * 1.08 + 128; g = (l + (g - l) * 1.35 - 128) * 1.08 + 128; b = (l + (b - l) * 1.35 - 128) * 1.08 + 128; }
    else if (kind === 'sw') { r = g = b = l; }
    else if (kind === 'alt') { r = l * 1.07 + 22; g = l * 0.95 + 12; b = l * 0.74 + 4; }
    else if (kind === 'traum') { r = r * 0.85 + 42; g = g * 0.85 + 32; b = b * 0.85 + 44; }
    d[i] = cl(r); d[i + 1] = cl(g); d[i + 2] = cl(b);
  }
  return d;
}
// Rahmen: auf die Vorschau und ins gespeicherte Foto gezeichnet
export function drawFrame(g, w, h, kind) {
  const u = Math.min(w, h);
  if (kind === 'sofort') { const b = u * 0.05, f = u * 0.17; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, b); g.fillRect(0, 0, b, h); g.fillRect(w - b, 0, b, h); g.fillRect(0, h - f, w, f); }
  else if (kind === 'film') {
    const b = h * 0.09, n = Math.max(6, Math.round(w / (b * 0.9)));
    g.fillStyle = '#16130f'; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b);
    g.fillStyle = '#f4efe2'; for (let i = 0; i < n; i++) { const x = (i + 0.3) * w / n; g.fillRect(x, b * 0.28, w / n * 0.4, b * 0.44); g.fillRect(x, h - b * 0.72, w / n * 0.4, b * 0.44); }
  } else if (kind === 'herz') {
    const b = u * 0.035; g.strokeStyle = '#ff9ab8'; g.lineWidth = b * 2; g.strokeRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = b * 0.3; g.strokeRect(b * 1.1, b * 1.1, w - b * 2.2, h - b * 2.2);
    g.font = `${u * 0.08}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [x, y] of [[0.07, 0.07], [0.93, 0.07], [0.07, 0.93], [0.93, 0.93]]) g.fillText('💗', x * w, y * h);
  } else if (kind === 'holz') { const b = u * 0.045; g.strokeStyle = '#a8703c'; g.lineWidth = b * 2; g.strokeRect(0, 0, w, h); g.strokeStyle = '#6f4420'; g.lineWidth = b * 0.25; g.strokeRect(b, b, w - b * 2, h - b * 2); g.strokeStyle = '#d8a466'; g.strokeRect(b * 0.3, b * 0.3, w - b * 0.6, h - b * 0.6); }
}
// Aus main (Auslöser): Filter und Rahmen ins Foto rechnen. Ohne beides bleibt das Bild, wie es ist.
export async function photo39(url) {
  const f = FILTERS[fi][0], k = FRAMES[fr][0];
  if (!f && !k) return url;
  try {
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    if (f) { const d = g.getImageData(0, 0, c.width, c.height); filterPixels(d.data, f); g.putImageData(d, 0, 0); }
    if (k) drawFrame(g, c.width, c.height, k);
    return c.toDataURL('image/jpeg', 0.9);
  } catch { return url; } // lieber das Foto ohne Filter als gar keins
}
function photoPreview() {
  const on = !$('photobar').classList.contains('hidden'), cv = $('c'), ov = $('photoover');
  if (!on && C.world.selfie39) { C.world.selfie39 = false; $('photoselfie').classList.remove('on'); }
  const sig = on ? `${fi}|${fr}|${innerWidth}x${innerHeight}` : '';
  if (sig === shown) return;
  shown = sig;
  cv.style.filter = on ? CSS[FILTERS[fi][0]] || '' : '';
  ov.classList.toggle('hidden', !on || !FRAMES[fr][0]);
  if (on && FRAMES[fr][0]) { ov.width = innerWidth; ov.height = innerHeight; const g = ov.getContext('2d'); g.clearRect(0, 0, ov.width, ov.height); drawFrame(g, ov.width, ov.height, FRAMES[fr][0]); }
}

export function tick39() {
  const G = C.G, s = G?.s, m = G?.ready && me();
  if (!m || !s) return;
  const w = myKey(), inside = S.inside(m), rid = inside ? S.roomIdAt(m.z) : undefined;
  G.myKey = w;
  G.room39 = inside && (rid === null || XROOMS[rid]) ? rid ?? 'main' : null; // nur eigene Zimmer (nicht bei Nachbarn)
  G.front39 = !inside && S.zoneOf(m) === 'island' ? [Math.round(m.x + Math.sin(m.ry) * 1.2), Math.round(m.z + Math.cos(m.ry) * 1.2)] : null;
  // Wespen: im Haus ist man sicher, sonst sticht der Schwarm, wenn die Zeit um ist
  const until = E.waspOf(s, w) || (s.u39?.wasp?.[w] || 0);
  if (until && until !== waspSent) {
    if (inside) { waspSent = until; C.send({ t: 'wasp39', op: 'flee' }); }
    else if (s.time >= until) { waspSent = until; C.send({ t: 'wasp39', op: 'sting' }); }
  }
  if (!hinted && s.time > 8 && !s.intro?.on) { hinted = true; if (E.stampOf(s, w).open) C.toast('📅 Dein Tagesstempel wartet im Inselhandy.'); }
  roomAmb(G.room39 ? E.ambOf(s, G.room39 === 'main' ? null : G.room39) : '');
  photoPreview();
}
