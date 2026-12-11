// Inselleben 42 „Ans Limit“ – echtes Wasser und Wetterspuren. Beides lässt sich in Menü ➜ Grafik abschalten
// (Q.water, Q.traces); ausgeschaltet sieht alles aus wie vorher. Nur Darstellung: nichts davon steht im Spielstand.
import * as THREE from '../vendor/three.module.min.js';
import { snow, wet, cover } from './assets.js';
import { rollWeather } from './extras.js';
import { REEF } from './features/reef.js';
import { WRECK } from './features/wreck.js';

// ---------- Echtes Wasser ----------
// GLSL für Meer, Teich, Fluss und Pfützen: Spiegelbild abgreifen, Regenringe
export const REAL_GLSL = `uniform float real, rainAmt, gam; uniform sampler2D tRefl; uniform mat4 reflM;
  float rings42(vec2 p, float t){ float s = 0.0;
    for (int i = 0; i < 2; i++) { vec2 pp = p * (1.1 + float(i) * 0.7) + float(i) * 17.3, g = floor(pp), f = fract(pp) - 0.5;
      float h = fract(sin(dot(g, vec2(127.1, 311.7))) * 43758.5453), ph = fract(t * (0.7 + h * 0.5) + h * 9.0);
      vec2 o = (vec2(fract(h * 7.31), fract(h * 3.77)) - 0.5) * 0.4;
      s += smoothstep(0.035, 0.0, abs(length(f - o) - ph * 0.42)) * (1.0 - ph); }
    return s; }
  vec3 refl42(vec3 wp, vec2 n){ vec4 rc = reflM * vec4(wp, 1.0); vec3 c = texture2D(tRefl, clamp(rc.xy / rc.w + n, 0.002, 0.998)).rgb; return mix(c, pow(c, vec3(0.4545)), gam); }
  vec2 waves42(vec2 p, float t){ return vec2(cos(p.x * 0.9 + t * 0.8) * sin(p.y * 0.7 - t * 0.6) + cos((p.x - p.y) * 1.7 + t * 1.6) * 0.8, sin(p.x * 0.9 + t * 0.8) * cos(p.y * 0.7 - t * 0.6) - cos((p.x - p.y) * 1.7 + t * 1.6) * 0.8) * 0.012 + vec2(sin(p.x * 6.1 + t * 2.3), cos(p.y * 5.3 - t * 1.9)) * 0.004; }`;

