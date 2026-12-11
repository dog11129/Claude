// Inselleben 32 „Lebendiges Zuhause“: Möbel in halben Schritten und schräg, Deko frei auf Möbeln – alte Spielstände bleiben, wie sie sind
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.document ||= { createElement: () => ({ getContext: () => null }) };
globalThis.location ||= { search: '', hash: '', origin: 'https://example.org', pathname: '/' };
const S = await import('../src/state.js');
const { FURNITURE } = await import('../src/furni-data.js');

const fresh = () => { const s = S.migrate(S.newFarm('T')); s._who = 'host'; s.intro = null; S.tick(s, 0.01, true); s.up.house = 5; return s; };
const give = (s, k, n = 1) => { s.inv[k] = (s.inv[k] || 0) + n; };
const act = (s, a) => S.act(s, a, 'host');

test('Möbel in halben Schritten: Schlüssel bleibt die Kachel, nichts überlappt, Kollision und Antippen stimmen', () => {
  const s = fresh(), R = S.roomOf(s);
  give(s, 'stuhl', 4); give(s, 'esstisch', 2);
  assert.equal(act(s, { t: 'hplace', x: 1.5, z: -0.5, item: 'stuhl', r: 0 }).ok, true);
  assert.deepEqual(s.home.items['1,-1'], { k: 'stuhl', r: 0, ox: 0.5, oz: 0.5 });
  assert.equal(act(s, { t: 'hplace', x: 1, z: -1, item: 'stuhl', r: 0 }).ok, false, 'überlappt den Stuhl');
  assert.equal(act(s, { t: 'hplace', x: 2, z: 0, item: 'stuhl', r: 0 }).ok, false, 'überlappt eine Ecke');
  assert.equal(act(s, { t: 'hplace', x: 2.5, z: -0.5, item: 'stuhl', r: 0 }).ok, true, 'Kante an Kante geht');
  assert.equal(act(s, { t: 'hplace', x: 1.25, z: 2, item: 'stuhl', r: 0 }).ok, false, 'nur ganze und halbe Schritte');
  assert.equal(S.homeAt(s, 1.7, -0.3, false, R).key, '1,-1', 'am genauen Punkt gefunden');
  assert.equal(S.homeAt(s, 1.2, -0.8, false, R).key, '1,-1');
  assert.equal(S.homeAt(s, 0.9, -0.5, false, R), null, 'daneben ist frei');
  assert.equal(S.homeAt(s, 1, -1, false, R).key, '1,-1', 'Aktionen sprechen das Möbel über seine Kachel an');
  FURNITURE.stuhl.solid && assert.equal(S.blocked(s, S.HOME_X + 1.5, -0.5), true, 'dort steht er wirklich');
  assert.equal(S.blocked(s, S.HOME_X + 0.8, -1.2), false, 'und nicht mehr auf der alten Kachel');
  const sit = S.resolve(s, { x: S.HOME_X, z: 1, ry: Math.PI, key: 'host' }, 'hand', { x: S.HOME_X + 1.6, z: -0.4 });
  assert.deepEqual([sit.sit.x - S.HOME_X, sit.sit.z], [1.5, -0.5], 'man sitzt dort, wo der Stuhl steht');
  const [w, d] = R.size;
  assert.equal(act(s, { t: 'hplace', x: (w - 1) / 2 + 0.5, z: 0, item: 'stuhl', r: 0 }).ok, false, 'nicht halb in der Wand');
  assert.equal(act(s, { t: 'hplace', x: 0.5, z: (d - 1) / 2, item: 'stuhl', r: 0 }).ok, FURNITURE.stuhl.solid ? false : true, 'Platz vor der Tür bleibt frei');
  assert.equal(act(s, { t: 'hpick', x: 1, z: -1 }).ok, true); assert.equal(s.home.items['1,-1'], undefined);
  assert.equal(JSON.stringify(S.migrate(JSON.parse(JSON.stringify(s))).home.items), JSON.stringify(s.home.items), 'Speichern und Laden ändert nichts');
});

