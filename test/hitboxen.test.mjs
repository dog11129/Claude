// Inselleben 41 – Hitboxen, die zum Modell passen: in den Gebieten läuft man nicht mehr durch Beerensträucher, Tropfsteine,
// Stämme, Felsen, Bänke und die Stapel neben den Betrieben; auf der Insel nicht mehr durch Stempelpfosten, Ladenauslagen,
// die breiten Wände des ausgebauten Hauses und breite Inselprojekte. Alles bleibt erreichbar.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { PLACE, BUILDINGS } = await import('../src/data.js');
const A = await import('../src/areas.js');
const A2 = await import('../src/features/areas2.js');
const { AREA_MASK } = await import('../src/areas-mask.js');
const { PLACE_WIDE } = await import('../src/place-wide.js');
const { STAMPS } = await import('../src/features/stamps.js');
const { cableStop } = await import('../src/features/cable.js');
const { DEPTH_STAIRS } = await import('../src/features/depths.js');
const E19 = await import('../src/extras19.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; return s; };
const BODY = [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]]; // so prüft das Spiel, ob die Figur irgendwo stehen kann (main.js freeAt)
const freeAt = (s, x, z) => !BODY.some(([p, q]) => S.blocked(s, x + p, z + q));

// vom Eingang aus alles ablaufen (Raster 0,25 m)
function reachable(s, id) {
  const a = A.AREAS[id], st = 0.25, x0 = -a.w - 1, z0 = -a.d - 1, nx = Math.round((2 * a.w + 2) / st) + 1, nz = Math.round((2 * a.d + 2) / st) + 1, seen = new Uint8Array(nx * nz);
  const start = [Math.round(-x0 / st), Math.round((a.d - 1 - z0) / st)], q = [start]; seen[start[1] * nx + start[0]] = 1;
  while (q.length) { const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj, k = jj * nx + ii; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz || seen[k] || !freeAt(s, a.x + x0 + ii * st, a.z + z0 + jj * st)) continue; seen[k] = 1; q.push([ii, jj]); } }
  let n = 0; for (const v of seen) n += v;
  const near = (lx, lz, r) => { const R = Math.ceil(r / st), ci = Math.round((lx - x0) / st), cj = Math.round((lz - z0) / st); for (let dj = -R; dj <= R; dj++) for (let di = -R; di <= R; di++) { const ii = ci + di, jj = cj + dj; if (ii >= 0 && jj >= 0 && ii < nx && jj < nz && seen[jj * nx + ii] && Math.hypot(x0 + ii * st - lx, z0 + jj * st - lz) <= r) return true; } return false; };
  return { n, near };
}

test('Gebiete: trotz der neuen Hitboxen bleibt alles erreichbar – jede Sammelstelle, jeder Fundplatz, Betrieb, Bewohner, Leitern, Becken, Lore', () => {
  for (const lv of [0, 5]) {
    const s = fresh(); s.u19 = { ...(s.u19 || {}), betr: Object.fromEntries(A.AREA_IDS.map(id => [id, { lv }])) }; // ohne und mit voll ausgebauten Betrieben
    assert.equal(E19.betrLv(s, 'wald'), lv);
    for (const id of A.AREA_IDS) {
      const a = A.AREAS[id], R = reachable(s, id);
      assert.ok(R.n > (2 * a.w) * (2 * a.d) * 16 * 0.8, `${id}: der größte Teil des Gebiets ist begehbar (${R.n})`);
      for (const n of A.NODES[id]) assert.ok(R.near(n.x, n.z, 1.15), `${id}: ${n.kind} bei ${n.x},${n.z} ist erreichbar`);
      for (const [x, z] of A2.SPOTS9[id]) { assert.ok(R.near(x, z, 0.9), `${id}: Fundplatz ${x},${z} ist erreichbar`); assert.ok(!A.decoBlock(id, x, z) && !A.propBlock(id, x, z), `${id}: Fundplatz ${x},${z} liegt nicht in einem Hindernis`); }
      const P = A.areaProps(id), stop = cableStop(id);
      const poi = [A2.WORKS[id], A.OBJ24[id].stand, A.OBJ24[id].work, A2.CREATURES[id].at, [stop[0] - a.x, stop[1] - a.z], P.board, ...P.posts, ...P.benches];
      if (id === 'wald') poi.push(A.CANOPY.up, A.CANOPY.down, A.CAMPFIRE, ...A2.LOGS9, A2.STAG_AT, A2.RING_AT);
      if (id === 'wiese') { poi.push(A2.SWING9, A2.SWARM_AT); assert.ok(R.near(A.BACH.pool[0], A.BACH.pool[1], A.BACH.pool[2] + 0.6), 'wiese: ans Bachbecken kommt man heran'); }
      if (id === 'hoehle') poi.push(A.LORE_AT, [DEPTH_STAIRS[0] - a.x, DEPTH_STAIRS[1] - a.z], A2.CHIME_STONE, ...A2.CHIME_CRYSTALS);
      for (const [x, z] of poi) assert.ok(R.near(x, z, 1.9), `${id}: ${x},${z} ist von nahem erreichbar`);
      for (let z = a.d - 0.5; z >= 2; z -= 0.25) assert.ok(freeAt(s, a.x + A.pathX(id, z), a.z + z), `${id}: der Weg vom Eingang zur Mitte bleibt frei (z ${z})`);
    }
  }
});

