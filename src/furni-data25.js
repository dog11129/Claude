// Inselleben 25 „Wohnträume“: zehn neue Möbelserien mit je 25 Stücken für jedes Zimmer im Haus (Wohn-, Schlaf-, Ess- und
// Arbeitszimmer, Küche, Bad, Flur) und 100 Deko-Sachen zum Aufstellen, Abstellen und Aufhängen. Reine Daten; Modelle: src/models-25.js.
// Neue Schlüssel nur anhängen – nichts Bestehendes überschreiben (siehe test/wohntraeume.test.mjs).

// [Schlüssel, Symbol, Name, Vorsilbe, Level ab, Preisfaktor]
export const SERIES25 = [
  ['salbei', '🌿', 'Salbei & Eiche', 'Salbei', 1, 1],
  ['honig', '🍯', 'Honigwabe', 'Honig', 2, 1.05],
  ['zitrone', '🍋', 'Zitronenhain', 'Zitronen', 3, 1.1],
  ['koralle', '🪸', 'Korallenriff', 'Korallen', 4, 1.15],
  ['lavendel', '💜', 'Lavendelfeld', 'Lavendel', 5, 1.2],
  ['terra', '🏺', 'Terrakotta', 'Terrakotta', 6, 1.25],
  ['bonbon', '🍬', 'Bonbonland', 'Bonbon', 7, 1.3],
  ['fuchs', '🦊', 'Fuchsbau', 'Fuchsbau', 8, 1.35],
  ['eis', '🍨', 'Eisdiele', 'Eisdielen', 9, 1.4],
  ['smaragd', '💚', 'Smaragd & Messing', 'Smaragd', 10, 1.6],
  // Inselleben 26 „Wohnträume II“: zwölf weitere Serien für höhere Level
  ['kirsch', '🍒', 'Kirschgarten', 'Kirsch', 12, 1.7],
  ['kajuete', '⚓', 'Kapitänskajüte', 'Kajüten', 14, 1.8],
  ['kaktus', '🌵', 'Wüstenblüte', 'Kaktus', 16, 1.9],
  ['bambus', '🎋', 'Bambushain', 'Bambus', 18, 2],
  ['pfau', '🦚', 'Pfauenblau', 'Pfauen', 20, 2.1],
  ['schoko', '🍫', 'Schokolade', 'Schoko', 22, 2.2],
  ['melone', '🍉', 'Wassermelone', 'Melonen', 24, 2.3],
  ['wiese', '🌼', 'Gänseblümchenwiese', 'Wiesen', 26, 2.4],
  ['einhorn', '🦄', 'Einhornland', 'Einhorn', 28, 2.5],
  ['delft', '💙', 'Delfter Blau', 'Delft', 30, 2.6],
  ['loft', '🏙️', 'Stadtloft', 'Loft', 32, 2.7],
  ['mond', '🌙', 'Mondschein', 'Mondschein', 35, 2.9],
  // Inselleben 29 „Bunte Vielfalt“: fünf weitere Serien, quer durch die Level
  ['herbst', '🍂', 'Herbstlaub', 'Herbst', 3, 1.1],
  ['ozean', '🌊', 'Meeresbrise', 'Meeres', 6, 1.3],
  ['rosen', '🌹', 'Rosengarten', 'Rosen', 9, 1.45],
  ['minze', '🍃', 'Pfefferminz', 'Minz', 13, 1.75],
  ['nacht', '🌃', 'Mitternacht & Gold', 'Mitternachts', 17, 1.95],
  // Inselleben 31 „Teppichwelt“: vier weitere Serien
  ['erdbeer', '🍓', 'Erdbeerfeld', 'Erdbeer', 4, 1.2],
  ['sonne', '🌻', 'Sonnenblumenfeld', 'Sonnenblumen', 8, 1.4],
  ['dschungel', '🌴', 'Dschungel', 'Dschungel', 15, 1.85],
  ['schnee', '❄️', 'Schneekristall', 'Schneekristall', 21, 2.15],
  // Inselleben 43 „Werkstatt Blender“: vier weitere Serien
  ['pfirsich', '🍑', 'Pfirsich & Pistazie', 'Pfirsich', 2, 1.05],
  ['boho', '🪶', 'Makramee & Rattan', 'Makramee', 11, 1.65],
  ['zirkus', '🎪', 'Kleiner Zirkus', 'Zirkus', 19, 2.05],
  ['lebkuchen', '🍪', 'Lebkuchenstube', 'Lebkuchen', 25, 2.35],
];
// [Teil, Name, Symbol, Kategorie, Breite, Tiefe, Grundpreis, Level-Zuschlag, Extras] – Zimmer stehen im Kommentar
export const TYPES25 = [
  // Wohnzimmer
  ['sofa', 'Sofa', '🛋️', 'sitzen', 2, 1, 1800, 2, { sit: true }],
  ['sessel', 'Sessel', '💺', 'sitzen', 1, 1, 900, 1, { sit: true }],
  ['couchtisch', 'Couchtisch', '☕', 'tische', 1, 1, 450, 0],
  ['sideboard', 'Sideboard', '🗄️', 'betten', 2, 1, 1300, 1],
  ['stehlampe', 'Stehlampe', '💡', 'licht', 1, 1, 600, 0, { glow: true }],
  ['teppich', 'Teppich', '🟫', 'teppiche', 2, 2, 700, 0, { rug: true }],
  // Ess- und Arbeitszimmer
  ['esstisch', 'Esstisch', '🍽️', 'tische', 2, 1, 900, 1],
  ['stuhl', 'Stuhl', '🪑', 'sitzen', 1, 1, 260, 0, { sit: true }],
  ['hocker', 'Hocker', '🪑', 'sitzen', 1, 1, 300, 0, { sit: true }],
  ['schreibtisch', 'Schreibtisch', '✏️', 'tische', 2, 1, 1100, 1],
  ['regal', 'Bücherregal', '📚', 'betten', 1, 1, 850, 1],
  ['tischlampe', 'Tischlampe', '🪔', 'licht', 1, 1, 320, 0, { glow: true }],
  // Schlafzimmer
  ['bett', 'Bett', '🛏️', 'betten', 2, 2, 2400, 2, { bed: true }],
  ['nachttisch', 'Nachttisch', '🕯️', 'tische', 1, 1, 380, 0],
  ['schrank', 'Kleiderschrank', '🚪', 'betten', 1, 1, 1600, 2],
  ['kommode', 'Kommode', '🗄️', 'betten', 1, 1, 900, 1],
  ['wandlampe', 'Wandleuchte', '🕯️', 'licht', 1, 1, 400, 0, { wall: true, glow: true }],
  // Küche
  ['kueche', 'Küchenzeile', '🍳', 'kueche', 2, 1, 2200, 2],
  ['herd', 'Herd', '🔥', 'kueche', 1, 1, 1500, 1, { glow: true, cook: true }],
  ['kuehlschrank', 'Kühlschrank', '🧊', 'kueche', 1, 1, 1300, 1],
  // Bad
  ['wanne', 'Badewanne', '🛁', 'bad', 2, 1, 2200, 2, { bath: true }],
  ['waschtisch', 'Waschtisch', '🚰', 'bad', 1, 1, 1000, 1],
  ['toilette', 'Toilette', '🚽', 'bad', 1, 1, 800, 0, { sit: true }],
  // Flur
  ['spiegel', 'Spiegel', '🪞', 'wand', 1, 1, 500, 0, { wall: true }],
  ['garderobe', 'Garderobe', '🧥', 'deko', 1, 1, 700, 0],
  // Inselleben 29 „Bunte Vielfalt“: sechs weitere Möbelarten für jede Serie
  ['bank', 'Sitzbank', '🪑', 'sitzen', 2, 1, 1100, 1, { sit: true }],
  ['vitrine', 'Vitrine', '🏺', 'betten', 1, 1, 1400, 1],
  ['einzelbett', 'Einzelbett', '🛏️', 'betten', 1, 2, 1500, 1, { bed: true }],
  ['wanduhr', 'Wanduhr', '🕰️', 'wand', 1, 1, 450, 0, { wall: true }],
  ['pflanze', 'Zimmerpflanze', '🪴', 'pflanzen', 1, 1, 350, 0],
  ['bild', 'Wandbild', '🖼️', 'wand', 1, 1, 380, 0, { wall: true }],
  // Inselleben 31 „Teppichwelt“: drei weitere Teppiche (jede Serie hat nun vier) und neun Möbelarten
  ['laeufer', 'Läufer', '🧶', 'teppiche', 1, 2, 380, 0, { rug: true }],
  ['vorleger', 'Vorleger', '⭕', 'teppiche', 1, 1, 220, 0, { rug: true }],
  ['wohnteppich', 'Wohnteppich', '🟪', 'teppiche', 3, 2, 1300, 1, { rug: true }],
  ['beistelltisch', 'Beistelltisch', '🫖', 'tische', 1, 1, 340, 0],
  ['sitzsack', 'Sitzsack', '🫘', 'sitzen', 1, 1, 420, 0, { sit: true }],
  ['truhe', 'Truhe', '🧰', 'betten', 1, 1, 650, 0],
  ['etagenbett', 'Etagenbett', '🛏️', 'betten', 1, 2, 2100, 2, { bed: true }],
  ['wandregal', 'Wandregal', '📖', 'wand', 1, 1, 420, 0, { wall: true }],
  ['paravent', 'Paravent', '🪭', 'deko', 1, 1, 620, 1],
  ['kamin', 'Kamin', '🔥', 'licht', 1, 1, 1900, 2, { glow: true }],
  ['tvschrank', 'Fernsehschrank', '📺', 'deko', 2, 1, 1700, 1, { glow: true }],
  ['schuhregal', 'Schuhregal', '👟', 'betten', 1, 1, 480, 0],
  // Inselleben 32 „Lebendiges Zuhause“: Deckenlampe (ceil: hängt frei im Raum über allem, liegt wie ein Teppich in der Teppich-Ebene) und Vorhang
  ['deckenlampe', 'Deckenlampe', '💡', 'licht', 1, 1, 900, 1, { rug: true, ceil: true, glow: true }],
  ['vorhang', 'Vorhang', '🪟', 'wand', 1, 1, 520, 0, { wall: true }],
];
export const FURN25 = {};
for (const [set, , , pre, lvl, f] of SERIES25) for (const [t, n, icon, cat, w, d, buy, dl, x = {}] of TYPES25) {
  FURN25[`${set}_${t}`] = { name: `${pre}-${n}`, icon, buy: Math.round(buy * f / 10) * 10, lvl: lvl + dl, cat, w, d, solid: !(x.rug || x.wall), set, ...x };
}