// Spiegelbild der Insel: die Welt noch einmal von unter der Wasserlinie aus malen (halbe Auflösung), das Meer greift es ab.
// Nur auf der Heimatinsel und draußen; sonst bleibt real = 0 und das Wasser sieht aus wie bisher.
const N = new THREE.Vector3(0, 1, 0), P0 = new THREE.Vector3(), camP = new THREE.Vector3(), view = new THREE.Vector3(), rot = new THREE.Matrix4();
const look = new THREE.Vector3(), tgt = new THREE.Vector3(), plane = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4();
export function reflect42(w) {
  const U = w.waterU, t = w.target;
  U.real.value = 0;
  if (!w.Q.water || Math.abs(t.x) > 150 || Math.abs(t.z) > 150) return;
  const r = w.renderer, cam = w.camera, R = w.refl42 ||= { cam: new THREE.PerspectiveCamera(), rt: new THREE.WebGLRenderTarget(4, 4), size: new THREE.Vector2() };
  cam.updateMatrixWorld();
  P0.set(0, w.seaY, 0); camP.setFromMatrixPosition(cam.matrixWorld);
  if (camP.y <= w.seaY + 0.05) return;
  r.getDrawingBufferSize(R.size);
  const W = Math.max(64, R.size.x >> 1), H = Math.max(64, R.size.y >> 1);
  if (R.rt.width !== W || R.rt.height !== H) R.rt.setSize(W, H);
  const v = R.cam;
  view.subVectors(P0, camP).reflect(N).negate().add(P0);
  rot.extractRotation(cam.matrixWorld);
  look.set(0, 0, -1).applyMatrix4(rot).add(camP);
  tgt.subVectors(P0, look).reflect(N).negate().add(P0);
  v.position.copy(view); v.up.set(0, 1, 0).applyMatrix4(rot).reflect(N); v.lookAt(tgt);
  v.near = cam.near; v.far = cam.far; v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
  U.reflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  // schräge Nahebene an der Wasserlinie: was darunter liegt, spiegelt sich nicht
  plane.setFromNormalAndCoplanarPoint(N, P0).applyMatrix4(v.matrixWorldInverse);
  clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
  const pm = v.projectionMatrix.elements;
  q.set((Math.sign(clip.x) + pm[8]) / pm[0], (Math.sign(clip.y) + pm[9]) / pm[5], -1, (1 + pm[10]) / pm[14]);
  clip.multiplyScalar(2 / clip.dot(q));
  pm[2] = clip.x; pm[6] = clip.y; pm[10] = clip.z + 1 - 0.003; pm[14] = clip.w;
  const hide = (w.noRefl42 || []).filter(o => o.visible), rt0 = r.getRenderTarget(), auto = r.shadowMap.autoUpdate;
  // Inselleben 44: Kleinkram am Boden (Beete, Muscheln, Fundsachen, Grabstellen, Pfützen) sieht man im Spiegelbild nicht – weglassen
  for (const M of [w.crops, w.pickM, w.groundM, w.digM]) if (M) for (const e of M.values()) if (e.m?.visible) hide.push(e.m);
  for (const p of w.puddles || []) if (p.m.visible) hide.push(p.m);
  for (const o of hide) o.visible = false;
  r.shadowMap.autoUpdate = false;
  r.setRenderTarget(R.rt); r.clear(); r.render(w.scene, v); r.setRenderTarget(rt0);
  r.shadowMap.autoUpdate = auto;
  for (const o of hide) o.visible = true;
  U.tRefl.value = R.rt.texture; U.gam.value = w.composer ? 0 : 1; U.real.value = 1;
}

