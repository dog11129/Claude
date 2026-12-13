// Inselleben 44 „Feinschliff“: weiche Schatten in Ecken (Umgebungsverdeckung), fließende Jahreszeiten, Himmel
// (Mondphasen, Milchstraße, Sonnenstrahlen nach dem Regen). Reine Darstellung – im Spielstand ändert sich nichts.
import * as THREE from '../vendor/three.module.min.js';
import { Pass, FullScreenQuad } from '../vendor/post/Pass.js';
import { SEASON_LEN, SEASON_IDS } from './data.js';

// ---------- Weiche Schatten in Ecken (Schalter „Weiche Eckschatten“, Q.ao) ----------
// Aus der Tiefe des fertigen Bilds: wo es ringsum näher zur Kamera wird (Zimmerecke, unter dem Sofa, zwischen Haus und
// Boden), wird es etwas dunkler. Gerechnet in halber Auflösung, beim Zusammensetzen weichgezeichnet (ohne über Kanten zu
// verwischen). Die Tiefe kommt aus dem Hauptbild selbst – so stimmt sie auch mit der gekrümmten Welt überein.
// Tiefe genau in der Mitte ihres Bildpunkts zurückrechnen – sonst entstehen auf schrägen Flächen Streifen
const VPOS = `uniform sampler2D tDepth; uniform mat4 projInv; uniform vec2 dSize;
  vec3 vpos(vec2 uv) { uv = (floor(uv * dSize) + 0.5) / dSize; float d = texture2D(tDepth, uv).r; vec4 p = projInv * vec4(vec3(uv, d) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }`;
const VERT = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const AO_FRAG = `${VPOS}
  uniform mat4 proj; uniform vec2 texel; uniform float radius, gain;
  varying vec2 vUv;
  void main() {
    float d = texture2D(tDepth, vUv).r;
    if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
    vec3 P = vpos(vUv);
    vec3 pr = vpos(vUv + vec2(texel.x, 0.0)) - P, pl = P - vpos(vUv - vec2(texel.x, 0.0));
    vec3 pu = vpos(vUv + vec2(0.0, texel.y)) - P, pd = P - vpos(vUv - vec2(0.0, texel.y));
    vec3 N = normalize(cross(abs(pr.z) < abs(pl.z) ? pr : pl, abs(pu.z) < abs(pd.z) ? pu : pd));
    vec2 rs = vec2(proj[0][0], proj[1][1]) * 0.5 * radius / -P.z;
    float k = min(1.0, 0.09 / max(rs.y, 1e-4)); rs *= k; // sehr nah an der Kamera nicht riesig werden
    float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float occ = 0.0;
    for (int i = 0; i < 12; i++) {
      float f = (float(i) + 0.5) / 12.0, a = float(i) * 2.39996 + noise * 6.2832;
      vec3 v = vpos(vUv + vec2(cos(a), sin(a)) * rs * f) - P;
      float l = length(v);
      occ += max(0.0, dot(N, v / max(l, 1e-4)) - 0.1) * (1.0 - smoothstep(radius * 0.7, radius * 1.6, l));
    }
    gl_FragColor = vec4(vec3(clamp(1.0 - occ / 12.0 * gain, 0.0, 1.0)), 1.0);
  }`;
const MIX_FRAG = `${VPOS}
  uniform sampler2D tDiffuse, tAO; uniform vec2 aoTexel; uniform float strength;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(tDiffuse, vUv);
    if (texture2D(tDepth, vUv).r >= 0.99999) { gl_FragColor = c; return; }
    float z0 = vpos(vUv).z, sum = 0.0, w = 0.0;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
      vec2 o = vec2(float(i), float(j)) * aoTexel;
      float ww = max(0.0, 1.0 - abs(vpos(vUv + o).z - z0) / (0.03 * -z0 + 0.02)) * (i == 0 && j == 0 ? 2.0 : 1.0);
      sum += texture2D(tAO, vUv + o).r * ww; w += ww;
    }
    c.rgb *= mix(1.0, w > 0.0 ? sum / w : 1.0, strength);
    gl_FragColor = c;
  }`;
