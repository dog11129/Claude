// Inselleben 24 „Inselzauber“: Entdeckerbuch, Andenkenstände und die sechs Werkstücke auf den Insel-Erweiterungen
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js'), E = await import('../src/extras24.js'), E19 = await import('../src/extras19.js'), E22 = await import('../src/extras22.js');
const { ITEMS, PLACE, ACHIEVEMENTS, DISC24 } = await import('../src/data.js');
const { FURNITURE } = await import('../src/furni-data.js');
const { AREAS, NODES } = await import('../src/areas.js');
const { xroomBlank } = await import('../src/features/home2.js');

const GAST = 'u_gast000001';
const hourAt = h => (h - 6) / 18; // Spieluhr: 6 bis 24 Uhr
function fresh(lvl = 50) {
  const s = S.migrate(S.newFarm('T'));
  s._who = 'host'; s.intro = null; S.tick(s, 0.01, true);
  s.money = 1e8; s.level = lvl; s.weather = 'sun'; s.dayTime = hourAt(12);
  s.areas = { wald: true, wiese: true, hoehle: true }; s.u19.open = { bucht: 1, hang: 1 }; s.u22.isle = 5;
  for (const id of ['wald', 'wiese', 'hoehle']) s.u19.betr[id] = { lv: 3, box: {} };
  s.xrooms ||= {}; for (const c of ['cot1', 'cot2', 'cot3']) s.xrooms[c] = xroomBlank(c);
  S.checkAchievements(s, { fx: [] }); s.money = 1e8; // Erfolge vorab, damit Belohnungen die Rechnung nicht stören
  return s;
}
const act = (s, a, who = 'host', r = 0.5) => { const m = Math.random; Math.random = () => r; try { return S.act(s, a, who); } finally { Math.random = m; } };
const origin = id => (id === 'bluete' ? [E22.ISLE.x, E22.ISLE.z] : E19.PLACES[id] ? [E19.PLACES[id].x, E19.PLACES[id].z] : [AREAS[id].x, AREAS[id].z]);
const at = (id, x, z, ry = 0) => { const [ox, oz] = origin(id); return { x: ox + x, z: oz + z, ry, key: 'host' }; };
const WHEN_AT = { any: [12, 'sun'], night: [21, 'clear'], morning: [7, 'sun'], evening: [18, 'sun'], sun: [12, 'sun'], rain: [12, 'rain'] };

test('Daten: 30 Entdeckungen, 98 neue Stücke mit Modell-Daten, Erfolge', () => {
  assert.equal(DISC24.length, 30);
  for (const id of E.PLACE_IDS) assert.equal(E.D24.filter(d => d.place === id).length, 5, id);
  const items = [...DISC24.map(d => d[0]), ...Object.values(E.STAND24).flat(), ...Object.values(E.PL).map(P => P.reward), ...E.ANIMALS.map(a => 'foto_' + a[0]), ...E.FALTER.map(f => 'falter_' + f[0]),
    ...E.GEMS24.map(g => 'kristalllampe_' + g[0]), ...E.FERNWEH.map(f => f[0]), ...E.SCARES.map(c => 'scheuche_' + c[0]), ...E.LANTERNS.map(c => 'laterne_' + c[0])];
  assert.equal(new Set(items).size, 98);
  for (const k of items) assert.ok(ITEMS[k], k);
  for (const k of items) if (FURNITURE[k]) assert.ok(FURNITURE[k].excl && FURNITURE[k].rare === 'i24', 'nur auf den Insel-Erweiterungen: ' + k); else if (PLACE[k]) assert.ok(PLACE[k].excl, k);
  for (const id of ['entdecker5', 'entdecker30', 'wildkamera', 'falter6', 'kristall6', 'fernweh', 'scheuchen', 'lichterhimmel', 'andenken']) assert.ok(ACHIEVEMENTS.some(a => (a.id ?? a[0]) === id), id);
  for (const l of [8, 10, 12, 14, 15, 16, 20, 24, 28, 35, 40]) assert.ok(S.unlocksAt(l).some(t => /Wildkamera|Raupenkasten|Kristallbecken|Flaschenpost|Vogelscheuche|Laternen|Andenken|Entdeckung/.test(t)), 'Levelweg ' + l);
});