test('Gebiete: Beerensträucher sind fest; die Deko-Maske liegt im Gebiet, nicht auf dem Weg und auf keiner Sammelstelle', () => {
  assert.ok(A.SOLID.includes('berry'));
  const s = fresh(), b = A.NODES.wald.find(n => n.kind === 'berry'), m = A.NODES.wald.find(n => n.kind === 'mush');
  assert.equal(S.blocked(s, A.AREAS.wald.x + b.x, A.AREAS.wald.z + b.z), true, 'durch den Beerenstrauch geht es nicht');
  assert.equal(S.blocked(s, A.AREAS.wald.x + m.x, A.AREAS.wald.z + m.z), false, 'über Pilze läuft man weiter');
  for (const id of A.AREA_IDS) {
    const a = A.AREAS[id]; let cells = 0;
    assert.ok(AREA_MASK[id].length > 20, `${id}: Maske vorhanden`);
    for (const [j, i0, i1] of AREA_MASK[id]) {
      assert.ok(Number.isInteger(j) && Number.isInteger(i0) && Number.isInteger(i1) && i0 <= i1);
      assert.ok(Math.abs(j * 0.2) <= a.d + 0.41 && Math.abs(i0 * 0.2) <= a.w + 0.41 && Math.abs(i1 * 0.2) <= a.w + 0.41, `${id}: Zeilenstück ${j},${i0},${i1} liegt im Gebiet`);
      for (let i = i0; i <= i1; i++) { cells++; assert.equal(A.decoBlock(id, i * 0.2, j * 0.2), true); assert.equal(S.blocked(s, a.x + i * 0.2, a.z + j * 0.2), true); }
    }
    assert.ok(cells < 600, `${id}: die Maske bleibt klein (${cells} Felder)`);
    for (let z = a.d; z >= -a.d + 3; z -= 0.2) assert.equal(A.decoBlock(id, A.pathX(id, z), z), false, `${id}: nichts auf dem Weg (z ${z.toFixed(1)})`);
    for (const n of A.NODES[id]) assert.equal(A.decoBlock(id, n.x, n.z), false, `${id}: nichts auf der Sammelstelle ${n.x},${n.z}`);
  }
  assert.equal(A.decoBlock('wald', 0, 0), false);
  assert.equal(A.decoBlock('nirgends', 0, 0), false, 'unbekanntes Gebiet wirft nicht');
});

test('Gebiete: Bänke und die Stapel neben den Betrieben sind gesperrt', () => {
  const s = fresh();
  for (const id of A.AREA_IDS) for (const [x, z, sd] of A.areaProps(id).benches) {
    assert.equal(A.propBlock(id, x, z), true, `${id}: Bank bei ${x},${z}`);
    assert.equal(A.propBlock(id, x, z + 0.5), true, 'die Bank ist 1,2 m lang');
    assert.equal(A.propBlock(id, x - sd * 0.5, z), false, 'vor der Bank ist frei');
  }
  const [wx, wz] = A2.WORKS.wiese, [fx, fz] = A2.WORKS.wald, [hx, hz] = A2.WORKS.hoehle;
  assert.equal(E19.betriebBlocked(s, 'wiese', wx, wz), false, 'ohne Betrieb ist der Bauplatz frei');
  const at = lv => { const t = fresh(); t.u19 = { ...(t.u19 || {}), betr: { wald: { lv }, wiese: { lv }, hoehle: { lv } } }; return t; };
  const lvOf = t => E19.betrLv(t, 'wiese');
  const t1 = at(1), t5 = at(5);
  if (lvOf(t5) === 5) { // Aufbau des Spielstands wie in extras19.js
    assert.equal(E19.betriebBlocked(t5, 'wiese', wx, wz), true);
    assert.equal(E19.betriebBlocked(t5, 'wiese', wx + 3.2, wz + 0.9), true, 'Stufe 5: der sechste Bienenkasten steht ganz rechts');
    assert.equal(E19.betriebBlocked(t1, 'wiese', wx + 3.2, wz + 0.9), false, 'Stufe 1: dort steht noch nichts');
    assert.equal(E19.betriebBlocked(t5, 'wiese', wx + 3.2, wz - 0.5), false, 'hinter den Kästen ist frei');
    assert.equal(E19.betriebBlocked(t5, 'wald', fx - 1.75, fz), true, 'Holzstapel neben dem Sägewerk');
    assert.equal(E19.betriebBlocked(t5, 'wald', fx, fz + 1.4), false);
    assert.equal(E19.betriebBlocked(t5, 'hoehle', hx - 1.4, hz + 0.5), true, 'Erzlore neben der Schmelzhütte');
    assert.equal(E19.betriebBlocked(t5, 'hoehle', hx - 1.4, hz - 0.6), false);
  } else assert.fail('Test kennt den Aufbau von u19 nicht mehr');
});