test('Schräg stellen: nur Quadratisches, in halben Vierteldrehungen', () => {
  const s = fresh();
  give(s, 'stuhl'); give(s, 'sofa'); give(s, 'teppich');
  assert.equal(FURNITURE.stuhl.w, FURNITURE.stuhl.d);
  act(s, { t: 'hplace', x: 0, z: -2, item: 'stuhl', r: 1.5 }); assert.equal(s.home.items['0,-2'].r, 1.5);
  act(s, { t: 'hplace', x: -3, z: -2, item: 'sofa', r: 0.5 }); assert.equal(s.home.items['-3,-2'].r, 0, 'ein Sofa (2×1) bleibt gerade');
  act(s, { t: 'hplace', x: 2, z: 1, item: 'teppich', r: 0.5 }); assert.equal(Object.values(s.home.rugs)[0].r, 0, 'Teppiche auch');
  assert.equal(S.okRot(FURNITURE.stuhl, 0.25), false);
  const b = { inside: true, mode: 'place', item: 'stuhl', r: 2.5 }; give(s, 'stuhl');
  assert.equal(S.resolveBuild(s, b, 2, -2, [2.1, -2.1]).a.r, 2.5);
});

test('Deko frei auf Möbeln: mehrere je Tisch, am Punkt aufheben, mit dem Tisch zusammen eingepackt', () => {
  const s = fresh(), R = S.roomOf(s);
  give(s, 'esstisch'); give(s, 'tischlampe', 3); give(s, 'wecker', 2);
  assert.ok(FURNITURE.esstisch.top && FURNITURE.tischlampe.small && FURNITURE.wecker.small);
  act(s, { t: 'hplace', x: 0, z: -1, item: 'esstisch', r: 0 });
  const T = S.homeAt(s, 0, -1, false, R), fw = FURNITURE.esstisch.w;
  assert.equal(act(s, { t: 'hplace', x: -0.27, z: -1.21, item: 'tischlampe', r: 0 }).ok, true);
  assert.deepEqual(Object.keys(s.home.tops), ['-0.25,-1.2'], 'in 5-cm-Schritten');
  assert.equal(act(s, { t: 'hplace', x: -0.2, z: -1.1, item: 'wecker', r: 0 }).ok, false, 'zu dicht an der Lampe – und auf dem Tisch ist kein Platz für ein Möbel');
  assert.equal(act(s, { t: 'hplace', x: 0.25, z: -0.8, item: 'wecker', r: 0 }).ok, true, 'ein zweites Stück auf derselben Kachel');
  assert.equal(Object.keys(s.home.tops).length, 2); assert.ok(S.topHeight(s, 0.25, -0.8, R) > 0.3);
  const b = { inside: true, mode: 'place', item: 'tischlampe', r: 0 }, on = S.resolveBuild(s, b, 0, -1, [fw > 1 ? 0.9 : 0.02, -0.72]);
  assert.match(on.label, /auf .* stellen/); assert.ok(on.lift > 0.3); assert.deepEqual(on.at, [on.a.x, on.a.z]);
  assert.equal(S.homeAt(s, 0.2, -0.85, 'tops', R).o.k, 'wecker', 'am genauen Punkt');
  assert.ok(S.homeAt(s, 0, -1, 'tops', R), 'auf die Kachel gefragt: das Nächste auf ihr');
  assert.equal(act(s, { t: 'hpick', x: 0, z: -1, fx: 0.25, fz: -0.8 }).ok, true); assert.equal(s.inv.wecker, 2); assert.equal(Object.keys(s.home.tops).length, 1);
  assert.equal(act(s, { t: 'hpick', x: T.x, z: T.z, fx: 0.4, fz: -0.6 }).ok, true, 'der Tisch');
  assert.deepEqual(s.home.tops, {}, 'die Lampe kam mit in die Tasche'); assert.equal(s.inv.tischlampe, 3); assert.equal(s.inv.esstisch, 1);
});

test('Alte Spielstände: Deko auf ganzen Kacheln bleibt stehen und lässt sich wie immer nehmen', () => {
  const s = fresh();
  s.home.items['0,-1'] = { k: 'esstisch', r: 0 }; s.home.tops['0,-1'] = { k: 'tischlampe', r: 0 };
  const before = JSON.stringify([s.home.items, s.home.tops]);
  S.migrate(s); assert.equal(JSON.stringify([s.home.items, s.home.tops]), before);
  assert.equal(S.homeAt(s, 0, -1, 'tops').o.k, 'tischlampe');
  assert.equal(act(s, { t: 'hpick', x: 0, z: -1 }).ok, true, 'alte Clients schicken nur die Kachel: obenauf zuerst'); assert.equal(s.inv.tischlampe, 1);
  assert.ok(s.home.items['0,-1']);
});

