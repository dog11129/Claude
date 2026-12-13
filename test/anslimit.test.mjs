// Inselleben 42 „Ans Limit“: Wetterspuren über den Tag, Raumklang (Richtung und Abstand), Gelenke, Schalter in den
// Grafik-Einstellungen. Nichts davon steht im Spielstand.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const THREE = await import('../vendor/three.module.min.js');
const { wetAt, snowAt, fall42 } = await import('../src/world-42.js');
const { hear } = await import('../src/audio.js');
const { sources42, FX_SOUND } = await import('../src/sound42.js');
const { splitLimb, gait42 } = await import('../src/joints42.js');
const { PRESETS } = await import('../src/menu.js');
import { readFileSync } from 'node:fs';
const { GUIDE } = await import('../src/guide.js');
const S = await import('../src/state.js');

test('Wetterspuren: Nässe wächst am Regentag und trocknet am Tag danach', () => {
  assert.equal(wetAt('sun', 'sun', 12), 0);
  assert.ok(wetAt('rain', 'sun', 6) > 0 && wetAt('rain', 'sun', 6) < wetAt('rain', 'sun', 7), 'morgens wird es nass');
  assert.equal(wetAt('rain', 'sun', 9), 1); assert.equal(wetAt('storm', 'rain', 6), 1, 'zweiter Regentag: von Anfang an nass');
  assert.equal(wetAt('sun', 'rain', 6), 1); assert.ok(wetAt('sun', 'rain', 10) < 1 && wetAt('sun', 'rain', 10) > 0); assert.equal(wetAt('sun', 'storm', 15), 0, 'nachmittags ist es trocken');
  for (let h = 0; h <= 24; h++) for (const w of ['sun', 'rain', 'storm', 'fog', 'snow']) for (const y of ['sun', 'rain', 'snow']) { const v = wetAt(w, y, h); assert.ok(v >= 0 && v <= 1, `${w}/${y}/${h}`); }
});

test('Wetterspuren: Schnee legt sich an Schneetagen dick, taut danach, sonst liegt im Winter eine dünne Decke', () => {
  assert.equal(snowAt('summer', 'sun', 'sun', 12), 0);
  assert.equal(snowAt('winter', 'sun', 'sun', 12), 0.6);
  assert.ok(snowAt('winter', 'snow', 'sun', 6) < snowAt('winter', 'snow', 'sun', 9)); assert.equal(snowAt('winter', 'snow', 'sun', 12), 1);
  assert.equal(snowAt('winter', 'sun', 'snow', 6), 1); assert.ok(snowAt('winter', 'sun', 'snow', 18) < 1 && snowAt('winter', 'sun', 'snow', 18) >= 0.7, 'taut langsam');
  for (let h = 0; h <= 24; h++) for (const se of ['spring', 'winter']) for (const w of ['sun', 'snow']) for (const y of ['sun', 'snow']) { const v = snowAt(se, w, y, h); assert.ok(v >= 0 && v <= 1); }
});

test('Schalter: „Echtes Wasser“ und „Wetterspuren“ stehen in jeder Voreinstellung, Niedrig hat beides aus', () => {
  for (const [k, p] of Object.entries(PRESETS)) { assert.equal(typeof p.water, 'boolean', k); assert.equal(typeof p.traces, 'boolean', k); }
  assert.equal(PRESETS.low.water, false); assert.equal(PRESETS.low.traces, false); assert.equal(PRESETS.high.water, true); assert.equal(PRESETS.high.traces, true);
  const world = readFileSync(new URL('../src/world.js', import.meta.url), 'utf8'); // world.js braucht einen Browser – hier nur der Text
  assert.equal((world.match(/lights: \d, water: (true|false), traces: (true|false)(, ao: (true|false))? }/g) || []).length, 3, 'auch die drei festen Stufen der Welt kennen beide Schalter');
  assert.ok(world.includes('water: !!q.water, traces: !!q.traces'));
  for (const name of ['Echtes Wasser', 'Wetterspuren', 'Ohne Schnitt durch Türen und Tore', 'Die Insel reagiert', 'Raumklang', 'Knie und Ellbogen', 'Start in Sekunden']) assert.ok(GUIDE.some(g => g[2] === name), `Inselführer: ${name}`);
});

test('Raumklang: lauter, je näher – und von der Seite, auf der die Quelle liegt', () => {
  const east = hear(10, 0, 0, 0, 0), west = hear(-10, 0, 0, 0, 0), north = hear(0, -10, 0, 0, 0);
  assert.ok(east.pan > 0.9 && west.pan < -0.9, 'Osten rechts, Westen links (Blick nach Norden)'); assert.ok(Math.abs(north.pan) < 1e-9, 'geradeaus: Mitte');
  assert.ok(hear(10, 0, 0, 0, Math.PI).pan < -0.9, 'umgedreht: Osten ist links');
  assert.ok(hear(2, 0, 0, 0, 0).gain > hear(8, 0, 0, 0, 0).gain && hear(8, 0, 0, 0, 0).gain > hear(20, 0, 0, 0, 0).gain);
  assert.equal(hear(30, 0, 0, 0, 0).gain, 0, 'zu weit weg: still'); assert.equal(hear(3, 4, 3, 4, 1).pan, 0, 'direkt am Ohr: Mitte');
  for (let a = 0; a < 7; a += 0.7) for (const d of [0.5, 5, 25]) { const h = hear(Math.cos(a) * d, Math.sin(a) * d, 0, 0, a * 2); assert.ok(h.gain >= 0 && h.gain <= 1 && h.pan >= -1 && h.pan <= 1); }
});

