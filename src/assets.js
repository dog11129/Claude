// 3D-Modelle aus Blender (assets/models/*.glb, Draco-komprimiert): laden, vorbereiten, kopieren, animieren.
// Jedes Modell ist ein Wurzel-Knoten der Datei (Name = Modell-Name). Teile mit "__glow" leuchten nachts,
// Keyframe-Animationen aus Blender laufen in Schleife; Uhrzeiger & Co. werden vom Spiel gedreht.
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { DRACOLoader } from '../vendor/loaders/DRACOLoader.js';
import { MAT, cozy, fine } from './models.js';

const LIB = new Map();
const mixers = new Set();

// Außen-Material: wie MAT, dazu Schnee auf allem, was nach oben zeigt (Winter)
export const snow = { value: 0 };
// Inselleben 42, Wetterspuren (world-42.js): wet = Nässe 0…1 (Regen macht alles dunkler, oben mehr als an den Seiten),
// cover = wie dicht die Schneedecke am Boden liegt (1 = geschlossen, darunter schaut im Winter Gras durch)
export const wet = { value: 0 }, cover = { value: 1 };
export const OUTDOOR = new THREE.MeshLambertMaterial({ vertexColors: true });
OUTDOOR.onBeforeCompile = sh => {
  cozy(sh);
  sh.uniforms.snowAmt = snow; sh.uniforms.wetAmt = wet;
  sh.fragmentShader = 'uniform float snowAmt, wetAmt;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
    `#include <emissivemap_fragment>
    float snowUp = smoothstep(0.5, 0.85, inverseTransformDirection(normal, viewMatrix).y);
    diffuseColor.rgb *= 1.0 - wetAmt * (0.08 + 0.14 * snowUp);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.98, 1.0), snowUp * snowAmt);`);
};
OUTDOOR.customProgramCacheKey = () => 'cozy-snow-wet';
// Boden und Wege: nass dunkler; der Inselboden (patchy) zeigt unter einer dünnen Schneedecke noch Gras
export function groundHook(mat, patchy = false) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.wetAmt = wet; sh.uniforms.coverAmt = cover;
    sh.vertexShader = 'varying vec3 vWp42;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp42 = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'uniform float wetAmt, coverAmt; varying vec3 vWp42;\n' + sh.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      ${patchy ? `float n42 = (sin(vWp42.x * 1.7) * sin(vWp42.z * 1.3) + sin((vWp42.x + vWp42.z) * 0.6 + 1.3) * 0.6 + sin(vWp42.x * 4.1 + vWp42.z * 3.3) * 0.25) / 1.85, th42 = mix(-0.2, 1.2, coverAmt);
      float bare42 = smoothstep(th42, th42 + 0.12, n42) * smoothstep(0.66, 0.74, vColor.r) * step(vColor.r, vColor.b + 0.01) * step(coverAmt, 0.999); // nur auf Schnee (bläulich-weiß), nicht auf Sand
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.66, 0.76, 0.52), bare42);` : ''}
      diffuseColor.rgb *= 1.0 - wetAmt * 0.2;`);
  };
  mat.customProgramCacheKey = () => 'ground42' + (patchy ? 'p' : '');
  return mat;
}

// Leuchtteile behalten ihre Farbe aus Blender (Flammen orange, Lampen gelb); die Welt dreht nachts die Helligkeit hoch
export const GLOW_VC = new THREE.MeshBasicMaterial({ vertexColors: true });

// serial: in kleinen Schüben laden und gleich eintragen (Inselleben 42: die Möbel kommen so nach dem Start im
// Hintergrund, ohne das Spiel auszubremsen)
export async function loadAssets(files, onProgress, serial = false) {
  const draco = new DRACOLoader().setDecoderPath(new URL('../vendor/draco/', import.meta.url).href);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  let done = 0;
  const get = f => loader.loadAsync(new URL(`../assets/models/${f}.glb`, import.meta.url).href)
    .catch(e => console.warn('Modelle fehlen:', f, e))
    .finally(() => onProgress?.(++done / files.length));
  if (serial) for (let i = 0; i < files.length; i += 3) { // je drei Pakete, dazwischen Luft für das Spiel
    const part = files.slice(i, i + 3), loaded = await Promise.all(part.map(get));
    for (const [k, g] of loaded.entries()) { if (g) register(g, part[k]); await new Promise(r => setTimeout(r, 30)); }
  }
  else {
    const loaded = await Promise.all(files.map(get));
    // in der Reihenfolge von packs.json eintragen: ein späteres Paket (z. B. custom.glb) ersetzt gleichnamige Modelle
    loaded.forEach((g, i) => g && register(g, files[i]));
  }
  draco.dispose();
}

