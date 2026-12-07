// Inselleben 31: kleine Handgriffe – hinsetzen, baden, duschen und Kleinigkeiten (features/little.js). Ändern keinen Spielstand.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { PLACE } = await import('../src/data.js');
const { LITTLE, LITTLE_OUT, littleOf, littleOut } = await import('../src/features/little.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.up.house = 5; return s; };
const tap = (s, x, z) => S.resolve(s, { x: S.HOME_X, z: 0, ry: Math.PI, key: 'host' }, 'hand', { x: S.HOME_X + x, z });

test('Jede Zeile trifft etwas, das es gibt – und nichts mit eigener Funktion wird überdeckt', () => {
  const F = Object.keys(FURNITURE), P = Object.keys(PLACE);
  for (const r of LITTLE) assert.ok(F.some(k => r[0].test(k)), `kein Möbel passt auf ${r[0]}`);
  for (const r of LITTLE_OUT) assert.ok(P.some(k => r[0].test(k)), `keine Deko passt auf ${r[0]}`);
  for (const r of [...LITTLE, ...LITTLE_OUT]) { assert.ok(['sit', 'bath', 'wash', 'do'].includes(r[1])); assert.ok(r[2] && r[3] && r[4] && r[5].length, String(r[0])); }
  assert.equal(littleOf('badewanne')[1], 'bath'); assert.equal(littleOf('salbei_wanne')[1], 'bath'); assert.equal(littleOf('dusche')[1], 'wash');
  assert.equal(littleOf('salbei_schuhregal')[2], '🗄️ Hineinschauen', 'im Schuhregal steht nichts zu lesen – man schaut hinein');
  assert.equal(littleOf('monstera', FURNITURE.monstera)[2], '💧 Gießen');
  assert.equal(littleOut('gartendusche')[1], 'wash'); assert.equal(littleOut('whirlpool')[1], 'bath');
});

test('Im Haus: in die Wanne, unter die Dusche, aufs Sofa nebeneinander – Klavier und Bett bleiben, was sie sind', () => {
  const s = fresh(), put = (k, x, z, r = 0) => { s.home.items[`${x},${z}`] = { k, r }; };
  put('badewanne', -3, -2); put('dusche', 0, -2); put('sofa', 2, -2); put('klavier', -3, 1); put('bett', 2, 1); put('schreibtisch', 0, 1); put('schaukelpferd', -1, 1);
  s.home.tops['0,1'] = { k: 'computer', r: 0 };
  const bath = tap(s, -3, -2);
  assert.equal(bath.label, '🛁 Ein Bad nehmen'); assert.equal(bath.little.kind, 'bath');
  assert.deepEqual([bath.sit.x - S.HOME_X, bath.sit.z, bath.sit.r], [-2.5, -2, 1], 'mitten in der Wanne, längs');
  const sh = tap(s, 0, -2);
  assert.equal(sh.little.kind, 'wash'); assert.equal(sh.sit, undefined, 'unter der Dusche steht man');
  const sofa = tap(s, 2, -2);
  assert.equal(sofa.label, '🪑 Hinsetzen'); assert.equal(sofa.sit.wide, FURNITURE.sofa.w > 1 ? 1 : 0);
  assert.equal(tap(s, -3, 1).ui, 'piano'); assert.ok(tap(s, 2, 1).sleep);
  assert.equal(tap(s, 0, 1).label, '⌨️ Tippen', 'der Computer auf dem Schreibtisch');
  assert.equal(tap(s, -1, 1).label, '🐴 Aufsitzen'); assert.ok(tap(s, -1, 1).sit);
  const before = JSON.stringify(s);
  for (const [x, z] of [[-3, -2], [0, -2], [2, -2], [0, 1], [-1, 1]]) tap(s, x, z);
  assert.equal(JSON.stringify(s), before, 'nur schauen ändert nichts am Spielstand');
});

test('Draußen: Whirlpool, Gartendusche, Wippe, Fußballtor', () => {
  const s = fresh();
  for (const [k, kind] of [['whirlpool', 'bath'], ['gartendusche', 'wash'], ['wippe', 'sit'], ['fussballtor', 'do']]) {
    s.obj['20,20'] = { k, r: 0 };
    const r = S.resolve(s, { x: 20, z: 21, ry: Math.PI, key: 'host' }, 'hand', { x: 20, z: 20 });
    assert.equal(r.little?.kind, kind, k); assert.equal(!!r.sit, kind === 'bath' || kind === 'sit', k);
  }
  s.obj['20,20'] = { k: 'bank', r: 0 };
  assert.equal(S.resolve(s, { x: 20, z: 21, ry: Math.PI, key: 'host' }, 'hand', { x: 20, z: 20 }).label, '🪑 Hinsetzen', 'die Parkbank bleibt eine Bank');
});