test('Plätze: Entdeckungen begehbar und erreichbar, Stand und Werkstück stehen im Weg, nichts liegt auf Bäumen, Erz oder Wegen der Nachbarn', async () => {
  const s = fresh(), E9 = await import('../src/extras9.js');
  s.area9 = { day: s.day, got: Object.fromEntries(Object.keys(AREAS).flatMap(id => E9.findsToday(id, s.day).map(f => [id + ':' + f.i, 1]))), ev: {}, done: {} }; // Fundstücke des Tages schon aufgehoben (die gehen vor)
  for (const d of E.D24) {
    const p = at(d.place, d.x, d.z);
    assert.equal(S.blocked(s, p.x, p.z), false, `${d.id} begehbar`);
    const [h, w] = WHEN_AT[d.when]; s.dayTime = hourAt(h); s.weather = w;
    const r = S.resolve(s, p, 'hand');
    assert.equal(r?.a?.t, 'disc24', `${d.id}: ${r?.label}`);
    if (NODES[d.place]) assert.ok(!NODES[d.place].some(n => Math.hypot(n.x - d.x, n.z - d.z) < 1.2), `${d.id} nicht an einem Knoten`);
    assert.ok(!E.D24.some(o => o !== d && o.place === d.place && Math.hypot(o.x - d.x, o.z - d.z) < 3), `${d.id} nicht zu nah an einer anderen`);
  }
  for (const [id, P] of Object.entries(E.PL)) {
    const st = at(id, P.stand[0], P.stand[1]), wk = at(id, P.work[0], P.work[1]);
    assert.equal(S.blocked(s, st.x, st.z), true, id + ' Stand steht');
    assert.equal(S.blocked(s, wk.x, wk.z), true, id + ' Werkstück steht');
    assert.equal(S.resolve(s, at(id, P.stand[0], P.stand[1] + 1.4, 0) && { ...at(id, P.stand[0], P.stand[1] + 1.4), ry: Math.PI }, 'hand')?.ui, 'stand24', id + ' Stand antippen');
    const front = { ...at(id, P.work[0], P.work[1] + P.wr + 0.9), ry: Math.PI };
    assert.equal(S.blocked(s, front.x, front.z), false, id + ' vor dem Werkstück ist Platz');
    const r = S.resolve(s, front, 'hand');
    assert.ok(r?.ui === 'werk24' || r?.a?.t === 'werk24', `${id} Werkstück antippen: ${r?.label}`);
    if (NODES[id]) for (const [x, z, rr] of [[...P.stand, 1.3], [...P.work, P.wr + 0.8]]) assert.ok(!NODES[id].some(n => Math.hypot(n.x - x, n.z - z) < rr), `${id}: nichts aus dem Gebiet unter Stand/Werkstück (${x},${z})`);
  }
  const bo = at('bucht', ...E.BOTTLE); assert.equal(S.blocked(s, bo.x, bo.z), false, 'Flaschenpost-Antwort liegt frei am Strand');
  const s2 = fresh(); s2.u22.isle = 1;
  const L = at('bluete', ...E.PL.bluete.work);
  assert.equal(S.blocked(s2, L.x, L.z), true, 'Stufe 1: dort ist noch Wasser');
  assert.equal(E.workOn(s2, 'bluete'), false, 'Laternenstand erst ab Stufe 2');
});

