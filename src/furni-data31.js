// Inselleben 31 „Teppichwelt“: Teppiche für die älteren Serien (jeder Stil hat nun mindestens zwei), 50 Einzelstücke, die im
// Katalog noch fehlten (Haushalt, Hobbykeller, Musik, Haustiere, Kinderzimmer, Feste), und 18 Deko-Sachen für draußen.
// Reine Daten; Modelle: src/models-31.js. Die Serien-Möbel (Läufer, Vorleger, Wohnteppich, …) stehen in furni-data25.js.
// Neue Schlüssel nur anhängen – nichts Bestehendes überschreiben (siehe test/teppiche.test.mjs).

// [Serie, Schlüssel, Name, Symbol, Preis, Level, Breite, Tiefe, Extras]
export const RUGS31 = [
  ['pfingstrose', 'pfingstrosenlaeufer', 'Pfingstrosen-Läufer', '🩷', 520, 1, 1, 2],
  ['landhaus', 'landhauslaeufer', 'Landhaus-Läufer', '🟫', 380, 1, 1, 2],
  ['strand', 'bastlaeufer', 'Bast-Läufer mit Seestern', '🏖️', 360, 1, 1, 2],
  ['pilz', 'fliegenpilzmatte', 'Fliegenpilz-Matte', '🍄', 300, 1, 1, 1],
  ['retro', 'schallplattenteppich', 'Schallplatten-Teppich', '💿', 800, 2, 2, 2],
  ['sterne', 'planetenmatte', 'Planeten-Matte', '🪐', 420, 2, 1, 1],
  ['kinder', 'strassenteppich', 'Straßen-Spielteppich', '🚗', 1100, 2, 3, 2],
  ['musik', 'klavierlaeufer', 'Klaviertasten-Läufer', '🎹', 520, 2, 1, 2],
  ['musik', 'notenteppich', 'Noten-Teppich', '🎵', 760, 2, 2, 2],
  ['atelier', 'klecksteppich', 'Farbklecks-Teppich', '🎨', 700, 2, 2, 2],
  ['atelier', 'palettenmatte', 'Paletten-Matte', '🖌️', 320, 1, 1, 1],
  ['bad', 'wellenbadeteppich', 'Wellen-Badeteppich', '🌊', 480, 2, 2, 1],
  ['winter', 'schneeflockenteppich', 'Schneeflocken-Teppich', '❄️', 820, 2, 2, 2],
  ['cafe', 'kaffeebohnenteppich', 'Kaffeebohnen-Teppich', '☕', 760, 2, 2, 2],
  ['cafe', 'brezelmatte', 'Brezel-Fußmatte', '🥨', 300, 1, 1, 1],
  ['garten', 'rasenteppich', 'Rasenteppich', '🌱', 600, 1, 2, 2],
  ['garten', 'trittsteinlaeufer', 'Trittstein-Läufer', '🪨', 420, 1, 1, 2],
  ['herzchen', 'herzlaeufer', 'Herzchen-Läufer', '💗', 460, 1, 1, 2],
  ['wintergarten', 'palmblattlaeufer', 'Palmblatt-Läufer', '🌿', 520, 1, 1, 2],
  ['nord', 'nord_laeufer', 'Nordlicht-Läufer', '⬜', 300, 2, 1, 2],
  ['samt', 'samt_laeufer', 'Roter Samtläufer', '🟥', 700, 4, 1, 2],
  ['sakura', 'sakura_laeufer', 'Kirschblüten-Läufer', '🌸', 800, 5, 1, 2, { rare: 'm21', excl: 1 }], // wie die übrige Serie: nur im Möbelhaus
  ['stern', 'stern_laeufer', 'Sternenglanz-Läufer', '🌌', 4200, 23, 1, 2, { rare: 'm21', excl: 1 }],
];
// [Schlüssel, Name, Symbol, Preis, Level, Kategorie, Breite, Tiefe, Extras]
export const MORE31 = [
  // Haushalt
  ['staubsauger', 'Staubsauger', '🧹', 520, 2, 'deko'], ['buegelbrett', 'Bügelbrett', '👕', 420, 2, 'deko'],
  ['waeschestaender', 'Wäscheständer', '🧦', 380, 1, 'bad'], ['naehtisch', 'Omas Tret-Nähmaschine', '🧵', 1200, 4, 'tische'],
  ['naehkorb', 'Nähkorb', '🧺', 240, 1, 'deko'], ['mikrowelle', 'Mikrowelle', '📦', 780, 3, 'kueche'],
  ['toaster', 'Toaster', '🍞', 320, 1, 'kueche'], ['heizkoerper', 'Heizkörper', '♨️', 450, 1, 'deko'],
  ['waehltelefon', 'Wählscheiben-Telefon', '☎️', 300, 1, 'deko'], ['computer', 'Computer', '🖥️', 1800, 5, 'deko', 1, 1, { glow: true }],
  ['kleiderstaender', 'Kleiderständer', '👗', 650, 2, 'deko'], ['tresor', 'Tresor', '🔐', 2400, 8, 'deko'],
  ['wasserspender', 'Wasserspender', '🚰', 900, 4, 'kueche'],
  // Hobbykeller
  ['billardtisch', 'Billardtisch', '🎱', 3200, 8, 'tische', 2, 1], ['tischkicker', 'Tischkicker', '⚽', 2400, 6, 'tische', 2, 1],
  ['dartscheibe', 'Dartscheibe', '🎯', 480, 3, 'wand', 1, 1, { wall: true }], ['discokugel', 'Discokugel', '🪩', 1500, 7, 'licht', 1, 1, { glow: true }],
  ['flaschenregal', 'Flaschenregal', '🍾', 900, 5, 'kueche'], ['hantelbank', 'Hantelbank', '🏋️', 1400, 5, 'deko', 1, 2],
  ['laufband', 'Laufband', '🏃', 1900, 6, 'deko', 1, 2], ['yogamatte', 'Yogamatte', '🧘', 260, 1, 'teppiche', 1, 2, { rug: true }],
  ['werkbank', 'Werkbank', '🔨', 1500, 4, 'tische', 2, 1], ['mikroskop', 'Mikroskop', '🔬', 800, 5, 'deko'],
  ['boxsack', 'Boxsack', '🥊', 900, 4, 'deko'], ['tischtennisplatte', 'Tischtennisplatte', '🏓', 2200, 6, 'tische', 2, 1],
  ['spielautomat', 'Spielautomat', '🕹️', 2600, 9, 'deko', 1, 1, { glow: true }], ['schachtisch', 'Schachtisch', '♟️', 1100, 5, 'tische'],
  ['wandskateboard', 'Skateboard an der Wand', '🛹', 380, 3, 'wand', 1, 1, { wall: true }], ['stativkamera', 'Kamera auf Stativ', '📷', 950, 5, 'deko'],
  ['kinoleinwand', 'Kino-Leinwand', '📽️', 1300, 7, 'wand', 1, 1, { wall: true, glow: true }], ['mikrofonstaender', 'Mikrofonständer', '🎤', 420, 3, 'deko'],
  // Musikzimmer
  ['keyboard', 'Keyboard', '🎹', 1300, 5, 'deko', 1, 1, { set: 'musik' }], ['bongos', 'Bongo-Trommeln', '🪘', 520, 3, 'deko', 1, 1, { set: 'musik' }],
  ['trompete', 'Trompete auf Ständer', '🎺', 800, 5, 'deko', 1, 1, { set: 'musik' }], ['notenstaender', 'Notenständer', '🎼', 300, 2, 'deko', 1, 1, { set: 'musik' }],
  ['wandukulele', 'Ukulele an der Wand', '🪕', 450, 3, 'wand', 1, 1, { wall: true, set: 'musik' }],
  // Haustiere
  ['hundekorb', 'Hundekörbchen', '🐶', 480, 2, 'deko'], ['vogelkaefig', 'Vogelkäfig', '🐦', 900, 3, 'deko'],
  ['hamsterkaefig', 'Hamsterkäfig', '🐹', 650, 2, 'deko'], ['futternaepfe', 'Futternäpfe', '🥣', 160, 1, 'deko', 1, 1, { solid: false }],
  // Kinderzimmer
  ['wiege', 'Wiege', '👶', 900, 2, 'betten', 1, 1, { set: 'kinder' }], ['kinderbettchen', 'Kinderbettchen', '🧸', 1100, 2, 'betten', 1, 2, { set: 'kinder' }],
  ['hochstuhl', 'Hochstuhl', '🍼', 420, 2, 'sitzen', 1, 1, { sit: true, set: 'kinder' }], ['wickelkommode', 'Wickelkommode', '🧷', 950, 3, 'betten', 1, 1, { set: 'kinder' }],
  ['laufstall', 'Laufstall', '🪀', 700, 2, 'deko', 1, 1, { set: 'kinder' }], ['spieltipi', 'Spiel-Tipi', '⛺', 850, 3, 'deko', 1, 1, { set: 'kinder' }],
  ['autorennbahn', 'Autorennbahn', '🏎️', 1200, 5, 'deko', 2, 1, { set: 'kinder' }],
  // Feste
  ['popcornmaschine', 'Popcornmaschine', '🍿', 1600, 6, 'kueche', 1, 1, { glow: true }], ['softeismaschine', 'Softeismaschine', '🍦', 1800, 7, 'kueche'],
  ['karaokeanlage', 'Karaoke-Anlage', '🎶', 2200, 8, 'deko', 1, 1, { glow: true }],
];
export const FURN31 = {};
for (const [set, id, name, icon, buy, lvl, w, d, x = {}] of RUGS31) FURN31[id] = { name, icon, buy, lvl, cat: 'teppiche', w, d, solid: false, rug: true, set, ...x };
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of MORE31) FURN31[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, ...x };