// Große flache Teile der Welt-Stücke (Inselboden, Deck …) fein unterteilen, damit sie der Krümmung der Welt folgen
function fineWorld(o) {
  const p = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : p.count, m = o.matrixWorld;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nr = new THREE.Vector3(), ab = new THREE.Vector3(), at = (i, v) => v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(m);
  for (let i = 0; i + 2 < n; i += 3) {
    at(i, a); at(i + 1, b); at(i + 2, c);
    if (Math.abs(nr.subVectors(c, b).cross(ab.subVectors(a, b)).normalize().y) < 0.6) continue; // nur liegende Flächen (Boden, Deck)
    // eine zu lange liegende Kante genügt: dann wird das ganze Netz unterteilt
    if (Math.hypot(a.x - b.x, a.z - b.z) > 3 || Math.hypot(b.x - c.x, b.z - c.z) > 3 || Math.hypot(a.x - c.x, a.z - c.z) > 3) { o.geometry = fine(o.geometry, 2, true, m, true); return; }
  }
}
// Speicher sparen (rund ein Viertel): Eckpunkt-Nummern als 16 Bit, Normalen und Farben als normierte 16-Bit-Ganzzahlen –
// genauer als die Draco-Kompression (8 Bit) ohnehin liefert, also ohne sichtbaren Unterschied
const NORM = { normal: Int16Array, color: Uint16Array };
export function compact(geo) {
  const ix = geo.index;
  if (ix?.array instanceof Uint32Array && geo.attributes.position.count <= 65535) geo.setIndex(new THREE.BufferAttribute(Uint16Array.from(ix.array), 1));
  for (const [k, T] of Object.entries(NORM)) {
    const a = geo.attributes[k];
    if (!(a?.array instanceof Float32Array) || a.isInterleavedBufferAttribute) continue;
    const s = T === Int16Array ? 32767 : 65535, lo = T === Int16Array ? -1 : 0, out = new T(a.array.length);
    for (let i = 0; i < out.length; i++) out[i] = Math.round(Math.min(1, Math.max(lo, a.array[i])) * s);
    geo.setAttribute(k, new THREE.BufferAttribute(out, a.itemSize, true));
  }
}
// Inselleben 44: was flach am Boden liegt (Pfütze, Weg, Grabstelle, Teppich), wirft keinen sichtbaren Schatten –
// also gar nicht erst ins Schattenbild zeichnen
const FB = new THREE.Box3(), FM = new THREE.Matrix4(), FI = new THREE.Matrix4();
export function noFlatShadow(root) {
  root.updateMatrixWorld(true);
  FI.copy(root.matrixWorld).invert();
  root.traverse(o => {
    if (!o.isMesh || !o.castShadow) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    FB.copy(o.geometry.boundingBox).applyMatrix4(FM.multiplyMatrices(FI, o.matrixWorld));
    if (FB.max.y - FB.min.y < 0.04 && FB.max.y < 0.08) o.castShadow = false;
  });
}
function register(gltf, file) {
  for (const root of [...gltf.scene.children]) {
    const names = new Set();
    if (file.startsWith('world')) { root.position.set(0, 0, 0); root.updateMatrixWorld(true); }
    root.traverse(o => {
      names.add(o.name);
      if (!o.isMesh) return;
      if (file.startsWith('world') && !o.name.includes('__glow')) fineWorld(o);
      compact(o.geometry);
      const glow = o.name.includes('__glow') || o.parent?.name?.includes('__glow');
      o.material = glow ? GLOW_VC : OUTDOOR;
      o.castShadow = !glow;
      o.receiveShadow = !glow;
      o.geometry.computeBoundingSphere();
    });
    if (!file.startsWith('world')) noFlatShadow(root);
    const clips = gltf.animations.filter(c => c.tracks.length && c.tracks.every(t => names.has(t.name.split('.')[0])));
    root.position.set(0, 0, 0);
    LIB.set(root.name, { root, clips, file });
  }
}

export const hasModel = name => LIB.has(name);

// Kopie eines Modells (Geometrie wird geteilt); Animationen starten mit zufälligem Versatz
export function model(name) {
  const e = LIB.get(name);
  if (!e) return null;
  const g = e.root.clone(true);
  g.userData.asset = name;
  if (e.clips.length) {
    const mixer = new THREE.AnimationMixer(g);
    for (const c of e.clips) { const a = mixer.clipAction(c); a.play(); a.time = Math.random() * c.duration; }
    g.userData.mixer = mixer;
    mixers.add(g);
  }
  return g;
}
export const part = (g, name) => g.getObjectByName(`${g.userData.asset}_${name}`);

