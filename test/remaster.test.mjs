// Blender-Nachbau (blender/remaster.py) und Blender-Icons: Pakete vollständig, Namen passen, Icons gehören zu echten Dingen
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';

globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
const D = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const IM = await import('../src/itemmodels.js');
const R = new URL('../', import.meta.url);
const glb = f => {
  const b = readFileSync(new URL(`assets/models/${f}.glb`, R)), len = b.readUInt32LE(12);
  return JSON.parse(b.subarray(20, 20 + len).toString('utf8'));
};
const roots = j => j.scenes[j.scene || 0].nodes.map(i => j.nodes[i].name);
// Modelle, die es (noch) nur im Code gibt – neue Stücke kommen hier hinein, bis der nächste Blender-Lauf sie nachbaut.
// Die Liste steht in blender/pending.json (Namen wie im Bauplan, Gegenstände mit „item_“) und ist zugleich ONLY_MODELS für diesen Lauf – danach wieder [].
const CODE_ONLY = new Set(JSON.parse(readFileSync(new URL('blender/pending.json', R), 'utf8')).map(n => n.replace(/^item_/, ''))); // zuletzt nachgebaut am 04.12.2026: place7/furniture7/items7, world6 und furniture8

test('alle Modell-Pakete aus packs.json gibt es, die neuen Blender-Pakete stehen hinten', () => {
  const packs = JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8'));
  for (const p of packs) assert.ok(existsSync(new URL(`assets/models/${p}.glb`, R)), p);
  for (const p of ['place2', 'furniture2', 'items2', 'crops2', 'place3', 'furniture3', 'items3']) assert.ok(packs.indexOf(p) > packs.indexOf('extras'), p);
});