// Deko für draußen – gibt es im Laden unter „Deko“
export const PLACE31 = {
  blumenkasten:    { name: 'Blumenkasten',     icon: '🌺', buy: 380,  lvl: 1, kind: 'deco', solid: 1 },
  schlauchwagen:   { name: 'Schlauchwagen',    icon: '💦', buy: 600,  lvl: 1, kind: 'deco', solid: 1 },
  parkeimer:       { name: 'Park-Mülleimer',   icon: '🗑️', buy: 450,  lvl: 1, kind: 'deco', solid: 1 },
  hydrant:         { name: 'Hydrant',          icon: '🧯', buy: 700,  lvl: 2, kind: 'deco', solid: 1 },
  waescheleine:    { name: 'Wäscheleine',      icon: '👚', buy: 750,  lvl: 2, kind: 'deco', solid: 1 },
  fahnenmast:      { name: 'Fahnenmast',       icon: '🚩', buy: 900,  lvl: 2, kind: 'deco', solid: 1 },
  fahrradstaender: { name: 'Fahrradständer',   icon: '🚲', buy: 1000, lvl: 3, kind: 'deco', solid: 1 },
  wetterhahn:      { name: 'Wetterhahn',       icon: '🐓', buy: 1100, lvl: 3, kind: 'deco', solid: 1 },
  flohmarkttisch:  { name: 'Flohmarkt-Tisch',  icon: '🏷️', buy: 1200, lvl: 3, kind: 'deco', solid: 1 },
  kaninchenstall:  { name: 'Kaninchenstall',   icon: '🐰', buy: 1400, lvl: 4, kind: 'deco', solid: 1 },
  fussballtor:     { name: 'Fußballtor',       icon: '⚽', buy: 1500, lvl: 4, kind: 'deco', solid: 1 },
  basketballkorb:  { name: 'Basketballkorb',   icon: '🏀', buy: 1700, lvl: 4, kind: 'deco', solid: 1 },
  kletterwand:     { name: 'Kletterwand',      icon: '🧗', buy: 2000, lvl: 5, kind: 'deco', solid: 1 },
  klettergeruest:  { name: 'Klettergerüst',    icon: '🤸', buy: 2400, lvl: 5, kind: 'deco', solid: 1 },
  bushaeuschen:    { name: 'Bushäuschen',      icon: '🚏', buy: 2800, lvl: 6, kind: 'deco', solid: 1 },
  rikscha:         { name: 'Rikscha',          icon: '🛺', buy: 3200, lvl: 6, kind: 'deco', solid: 1 },
  whirlpool:       { name: 'Whirlpool',        icon: '🛁', buy: 3800, lvl: 7, kind: 'deco', solid: 1 },
  fasssauna:       { name: 'Fass-Sauna',       icon: '🧖', buy: 4500, lvl: 8, kind: 'deco', solid: 1 },
};