export class AOPass extends Pass {
  constructor(camera, strength = 1, radius = 0.75) {
    super();
    this.camera = camera;
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
    const common = { tDepth: { value: null }, projInv: { value: new THREE.Matrix4() }, dSize: { value: new THREE.Vector2(1, 1) } };
    this.aoU = { ...common, proj: { value: new THREE.Matrix4() }, texel: { value: new THREE.Vector2() }, radius: { value: radius }, gain: { value: 3.5 } };
    this.mixU = { ...common, tDiffuse: { value: null }, tAO: { value: this.rt.texture }, aoTexel: { value: new THREE.Vector2() }, strength: { value: strength } };
    this.aoQuad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.aoU, vertexShader: VERT, fragmentShader: AO_FRAG, depthTest: false, depthWrite: false }));
    this.mixQuad = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.mixU, vertexShader: VERT, fragmentShader: MIX_FRAG, depthTest: false, depthWrite: false }));
  }
  setSize(w, h) {
    const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1);
    this.rt.setSize(W, H);
    this.aoU.texel.value.set(1 / w, 1 / h);
    this.aoU.dSize.value.set(w, h);
    this.mixU.aoTexel.value.set(1 / W, 1 / H);
  }
  render(renderer, writeBuffer, readBuffer) {
    const d = readBuffer.depthTexture;
    this.aoU.tDepth.value = this.mixU.tDepth.value = d;
    this.aoU.projInv.value.copy(this.camera.projectionMatrixInverse);
    this.aoU.proj.value.copy(this.camera.projectionMatrix);
    this.mixU.tDiffuse.value = readBuffer.texture;
    renderer.setRenderTarget(this.rt);
    this.aoQuad.render(renderer);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    if (this.clear) renderer.clear();
    this.mixQuad.render(renderer);
  }
  dispose() {
    this.rt.dispose();
    this.aoQuad.material.dispose(); this.mixQuad.material.dispose();
    this.aoQuad.dispose(); this.mixQuad.dispose();
  }
}

