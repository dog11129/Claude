// Welt-Teile für Inselleben 18 „Wohnglück“: Deko auf Möbeln (das eigene Tischchen ausblenden) und die persönlichen Stücke –
// Fußmatte und Schild mit euren Namen, Jahrestags-Kalender, Lieblingstier nach Art und Fellfarbe.
import * as THREE from '../vendor/three.module.min.js';
import { MAT, merge } from './models.js';
import { petParts, PET_COLORS } from './models-18.js';

// Alles unterhalb der Höhe y bleibt unsichtbar (kleine Deko mit eigenem Tischchen, die auf einem Möbel steht)
export function clipAbove(m, y) {
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
  m.traverse(c => {
    if (!c.isMesh) return;
    const cut = q => { const n = q.clone(); n.clippingPlanes = [plane]; n.clipShadows = true; return n; };
    c.material = Array.isArray(c.material) ? c.material.map(cut) : cut(c.material);
  });
}

const PERS = { namensmatte: 1, namensschild: 1, jahrestagskalender: 1, lieblingstier: 1 };
export const furnSig18 = (s, k) => (!PERS[k] ? '' : k === 'jahrestagskalender' ? 'J' + (s.couple?.since || '') : k === 'lieblingstier' ? 'T' + (s.pers?.pet?.kind || '') + (s.pers?.pet?.col || 0) : 'N' + (s.pers?.names || ''));

const petCache = new Map();
export function furnModel18(s, k) {
  if (k !== 'lieblingstier') return null;
  const kind = s.pers?.pet?.kind || 'hund', col = PET_COLORS[s.pers?.pet?.col | 0] ?? PET_COLORS[0], key = kind + col;
  if (!petCache.has(key)) petCache.set(key, merge(petParts(kind, col)));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(petCache.get(key), MAT));
  return g;
}

// ---------- Schriftzüge ----------
const texCache = new Map(), FONT = '"Fredoka", "Baloo 2", "Nunito", "Segoe UI", system-ui, sans-serif';
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function textTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (g) { g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g); }
  texCache.set(key, t);
  return t;
}
// Text so groß wie möglich in die Breite einpassen
function fit(g, text, x, y, maxW, size, weight = 700, color = '#5a3d2a') {
  g.font = `${weight} ${size}px ${FONT}`;
  const tw = g.measureText(text).width;
  if (tw > maxW) g.font = `${weight} ${Math.max(10, Math.floor(size * maxW / tw))}px ${FONT}`;
  g.fillStyle = color;
  g.fillText(text, x, y);
}
const plane = (w, h, map) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map, transparent: true }));
export function furnPic18(m, s, k) {
  if (!PERS[k] || k === 'lieblingstier') return;
  if (k === 'jahrestagskalender') {
    const since = /^\d{4}-\d{2}-\d{2}$/.test(s.couple?.since || '') ? s.couple.since : '', [y, mo, d] = since ? since.split('-').map(Number) : [0, 0, 0];
    const pic = plane(0.48, 0.6, textTex('J' + since, 240, 300, g => {
      fit(g, since ? `seit ${y}` : 'Unser Tag', 120, 36, 210, 34, 700, '#ffffff');
      fit(g, since ? String(d) : '♥', 120, 160, 200, 150, 700, since ? '#4a3a3a' : '#e8445e');
      fit(g, since ? MONTHS[mo - 1] : 'noch offen', 120, 262, 210, 36, 600, '#e8445e');
    }));
    pic.position.set(0, 1.49, -0.452);
    m.add(pic);
    return;
  }
  const names = (s.pers?.names || '').trim() || 'Willkommen', mat = k === 'namensmatte';
  const pic = plane(mat ? 0.82 : 0.78, mat ? 0.46 : 0.22, textTex((mat ? 'M' : 'S') + names, 512, mat ? 288 : 144, g => {
    if (mat) { fit(g, names, 256, 132, 440, 96, 700, '#5a3d2a'); fit(g, '♥', 256, 232, 100, 60, 700, '#e8445e'); }
    else fit(g, names, 256, 76, 470, 92, 700, '#5a3d2a');
  }));
  if (mat) { pic.rotation.x = -Math.PI / 2; pic.position.set(0, 0.036, 0); } else pic.position.set(0, 1.55, -0.44);
  m.add(pic);
}
