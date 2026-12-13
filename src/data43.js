// Inselleben 43 „Werkstatt Blender“: zwölf Inselprojekte, 37 Deko-Sachen für draußen, drei Zäune und zwei Tore, 48 Möbel und
// Deko fürs Haus. Reine Daten; Modelle: src/models-43.js. Die vier neuen Möbelserien stehen in furni-data25.js (SERIES25).
// Neue Schlüssel nur anhängen – nichts Bestehendes überschreiben (siehe test/werkstatt43.test.mjs).

// Rathaus-Projekte: [Schlüssel, Name, Symbol, Kosten, Level, Extras]
export const PROJECTS43 = [
  ['hundewiese', 'Hundewiese', '🐕', 26000, 2], ['fischerhuette', 'Fischerhütte', '🎣', 28000, 2, { glow: 1 }],
  ['strandbar', 'Strandbar', '🍹', 30000, 3, { glow: 1 }], ['pilzhaus', 'Pilzhaus', '🍄', 34000, 3, { glow: 1 }],
  ['voliere', 'Vogelvoliere', '🦜', 38000, 3], ['wasserturm', 'Wasserturm', '💧', 42000, 4],
  ['bootshaus', 'Bootshaus', '⛵', 46000, 4, { glow: 1 }], ['kinderkarussell', 'Karussell', '🎠', 54000, 4, { glow: 1 }],
  ['badehaus', 'Badehaus', '♨️', 58000, 5, { glow: 1 }], ['sternwarte', 'Sternwarte', '🔭', 64000, 5, { glow: 1 }],
  ['zirkuszelt', 'Zirkuszelt', '🎪', 70000, 6, { glow: 1 }], ['riesenrad', 'Riesenrad', '🎡', 78000, 7, { glow: 1 }],
];