test('Entdeckungen: Zeit, Wetter, Level und Ausbaustufe zählen; alle fünf bringen die Belohnung', () => {
  const s = fresh(19), d = E.D24.find(x => x.id === 'mondpilz');
  s.dayTime = hourAt(12);
  assert.equal(act(s, { t: 'disc24', id: 'mondpilz' }).ok, false, 'nur nachts');
  s.dayTime = hourAt(21);
  assert.equal(act(s, { t: 'disc24', id: 'mondpilz' }).ok, true);
  assert.equal(s.inv.mondpilz, 1);
  assert.equal(act(s, { t: 'disc24', id: 'mondpilz' }).ok, false, 'nur einmal');
  s.dayTime = hourAt(7);
  assert.equal(act(s, { t: 'disc24', id: 'feenglocke' }).ok, false, 'erst ab Level 20');
  s.level = 35; assert.equal(act(s, { t: 'disc24', id: 'feenglocke' }).ok, true);
  s.weather = 'rain'; assert.equal(act(s, { t: 'disc24', id: 'harzherz' }).ok, false, 'nicht bei Regen');
  s.weather = 'sun'; s.dayTime = hourAt(12); assert.equal(act(s, { t: 'disc24', id: 'harzherz' }).ok, true);
  assert.equal(act(s, { t: 'disc24', op: 'reward', place: 'wald' }).ok, false, 'erst alle fünf');
  assert.equal(act(s, { t: 'disc24', id: 'hufeisen' }, GAST).ok, true, 'auch der Gast kann entdecken');
  s.dayTime = hourAt(18); assert.equal(act(s, { t: 'disc24', id: 'liebesbrief' }).ok, true);
  assert.ok(E.placeDone(s, 'wald'));
  assert.deepEqual(E.rewardsReady(s), ['wald']);
  const m = s.money;
  assert.equal(act(s, { t: 'disc24', op: 'reward', place: 'wald' }).ok, true);
  assert.equal(s.inv.eulenbaum, 1); assert.equal(s.money, m + 5000);
  assert.equal(act(s, { t: 'disc24', op: 'reward', place: 'wald' }).ok, false, 'nur einmal');
  // Blüteninsel: Ausbaustufe statt Level
  const b = fresh(); b.u22.isle = 2; b.dayTime = hourAt(21);
  assert.equal(act(b, { t: 'disc24', id: 'mondtropfen' }).ok, false, 'erst Lichtergarten');
  b.u22.isle = 3; assert.equal(act(b, { t: 'disc24', id: 'mondtropfen' }).ok, true);
  // gesperrter Ort
  const c = fresh(); c.areas = {}; c.dayTime = hourAt(12);
  assert.equal(act(c, { t: 'disc24', id: 'hufeisen' }).ok, false, 'Wald nicht freigeschaltet');
  assert.equal(act(c, { t: 'disc24', id: 'gibtsnicht' }).ok, false);
});

test('Andenkenstände: Ware vom Ort und Taler, Level je Stück', () => {
  const s = fresh(14);
  s.inv.kiefernzapfen = 12;
  assert.equal(act(s, { t: 'stand24', place: 'wald', id: 'zapfengirlande' }).ok, false, 'Stück 2 ab Level 15');
  const m = s.money;
  assert.equal(act(s, { t: 'stand24', place: 'wald', id: 'fliegenpilzhocker' }).ok, true);
  assert.equal(s.inv.kiefernzapfen, 6); assert.equal(s.money, m - 600); assert.equal(s.inv.fliegenpilzhocker, 1);
  assert.equal(act(s, { t: 'stand24', place: 'wiese', id: 'fliegenpilzhocker' }).ok, false, 'falscher Stand');
  assert.equal(act(s, { t: 'stand24', place: 'hoehle', id: 'amethystdruse' }).ok, false, 'kein Leuchtmoos');
  s.level = 40; s.inv.bluetenblatt = 30;
  assert.equal(act(s, { t: 'stand24', place: 'bluete', id: 'pagodenlaterne' }).ok, true);
  assert.equal(act(s, { t: 'stand24', place: '__proto__', id: 'x' }).ok, false);
});