test('Raumklang: Wasserfall, Fluss und Brandung auf der Insel, Wasserfall und Bach auf der Blütenwiese', () => {
  const isle = sources42({ x: 10, z: 5 }, 'island', null, { x: 8, z: -12 });
  assert.deepEqual(isle.map(e => e.kind).sort(), ['fall', 'river', 'sea']);
  const sea = isle.find(e => e.kind === 'sea'); assert.ok(Math.hypot(sea.x, sea.z) > 30 && sea.x > 0, 'die Brandung rauscht am nächsten Stück Küste');
  assert.equal(sources42({ x: 0, z: 0 }, 'island', null, null).length, 2, 'ohne Wasserfall-Ort: Fluss und Meer');
  const wiese = sources42({ x: -280, z: 70 }, 'home', 'wiese', null); assert.deepEqual(wiese.map(e => e.kind), ['fall', 'river']); assert.ok(wiese.every(e => e.x < -250));
  assert.deepEqual(sources42({ x: 0, z: 0 }, 'home', null, null), []);
  for (const snd of Object.values(FX_SOUND)) assert.equal(typeof snd, 'string');
});

test('Gelenke: Arm und Bein werden an der Gelenkhöhe geschnitten, Stummel bleiben ganz', () => {
  const leg = new THREE.CylinderGeometry(0.08, 0.07, 0.3, 8).translate(0, -0.15, 0);
  leg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(leg.attributes.position.count * 3).fill(0.5), 3));
  const s = splitLimb(leg);
  assert.ok(s && Math.abs(s.y + 0.126) < 0.005, 'Gelenk bei 42 % der Länge');
  s.up.computeBoundingBox(); s.lo.computeBoundingBox();
  assert.ok(Math.abs(s.up.boundingBox.min.y - s.y) < 1e-6, 'oben endet genau am Gelenk');
  assert.ok(s.lo.boundingBox.min.y < -0.17 && s.lo.boundingBox.max.y > 0.05, 'unten: Rest des Beins (um das Gelenk verschoben) und die Naht-Kugel');
  assert.equal(s.lo.attributes.color.count, s.lo.attributes.position.count, 'jede Ecke hat ihre Farbe');
  assert.equal(splitLimb(leg), s, 'dasselbe Netz wird nur einmal geteilt');
  assert.equal(splitLimb(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8).translate(0, -0.08, 0)), null, 'kurzer Stummel: kein Gelenk');
  assert.equal(splitLimb(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([], 3))), null, 'leeres Netz wirft nicht');
});

test('Gelenke: das Knie beugt sich nur am Schwungbein, nie nach vorn', () => {
  for (let ph = 0; ph < 13; ph += 0.3) { const g = gait42(ph, 1); assert.ok(g.kL >= 0 && g.kR >= 0 && g.eL >= 0 && g.eR >= 0); assert.ok(g.kL === 0 || g.kR === 0, 'ein Bein steht immer gestreckt'); }
  assert.equal(gait42(Math.PI, 1).kL, 1); assert.equal(gait42(0, 1).kR, 1);
  assert.deepEqual(gait42(1.3, 0), { kL: 0, kR: 0, eL: 0, eR: 0 }, 'im Stehen bleibt alles gerade');
  assert.ok(gait42(Math.PI, 1, true).kL > gait42(Math.PI, 1).kL, 'beim Rennen höher');
});

test('Spielstand: Inselleben 42 legt nichts ab und liest nur', () => {
  const s = S.migrate(S.newFarm('T')), keys = Object.keys(s).sort().join();
  assert.ok(!Object.keys(s).some(k => /42/.test(k)), 'kein neues Feld');
  assert.equal(Object.keys(S.migrate(JSON.parse(JSON.stringify(s)))).sort().join(), keys);
});

test('Fallobst: nur was neu herunterkommt, fällt vom Baum – nichts, was beim Betreten der Insel schon dalag', () => {
  const item = (x, z, born) => ({ x, z, born, m: { position: new THREE.Vector3(), rotation: { x: 0, z: 0 } } });
  const w = { wildM: new Map([['5,5', {}]]), lastS: { obj: {} }, boot42: -0.2 }; // boot42 stammt noch von der Insel im Menü
  w.boot42 = undefined; // … deshalb setzt enterGame() es zurück (main.js)
  const old = item(5, 6, 2), old2 = item(6, 5, 2.3); fall42(w, old, 0); fall42(w, old2, 0);
  assert.equal(old.from, null); assert.equal(old2.from, null, 'lag schon da');
  const neu = item(5, 6, 9); fall42(w, neu, 0.1);
  assert.deepEqual(neu.from, [0, -1], 'kommt vom Baum daneben'); assert.ok(neu.m.position.y > 0.5, 'ist noch in der Luft');
  fall42(w, neu, 2); assert.ok(neu.m.position.y < 0.05 && neu.m.position.x === 5 && neu.m.position.z === 6, 'liegt am Ende an seinem Platz');
  const fern = item(20, 20, 12); fall42(w, fern, 0.1); assert.equal(fern.from, null, 'kein Baum in der Nähe: nur der kleine Hüpfer');
  assert.match(readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), /function enterGame\(\) \{[\s\S]{0,1500}world\.boot42 = undefined/);
});

test('Gelenke der Nachbarn: Ellbogen und Knie immer paarweise – keine Hand mit Tasse oder Lupe knickt allein', async () => {
  const { NPCS, makeNpc } = await import('../src/npc.js');
  for (const id of Object.keys(NPCS)) { let n = 0; makeNpc(id).traverse(o => { if (o.isGroup && o.userData.y !== undefined) n++; }); assert.ok(n % 2 === 0, id + ': ' + n); }
});