// Deko für draußen (Krämerladen ➜ Deko): [Schlüssel, Name, Symbol, Preis, Level, Extras]
const DECO43 = [
  // Dorf
  ['litfasssaeule', 'Litfaßsäule', '📜', 1600, 3], ['strassenuhr', 'Straßenuhr', '🕰️', 1400, 3], ['trinkbrunnen', 'Trinkbrunnen', '🚰', 900, 2],
  ['inselschild', 'Inselschild', '🪧', 600, 1], ['bistrogarnitur', 'Bistro-Garnitur', '☕', 1200, 2], ['blumenuhr', 'Blumenuhr', '🌼', 2200, 4],
  // Strand
  ['ringpfahl', 'Rettungsring am Pfahl', '🛟', 500, 1], ['leuchtboje', 'Leuchtboje', '🔴', 1100, 3, { glow: 1 }], ['netzgestell', 'Netz-Gestell', '🎣', 800, 2],
  ['surfstaender', 'Surfbrett-Ständer', '🏄', 1300, 3], ['sandspielzeug', 'Sandspielzeug', '🪣', 300, 1], ['moewenpfahl', 'Möwenpfahl', '🐦', 450, 1],
  // Stände
  ['popcornwagen', 'Popcornwagen', '🍿', 2400, 4, { glow: 1 }], ['zuckerwattewagen', 'Zuckerwatte-Wagen', '🍭', 2400, 4], ['blumenstand', 'Blumenstand', '💐', 1800, 3],
  // Spielen
  ['federwippe', 'Federwippe', '🐴', 900, 2], ['huepfburg', 'Hüpfburg', '🏰', 3200, 5], ['boulebahn', 'Boule-Bahn', '⚪', 1500, 3],
  ['kegelspiel', 'Holzkegel', '🎳', 700, 2], ['steckspiel', 'Riesen-Steckspiel', '🔴', 1400, 3], ['nestschaukel', 'Nestschaukel', '🪺', 2000, 4],
  // Garten
  ['rosenobelisk', 'Rosen-Obelisk', '🌹', 900, 2], ['bohnentipi', 'Bohnen-Tipi', '🫛', 700, 2], ['gartenschuppen', 'Gartenschuppen', '🛖', 2800, 4],
  ['werkzeugwand', 'Werkzeugwand', '🧰', 800, 2], ['pflanztisch', 'Pflanztisch', '🪴', 1000, 2], ['heckenpfau', 'Hecken-Pfau', '🦚', 2600, 5],
  ['igelhaus', 'Igelhaus', '🦔', 500, 1], ['eichhornkasten', 'Eichhörnchen-Futterkasten', '🐿️', 650, 2],
  // Zierde
  ['steinmaennchen', 'Steinmännchen', '🪨', 300, 1], ['klangspiel', 'Klangspiel', '🎐', 1100, 3], ['muschelbrunnen', 'Muschelbrunnen', '🐚', 2800, 5],
  ['gartenleuchtturm', 'Garten-Leuchtturm', '🗼', 1500, 3, { glow: 1 }], ['kanugestell', 'Kanu-Gestell', '🛶', 1700, 4],
  // Jahreszeiten
  ['osterbrunnen', 'Osterbrunnen', '🥚', 1600, 3], ['geschenkeschlitten', 'Geschenke-Schlitten', '🛷', 2000, 4], ['kuerbiskutsche', 'Kürbiskutsche', '🎃', 3600, 6, { glow: 1 }],
];
export const PLACE43 = {};
for (const [id, name, icon, buy, lvl, x = {}] of DECO43) PLACE43[id] = { name, icon, buy, lvl, kind: 'deco', solid: 1, ...x };
// Zäune (verbinden sich von selbst) und Tore (schwingen auf) – wie Inselleben 13
Object.assign(PLACE43, {
  flechtzaun:  { name: 'Flechtzaun',  icon: '🧺', buy: 80,  lvl: 1, kind: 'deco', solid: 1, fence: 'flecht' },
  ziegelmauer: { name: 'Ziegelmauer', icon: '🧱', buy: 110, lvl: 2, kind: 'deco', solid: 1, fence: 'ziegel' },
  strandzaun:  { name: 'Strandzaun',  icon: '🐚', buy: 60,  lvl: 1, kind: 'deco', solid: 1, fence: 'strand' },
  flechttor:   { name: 'Flechttor',   icon: '🚪', buy: 190, lvl: 1, kind: 'deco', gate: 'flecht', desc: 'Schwingt auf, wenn jemand kommt' },
  ziegeltor:   { name: 'Ziegeltor',   icon: '🚪', buy: 260, lvl: 2, kind: 'deco', gate: 'ziegel', desc: 'Schwingt auf, wenn jemand kommt' },
});