test('Insel: Stempelpfosten, Auslagen vor dem Laden, Kisten bei Bruno und die Wände des ausgebauten Hauses', () => {
  const s = fresh(), isle = STAMPS.filter(p => Math.abs(p[3]) < 60 && Math.abs(p[4]) < 60);
  assert.equal(isle.length, 6);
  for (const p of isle) { assert.equal(S.blocked(s, p[3], p[4]), true, `Pfosten ${p[0]}`); assert.equal(S.blocked(s, p[3] + 0.21, p[4]) && S.blocked(s, p[3] - 0.21, p[4]) && S.blocked(s, p[3], p[4] + 0.21) && S.blocked(s, p[3], p[4] - 0.21), false, `um den Pfosten ${p[0]} kommt man herum`); }
  const SH = BUILDINGS.shop, H = BUILDINGS.house, BR = BUILDINGS.vh_bruno;
  assert.equal(S.blocked(s, SH.cx - 1.4, SH.z1 + 1), true, 'Auslage links');
  assert.equal(S.blocked(s, SH.cx + 2, SH.z1 + 1), true, 'Auslage rechts');
  assert.equal(S.blocked(s, SH.cx, SH.z1 + 1), false, 'vor der Ladentür ist frei');
  assert.equal(S.blocked(s, SH.cx - 1.4, SH.z1 + 1.3), false);
  assert.equal(S.blocked(s, BR.x1 + 0.8, BR.z1), true, 'Kisten neben Brunos Haus');
  assert.equal(S.blocked(s, BR.x1 + 1, BR.z1), false);
  const west = lv => { s.up.house = lv; return [0.2, 0.4, 0.6, 0.8].filter(d => S.blocked(s, H.x0 - 0.5 - d, H.cz)).length; };
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(west), [0, 1, 1, 2, 3, 3], 'je größer das Haus, desto weiter reicht die Westwand');
  s.up.house = 5; assert.equal(S.blocked(s, H.x1 + 0.9, H.cz), true, 'Stufe 5: auch nach Osten'); assert.equal(S.blocked(s, H.cx, H.z1 + 0.8), true, '… und der Vorbau im Süden');
  assert.equal(S.blocked(s, H.cx, H.z1 + 0.9), false, 'vor der Haustür bleibt Platz – mit E kommt man weiter hinein');
  s.up.house = 4; assert.equal(S.blocked(s, H.x1 + 0.9, H.cz), false);
});

test('Insel: breite Inselprojekte sperren ein Stück vom Nachbarfeld – dessen Mitte bleibt begehbar, Bäume und Deko bleiben wie sie sind', () => {
  for (const [k, [hx, hz]] of Object.entries(PLACE_WIDE)) {
    assert.ok(PLACE[k]?.solid, `${k} ist ein festes Stück`);
    assert.ok(hx >= 0.5 && hx <= 0.7 && hz >= 0.5 && hz <= 0.7 && (hx > 0.5 || hz > 0.5), `${k}: ${hx} × ${hz}`);
  }
  for (const k of ['kapelle', 'pavillon', 'nachbarhaus']) assert.ok(PLACE_WIDE[k], `${k} ist breiter als sein Feld`);
  for (const k of ['apfelbaum', 'laterne', 'klippenbank', 'zaun']) assert.equal(PLACE_WIDE[k], undefined, `${k} bleibt bei seinem Feld`);
  const s = fresh(), spot = (() => { for (let x = 5; x < 20; x++) for (let z = 2; z < 14; z++) if ([-1, 0, 1].every(i => [-1, 0, 1].every(j => S.canPlace(s, x + i, z + j) && !S.blocked(s, x + i, z + j)))) return [x, z]; })();
  assert.ok(spot, 'freier Platz mit Nachbarfeldern');
  const [x, z] = spot;
  s.obj[`${x},${z}`] = { k: 'kapelle', r: 0 };
  assert.equal(S.blocked(s, x + 0.65, z), true, 'bis 0,7 m');
  assert.equal(S.blocked(s, x + 0.75, z), false);
  assert.equal(S.blocked(s, x + 0.65, z + 0.65), true, 'auch über Eck');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) assert.equal(freeAt(s, x + dx, z + dz), true, `Nachbarfeld ${dx},${dz}: die Mitte bleibt begehbar`);
  s.obj[`${x},${z}`] = { k: 'freiluftkino', r: 0 }; // breit, aber nicht tief
  assert.deepEqual(PLACE_WIDE.freiluftkino, [0.7, 0.5]);
  assert.equal(S.blocked(s, x + 0.65, z), true); assert.equal(S.blocked(s, x, z + 0.65), false);
  s.obj[`${x},${z}`].r = 1; // gedreht: jetzt tief statt breit
  assert.equal(S.blocked(s, x + 0.65, z), false); assert.equal(S.blocked(s, x, z + 0.65), true);
  s.obj[`${x},${z}`] = { k: 'apfelbaum', r: 0 };
  assert.equal(S.blocked(s, x + 0.6, z), false, 'ein Baum sperrt nur sein Feld');
  assert.equal(S.blocked(s, x + 0.4, z), true);
});