test('Wildkamera, Raupenkasten, Kristallbecken', () => {
  const s = fresh(10);
  assert.equal(act(s, { t: 'werk24', op: 'cam' }).ok, true, 'aufstellen');
  assert.equal(act(s, { t: 'werk24', op: 'cam' }).ok, false, 'läuft schon');
  s.day++;
  assert.ok(E.camReady(s));
  assert.equal(act(s, { t: 'werk24', op: 'cam' }, 'host', 0.01).ok, true, 'Foto');
  assert.equal(Object.values(s.u24.photos).reduce((a, b) => a + b, 0), 1);
  assert.ok(Object.keys(s.inv).some(k => k.startsWith('foto_')));
  for (let i = 0; i < 40; i++) { act(s, { t: 'werk24', op: 'cam' }); s.day++; act(s, { t: 'werk24', op: 'cam' }, 'host', Math.random()); }
  assert.ok(!s.u24.photos.luchs, 'Luchs erst ab Level 25');
  // Raupenkasten (Level 12)
  s.inv.lavendel = 2; s.level = 11;
  assert.equal(act(s, { t: 'werk24', op: 'larva', k: 'lavendel' }).ok, false, 'ab Level 12');
  s.level = 12;
  assert.equal(act(s, { t: 'werk24', op: 'larva', k: 'orchidee' }).ok, false, 'Orchideenfalter ab 18');
  assert.equal(act(s, { t: 'werk24', op: 'larva', k: 'lavendel' }).ok, true);
  assert.equal(s.inv.lavendel, undefined);
  assert.equal(act(s, { t: 'werk24', op: 'hatch' }).ok, false, 'noch nicht');
  s.day += 2;
  assert.equal(act(s, { t: 'werk24', op: 'hatch' }).ok, true);
  assert.equal(s.inv.falter_lavendel, 1); assert.equal(s.u24.larva, null);
  // Kristallbecken (Level 14)
  s.level = 14; Object.assign(s.inv, { amethyst: 1, leuchtmoos: 3 });
  assert.equal(act(s, { t: 'werk24', op: 'grow', slot: 0, k: 'rubin' }).ok, false, 'Rubin ab 20');
  assert.equal(act(s, { t: 'werk24', op: 'grow', slot: 5, k: 'amethyst' }).ok, false);
  assert.equal(act(s, { t: 'werk24', op: 'grow', slot: 1, k: 'amethyst' }).ok, true);
  assert.equal(act(s, { t: 'werk24', op: 'grow', slot: 1, k: 'amethyst' }).ok, false, 'Platz belegt');
  assert.equal(s.inv.leuchtmoos, 1);
  s.day += 2; assert.equal(act(s, { t: 'werk24', op: 'harvest', slot: 1 }).ok, false);
  s.day += 1; assert.equal(act(s, { t: 'werk24', op: 'harvest', slot: 1 }).ok, true);
  assert.equal(s.inv.kristalllampe_amethyst, 1);
});