// Möbel und Deko fürs Haus: [Schlüssel, Name, Symbol, Preis, Level, Kategorie, Breite, Tiefe, Extras]
const MORE43 = [
  // Wohnen
  ['chaiselongue', 'Chaiselongue', '🛋️', 2200, 5, 'sitzen', 2, 1, { sit: true }], ['sekretaer', 'Sekretär', '✍️', 1900, 6, 'tische'],
  ['bibliotheksleiter', 'Bibliotheksleiter', '🪜', 800, 4, 'deko'], ['kofferstapel', 'Kofferstapel', '🧳', 600, 2, 'deko'],
  ['hutschachteln', 'Hutschachteln', '🎩', 380, 2, 'deko'], ['plattenkiste', 'Plattenkiste', '💿', 420, 2, 'deko'],
  ['diaprojektor', 'Diaprojektor', '📽️', 900, 5, 'deko', 1, 1, { glow: true }], ['kaminbesteck', 'Kaminbesteck', '🔥', 300, 2, 'deko'],
  // Küche
  ['wasserkocher', 'Wasserkocher', '🫖', 220, 1, 'kueche'], ['standmixer', 'Standmixer', '🥤', 340, 2, 'kueche'],
  ['waffeleisen', 'Waffeleisen', '🧇', 380, 3, 'kueche'], ['nudelmaschine', 'Nudelmaschine', '🍝', 420, 4, 'kueche'],
  ['spuelmaschine', 'Spülmaschine', '🍽️', 1400, 4, 'kueche'], ['pfannenleiste', 'Pfannenleiste', '🍳', 360, 2, 'wand', 1, 1, { wall: true }],
  ['schneidebrett', 'Schneidebrett mit Gemüse', '🥕', 180, 1, 'kueche'], ['waeschetrockner', 'Wäschetrockner', '🌀', 1300, 4, 'bad'],
  // Schlafen & Bad
  ['haengebett', 'Hängebett', '🛏️', 3200, 8, 'betten', 1, 2, { bed: true }], ['bettbank', 'Bettbank', '🪑', 700, 3, 'sitzen', 2, 1, { sit: true }],
  ['muschelwanne', 'Muschel-Badewanne', '🐚', 3400, 9, 'bad', 2, 1, { bath: true }], ['fussbad', 'Fußbad', '🦶', 300, 2, 'bad'],
  ['personenwaage', 'Personenwaage', '⚖️', 200, 1, 'bad'], ['zimmersauna', 'Zimmersauna', '🧖', 4200, 10, 'bad', 1, 1, { glow: true }],
  // Hobby
  ['uhrmachertisch', 'Uhrmacher-Tisch', '⚙️', 1600, 6, 'tische'], ['modellbahn', 'Modelleisenbahn', '🚂', 2600, 7, 'tische', 2, 1],
  ['ritterruestung', 'Ritterrüstung', '🛡️', 2400, 8, 'deko'], ['thron', 'Thron', '👑', 5000, 12, 'sitzen', 1, 1, { sit: true }],
  ['zauberkessel', 'Zauberkessel', '🧪', 1200, 5, 'deko', 1, 1, { glow: true }], ['wandkarte', 'Wandkarte mit Inseln', '🗺️', 520, 3, 'wand', 1, 1, { wall: true }],
  ['falterrahmen', 'Schmetterlings-Rahmen', '🦋', 460, 3, 'wand', 1, 1, { wall: true }], ['bastelwagen', 'Bastelwagen', '🎨', 700, 3, 'deko'],
  // Musik
  ['drehorgel', 'Drehorgel', '🎶', 2800, 7, 'deko', 1, 1, { set: 'musik' }], ['saxophon', 'Saxophon auf Ständer', '🎷', 1100, 5, 'deko', 1, 1, { set: 'musik' }],
  ['kontrabass', 'Kontrabass', '🎻', 1800, 6, 'deko', 1, 1, { set: 'musik' }],
  // Kinderzimmer
  ['baellebad', 'Bällebad', '🟠', 1600, 4, 'deko', 1, 1, { set: 'kinder' }], ['puppenwagen', 'Puppenwagen', '🎎', 700, 3, 'deko', 1, 1, { set: 'kinder' }],
  ['spielkueche', 'Spielküche', '🍳', 1200, 4, 'deko', 1, 1, { set: 'kinder' }], ['spielburg', 'Spielzeug-Burg', '🏰', 800, 3, 'deko', 1, 1, { set: 'kinder' }],
  ['schaukelwal', 'Schaukelwal', '🐳', 650, 2, 'deko', 1, 1, { set: 'kinder' }],
  // Pflanzen
  ['olivenbaum', 'Olivenbäumchen', '🫒', 900, 4, 'pflanzen'], ['bananenpflanze', 'Bananenpflanze', '🍌', 750, 3, 'pflanzen'],
  ['venusfalle', 'Venusfliegenfalle', '🪴', 320, 2, 'pflanzen'], ['kokedama', 'Kokedama-Trio', '🟢', 420, 3, 'wand', 1, 1, { wall: true }],
  ['osterstrauss', 'Osterstrauß', '🥚', 340, 2, 'pflanzen'],
  // Tiere & Zierde
  ['goldfischglas', 'Goldfischglas', '🐟', 380, 2, 'deko'], ['papageienstange', 'Papageien-Stange', '🦜', 900, 4, 'deko'],
  ['wichteltuer', 'Wichteltür', '🚪', 260, 1, 'deko'], ['bilderwand', 'Bilderwand', '🖼️', 680, 3, 'wand', 1, 1, { wall: true }],
  ['lichterspiegel', 'Spiegel mit Lichtern', '💡', 900, 5, 'licht', 1, 1, { glow: true }],
];
export const FURN43 = {};
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of MORE43) FURN43[id] = { name, icon, buy, lvl, cat, w, d, solid: !x.wall, ...x };