// Lichtmuster auf dem Meeresgrund beim Tauchen (Riff und Wrack)
const CAUSTIC = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, night: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vw; void main(){ vec3 transformed = position; vec4 wq = modelMatrix * vec4(position, 1.0); vw = wq.xyz;
    #include <project_vertex>
  }`,
  fragmentShader: `uniform float t, night; varying vec3 vw;
    float web(vec2 p, float t){ p += vec2(sin(p.y * 1.3 + t * 0.7), cos(p.x * 1.1 - t * 0.6)) * 0.35; vec2 a = abs(sin(p * 1.7 + vec2(t * 0.5, -t * 0.4))), b = abs(sin((p.x + p.y) * vec2(1.1, -1.3) * 1.2 + t * 0.6)); return pow(1.0 - min(min(a.x, a.y), min(b.x, b.y)), 7.0); }
    void main(){ float c = web(vw.xz * 1.15, t) * 0.7 + web(vw.xz * 0.6 + 3.0, t * 0.7) * 0.5; float edge = smoothstep(1.0, 0.75, length(vw.xz - vec2(cameraPosition.x, cameraPosition.z)) / 26.0);
      gl_FragColor = vec4(vec3(0.75, 0.95, 1.0) * c * 0.38 * (1.0 - night * 0.75) * edge, 1.0); }`,
});
function caustics(w, night) {
  const t = w.target, at = [REEF, WRECK].find(Z => Math.hypot(t.x - Z.x, t.z - Z.z) < Z.r + 8), on = !!(w.Q.water && at);
  let m = w.caustic42;
  if (on && !m) { m = w.caustic42 = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), CAUSTIC); m.renderOrder = 2; w.scene.add(m); }
  if (m) m.visible = on;
  if (!on) return;
  m.position.set(at.x, 0.05, at.z); m.scale.setScalar(at.r + 1.5);
  CAUSTIC.uniforms.t.value = w.time; CAUSTIC.uniforms.night.value = night;
}

// ---------- Wetterspuren ----------
// Das Wetter gilt für einen ganzen Tag, also wachsen die Spuren über den Tag: An Regentagen wird es von 6 bis 8 Uhr nass,
// am Morgen danach trocknet es bis 14 Uhr. Schnee legt sich an Schneetagen bis mittags dick auf alles und taut am Tag danach
// langsam; ohne Schneefall liegt im Winter nur eine dünne Decke. Ergebnis 0…1.
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
export function wetAt(weather, yesterday, hour) {
  if (weather === 'rain' || weather === 'storm') return lerp(yesterday === 'rain' || yesterday === 'storm' ? 1 : 0.25, 1, (hour - 6) / 2);
  if (yesterday === 'rain' || yesterday === 'storm') return lerp(1, 0, (hour - 6) / 8);
  return 0;
}
export function snowAt(season, weather, yesterday, hour) {
  if (season !== 'winter') return weather === 'snow' ? lerp(0, 0.7, (hour - 6) / 6) : 0;
  if (weather === 'snow') return lerp(yesterday === 'snow' ? 0.9 : 0.55, 1, (hour - 6) / 5);
  if (yesterday === 'snow') return lerp(1, 0.7, (hour - 6) / 12);
  return 0.6;
}

// Pfützen: spiegeln (mit echtem Wasser die Insel, sonst den Himmel), Regen schlägt Ringe
const PUDDLE = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { sky: { value: new THREE.Color(0x9fd0f0) } },
  vertexShader: `varying vec3 vw; void main(){ vec3 transformed = position; vec4 wq = modelMatrix * vec4(position, 1.0); vw = wq.xyz;
    #include <project_vertex>
  }`,
  fragmentShader: `uniform float t, night; uniform vec3 sky; varying vec3 vw; ${REAL_GLSL}
    void main(){ vec3 V = normalize(cameraPosition - vw); float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 2.0), rr = rings42(vw.xz * 2.2, t) * rainAmt;
      vec2 n = waves42(vw.xz * 3.0, t) * 0.5 + rr * 0.02;
      vec3 up = sky * mix(1.0, 0.3, night), c = mix(vec3(0.30, 0.36, 0.34) * mix(1.0, 0.4, night), real > 0.5 ? refl42(vw, n) : up, 0.45 + fres * 0.45);
      gl_FragColor = vec4(c + rr * 0.3, 0.8); }`,
});

// einmal je Bild: Nässe, Schneedecke, Pfützen, Regenringe, Lichtmuster
export function traces42(w, s, hour, night, dt, indoors, tropic) {
  const U = w.waterU, on = !!w.Q.traces, out = !indoors && !tropic, yest = rollWeather(s.day - 1);
  U.rainAmt.value = (s.weather === 'rain' || s.weather === 'storm') && out ? 1 : 0;
  PUDDLE.uniforms.t = U.t; PUDDLE.uniforms.night = U.night; PUDDLE.uniforms.real = U.real; PUDDLE.uniforms.rainAmt = U.rainAmt; PUDDLE.uniforms.gam = U.gam; PUDDLE.uniforms.tRefl = U.tRefl; PUDDLE.uniforms.reflM = U.reflM;
  const first = w.traces42 === undefined || w.tracesIn42 !== indoors, T = w.traces42 ||= { wet: 0, snow: 0 };
  w.tracesIn42 = indoors; // an der Haustür sofort, sonst weich
  const wetT = on && out ? wetAt(s.weather, yest, hour) : 0, snowT = indoors ? 0 : on ? snowAt(w.season, s.weather, yest, hour) : w.season === 'winter' ? 0.85 : 0; // aus: wie bisher fest 0,85 im Winter
  const k = first ? 1 : Math.min(1, dt * 0.5);
  T.wet += (wetT - T.wet) * k; T.snow += (snowT - T.snow) * (first ? 1 : Math.min(1, dt * (on ? 0.5 : 2)));
  wet.value = T.wet; snow.value = Math.min(1, T.snow);
  cover.value = on && w.season === 'winter' && out ? T.snow : 1; // Boden: unter 1 schaut im Winter noch Gras durch die Decke
  // Pfützen wachsen mit der Nässe, eine nach der anderen
  const P = w.puddles || [];
  P.forEach((p, i) => {
    if (!p.mats) { p.mats = []; p.m.traverse(o => { if (o.isMesh) p.mats.push([o, o.material]); }); p.s ??= p.m.scale.x; }
    for (const [o, m0] of p.mats) o.material = on ? PUDDLE : m0;
    const g = on ? Math.max(0, Math.min(1, (T.wet - i / P.length * 0.6) / 0.4)) : 1;
    p.m.visible = g > 0.02; p.m.scale.setScalar(p.s * (0.25 + 0.75 * g) * (on ? 1.15 : 1));
  });
  caustics(w, night);
}

// ---------- Die Insel reagiert ----------
// Halme und Beete weichen den Figuren aus (Shader windy() in world.js liest uPush: x, z, Stärke)
export const pushU = { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) };
const BUSHY = /busch|hecke|strauch|hortensie|flieder|buchs|azalee|hibiskus|duftbluete|kamelie|rose|farn|baum|palme|ahorn|weide|tanne|kiefer|bambus/, TALL = /baum|palme|ahorn|weide|tanne|kiefer/;
export function react42(w, s, players) {
  const P = Object.values(players);
  for (let i = 0; i < 4; i++) { const p = P[i]; pushU.value[i].set(p ? p.x : 0, p ? p.z : 0, p && !p.sw && !p.fh && p.x < 150 ? 1 : 0); }
  if (w.animations === false) return;
  // Büsche und Bäume rascheln, wenn jemand sie streift: kurzes Wackeln, ein paar Blätter, ein Geräusch (main.js spielt es von dort)
  const R = w.react42 ||= { last: new Map(), cool: new Map() }, now = w.time;
  for (const [id, p] of Object.entries(players)) {
    const l = R.last.get(id); R.last.set(id, [p.x, p.z]);
    if (!l || Math.hypot(p.x - l[0], p.z - l[1]) < 0.015 || Math.abs(p.x) > 60 || Math.abs(p.z) > 60) continue;
    const tx = Math.round(p.x), tz = Math.round(p.z);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const k = (tx + a) + ',' + (tz + b), wild = w.wildM?.get(k), e = wild || w.objs.get(k), kind = s.obj?.[k]?.k || '';
      if (!e?.m || Math.hypot(p.x - tx - a, p.z - tz - b) > 0.95 || (R.cool.get(k) || 0) > now || (!wild && !BUSHY.test(kind))) continue;
      R.cool.set(k, now + 1.6);
      w.squish(e.m, 0.05, 0.5); w.burst(tx + a, tz + b, 'rustle42', wild || TALL.test(kind) ? 1.3 : 0.5);
      w.rustled42 = { x: tx + a, z: tz + b };
    }
  }
}
// Was vom Baum fällt, fällt wirklich: unter der Krone los, ein paar Hüpfer, kullert an seinen Platz (e = Eintrag aus world.groundM)
export function fall42(w, e, t) {
  if (e.from === undefined) {
    w.boot42 ??= e.born; e.from = null;
    if (e.born - w.boot42 > 1) { // was beim Laden schon dalag, fällt nicht noch einmal
      let bd = 1.7;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = (Math.round(e.x) + a) + ',' + (Math.round(e.z) + b), d = Math.hypot(a, b); if (d > 0 && d < bd && (w.wildM?.get(k) || TALL.test(w.lastS?.obj?.[k]?.k || ''))) { bd = d; e.from = [a, b]; } }
    }
  }
  const D = 0.95;
  if (!e.from || t >= D) { e.m.position.set(e.x, 0.02 + (!e.from && t < 0.6 ? Math.abs(Math.sin(t * 10)) * 0.5 * (1 - t / 0.6) : 0), e.z); if (e.from) e.m.rotation.x = e.m.rotation.z = 0; return; }
  const u = t / D, ease = 1 - (1 - u) ** 2, sx = e.x + e.from[0] * 0.6, sz = e.z + e.from[1] * 0.6;
  e.m.position.set(sx + (e.x - sx) * ease, 0.02 + Math.abs(Math.cos(u * Math.PI * 2.5)) * 1.5 * (1 - u) ** 1.6, sz + (e.z - sz) * ease);
  e.m.rotation.z = (1 - ease) * 4 * Math.sign(e.from[0] || 1); e.m.rotation.x = (1 - ease) * 3 * Math.sign(e.from[1] || 1);
}