// 100 Deko-Sachen: [Schlüssel, Name, Symbol, Kategorie, Preis, Level, Extras]
export const DEKO25 = [
  // Vasen
  ['bauchvase', 'Bauchige Vase', '🏺', 'pflanzen', 240, 1], ['flaschenvase', 'Flaschenvase', '🌷', 'pflanzen', 220, 1],
  ['kugelvase', 'Kugelvase mit Schleierkraut', '🤍', 'pflanzen', 260, 2], ['henkelvase', 'Henkelvase', '🏺', 'deko', 420, 4],
  ['krugvase', 'Krug mit Wiesenblumen', '💐', 'pflanzen', 280, 2], ['zwillingsvase', 'Zwillingsvasen', '🌼', 'pflanzen', 300, 3],
  ['riffelvase', 'Riffelvase mit Eukalyptus', '🌿', 'pflanzen', 320, 3], ['kuerbisvase', 'Kürbisvase mit Trockengras', '🎃', 'pflanzen', 340, 5],
  ['tulpenglas', 'Glasvase mit Tulpen', '🌷', 'pflanzen', 260, 1], ['ringvase', 'Ringvase', '⭕', 'pflanzen', 360, 6],
  // Kerzen & Lichter
  ['kerzentrio', 'Kerzen-Trio', '🕯️', 'licht', 180, 1, { glow: true }], ['kandelaber', 'Kandelaber', '🕯️', 'licht', 420, 3, { glow: true }],
  ['kerzenschale', 'Kerzenschale mit Kieseln', '🪨', 'licht', 220, 1, { glow: true }], ['tischlaterne', 'Tischlaterne', '🏮', 'licht', 300, 2, { glow: true }],
  ['teelichtstern', 'Teelicht-Stern', '⭐', 'licht', 200, 2, { glow: true }], ['teelichtglaeser', 'Teelichtgläser', '🕯️', 'licht', 160, 1, { glow: true }],
  ['kammerleuchter', 'Kammerleuchter', '🕯️', 'licht', 260, 4, { glow: true }], ['lichterglas', 'Lichterglas', '✨', 'licht', 240, 3, { glow: true }],
  ['salzlampe', 'Salzkristall-Lampe', '🔶', 'licht', 380, 5, { glow: true }], ['pilzlicht', 'Pilz-Nachtlicht', '🍄', 'licht', 280, 2, { glow: true }],
  // Figuren
  ['katzenfigur', 'Porzellan-Katze', '🐱', 'deko', 260, 1], ['porzellanhase', 'Porzellan-Hase', '🐰', 'deko', 260, 1],
  ['eulenfigur', 'Holz-Eule', '🦉', 'deko', 240, 2], ['elefantfigur', 'Glücks-Elefant', '🐘', 'deko', 320, 3],
  ['pinguinfigur', 'Pinguin-Figur', '🐧', 'deko', 240, 2], ['igelfigur', 'Igel-Figur', '🦔', 'deko', 220, 1],
  ['schwanfigur', 'Porzellan-Schwan', '🦢', 'deko', 360, 4], ['holzpferdchen', 'Holzpferdchen', '🐴', 'deko', 280, 3],
  ['fuchsfigur', 'Fuchs-Figur', '🦊', 'deko', 260, 2], ['walfigur', 'Wal-Figur', '🐳', 'deko', 300, 3],
  // Lesen & Schreiben
  ['buecherturm', 'Bücherturm', '📚', 'deko', 160, 1], ['buchstuetzen', 'Buchstützen mit Büchern', '📖', 'deko', 300, 2],
  ['tintenfass', 'Tintenfass mit Feder', '🪶', 'deko', 220, 2], ['tischsanduhr', 'Sanduhr', '⏳', 'deko', 260, 3],
  ['tischglobus', 'Tischglobus', '🌍', 'deko', 420, 4], ['stiftebecher', 'Stiftebecher', '✏️', 'deko', 120, 1],
  ['glockenwecker', 'Glockenwecker', '⏰', 'deko', 180, 1], ['kaminuhr', 'Kaminuhr', '🕰️', 'deko', 480, 5],
  ['fotorahmenpaar', 'Doppel-Fotorahmen', '🖼️', 'deko', 200, 1], ['karussellspieluhr', 'Karussell-Spieluhr', '🎠', 'deko', 520, 6],
  // Dosen, Gläser & Schalen
  ['keksdose', 'Keksdose', '🍪', 'deko', 180, 1], ['apothekerglas', 'Apothekerglas', '🫙', 'deko', 200, 2],
  ['teedosen', 'Teedosen', '🍵', 'deko', 220, 2], ['obstetagere', 'Obst-Etagere', '🍎', 'deko', 240, 1],
  ['muschelschale', 'Muschelschale', '🐚', 'deko', 260, 3], ['schmuckbaum', 'Schmuckbaum', '💍', 'deko', 380, 4],
  ['windmuehlchen', 'Mini-Windmühle', '🌬️', 'deko', 320, 3], ['segelschiffmodell', 'Segelschiff-Modell', '⛵', 'deko', 460, 5],
  ['glasgarten', 'Glasgarten', '🌱', 'pflanzen', 340, 4], ['kristallschale', 'Kristallschale', '💎', 'deko', 400, 6],
  // Kleine Pflanzen
  ['hasenohrkaktus', 'Hasenohr-Kaktus', '🌵', 'pflanzen', 220, 1], ['callatopf', 'Calla im Topf', '🤍', 'pflanzen', 340, 3],
  ['mooskugeln', 'Mooskugel-Schale', '🟢', 'pflanzen', 260, 2], ['efeutopf', 'Efeu-Topf', '🍃', 'pflanzen', 200, 1],
  ['bubikopf', 'Bubikopf', '🌿', 'pflanzen', 180, 1], ['grasschale', 'Ziergras-Schale', '🌾', 'pflanzen', 220, 2],
  ['minipalme', 'Mini-Palme', '🌴', 'pflanzen', 280, 3], ['luftpflanze', 'Luftpflanze im Glas', '🫧', 'pflanzen', 240, 4],
  ['erdbeertopf', 'Erdbeer-Topf', '🍓', 'pflanzen', 260, 2], ['geranientopf', 'Geranientopf', '🌺', 'pflanzen', 200, 1],
  // Küche & Tisch
  ['kaffeeservice', 'Kaffeeservice', '☕', 'deko', 420, 3], ['tortenglocke', 'Torte unter der Glocke', '🎂', 'deko', 380, 3],
  ['brotkorb', 'Brotkorb', '🥖', 'deko', 180, 1], ['gewuerzstaender', 'Gewürzständer', '🧂', 'deko', 220, 2],
  ['vorratsglaeser', 'Vorratsgläser', '🫙', 'deko', 240, 2], ['kaffeemuehle', 'Kaffeemühle', '☕', 'deko', 300, 4],
  ['kuechenwaage', 'Küchenwaage', '⚖️', 'deko', 260, 3], ['honigtopf', 'Honigtopf', '🍯', 'deko', 160, 1],
  ['limonadenkrug', 'Zitronenwasser-Krug', '🍋', 'deko', 220, 2], ['kochbuch', 'Kochbuch auf dem Ständer', '📕', 'deko', 200, 2],
  // An der Wand
  ['bild_berge', 'Bild: Berge im Abendrot', '🏔️', 'wand', 380, 2, { wall: true }], ['bild_meer', 'Bild: Segelboot', '⛵', 'wand', 380, 2, { wall: true }],
  ['bild_strauss', 'Bild: Blumenstrauß', '💐', 'wand', 380, 3, { wall: true }], ['bild_katze', 'Bild: Schlafende Katze', '🐈', 'wand', 420, 4, { wall: true }],
  ['bild_kleckse', 'Bild: Farbkleckse', '🎨', 'wand', 340, 1, { wall: true }], ['bahnhofsuhr', 'Bahnhofsuhr', '🕐', 'wand', 520, 5, { wall: true }],
  ['pendeluhr', 'Pendeluhr', '🕰️', 'wand', 680, 6, { wall: true }], ['wandteller', 'Wandteller', '🍽️', 'wand', 260, 2, { wall: true }],
  ['wimpelkette', 'Wimpelkette', '🚩', 'wand', 180, 1, { wall: true }], ['pompongirlande', 'Pompon-Girlande', '🎀', 'wand', 200, 1, { wall: true }],
  ['sonnenfaenger', 'Sonnenfänger', '🌈', 'wand', 280, 3, { wall: true }], ['wandbehang', 'Wandbehang', '🧶', 'wand', 340, 3, { wall: true }],
  ['schluesselbrett', 'Schlüsselbrett', '🔑', 'wand', 160, 1, { wall: true }], ['hutablage', 'Hutablage', '👒', 'wand', 300, 4, { wall: true }],
  ['wandbord', 'Wandbord mit Gläsern', '🫙', 'wand', 260, 2, { wall: true }], ['weidenherz', 'Weidenherz', '💗', 'wand', 220, 1, { wall: true }],
  ['ovalspiegel', 'Ovaler Spiegel', '🪞', 'wand', 460, 4, { wall: true }], ['wandkerzen', 'Wandkerzenhalter', '🕯️', 'wand', 360, 5, { wall: true, glow: true }],
  ['kugellichter', 'Kugel-Lichterkette', '💡', 'wand', 300, 2, { wall: true, glow: true }], ['blumenpresse', 'Gepresste Blumen', '🌼', 'wand', 280, 3, { wall: true }],
  // Am Boden
  ['zweigvase', 'Bodenvase mit Zweigen', '🌿', 'pflanzen', 420, 3], ['deckenkorb', 'Korb mit Kuscheldecke', '🧺', 'deko', 340, 2],
  ['deckenleiter', 'Deckenleiter', '🪜', 'deko', 380, 3], ['schirmstaender', 'Schirmständer', '☂️', 'deko', 260, 2],
  ['zeitungskorb', 'Zeitungskorb', '📰', 'deko', 220, 1], ['kissenstapel', 'Kissenstapel', '🛏️', 'deko', 300, 2],
  ['kaufladen', 'Kaufladen', '🏪', 'deko', 900, 6], ['riesenhase', 'Riesen-Kuschelhase', '🐰', 'deko', 760, 5],
  ['bodenlaterne', 'Große Bodenlaterne', '🏮', 'licht', 480, 4, { glow: true }], ['katzenhoehle', 'Katzenhöhle', '🐈', 'deko', 360, 3],
];
for (const [id, name, icon, cat, buy, lvl, x = {}] of DEKO25) FURN25[id] = { name, icon, buy, lvl, cat, w: 1, d: 1, solid: !x.wall, ...x };