// ---------- Fließende Jahreszeiten ----------
// In den letzten drei Tagen einer Jahreszeit (von sieben) geht es schon langsam in die nächste über: f = 0 … 1.
export const BLEND_DAYS = 3;
export function seasonBlend(day, hour = 12) {
  const i = Math.floor((day - 1) / SEASON_LEN) % 4, d = (day - 1) % SEASON_LEN; // d = 0 … 6
  const f = Math.min(1, Math.max(0, (d - (SEASON_LEN - BLEND_DAYS) + hour / 24) / BLEND_DAYS));
  return { season: SEASON_IDS[i], next: SEASON_IDS[(i + 1) % 4], f };
}
// Färbt sich dieser Baum schon in die nächste Jahreszeit? Jeder Baum an einem festen Punkt des Übergangs (nach Lage).
export const treeTurn = (x, z, f) => f > 0 && f >= 0.08 + 0.84 * (((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1 + 1) % 1);

// ---------- Mondphase nach echtem Datum ----------
// 0 = Neumond, 0,25 = zunehmender Halbmond, 0,5 = Vollmond, 0,75 = abnehmender Halbmond
const SYNODIC = 29.530588853, NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
export const moonPhase = (ms = Date.now()) => ((((ms - NEW_MOON) / 864e5) / SYNODIC) % 1 + 1) % 1;
// beleuchteter Anteil der Scheibe (0 … 1)
export const moonLit = p => (1 - Math.cos(p * Math.PI * 2)) / 2;
// Schatten auf die Mondscheibe legen: Scheibe im Modell in x/y, Radius r; dunkle Seite bleibt schwach sichtbar (Erdschein)
// Gerechnet im Blickraum (x = rechts, y = oben): so stimmt es auch, wenn der Mond aus mehreren Teilen besteht.
// center = Mitte des Monds im Blickraum (je Bild in onBeforeRender gesetzt), r = Radius der Scheibe in Weltmaß
export function moonMaterial(mat, r) {
  const U = { phase: { value: moonPhase() }, center: { value: new THREE.Vector3() } };
  mat.onBeforeCompile = sh => {
    sh.uniforms.phase44 = U.phase; sh.uniforms.mc44 = U.center;
    sh.vertexShader = 'varying vec3 vM44;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvM44 = mvPosition.xyz;');
    sh.fragmentShader = `uniform float phase44; uniform vec3 mc44; varying vec3 vM44;\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `
      vec2 q44 = (vM44.xy - mc44.xy) / ${r.toFixed(4)};
      float s44 = sqrt(max(0.0, 1.0 - q44.y * q44.y)), t44 = cos(phase44 * 6.28318) * s44;
      float lit44 = phase44 < 0.5 ? smoothstep(t44 - 0.06, t44 + 0.06, q44.x) : 1.0 - smoothstep(-t44 - 0.06, -t44 + 0.06, q44.x);
      outgoingLight *= mix(0.16, 1.0, lit44);
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'moon44';
  return U;
}

// Runder Mond (die Sichel aus Blender kann keine Phasen zeigen): hell-cremefarben mit ein paar Kratern
export function makeMoon() {
  const g = new THREE.SphereGeometry(0.55, 32, 16), p = g.attributes.position, col = new Float32Array(p.count * 3), base = new THREE.Color(0xfff3d2), dark = new THREE.Color(0xe2d3ac), c = new THREE.Color();
  const CR = [[0.3, 0.2, 0.16], [-0.2, -0.15, 0.12], [0.1, -0.3, 0.09], [-0.32, 0.25, 0.1], [0.05, 0.05, 0.07]];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    let k = 0; for (const [cx, cy, r] of CR) k = Math.max(k, 1 - Math.hypot(x - cx, y - cy) / r);
    c.copy(base).lerp(dark, Math.min(1, Math.max(0, k) * 1.6));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Group(); m.add(new THREE.Mesh(g)); m.name = 'skymoon';
  return m;
}

// ---------- Milchstraße ----------
// Ein schräges Band aus vielen schwachen Sternen über den Himmel, nur in klaren Nächten
export function milkyWay() {
  const n = 1400, p = new Float32Array(n * 3), c = new Float32Array(n * 3), ax = new THREE.Vector3(0.35, 0.55, -0.76).normalize();
  const u = new THREE.Vector3(1, 0, 0).cross(ax).normalize(), v = ax.clone().cross(u), q = new THREE.Vector3();
  let seed = 4711; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const a = rnd() * Math.PI * 2, off = (rnd() + rnd() + rnd() - 1.5) * 0.16; // dicht in der Mitte des Bands
    q.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)).addScaledVector(ax, off).normalize();
    if (q.y < 0.05) continue;
    p.set([q.x * 270, q.y * 270, q.z * 270], k * 3);
    const b = 0.45 + rnd() * 0.55, warm = rnd() < 0.3;
    c.set(warm ? [b, b * 0.92, b * 0.8] : [b * 0.85, b * 0.9, b], k * 3);
    k++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p.subarray(0, k * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(c.subarray(0, k * 3), 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.1, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  m.userData.axis = ax;
  return m;
}
// Schimmer des Bands im Himmels-Shader (Ergänzung für world.js buildSky)
export const MILKY_GLSL = `
  float h44(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
  float n44(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h44(i), h44(i + vec3(1,0,0)), f.x), mix(h44(i + vec3(0,1,0)), h44(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h44(i + vec3(0,0,1)), h44(i + vec3(1,0,1)), f.x), mix(h44(i + vec3(0,1,1)), h44(i + vec3(1,1,1)), f.x), f.y), f.z); }
  vec3 milky44(vec3 d) {
    float b = exp(-pow(dot(d, normalize(vec3(0.35, 0.55, -0.76))) / 0.13, 2.0));
    float cl = n44(d * 9.0) * 0.6 + n44(d * 23.0) * 0.4;
    return vec3(0.62, 0.66, 0.85) * b * (0.35 + 0.65 * cl) * smoothstep(0.02, 0.25, d.y);
  }`;

// ---------- Sonnenstrahlen durch die Wolken (am Vormittag nach einem Regentag) ----------
function rayTexture() {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 256;
  const x = cv.getContext('2d');
  for (let i = 0; i < 64; i++) {
    const side = Math.sin(Math.PI * (i + 0.5) / 64) ** 2;
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, `rgba(255,248,220,${0.9 * side})`); g.addColorStop(0.55, `rgba(255,244,210,${0.45 * side})`); g.addColorStop(1, 'rgba(255,240,200,0)');
    x.fillStyle = g; x.fillRect(i, 0, 1, 256);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function makeRays() {
  const tex = rayTexture(), g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  mat.defines = { NO_CURVE: '' };
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    m.geometry.translate(0, -0.5, 0); // oben fest, nach unten auslaufen
    m.userData = { x: (i - 2.5) * 3.1 + (i % 2) * 0.8, z: 3 - (i * 2.3) % 6, w: 1.1 + (i % 3) * 0.7, h: 6.5 + (i % 2) * 1.5, sp: 0.35 + i * 0.07 };
    m.frustumCulled = false; m.renderOrder = 5;
    g.add(m);
  }
  g.userData.mat = mat;
  return g;
}
// Strahlen nachführen: a = Stärke (0 … 1), schräg wie das Sonnenlicht, langsam wandernd
export function updateRays(g, a, target, sunDir, time, yaw) {
  g.visible = a > 0.005;
  if (!g.visible) return;
  g.userData.mat.opacity = 0.45 * a;
  const tilt = Math.atan2(Math.hypot(sunDir.x, sunDir.z), sunDir.y);
  // zwischen Kamera und Boden, im Bild: oben (5,5 m hoch) hell, zum Boden hin auslaufend; wandern langsam hin und her
  for (const m of g.children) {
    const u = m.userData;
    m.position.set(target.x + u.x + Math.sin(time * 0.05 * u.sp + u.z) * 1.5, 5.5, target.z + u.z);
    m.scale.set(u.w * (0.85 + 0.15 * Math.sin(time * 0.3 * u.sp)), u.h, 1);
    m.rotation.set(0, yaw, -Math.sign(sunDir.x || 1) * Math.min(0.6, tilt)); // zur Kamera gedreht, schräg wie das Licht
  }
}
