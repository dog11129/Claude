// Inselleben 44 „Feinschliff“: fließende Jahreszeiten, Mondphase, dynamische Auflösung, Nachschwingen, weiche
// Eckschatten als Schalter. Alles nur Darstellung – im Spielstand ändert sich nichts.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
import { readFileSync } from 'node:fs';
const { seasonBlend, treeTurn, moonPhase, moonLit, BLEND_DAYS } = await import('../src/world-44.js');
const { springStep } = await import('../src/sway44.js');
const { pixelStep } = await import('../src/client/fun.js');
const { PRESETS } = await import('../src/menu.js');
const { SEASON_LEN, SEASON_IDS } = await import('../src/data.js');
const { seasonOf } = await import('../src/state.js');

test('Jahreszeiten: die ersten vier Tage fest, dann geht es über drei Tage in die nächste über', () => {
  assert.equal(SEASON_LEN - BLEND_DAYS, 4);
  for (let day = 1; day <= SEASON_LEN * 8; day++) {
    const b = seasonBlend(day, 12), d = (day - 1) % SEASON_LEN;
    assert.equal(b.season, seasonOf(day), 'dieselbe Jahreszeit wie im Spiel');
    assert.equal(b.next, SEASON_IDS[(SEASON_IDS.indexOf(b.season) + 1) % 4]);
    if (d < 4) assert.equal(b.f, 0, `Tag ${day}`); else assert.ok(b.f > 0 && b.f < 1, `Tag ${day}`);
  }
  assert.ok(seasonBlend(5, 23).f > seasonBlend(5, 1).f, 'wächst über den Tag');
  assert.ok(seasonBlend(7, 23.9).f > 0.99 && seasonBlend(8, 0).f === 0, 'am letzten Abend fast ganz, am nächsten Morgen neue Jahreszeit');
});

test('Bäume färben sich einer nach dem anderen um', () => {
  const trees = []; for (let x = -20; x <= 20; x += 2) for (let z = -20; z <= 20; z += 3) trees.push([x, z]);
  const share = f => trees.filter(([x, z]) => treeTurn(x, z, f)).length / trees.length;
  assert.equal(share(0), 0); assert.equal(share(1), 1);
  assert.ok(share(0.3) > 0.05 && share(0.3) < 0.45 && share(0.7) > share(0.3), `${share(0.3)} ${share(0.7)}`);
  for (const [x, z] of trees) if (treeTurn(x, z, 0.4)) assert.ok(treeTurn(x, z, 0.6), 'einmal umgefärbt, bleibt es so');
});

test('Mondphase nach echtem Datum', () => {
  const near = (a, b, d = 0.04) => Math.min(Math.abs(a - b), 1 - Math.abs(a - b)) < d;
  assert.ok(near(moonPhase(Date.UTC(2026, 11, 9, 1)), 0), 'Neumond 9. Dezember 2026');
  assert.ok(near(moonPhase(Date.UTC(2026, 11, 24, 1)), 0.5), 'Vollmond 24. Dezember 2026');
  assert.ok(near(moonPhase(Date.UTC(2026, 0, 3, 10)), 0.5), 'Vollmond 3. Januar 2026');
  assert.equal(moonLit(0), 0); assert.equal(moonLit(0.5), 1); assert.ok(Math.abs(moonLit(0.25) - 0.5) < 1e-9);
});

test('Dynamische Auflösung: erst runter (höchstens auf 60 %), nach ruhigen Messungen langsam zurück', () => {
  const q = { good: 0 };
  assert.equal(pixelStep(1, 59, 60, q), 0, 'flüssig: bleibt');
  assert.equal(pixelStep(1, 40, 60, q), 0.9);
  assert.equal(pixelStep(0.7, 30, 60, q), 0.6);
  assert.equal(pixelStep(0.6, 20, 60, q), 0, 'nicht unter 60 %');
  assert.equal(pixelStep(0.6, 58, 60, q), 0); assert.equal(pixelStep(0.6, 58, 60, q), 0); assert.equal(pixelStep(0.6, 58, 60, q), 0.65, 'erst nach drei guten Messungen hoch');
  assert.equal(pixelStep(1, 29, 30, { good: 0 }), 0, 'auf 30 begrenzt: 29 ist flüssig');
  assert.equal(pixelStep(1, 20, 30, { good: 0 }), 0.9);
  assert.equal(pixelStep(1, 50, 0, { good: 0 }), 0, '„Max“ zählt wie 60: 50 reicht');
});

test('Nachschwingen: hängt beim Anlaufen hinterher, schwingt beim Bremsen vor, beruhigt sich; Ortswechsel ohne Ausschlag', () => {
  const st = {}, dt = 1 / 60;
  let min = 0, max = 0;
  springStep(st, 0, 0, 0, dt);
  for (let i = 0; i < 40; i++) { const o = springStep(st, 0, (i + 1) * 0.06, 0, dt); min = Math.min(min, o.z); } // läuft nach vorne (+z)
  assert.ok(min < -0.01, `beim Anlaufen nach hinten: ${min}`);
  for (let i = 0; i < 30; i++) { const o = springStep(st, 0, 2.4, 0, dt); max = Math.max(max, o.z); } // bleibt stehen
  assert.ok(max > 0.005, `beim Bremsen nach vorne: ${max}`);
  for (let i = 0; i < 400; i++) springStep(st, 0, 2.4, 0, dt);
  assert.ok(Math.hypot(st.o.x, st.o.z) < 0.002, 'beruhigt sich');
  for (const v of [st.o.x, st.o.z]) assert.ok(Math.abs(v) <= 0.09);
  const o = springStep(st, 50, 80, 0, dt); assert.ok(Math.hypot(o.x, o.z) < 0.002, 'Reise: kein Ausschlag');
  const t = {}; springStep(t, 0, 0, 0, dt); for (let i = 0; i < 20; i++) springStep(t, 0, 0, (i + 1) * 0.08, dt);
  assert.ok(Math.abs(t.o.x) > 0.005, 'Drehen schwingt seitlich');
});

test('Weiche Eckschatten: Schalter in jeder Voreinstellung, an in Hoch und Ultra, sofort wirksam', () => {
  for (const [k, p] of Object.entries(PRESETS)) assert.equal(typeof p.ao, 'boolean', k);
  assert.equal(PRESETS.low.ao, false); assert.equal(PRESETS.mid.ao, false); assert.equal(PRESETS.high.ao, true); assert.equal(PRESETS.ultra.ao, true);
  const menu = readFileSync('src/menu.js', 'utf8'), main = readFileSync('src/main.js', 'utf8');
  assert.ok(menu.includes("tog('ao')"));
  assert.ok(/'water', 'traces', 'ao'/.test(main), 'Wasser, Wetterspuren und Eckschatten wirken sofort beim Umschalten');
  assert.ok(main.includes('ao: settings.ao'));
});