// Pro Bild: Animationen weiterlaufen lassen (entfernte Modelle fallen heraus)
export function tickAssets(dt) {
  for (const g of mixers) {
    if (!g.parent) { mixers.delete(g); continue; }
    g.userData.mixer.update(dt);
  }
}

// ---------- Figuren-Teile (characters.glb) ----------
import { mergeGeometries } from '../vendor/loaders/BufferGeometryUtils.js';
// Geometrie eines Teils (geteilt – nicht verändern, sondern klonen)
export const geometryOf = name => { const e = LIB.get(name); return e?.root.isMesh ? e.root.geometry : null; };

// Schlüsselfarben aus Blender gegen die gewählten Farben tauschen (alles linear):
// Magenta = Haut, Cyan = Haare, Gelb = Oberteil, Blau = Hose, Rot = Schuhe, Grün = Fell; abgedunkelte Schlüssel behalten ihre Helligkeit,
// mit Weiß gemischtes Grün (helles Fell) bleibt gemischt.
const lin = c => (c ? new THREE.Color(c) : null);
function recolor(geo, cols) {
  const K = { skin: lin(cols.skin), hair: lin(cols.hairColor), top: lin(cols.topColor), bottom: lin(cols.bottomColor), shoes: lin(cols.shoes), pet: lin(cols.fur) };
  const g = geo.clone(), a = g.getAttribute('color');
  if (!a) return g;
  const lo = 0.02, hi = 0.15, near = (x, y) => Math.abs(x - y) < 0.03, out = new THREE.Color();
  for (let i = 0; i < a.count; i++) {
    const r = a.getX(i), gg = a.getY(i), b = a.getZ(i);
    let c = null, f = 1;
    if (r > hi && gg < lo && b < lo) { c = K.shoes; f = r; }
    else if (b > hi && r < lo && gg < lo) { c = K.bottom; f = b; }
    else if (gg > hi && r < lo && b < lo) { c = K.pet; f = gg; }
    else if (r > hi && b < lo && near(r, gg)) { c = K.top; f = r; }
    else if (r > hi && gg < lo && near(r, b)) { c = K.skin; f = r; }
    else if (gg > hi && r < lo && near(gg, b)) { c = K.hair; f = gg; }
    else if (K.pet && gg > 0.97 && near(r, b) && r > hi && r < 0.95) { out.copy(K.pet).lerp(new THREE.Color(1, 1, 1), r); a.setXYZ(i, out.r, out.g, out.b); continue; }
    if (!c) continue;
    a.setXYZ(i, c.r * f, c.g * f, c.b * f);
  }
  a.needsUpdate = true;
  return g;
}
const KEYED = new Map();
// mehrere Teile zu EINER Geometrie zusammenfügen und umfärben (zwischengespeichert)
export function keyedGeometry(names, cols, cacheKey) {
  if (KEYED.has(cacheKey)) return KEYED.get(cacheKey);
  const parts = names.map(geometryOf).filter(Boolean);
  if (!parts.length) return null;
  const geos = parts.map(g => recolor(g, cols));
  const geo = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
  KEYED.set(cacheKey, geo);
  return geo;
}

// Ganzes Modell (alle Teile außer Leuchtteilen) zu EINER Geometrie flach rechnen – für viele Kopien als InstancedMesh
const FLAT = new Map();
export function flatGeometry(name) {
  if (FLAT.has(name)) return FLAT.get(name);
  const e = LIB.get(name);
  if (!e) return null;
  e.root.updateMatrixWorld(true);
  const inv = e.root.matrixWorld.clone().invert(), geos = [];
  e.root.traverse(o => { if (o.isMesh && !o.name.includes('__glow')) geos.push(o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld))); });
  const g = geos.length === 1 ? geos[0] : mergeGeometries(geos, false);
  FLAT.set(name, g);
  return g;
}

// ---------- Texturen aus Blender (assets/tex/*.webp, kachelbar) ----------
const TEXS = new Map();
export async function loadTextures(names) {
  const loader = new THREE.TextureLoader();
  await Promise.all(names.map(n => loader.loadAsync(new URL(`../assets/tex/${n}.webp`, import.meta.url).href).then(t => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    TEXS.set(n, t);
  }).catch(e => console.warn('Textur fehlt:', n, e))));
}
// Kopie mit eigener Wiederholung (teilt das Bild)
export function tex(name, rx = 1, ry = 1) {
  const t = TEXS.get(name);
  if (!t) return null;
  const c = t.clone();
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
}