test('Flaschenpost, Vogelscheuche (mehr Obst am Hang), Wunschlaternen zu zweit', () => {
  const s = fresh(16), m = s.money;
  for (let i = 0; i < 3; i++) assert.equal(act(s, { t: 'werk24', op: 'send' }).ok, true);
  assert.equal(act(s, { t: 'werk24', op: 'send' }).ok, false, 'höchstens drei');
  assert.equal(s.money, m - 900);
  assert.equal(act(s, { t: 'werk24', op: 'open' }).ok, false, 'noch keine Antwort');
  s.day += 2;
  const notes = (s.mail || []).length;
  assert.equal(act(s, { t: 'werk24', op: 'open' }).ok, true);
  assert.equal(Object.keys(s.u24.fern).length, 1); assert.equal(s.u24.post.length, 2);
  assert.ok((s.mail || []).length > notes, 'ein Brief von weit her');
  act(s, { t: 'werk24', op: 'open' }); act(s, { t: 'werk24', op: 'open' });
  assert.equal(Object.keys(s.u24.fern).length, 3, 'erst Neues');
  // Vogelscheuche
  s.level = 8; Object.assign(s.inv, { holz: 20, heu: 10 });
  assert.equal(act(s, { t: 'werk24', op: 'scare', k: 'kuerbis' }).ok, false, 'Kürbis ab 12');
  const before = s.inv.apfel || 0;
  act(s, { t: 'hang19', op: 'pick', i: 0 });
  const plain = (s.inv.apfel || 0) - before;
  assert.equal(act(s, { t: 'werk24', op: 'scare', k: 'klassisch' }).ok, true);
  assert.equal(s.inv.scheuche_klassisch, 1); assert.equal(E.scareOn(s), 'klassisch');
  const b2 = s.inv.apfel || 0;
  act(s, { t: 'hang19', op: 'pick', i: 1 });
  assert.equal((s.inv.apfel || 0) - b2, plain + 1, 'ein Apfel mehr');
  assert.equal(act(s, { t: 'werk24', op: 'scare', k: 'klassisch' }).ok, false, 'schon gebaut');
  for (const k of ['__proto__', 'constructor', 'toString', 'kuerbis']) assert.equal(act(s, { t: 'werk24', op: 'set', k }, GAST).ok, false, 'kein Umstellen auf ' + k);
  assert.equal(E.scareOn(s), 'klassisch');
  // Wunschlaternen (Stufe 2, Level 24, nachts)
  s.level = 24; s.inv.bluetenblatt = 20; s.u22.isle = 1;
  assert.equal(act(s, { t: 'werk24', op: 'craft', k: 'kirsch' }).ok, false, 'Laternenstand ab Ausbaustufe 2');
  s.u22.isle = 2;
  assert.equal(act(s, { t: 'werk24', op: 'craft', k: 'kirsch' }).ok, true);
  assert.equal(act(s, { t: 'werk24', op: 'craft', k: 'kirsch' }, GAST).ok, false, 'Gast hat keine Blütenblätter');
  s.dayTime = hourAt(12);
  assert.equal(act(s, { t: 'werk24', op: 'fly', k: 'kirsch' }).ok, false, 'nur nachts');
  s.dayTime = hourAt(21);
  assert.equal(act(s, { t: 'werk24', op: 'fly', k: 'kirsch' }).ok, true);
  assert.equal(act(s, { t: 'werk24', op: 'fly', k: 'kirsch' }).ok, false, 'einmal pro Nacht');
  assert.equal(act(s, { t: 'werk24', op: 'fly', k: 'kirsch' }, GAST).ok, false, 'der Gast hat keine Laterne');
  s.pinv[GAST].bluetenblatt = 5; // der Gast faltet mit eigenen Blütenblättern (eigene Tasche)
  assert.equal(act(s, { t: 'werk24', op: 'craft', k: 'kirsch' }, GAST).ok, true);
  assert.equal(s.pinv[GAST].laterne_kirsch, 1);
  assert.equal(act(s, { t: 'werk24', op: 'fly', k: 'kirsch' }, GAST).ok, true);
  assert.equal(s.stats.sky24, 1, 'Lichterhimmel');
});

