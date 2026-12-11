// Am PC: Zielen mit der Maus in den Gebieten und in Sonnenbucht/-hang wirft nicht mehr; eigenes Lauftempo; Bänder statt Scheiben
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { NODES, NODE_PICK } = await import('../src/areas.js');
const E19 = await import('../src/extras19.js');
const { ribbon } = await import('../src/models.js');

test('Jede Art in den Gebieten hat eine Klickfläche (fehlte „spot“: am PC hing dann jedes Bild)', () => {
  for (const [id, list] of Object.entries(NODES)) for (const n of list) assert.ok(NODE_PICK[n.kind]?.length === 2, `${id}: ${n.kind}`);
});

test('Sonnenbucht/-hang: Maus zeigt aufs Meer weit dahinter – kein Absturz', () => {
  const s = S.migrate(S.newFarm('T'));
  for (const id of ['bucht', 'hang']) {
    const P = E19.PLACES[id], me = { x: P.x, z: P.z + 2, ry: Math.PI };
    for (const at of [{ x: P.x + 40, z: P.z + 400 }, { x: P.x, z: P.z - 900 }]) assert.doesNotThrow(() => E19.resolve19(s, me, 'hand', at), id);
  }
});

test('Lauftempo: höchstens die gekauften Laufschuhe, 0 = immer das schnellste', async () => {
  const { walkLevel } = await import('../src/data.js');
  const s = { up: { boots: 4 } };
  assert.equal(walkLevel(s, {}), 4);
  assert.equal(walkLevel(s, { walk: 0 }), 4);
  assert.equal(walkLevel(s, { walk: 2 }), 2);
  assert.equal(walkLevel({ up: { boots: 2 } }, { walk: 4 }), 2);
  assert.equal(walkLevel({ up: {} }, {}), 1);
});

test('Weg und Bach sind ein Band: wenige Dreiecke, alle zeigen nach oben', () => {
  const pts = Array.from({ length: 40 }, (_, i) => [Math.sin(i * 0.3) * 2, i * 0.55]);
  const m = ribbon([[pts, 1.12, 0xf2deb0, 0xe2c896, 0.012]]), g = m.geometry, p = g.attributes.position.array, idx = g.index.array;
  assert.ok(idx.length / 3 < 300, `${idx.length / 3} Dreiecke`);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t], idx[t + 1], idx[t + 2]].map(i => [p[i * 3], p[i * 3 + 2]]);
    const ny = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]); // y-Anteil der Flächennormale
    assert.ok(ny >= -1e-9, 'Dreieck zeigt nach unten');
  }
});