test('Lampen an und aus: Tischlampe auf dem Tisch, Stehlampe, Deckenlampe – der Fernseher auch', () => {
  const s = fresh(), R = S.roomOf(s);
  s.home.items['0,-1'] = { k: 'esstisch', r: 0 }; s.home.tops['0,-1'] = { k: 'tischlampe', r: 0 }; s.home.items['2,-1'] = { k: 'stehlampe', r: 0 };
  s.home.rugs['-2.5,1.2'] = { k: 'salbei_deckenlampe', r: 0 }; s.home.items['3,1'] = { k: 'roehrenfernseher', r: 0 };
  const tapAt = (x, z) => S.resolve(s, { x: S.HOME_X, z: 2, ry: Math.PI, key: 'host' }, 'hand', { x: S.HOME_X + x, z });
  for (const [x, z, l, k] of [[0, -1, 'tops', '0,-1'], [2, -1, 'items', '2,-1'], [-2.4, 1.3, 'rugs', '-2.5,1.2'], [3, 1, 'items', '3,1']]) {
    const r = tapAt(x, z);
    assert.deepEqual([r.a?.t, r.a?.l, r.a?.k], ['hlamp', l, k], `${l} ${k}`); assert.match(r.label, /ausschalten|ausmachen/);
    assert.equal(act(s, r.a).ok, true); assert.equal(R[l][k].off, 1); assert.match(tapAt(x, z).label, /einschalten|anzünden/);
    assert.equal(act(s, r.a).ok, true); assert.equal('off' in R[l][k], false, 'wieder an: kein Rest im Spielstand');
  }
  assert.equal(act(s, { t: 'hlamp', l: 'items', k: '0,-1' }).ok, false, 'ein Tisch leuchtet nicht');
  assert.equal(act(s, { t: 'hlamp', l: '__proto__', k: 'x' }).ok, false);
  assert.ok(FURNITURE.salbei_deckenlampe.ceil && FURNITURE.salbei_deckenlampe.rug && !FURNITURE.salbei_deckenlampe.solid);
});

