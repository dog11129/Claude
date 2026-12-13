// Inselleben 38 „Wie gemalt“: Bildstil „Wie im Original“ (wählbar), lebendigere Figuren (Kopf dreht sich zu anderen, federndes
// Nachwippen, Kurvenlage), Gesprächskamera, Laufstaub
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// die Spielfigur malt ihr Gesicht auf eine Leinwand: hier genügt eine, die alles schluckt
const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ width: 0, data: [], addColorStop() {} }), set: (t, k, v) => (t[k] = v, true) });
globalThis.document ||= { createElement: () => ({ getContext: () => ctx, width: 0, height: 0 }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const { heads38, look38, turn38 } = await import('../src/world-38.js');
const { makeNpc } = await import('../src/npc.js');
const { makeAvatar, defaultLook } = await import('../src/avatar.js');
const src = f => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const fig = (x, z, ry = 0, visible = true) => ({ x, z, m: { visible, rotation: { y: ry } } });
const near = (a, b, eps = 0.02) => Math.abs(a - b) < eps;

test('Blick: der Kopf dreht sich zur nächsten Figur – nicht nach hinten, nicht zu weit Entfernten', () => {
  const me = fig(0, 0), vorn = fig(0, 2), links = fig(1.5, 0), hinten = fig(0, -1), weit = fig(0, 9);
  assert.ok(near(look38([me, vorn], me), 0));
  assert.ok(near(look38([me, vorn, links], me), Math.PI / 2), 'die nähere Figur links (+x) gewinnt');
  assert.equal(look38([me, hinten], me), null, 'hinter dem Rücken: Hals nicht verrenken');
  assert.equal(look38([me, weit], me), null);
  assert.equal(look38([me], me), null); assert.equal(look38(undefined, me), null);
  const gedreht = fig(0, 0, Math.PI / 2); // schaut nach +x: wer bei +z steht, ist rechts (negativer Winkel)
  assert.ok(near(look38([gedreht, vorn], gedreht), -Math.PI / 2));
  // gesammelt werden nur sichtbare Figuren in der Nähe der Kamera
  const w = { target: { x: 0, z: 0 }, players: new Map([['a', me], ['b', fig(1, 1, 0, false)]]), npcM: new Map([['n', vorn], ['fern', fig(0, 300)]]), visM: undefined };
  assert.deepEqual(heads38(w), [me, vorn]);
});

test('Kurvenlage: Drehtempo wird geglättet und begrenzt', () => {
  const e = fig(0, 0, 0);
  assert.equal(turn38(e, 0.016), 0);
  e.m.rotation.y = 0.1; const a = turn38(e, 0.016); assert.ok(a > 0 && a < 6);
  for (let i = 0; i < 200; i++) { e.m.rotation.y += 5; turn38(e, 0.016); } // wildes Kreiseln: bleibt begrenzt
  assert.ok(Math.abs(e.turn38) <= 6);
  for (let i = 0; i < 200; i++) turn38(e, 0.016);
  assert.ok(Math.abs(e.turn38) < 0.01, 'steht die Figur, klingt es ab');
});

test('Figuren: Kopf folgt dem Blick, wippt gefedert nach und bleibt auch bei ruckeligem Bild stabil', () => {
  for (const m of [makeNpc('mira'), makeNpc('lotte'), makeAvatar(defaultLook())]) {
    const neck = m.userData.neck;
    for (let i = 0; i < 120; i++) m.userData.update(0.016, { speed: 0, look: 0.6 });
    assert.ok(near(neck.rotation.y, 0.6, 0.05), 'schaut hin');
    for (let i = 0; i < 120; i++) m.userData.update(0.016, { speed: 0, look: 3 });
    assert.ok(neck.rotation.y < 1, 'höchstens bis über die Schulter');
    let peak = 0; // Blick fällt weg: der Kopf schwingt zurück und ein Stück darüber hinaus (Feder)
    for (let i = 0; i < 90; i++) { m.userData.update(0.016, { speed: 0, look: -0.9, emote: '🤔', mood: 'wave' }); }
    for (let i = 0; i < 90; i++) { m.userData.update(0.016, { speed: 0, look: 0.9, emote: '🤔', mood: 'wave' }); peak = Math.max(peak, neck.rotation.y); }
    assert.ok(peak > 0.86, 'wippt über das Ziel hinaus');
    for (let i = 0; i < 300; i++) m.userData.update(0.4, { speed: 1, run: true, turn: 9, look: -2 }); // 2,5 Bilder je Sekunde
    assert.ok(Number.isFinite(neck.rotation.y) && Math.abs(neck.rotation.y) < 1.5 && Number.isFinite(m.children[0].rotation.z));
    // „Animationen aus“: kein Nachwippen
    for (let i = 0; i < 200; i++) m.userData.update(0.016, { speed: 0, look: -0.5, calm: true });
    peak = -9; for (let i = 0; i < 200; i++) { m.userData.update(0.016, { speed: 0, look: 0.5, calm: true }); peak = Math.max(peak, neck.rotation.y); }
    assert.ok(peak <= 0.5 + 1e-6 && near(neck.rotation.y, 0.5, 0.01));
  }
});

test('Bildstil „Wie im Original“ ist wählbar, wird gespeichert und an die Welt gereicht; Vorgabe bleibt der bisherige Stil', () => {
  const menu = src('menu.js'), main = src('main.js'), world = src('world.js');
  assert.match(menu, /style: 'kuschel'/); assert.match(menu, /seg\('style', \[\['kuschel', 'Kuschelinsel'\], \['orig', 'Wie im Original'\]\]\)/);
  assert.match(main, /style: settings\.style/); assert.match(main, /\['quality', 'style',/);
  assert.match(world, /q\.style === 'orig'/); assert.match(world, /Q\.bloom \|\| look/);
  assert.match(world, /dlgTop/); assert.match(main, /dlgTop:/); // Gesprächskamera weiß, wie viel Bild frei bleibt
});