test('jedes Möbelstück, jede Deko, jedes Beet hat ein Blender-Modell', () => {
  const all = new Set();
  for (const f of JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8'))) for (const n of roots(glb(f))) all.add(n);
  const missF = Object.keys(FURNITURE).filter(k => !all.has(k) && !CODE_ONLY.has(k) && !FURNITURE[k].model39); // Sammlermodelle (Inselleben 39): Sockel + Tier, beides vorhandene Modelle
  assert.deepEqual(missF, [], 'Möbel ohne Modell');
  const alias = { kuerbislaterne: 'lantern_pumpkin', schneemann: 'snowman', herzballon: 'heart_balloon', torte: 'cake' };
  const garden = ['apfelbaum', 'orangenbaum', 'pfirsichbaum', 'kirschenbaum', 'birnbaum', 'mangobaum', 'bananenbaum', 'eiernest'];
  const missP = Object.keys(D.PLACE).filter(k => !garden.includes(k) && !CODE_ONLY.has(k) && !all.has(alias[k] || k));
  assert.deepEqual(missP, [], 'Deko ohne Modell');
  const missC = Object.keys(D.CROPS).flatMap(k => [1, 2, 3].map(st => `crop_${k}_${st}`)).filter(n => !all.has(n));
  assert.deepEqual(missC, [], 'Beete ohne Modell');
  const missS = Object.keys(D.CROPS).filter(k => D.ITEMS['s_' + k] && !all.has('item_s_' + k));
  assert.deepEqual(missS, [], 'Samentüten ohne Modell');
  const missI = IM.ITEM_MODEL_IDS.filter(id => D.ITEMS[id] && !['ehering', 'traumstern'].includes(id) && !CODE_ONLY.has(id) && !all.has('item_' + id));
  assert.deepEqual(missI, [], 'Gegenstände ohne Modell');
  for (const id of ['laubfrosch', 'azurjungfer', 'rosenhonig', 'thunfisch', 'tandem', 'papierlaterne', 'riesenkuerbis']) assert.ok(all.has('item_' + id), id);
});

test('neue Pakete: Vertex-Farben, Draco, Leuchtteile heißen __glow und hängen am richtigen Modell', () => {
  for (const f of ['place2', 'furniture2', 'items2', 'crops2', 'place3', 'furniture3', 'items3']) {
    const j = glb(f);
    assert.ok(j.extensionsUsed?.includes('KHR_draco_mesh_compression'), f + ' ist Draco-komprimiert');
    for (const m of j.meshes) for (const p of m.primitives) assert.ok('COLOR_0' in p.attributes, `${f}: ${m.name} hat Farben`);
    const byName = new Map(j.nodes.map((n, i) => [i, n]));
    for (const i of j.scenes[0].nodes) {
      const n = byName.get(i);
      assert.ok(!n.name.includes('__glow'), `${f}: Wurzel ${n.name} ist kein Leuchtteil`);
      for (const c of n.children || []) if (j.nodes[c].name.includes('__glow')) assert.ok(j.nodes[c].name.startsWith(n.name), j.nodes[c].name);
    }
  }
});

test('Erzeuger haben ein zweites Modell mit Ernte (<name>_ready)', () => {
  const r = roots(glb('place2'));
  for (const n of r.filter(n => n.endsWith('_ready'))) assert.ok(r.includes(n.slice(0, -6)), n);
  assert.ok(r.includes('beerenstrauch_ready') && r.includes('beerenstrauch'));
});

test('eigene Icons: jede Datei gehört zu einem Gegenstand und ist eingetragen', () => {
  const ids = JSON.parse(readFileSync(new URL('assets/icons/index.json', R), 'utf8'));
  assert.ok(ids.length > 700, 'Blender-Icons sind eingetragen');
  for (const id of ids) {
    assert.ok(D.ITEMS[id], 'unbekanntes Icon ' + id);
    assert.ok(existsSync(new URL(`assets/icons/${id}.webp`, R)), id);
  }
  for (const id of ['pfingstrosensofa', 'pfingstrose_koralle', 's_pfingstrose_weiss', 'marktstand', 'nistkasten', 'laubfrosch', 'kleehonig', 'holz']) assert.ok(ids.includes(id), id);
  const missing = Object.keys(D.ITEMS).filter(id => !ids.includes(id) && !(FURNITURE[id]?.model39 && ids.includes(FURNITURE[id].model39))); // Sammlermodelle zeigen das Bild ihres Tiers
  assert.deepEqual(missing, [], 'jeder Gegenstand hat ein eigenes Bild');
});

test('zusammengesetzte Stücke (Hase, Schneemann, Salon, Fassade, Erinnerungsbaum, Koi) und Zaunstücke sind im Paket', async () => {
  const names = new Set([...roots(glb('place2')), ...roots(glb('place20'))]); // place20: Zäune und Tore aus Inselleben 43
  const M14 = await import('../src/models-14.js'), M15 = await import('../src/models-15.js'), E14 = await import('../src/extras14.js'), E15 = await import('../src/extras15.js');
  for (const n of [...Object.keys(M14.BLEND_14), ...Object.keys(M15.BLEND_15)]) assert.ok(names.has(n), n);
  for (const kind of ['door', 'shut', 'box']) for (const o of E14.EXT[kind]) if (o[0]) assert.ok(names.has(M14.FACADE_NAME[kind] + o[0]), kind + ' ' + o[0]);
  for (const v of E15.KOI_IDS) assert.ok(names.has('koi15_' + v), v);
  for (const kind of new Set(Object.values(D.PLACE).map(p => p.fence).filter(Boolean))) for (let m = 1; m < 16; m++) assert.ok(names.has(`zaun_${kind}_${m}`), `zaun_${kind}_${m}`);
  for (const kind of new Set(Object.values(D.PLACE).map(p => p.gate).filter(Boolean))) assert.ok(names.has(`tor_${kind}_rahmen`) && names.has(`tor_${kind}_fluegel`), kind);
});

test('Welt-Stücke aus Blender (world2.glb) passen zu den Namen im Code', () => {
  const names = new Set(roots(glb('world2')));
  for (const n of ['zone_fair', 'fair_wheel', 'fair_carousel', 'zone_moor', 'zone_reef', 'zone_wreck', 'zone_grotto', 'zone9_deer',
    'zone_depth_0', 'ride_pony', 'ride_tandem', 'ride_sled', 'wild_igel', 'zone_hive', 'eiernest_nest']) assert.ok(names.has(n), n);
  assert.deepEqual(roots(glb('world20')), ['zone_volcano']); assert.ok(!names.has('zone_volcano')); // Inselleben 41: Vulkaninsel neu – der dritte Obsidianfels steht jetzt sichtbar vor dem Berg
  const b18 = new Set(roots(glb('world18'))); // Inselleben 39: der neu gestaltete Bambushain
  for (const n of ['zone_bambus', 'bambus_clump_0', 'bambus_clump_0_cut', 'bambus_clump_10_cut']) assert.ok(b18.has(n) && !names.has(n), n);
  const pre = ['zone_', 'zone13_', 'zone9_', 'fair_', 'gate_', 'ride_', 'wild_', 'moor_', 'bambus_', 'graft_', 'move_box', 'fish_bobber', 'eiernest_nest'];
  for (const n of names) assert.ok(pre.some(p => n.startsWith(p)), n);
});

test('Welt-Stücke aus Inselleben 19–23 (world3.glb): Bucht, Hang, Häuschen, Betriebe, Inseltrubel, alle Stufen der Blüteninsel', async () => {
  const names = new Set(roots(glb('world3'))), E19 = await import('../src/extras19.js'), E22 = await import('../src/extras22.js');
  assert.ok(JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8')).includes('world3'));
  for (const n of ['zone_bucht19', 'zone_hang19', 'drift20', 'bunting20', 'picknick20', 'musik20']) assert.ok(names.has(n), n); // Höhle und Randdeko stehen seit Inselleben 31 in world5
  for (const c of E19.COTS) for (const b of [0, 1]) assert.ok(names.has(`cot19_${c.id}_${b}`), c.id + b);
  for (let lv = 0; lv <= 3; lv++) assert.ok(names.has('betrieb19_wald_' + lv), 'wald' + lv); // Stufe 4–5 in world6
  for (let st = 1; st <= E22.STAGES.length; st++) assert.ok(names.has('bluete22_' + st), 'Blüteninsel ' + st);
});

test('Grenzen und gewachsene Gebiete aus Inselleben 31 (world5.glb) ersetzen die alten Fassungen', () => {
  const packs = JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8')), names = new Set(roots(glb('world5')));
  assert.ok(packs.indexOf('world5') > packs.indexOf('world3'), 'hinter world2/world3, damit es die alten Fassungen ersetzt');
  for (const id of ['hang', 'bucht', 'moor', 'bambus']) assert.ok(names.has('zone31_border_' + id), id);
});

test('Inselleben 41 (world19, place19, furniture19, items19): größere Gebiete, neue Tore, Baumkronenpfad, Bach, Gleis – die alten Fassungen sind aus den älteren Paketen entfernt', () => {
  const packs = JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8')), w = new Set(roots(glb('world19')));
  for (const p of ['place19', 'furniture19', 'items19', 'world19']) assert.ok(packs.indexOf(p) > packs.indexOf('world18'), p);
  const area = ['zone31_border_wald', 'zone31_border_wiese', 'zone31_border_hoehle', 'zone31_far_wald', 'zone31_far_wiese', 'zone13_cave_hoehle', 'zone13_extra_hoehle', 'zone13_decor_hoehle', 'zone13_extra_wald', 'zone13_decor_wald', 'zone13_decor_wiese', 'areadeko19_hoehle', 'areadeko19_wald', 'areadeko19_wiese'];
  for (const n of [...area, 'gate41_wald', 'gate41_wald_open', 'gate41_wiese', 'gate41_wiese_open', 'gate41_hoehle', 'gate41_hoehle_open', 'a41_krone', 'a41_wipfel', 'a41_bach', 'a41_gleis', 'lore41', 'a41_gem_0', 'a41_gem_2', 'kiste41', 'kiste41_voll', 'zone_ore_48', 'zone_ore_65']) assert.ok(w.has(n), n);
  for (const p of packs.filter(q => q.startsWith('world') && q !== 'world19')) for (const n of roots(glb(p))) assert.ok(!area.includes(n) && !/^gate_(wald|wiese|hoehle)/.test(n), `${p}: ${n} ist ersetzt`);
  const pl = new Set(roots(glb('place19'))), fu = new Set(roots(glb('furniture19'))), it = new Set(roots(glb('items19')));
  for (const id of ['azalee', 'hibiskus', 'duftbluete', 'kamelie']) assert.ok(pl.has(id) && pl.has(id + '_ready'), id);
  for (const id of ['ahornkranz', 'frostlampe', 'tangkorb']) assert.ok(fu.has(id), id);
  for (const id of ['bachschmerle', 'bachforelle', 'muehlkoppe', 'ahornblatt', 'schneeflocke', 'seetang']) assert.ok(it.has('item_' + id), id);
});

test('Nachbau vom 04.12.2026: Gemüse, Pokale und Welt-Stücke kommen aus place7/items7/world6', () => {
  const packs = JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8'));
  for (const p of ['place7', 'furniture7', 'items7', 'world6', 'furniture8']) assert.ok(packs.indexOf(p) > packs.indexOf('world5'), p);
  const items = new Set(roots(glb('items7'))), place = new Set(roots(glb('place7'))), world = new Set(roots(glb('world6')));
  for (const id of ['karotte', 'paprika', 's_gurke', 'kaese', 'phoenixfeder']) assert.ok(items.has('item_' + id), id);
  for (const id of ['angelpokal', 'kaeferpokal', 'futterautomat']) assert.ok(place.has(id), id);
  for (let i = 24; i < 44; i++) assert.ok(world.has('zone_ore_' + i), 'zone_ore_' + i);
  for (const n of ['betrieb19_wald_5', 'betrieb19_hoehle_4', 'ride_surfboard', 'zone_digmark', 'zone_dream']) assert.ok(world.has(n), n);
});

test('Pakete schleppen keine ersetzten Modelle mit (sonst: python3 tools/prune-packs.py)', () => {
  const packs = JSON.parse(readFileSync(new URL('assets/models/packs.json', R), 'utf8')), seen = new Map();
  for (const p of packs) for (const n of roots(glb(p))) { assert.ok(!seen.has(n), `${n} steht in ${seen.get(n)} und ${p}`); seen.set(n, p); }
});

test('Figuren: alle Nachbarn, Besucher und Hüte haben Blender-Teile', async () => {
  const N = await import('../src/npc.js'), A = await import('../src/avatar.js');
  const names = new Set(roots(glb('characters')));
  for (const id of Object.keys(N.NPCS)) assert.ok(names.has(`npc_${id}_body`), id);
  for (const h of A.LOOKS.hat.map(o => (Array.isArray(o) ? o[0] : o)).filter(h => h !== 'none' && !CODE_ONLY.has(h))) assert.ok(names.has('av_hat_' + h), h);
});


test('compact(): Modell-Geometrie braucht weniger Speicher und bleibt gleich', async () => {
  const THREE = await import('../vendor/three.module.min.js'), { compact } = await import('../src/assets.js');
  const g = new THREE.SphereGeometry(1, 12, 8), n = g.attributes.normal.array.slice();
  g.setIndex(new THREE.BufferAttribute(Uint32Array.from(g.index.array), 1));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4).fill(0.25), 4));
  compact(g);
  assert.ok(g.index.array instanceof Uint16Array);
  assert.ok(g.attributes.normal.array instanceof Int16Array && g.attributes.normal.normalized);
  assert.ok(g.attributes.color.array instanceof Uint16Array && g.attributes.color.normalized);
  for (let i = 0; i < g.attributes.normal.count; i++) assert.ok(Math.abs(g.attributes.normal.getY(i) - n[i * 3 + 1]) < 1e-4);
  assert.ok(Math.abs(g.attributes.color.getX(0) - 0.25) < 1e-4);
  compact(g); // zweimal schadet nicht (geteilte Geometrie)
  assert.ok(g.attributes.normal.array instanceof Int16Array);
});

// Inselleben 42 „Start in Sekunden“: Möbel-Pakete kommen erst nach dem Start (main.js LATER). Das geht nur gut, solange kein
// Modell-Name sowohl in einem Möbel-Paket als auch in einem anderen Paket steckt – sonst entschiede die Ladezeit, welches gewinnt.
test('Möbel-Pakete laden später: kein Name doppelt in Möbel- und anderen Paketen, und sie sind der größere Teil', () => {
  const packs = JSON.parse(readFileSync(new URL('../assets/models/packs.json', import.meta.url))), later = packs.filter(p => p.startsWith('furniture')), first = packs.filter(p => !p.startsWith('furniture'));
  assert.ok(later.length >= 10 && first.length >= 10);
  const firstNames = new Set(first.flatMap(p => roots(glb(p))));
  for (const p of later) for (const n of roots(glb(p))) assert.ok(!firstNames.has(n), `${n} steckt in ${p} und in einem Start-Paket`);
  const size = l => l.reduce((n, p) => n + statSync(new URL(`../assets/models/${p}.glb`, import.meta.url)).size, 0);
  assert.ok(size(later) > size(first), 'die Möbel sind mehr als die Hälfte der Modell-Daten');
});