test('Alte und kaputte Spielstände: migrate24 räumt auf', () => {
  const s = fresh();
  s.u24 = { found: { mondpilz: 3, quatsch: 2, harzherz: 'x' }, set: { wald: 4, mond: 1 }, cam: { set: 'gestern' }, photos: { fuchs: 2, drache: 1 }, larva: { k: 'nix', day: 1 },
    crys: [{ k: 'amethyst', day: 2 }, { k: 'bloed' }, 5, 9], post: [{ back: 3 }, null, { back: 'x' }, { back: 4 }, { back: 5 }, { back: 6 }], fern: { tikifigur: 1, quatsch: 3 }, scare: { built: { klassisch: 1, x: 1 }, on: 'x' }, fly: 7 };
  E.migrate24(structuredClone(s)); // auch zweimal stabil
  const t = { u24: { scare: { built: { klassisch: 1 }, on: '__proto__' } } }; E.migrate24(t); assert.equal(t.u24.scare.on, null, '__proto__ wird nicht übernommen');
  E.migrate24(s);
  assert.deepEqual(s.u24.found, { mondpilz: 3 });
  assert.deepEqual(s.u24.set, { wald: 4 });
  assert.equal(s.u24.cam, null); assert.deepEqual(s.u24.photos, { fuchs: 2 }); assert.equal(s.u24.larva, null);
  assert.deepEqual(s.u24.crys, [{ k: 'amethyst', day: 2 }, null, null]);
  assert.equal(s.u24.post.length, 3); assert.deepEqual(s.u24.fern, { tikifigur: 1 });
  assert.deepEqual(s.u24.scare, { built: { klassisch: 1 }, on: null }); assert.equal(s.u24.fly, undefined);
  const o = S.migrate(JSON.parse(JSON.stringify({ ...S.newFarm('Alt'), u24: undefined })));
  assert.ok(o.u24 && Array.isArray(o.u24.crys));
});

test('Blender: Modelle und Welt-Stücke von Inselleben 24 sind in den Paketen', async () => {
  const { readFileSync } = await import('node:fs');
  const roots = f => { const b = readFileSync(new URL(`../assets/models/${f}.glb`, import.meta.url)), len = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + len).toString('utf8')); return j.scenes[j.scene || 0].nodes.map(i => j.nodes[i].name); };
  const packs = JSON.parse(readFileSync(new URL('../assets/models/packs.json', import.meta.url), 'utf8'));
  for (const p of ['place4', 'furniture4', 'items4', 'world4']) assert.ok(packs.includes(p), p);
  const w = new Set(roots('world4'));
  for (const id of E.PLACE_IDS) assert.ok(w.has('stand24_' + id), 'Stand ' + id);
  for (const n of ['cam24', 'raupe24', 'becken24', 'post24', 'scare24', 'laterne24', 'flasche24']) assert.ok(w.has(n), n);
  const all = new Set(['place4', 'furniture4', 'items4'].flatMap(roots));
  for (const d of DISC24) assert.ok(all.has('item_' + d[0]), d[0]);
  for (const k of ['scheuche_koenig', 'mondtor', 'laterne_gold', 'foto_luchs', 'kristalllampe_opal', 'tikifigur']) assert.ok(all.has(k), k);
});

test('Kein Geld aus dem Nichts: jedes neue Stück ist weniger wert, als es kostet (Tauschstand, Krämerladen)', () => {
  for (const [k, f] of Object.entries(FURNITURE)) if (f.rare === 'i24') assert.ok(ITEMS[k].sell > 0, 'fester Wert: ' + k);
  const val = cost => Object.entries(cost).reduce((t, [k, n]) => t + (ITEMS[k].sell || 0) * n, 0);
  for (const [id, list] of Object.entries(E.STAND24)) list.forEach((k, i) => { const [n, money] = E.STAND_PRICE[i]; assert.ok(ITEMS[k].sell < money + val({ [E.PL[id].cur]: n }), `${k}: ${ITEMS[k].sell}`); });
  for (const [k, , cost, money] of E.LANTERNS) assert.ok(ITEMS['laterne_' + k].sell < money + val(cost), 'laterne_' + k);
  for (const [k, , cost, money] of E.SCARES) assert.ok(ITEMS['scheuche_' + k].sell <= money + val(cost), 'scheuche_' + k);
  for (const [k, gem] of E.GEMS24) assert.ok(ITEMS['kristalllampe_' + k].sell < ITEMS[gem].sell + E.MOSS * ITEMS.leuchtmoos.sell, 'kristalllampe_' + k);
  for (const [k] of E.FERNWEH) assert.ok(ITEMS[k].sell + 200 <= E.POST_COST, 'Flaschenpost lohnt sich nicht als Geldquelle: ' + k);
});