test('Tischspiele, zusammen baden, essen, Besuch, Vorlagen', async () => {
  const E = await import('../src/extras32.js');
  const s = fresh(), R = S.roomOf(s);
  // Spiele: eigener Rekord, Vergleich zu zweit
  assert.equal(act(s, { t: 'play32', g: 'dart', n: 31 }).ok, true); assert.equal(s.u32.games.dart.best.host, 31);
  assert.equal(act(s, { t: 'play32', g: 'dart', n: 99 }).ok, false); assert.equal(act(s, { t: 'play32', g: 'schach', n: 3 }).ok, false);
  s.pinv.u_abc123 = {}; assert.match(S.act(s, { t: 'play32', g: 'dart', n: 40 }, 'u_abc123').msg, /du führst/);
  s.home.items['0,-2'] = { k: 'billardtisch', r: 0 };
  assert.equal(S.resolve(s, { x: S.HOME_X, z: 0, ry: Math.PI, key: 'host' }, 'hand', { x: S.HOME_X, z: -2 }).game32, 'billard');
  // Baden: einmal am Tag
  assert.equal(act(s, { t: 'bath32' }).ok, true); assert.equal(act(s, { t: 'bath32' }).ok, false);
  // Essen: nur Gerichte, eins weniger in der Tasche
  give(s, 'grillmais', 2); give(s, 'holz', 1);
  assert.equal(act(s, { t: 'eat32', item: 'grillmais', two: true }).ok, true); assert.equal(s.inv.grillmais, 1);
  assert.equal(act(s, { t: 'eat32', item: 'holz' }).ok, false); assert.equal(act(s, { t: 'eat32', item: 'constructor' }).ok, false);
  // Besuch: nur tagsüber, plaudern gibt einmal Freundschaft
  s.u32.visit = { day: s.day, id: (await import('../src/data.js')).NPC_IDS[0], done: 0 }; s.dayTime = (12 - 6) / 18;
  assert.ok(E.visitor(s)); const [vx, vz] = E.visitSpot(s);
  const talk = S.resolve(s, { x: S.HOME_X, z: 2, ry: Math.PI, key: 'host' }, 'hand', { x: S.HOME_X + vx, z: vz });
  assert.equal(talk.a.t, 'visit32'); assert.match(act(s, talk.a).msg, /„.+“/); assert.equal(s.u32.visit.done, 1);
  s.dayTime = (20 - 6) / 18; assert.equal(E.visitor(s), null);
  // Vorlagen: merken, Zimmer umräumen, wieder aufbauen
  s.home.items = { '1,1': { k: 'stuhl', r: 1.5, ox: 0.5 }, '-2,0': { k: 'esstisch', r: 0 } }; s.home.rugs = { '0.35,-0.7': { k: 'teppich', r: 0 } }; s.home.tops = { '-2.1,0.1': { k: 'tischlampe', r: 0 } }; s.home.walls = {};
  assert.equal(act(s, { t: 'tpl32', op: 'save', name: '<b>Wohnen</b>' }).ok, true); assert.equal(s.u32.tpl[0].name, 'bWohnen/b');
  const want = JSON.stringify([s.home.items, s.home.rugs, s.home.tops]), inv0 = JSON.stringify(s.inv);
  act(s, { t: 'hpick', x: 1, z: 1 }); s.home.items['3,-2'] = { k: 'sofa', r: 0 };
  const r = act(s, { t: 'tpl32', op: 'load', i: 0 });
  assert.match(r.msg, /4 von 4/); assert.equal(JSON.stringify([s.home.items, s.home.rugs, s.home.tops]), want, 'steht wieder wie gemerkt');
  assert.equal(s.inv.sofa, 1, 'das Sofa wanderte in die Tasche'); delete s.inv.sofa; assert.equal(JSON.stringify(s.inv), inv0, 'nichts verloren, nichts verdoppelt');
  s.inv.tischlampe = 0; act(s, { t: 'hpick', x: -2, z: 0, fx: -2.1, fz: 0.1 }); s.inv.tischlampe = 0;
  assert.match(act(s, { t: 'tpl32', op: 'load', i: 0 }).msg, /3 von 4 Stücken · 1 fehlen/);
  assert.equal(act(s, { t: 'tpl32', op: 'load', i: 0, room: 'gibtsnicht' }).ok, false);
  assert.equal(act(s, { t: 'tpl32', op: 'del', i: 0 }).ok, true); assert.deepEqual(s.u32.tpl, []);
  JSON.parse(JSON.stringify(s)); S.migrate(JSON.parse(JSON.stringify(s)));
});

test('Deko draußen steht frei: bis einen halben Schritt neben ihrer Kachel', () => {
  const s = fresh();
  let spot = null;
  for (let x = 6; x < 30 && !spot; x++) for (let z = 6; z < 30 && !spot; z++) if (S.canPlaceItem(s, 'hydrant', x, z)) spot = [x, z];
  if (!spot) return; // ohne freie Wiese nichts zu prüfen
  const [x, z] = spot; give(s, 'hydrant'); give(s, 'rikscha'); assert.equal(S.freeDeco('weg'), false); assert.equal(S.freeDeco('zaun'), false);
  const b = S.resolveBuild(s, { inside: false, mode: 'place', item: 'hydrant', r: 0 }, x, z, [x + 0.32, z - 0.41]);
  assert.deepEqual([b.a.ox, b.a.oz], [0.3, -0.4]); assert.deepEqual(b.at, [x + 0.3, z - 0.4]);
  assert.equal(act(s, b.a).ok, true); assert.deepEqual(s.obj[`${x},${z}`], { k: 'hydrant', r: 0, ox: 0.3, oz: -0.4 });
  assert.equal(act(s, { t: 'pickup', x, z }).ok, true);
  act(s, { t: 'place', x, z, item: 'rikscha', r: 0, ox: 99, oz: NaN }); assert.deepEqual([s.obj[`${x},${z}`].ox, s.obj[`${x},${z}`].oz], [0.5, undefined], 'höchstens ein halber Schritt');
  const sit = S.resolve(s, { x, z: z + 1, ry: Math.PI, key: 'host' }, 'hand', { x, z });
  assert.equal(sit.sit.x, x + 0.5, 'man sitzt dort, wo die Rikscha steht');
});
