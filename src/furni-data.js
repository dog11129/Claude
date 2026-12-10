// Möbel-, Tapeten- und Bodenkatalog als reine Daten (ohne three.js, damit die Spiellogik in Node-Tests läuft).
// cat: sitzen | tische | betten | licht | deko | pflanzen | teppiche | kueche | bad | wand
import { FURN2, RARE10 } from './furni-data2.js';
import { FURN25 } from './furni-data25.js';
import { FURN31 } from './furni-data31.js';
import { FURN34 } from './furni-data34.js';
import { FURN35 } from './furni-data35.js';
import { FURN36 } from './furni-data36.js';
import { FURN39 } from './furni-data39.js';
import { FURN41 } from './furni-data41.js';
import { FURN43 } from './data43.js';
import { FURN_TOP, FURN_SMALL, FURN_CUT } from './furni-tops.js';
export const FURNITURE = {
  stuhl:          { name: 'Holzstuhl',       icon: '🪑', buy: 140,  lvl: 1, cat: 'sitzen',   w: 1, d: 1, solid: true, sit: true, craft: { holz: 6 } },
  hocker:         { name: 'Pilzhocker',      icon: '🍄', buy: 80,   lvl: 1, cat: 'sitzen',   w: 1, d: 1, solid: true, sit: true, craft: { holz: 3 } },
  sessel:         { name: 'Sessel',          icon: '💺', buy: 480,  lvl: 2, cat: 'sitzen',   w: 1, d: 1, solid: true, sit: true },
  sofa:           { name: 'Sofa',            icon: '🛋️', buy: 1100, lvl: 3, cat: 'sitzen',   w: 2, d: 1, solid: true, sit: true },
  esstisch:       { name: 'Esstisch',        icon: '🍽️', buy: 520,  lvl: 2, cat: 'tische',   w: 2, d: 1, solid: true, craft: { holz: 16 } },
  rundtisch:      { name: 'Teetisch',        icon: '🫖', buy: 260,  lvl: 1, cat: 'tische',   w: 1, d: 1, solid: true, craft: { holz: 8 } },
  couchtisch:     { name: 'Couchtisch',      icon: '☕', buy: 300,  lvl: 2, cat: 'tische',   w: 1, d: 1, solid: true, craft: { holz: 10 } },
  schreibtisch:   { name: 'Schreibtisch',    icon: '✏️', buy: 450,  lvl: 3, cat: 'tische',   w: 1, d: 1, solid: true },
  einzelbett:     { name: 'Einzelbett',      icon: '🛏️', buy: 600,  lvl: 1, cat: 'betten',   w: 1, d: 2, solid: true, bed: true, craft: { holz: 14 } },
  bett:           { name: 'Doppelbett',      icon: '🛏️', buy: 1500, lvl: 3, cat: 'betten',   w: 2, d: 2, solid: true, bed: true },
  kommode:        { name: 'Kommode',         icon: '🗄️', buy: 420,  lvl: 2, cat: 'betten',   w: 1, d: 1, solid: true, craft: { holz: 12 } },
  kleiderschrank: { name: 'Kleiderschrank',  icon: '🚪', buy: 900,  lvl: 3, cat: 'betten',   w: 1, d: 1, solid: true },
  stehlampe:      { name: 'Stehlampe',       icon: '💡', buy: 320,  lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true },
  tischlampe:     { name: 'Nachttischlampe', icon: '🪔', buy: 240,  lvl: 2, cat: 'licht',    w: 1, d: 1, solid: true, glow: true },
  kerzen:         { name: 'Kerzen',          icon: '🕯️', buy: 110,  lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true },
  lichterkette:   { name: 'Lichterkette',    icon: '✨', buy: 280,  lvl: 2, cat: 'licht',    w: 2, d: 1, solid: false, wall: true, glow: true },
  kamin:          { name: 'Kamin',           icon: '🔥', buy: 2800, lvl: 6, cat: 'licht',    w: 2, d: 1, solid: true, glow: true, craft: { stein: 30, holz: 6 } },
  herd:           { name: 'Herd',            icon: '🍳', buy: 650,  lvl: 1, cat: 'kueche',   w: 1, d: 1, solid: true },
  kuechenzeile:   { name: 'Küchentheke',     icon: '🔪', buy: 320,  lvl: 1, cat: 'kueche',   w: 1, d: 1, solid: true, craft: { holz: 8, stein: 6 } },
  kuehlschrank:   { name: 'Kühlschrank',     icon: '🧊', buy: 950,  lvl: 3, cat: 'kueche',   w: 1, d: 1, solid: true },
  teppich_rund:   { name: 'Runder Teppich',  icon: '⭕', buy: 260,  lvl: 1, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true },
  teppich:        { name: 'Streifenteppich', icon: '🟫', buy: 340,  lvl: 2, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true },
  herzteppich:    { name: 'Herzteppich',     icon: '💗', buy: 180,  lvl: 2, cat: 'teppiche', w: 1, d: 1, solid: false, rug: true },
  topfpflanze:    { name: 'Topfpflanze',     icon: '🪴', buy: 120,  lvl: 1, cat: 'pflanzen', w: 1, d: 1, solid: true },
  kaktus:         { name: 'Kaktus',          icon: '🌵', buy: 90,   lvl: 1, cat: 'pflanzen', w: 1, d: 1, solid: true },
  blumenvase:     { name: 'Tulpenvase',      icon: '🌷', buy: 180,  lvl: 2, cat: 'pflanzen', w: 1, d: 1, solid: true },
  monstera:       { name: 'Monstera',        icon: '🌿', buy: 420,  lvl: 3, cat: 'pflanzen', w: 1, d: 1, solid: true },
  teddy:          { name: 'Teddybär',        icon: '🧸', buy: 220,  lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true },
  katzenbett:     { name: 'Katzenkörbchen',  icon: '🐈', buy: 380,  lvl: 2, cat: 'deko',     w: 1, d: 1, solid: true },
  buecherregal:   { name: 'Bücherregal',     icon: '📚', buy: 560,  lvl: 2, cat: 'deko',     w: 1, d: 1, solid: true, craft: { holz: 14 } },
  plattenspieler: { name: 'Plattenspieler',  icon: '🎶', buy: 750,  lvl: 4, cat: 'deko',     w: 1, d: 1, solid: true },
  aquarium:       { name: 'Aquarium',        icon: '🐠', buy: 1600, lvl: 5, cat: 'deko',     w: 1, d: 1, solid: true, glow: true },
  klavier:        { name: 'Klavier',         icon: '🎹', buy: 4000, lvl: 8, cat: 'deko',     w: 2, d: 1, solid: true },
  bild:           { name: 'Gemälde',         icon: '🖼️', buy: 300,  lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true },
  wandregal:      { name: 'Wandregal',       icon: '🪵', buy: 150,  lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true, craft: { holz: 4 } },
  wanduhr:        { name: 'Wanduhr',         icon: '🕰️', buy: 380,  lvl: 2, cat: 'wand',     w: 1, d: 1, solid: false, wall: true },
  kiste:          { name: 'Lagerkiste',      icon: '🧰', buy: 600,  lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true, store: true, craft: { holz: 10, eisen: 1 } },
  grosskiste:     { name: 'Große Vorratstruhe', icon: '🧰', buy: 8500, lvl: 8, cat: 'deko',   w: 2, d: 1, solid: true, store: true, craft: { holz: 60, eisen: 8 } }, // 250 Sorten statt 40
  // Neue eigene Möbel
  kristalllampe:  { name: 'Kristalllampe',   icon: '🔮', buy: 0,    lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true, craft: { amethyst: 2, kristall: 1, eisen: 1 } },
  pilzlampe:      { name: 'Pilzlampe',       icon: '🍄', buy: 0,    lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true, craft: { fliegenpilz: 2, holz: 3 } },
  edelsteinvitrine: { name: 'Edelsteinvitrine', icon: '💎', buy: 0, lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true, glow: true, craft: { rubin: 1, saphir: 1, amethyst: 1, holz: 8 } },
  zapfenkranz:    { name: 'Zapfenkranz',     icon: '🌰', buy: 0,    lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true, craft: { kiefernzapfen: 6, ast: 2 } },
  honigregal:     { name: 'Honigregal',      icon: '🍯', buy: 0,    lvl: 1, cat: 'kueche',   w: 1, d: 1, solid: true, craft: { honig: 3, holz: 6 } },
  baumstumpftisch:{ name: 'Baumstumpf-Tisch', icon: '🪵', buy: 0,   lvl: 1, cat: 'tische',   w: 1, d: 1, solid: true, craft: { holz: 8, harz: 1 } },
  teeservice:     { name: 'Teetablett',      icon: '🫖', buy: 340,  lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true, craft: { holz: 4, lehm: 3 } },
  forschertisch:  { name: 'Forschertisch',   icon: '🔬', buy: 980,  lvl: 3, cat: 'tische',   w: 1, d: 1, solid: true, craft: { holz: 8, eisen: 3 } },
  muschellampe:   { name: 'Muschellampe',    icon: '🐚', buy: 460,  lvl: 2, cat: 'licht',    w: 1, d: 1, solid: true, glow: true },
  badezuber:      { name: 'Badezuber',       icon: '🛁', buy: 720,  lvl: 2, cat: 'deko',     w: 1, d: 1, solid: true, craft: { holz: 14, eisen: 1 } },
  wolkensofa:     { name: 'Wolkensofa',      icon: '☁️', buy: 1800, lvl: 4, cat: 'sitzen',   w: 2, d: 1, solid: true, sit: true },
  // Selten: Belohnung für Wochenziele (rare: 'week') und vom Nachtmarkt (rare: 'night') – nicht im Laden
  sternglobus:    { name: 'Sternenglobus',   icon: '🌐', buy: 0, lvl: 1, cat: 'licht',  w: 1, d: 1, solid: true, glow: true, rare: 'week' },
  mondsessel:     { name: 'Mondsessel',      icon: '🌙', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'week' },
  regenbogenregal:{ name: 'Regenbogenregal', icon: '🌈', buy: 0, lvl: 1, cat: 'deko',   w: 1, d: 1, solid: true, rare: 'week' },
  leuchtturmmodell:{ name: 'Leuchtturm-Modell', icon: '🗼', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'week' },
  lumilaterne:    { name: 'Glühwürmchen-Laterne', icon: '🏮', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'night' },
  sternkarte:     { name: 'Sternkarte',      icon: '🗺️', buy: 0, lvl: 1, cat: 'wand',   w: 1, d: 1, solid: false, wall: true, rare: 'night' },
  windspiel:      { name: 'Muschel-Windspiel', icon: '🎐', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'night' },
  spieluhr:       { name: 'Spieluhr',        icon: '🎠', buy: 0, lvl: 1, cat: 'deko',   w: 1, d: 1, solid: true, rare: 'night' },
  schneekugel:    { name: 'Insel-Schneekugel', icon: '🔮', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'night' },
  // Geschenke am Ende der Nachbar-Geschichten (rare: 'tale') und vom Korallenriff
  zimtofen:       { name: 'Miras Zimtofen',   icon: '🔥', buy: 0, lvl: 1, cat: 'kueche', w: 1, d: 1, solid: true, glow: true, rare: 'tale' },
  schnitzbank:    { name: 'Brunos Schnitzbank', icon: '🪚', buy: 0, lvl: 1, cat: 'tische', w: 2, d: 1, solid: true, rare: 'tale' },
  gluecksboje:    { name: 'Pippas Glücksboje', icon: '🛟', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'tale' },
  staffelei:      { name: 'Lios Staffelei',   icon: '🎨', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'tale' },
  teetischchen:   { name: 'Kalles Teetischchen', icon: '🍵', buy: 0, lvl: 1, cat: 'tische', w: 1, d: 1, solid: true, rare: 'tale' },
  sternteleskop:  { name: 'Wandas Teleskop',  icon: '🔭', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'tale' },
  korallenlampe:  { name: 'Korallenlampe',    icon: '🪸', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'reef' },
  // Zeigt ein eigenes Pixel-Muster (🎨 Muster-Editor)
  // Neue Möbel
  spieltisch:     { name: 'Spieltisch',      icon: '🎲', buy: 2400, lvl: 2, cat: 'tische',   w: 1, d: 1, solid: true },
  treppe_hoch:    { name: 'Treppe zum Dachboden', icon: '🪜', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  treppe_runter:  { name: 'Treppe in den Keller', icon: '🪜', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  vorratsregal:   { name: 'Vorratsregal',    icon: '🫙', buy: 1600, lvl: 1, cat: 'kueche', w: 1, d: 1, solid: true },
  inselradio:     { name: 'Inselradio',      icon: '📻', buy: 1800, lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true },
  ohrensessel:    { name: 'Ohrensessel',     icon: '🛋️', buy: 1300, lvl: 2, cat: 'sitzen',   w: 1, d: 1, solid: true, sit: true },
  schaukelstuhl:  { name: 'Schaukelstuhl',   icon: '🪑', buy: 1100, lvl: 2, cat: 'sitzen',   w: 1, d: 1, solid: true, sit: true },
  bodenkissen:    { name: 'Bodenkissen',     icon: '🟣', buy: 300,  lvl: 1, cat: 'sitzen',   w: 1, d: 1, solid: false, sit: true },
  haengesessel:   { name: 'Hängesessel',     icon: '🥚', buy: 1800, lvl: 3, cat: 'sitzen',   w: 1, d: 1, solid: true, sit: true },
  nachttisch:     { name: 'Nachttisch',      icon: '🗄️', buy: 400,  lvl: 1, cat: 'tische',   w: 1, d: 1, solid: true },
  naehmaschine:   { name: 'Nähtisch',        icon: '🧵', buy: 1200, lvl: 2, cat: 'tische',   w: 1, d: 1, solid: true },
  standspiegel:   { name: 'Standspiegel',    icon: '🪞', buy: 900,  lvl: 2, cat: 'deko',     w: 1, d: 1, solid: true },
  puppenhaus:     { name: 'Puppenhaus',      icon: '🏠', buy: 1500, lvl: 2, cat: 'deko',     w: 1, d: 1, solid: true },
  schreibmaschine:{ name: 'Schreibmaschine', icon: '⌨️', buy: 900,  lvl: 2, cat: 'deko',     w: 1, d: 1, solid: true },
  zimmerbrunnen:  { name: 'Zimmerbrunnen',   icon: '⛲', buy: 1400, lvl: 3, cat: 'deko',     w: 1, d: 1, solid: true },
  kachelofen:     { name: 'Kachelofen',      icon: '🔥', buy: 2600, lvl: 3, cat: 'licht',    w: 1, d: 1, solid: true, glow: true },
  bonsai:         { name: 'Bonsai',          icon: '🌳', buy: 1100, lvl: 2, cat: 'pflanzen', w: 1, d: 1, solid: true },
  zimmerpalme:    { name: 'Zimmerpalme',     icon: '🌴', buy: 800,  lvl: 1, cat: 'pflanzen', w: 1, d: 1, solid: true },
  orchideentopf:  { name: 'Orchideentopf',   icon: '🌸', buy: 700,  lvl: 2, cat: 'pflanzen', w: 1, d: 1, solid: true },
  haengepflanze:  { name: 'Hängepflanze',    icon: '🌿', buy: 500,  lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true },
  kuckucksuhr:    { name: 'Kuckucksuhr',     icon: '🕰️', buy: 1600, lvl: 3, cat: 'wand',     w: 1, d: 1, solid: false, wall: true },
  wandteppich:    { name: 'Wandteppich',     icon: '🧶', buy: 900,  lvl: 2, cat: 'wand',     w: 1, d: 1, solid: false, wall: true },
  sternenteppich: { name: 'Sternenteppich',  icon: '⭐', buy: 1200, lvl: 2, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true },
  // Aus dem Schiffswrack
  buddelschiff:   { name: 'Buddelschiff',    icon: '⛵', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'wreck' },
  schiffsglocke:  { name: 'Schiffsglocke',   icon: '🔔', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'wreck' },
  kapitaenstruhe: { name: 'Kapitänstruhe',   icon: '🧳', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'wreck' },
  // Dank der Nachbarn fürs Einrichten
  traumlampe:     { name: 'Traumlampe',      icon: '🌙', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'nroom' },
  kristallleuchte: { name: 'Kristall-Leuchte', icon: '💗', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'depths' },
  musterbild:     { name: 'Musterrahmen',    icon: '🖼️', buy: 400, lvl: 1, cat: 'wand',   w: 1, d: 1, solid: false, wall: true, pattern: true },
};

// [id, Name, Grundfarbe, Muster, Akzentfarbe] – Grundfarbe taugt auch als Farbfeld in der Oberfläche.
// Töpferware aus der Töpferscheibe: 4 Formen × 4 Glasuren
export const POT_FORMS = [['vase', 'Vase', '🏺'], ['schale', 'Schale', '🥣'], ['tasse', 'Tasse', '☕'], ['krug', 'Krug', '🫖']];
export const POT_GLAZES = [['rosa', 'rosa', 0xff9ab8], ['blau', 'blau', 0x6aa8e8], ['gruen', 'grün', 0x7ac88a], ['gelb', 'gelb', 0xf2c84a]];
for (const [f, fn, fi] of POT_FORMS) for (const [g, gn] of POT_GLAZES) FURNITURE[`topf_${f}_${g}`] = { name: `${fn} (${gn})`, icon: fi, buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'pottery' };
// Inselleben 6: Aquarium & Terrarium, Webstuhl und Gewebtes, Jahrmarkt-Preise, Schatz & Honig
Object.assign(FURNITURE, {
  terrarium:      { name: 'Terrarium',       icon: '🦗', buy: 2800, lvl: 2, cat: 'deko', w: 1, d: 1, solid: true, tank: 'bug' },
  webstuhl:       { name: 'Webstuhl',        icon: '🧶', buy: 4500, lvl: 2, cat: 'deko', w: 2, d: 1, solid: true },
  musterteppich:  { name: 'Gewebter Musterteppich', icon: '🧶', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, pattern: true, rare: 'wool' },
  pluesch_baer:   { name: 'Plüschbär',       icon: '🧸', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'fair' },
  pluesch_hase:   { name: 'Plüschhase',      icon: '🐰', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'fair' },
  pluesch_ente:   { name: 'Plüschente',      icon: '🦆', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'fair' },
  pluesch_drache: { name: 'Plüschdrache',    icon: '🐲', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'fair' },
  riesenteddy:    { name: 'Riesenteddy',     icon: '🧸', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'fair' },
  piratentruhe:   { name: 'Piratentruhe',    icon: '🏴‍☠️', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, store: true, rare: 'tmap' },
  honigvitrine:   { name: 'Honigvitrine',    icon: '🍯', buy: 0, lvl: 1, cat: 'kueche', w: 1, d: 1, solid: true, rare: 'bees' },
  bandposter:     { name: 'Bandposter',      icon: '🎸', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'band' },
});
// Inselleben 7: Bambus, Wetter, Feste
Object.assign(FURNITURE, {
  bambuslampe:    { name: 'Bambuslampe',     icon: '🏮', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
  blitzlampe:     { name: 'Blitzlampe',      icon: '⚡', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
  teeschale:      { name: 'Tee-Set',         icon: '🍵', buy: 0, lvl: 1, cat: 'tische', w: 1, d: 1, solid: true, rare: 'bamboo' },
  gymnastikmatte: { name: 'Gymnastikmatte',  icon: '🤸', buy: 0, lvl: 1, cat: 'teppiche', w: 1, d: 2, solid: false, rug: true, rare: 'gym' },
  neujahrsglocke: { name: 'Neujahrsglocke',  icon: '🔔', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'fest' },
  froschkoenig:   { name: 'Froschkönig-Figur', icon: '🐸', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'moor' },
});
export const WOOL_COLORS = [['rot', 'rot', 0xe8505a], ['rosa', 'rosa', 0xff9ab8], ['gelb', 'gelb', 0xf2cf4a], ['orange', 'orange', 0xff9a3a], ['lila', 'lila', 0xa98bff], ['blau', 'blau', 0x5a9ae8], ['weiss', 'weiß', 0xf4f0e6]];
for (const [k, v] of Object.entries(FURN2)) if (!FURNITURE[k]) FURNITURE[k] = v; // 120 weitere Möbel in Serien (furni-data2.js)
for (const [k, v] of Object.entries(RARE10)) if (!FURNITURE[k]) FURNITURE[k] = v; // Herzensbuch & Blumenbinde-Tisch (Inselleben 10)
// Inselleben 8: aus der Traumwelt (gegen Traumsterne bei Mondschaf Luna) und vom Sonnenuntergang auf der Klippenbank
Object.assign(FURNITURE, {
  traumfaenger:   { name: 'Traumfänger',     icon: '🕸️', buy: 0, lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true, rare: 'dream' },
  traummobile:    { name: 'Traum-Mobile',    icon: '✨', buy: 0, lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true, rare: 'dream' },
  wolkenlampe:    { name: 'Wolkenlampe',     icon: '☁️', buy: 0, lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true, rare: 'dream' },
  mondteppich:    { name: 'Mondteppich',     icon: '🌙', buy: 0, lvl: 1, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, rare: 'dream' },
  traumschaf:     { name: 'Kuschelschaf Luna', icon: '🐑', buy: 0, lvl: 1, cat: 'deko',   w: 1, d: 1, solid: true, rare: 'dream' },
  abendrotbild:   { name: 'Abendrot-Bild',   icon: '🌅', buy: 0, lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true, rare: 'sunset' },
  // nur bei den Gebiets-Bewohnern (Eule Oskar, Hummel Hilde, Maulwurf Grubi)
  eulenuhr:       { name: 'Eulen-Wanduhr',   icon: '🦉', buy: 0, lvl: 1, cat: 'wand',     w: 1, d: 1, solid: false, wall: true, rare: 'wald' },
  baumstumpfhocker: { name: 'Baumstumpf-Hocker', icon: '🪵', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'wald' },
  geweihleuchter: { name: 'Geweih-Leuchter', icon: '🦌', buy: 0, lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true, rare: 'wald' },
  pusteblumenlampe: { name: 'Pusteblumen-Lampe', icon: '🌼', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'wiese' },
  kleeteppich:    { name: 'Kleeblatt-Teppich', icon: '🍀', buy: 0, lvl: 1, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, rare: 'wiese' },
  hummelkissen:   { name: 'Hummel-Kissen',   icon: '🐝', buy: 0, lvl: 1, cat: 'deko',     w: 1, d: 1, solid: true, rare: 'wiese' },
  leuchtmoosglas: { name: 'Leuchtmoos-Glas', icon: '💚', buy: 0, lvl: 1, cat: 'licht',    w: 1, d: 1, solid: true, glow: true, rare: 'hoehle' },
  kristallspiegel: { name: 'Kristall-Spiegel', icon: '🪞', buy: 0, lvl: 1, cat: 'wand',   w: 1, d: 1, solid: false, wall: true, rare: 'hoehle' },
  geodentisch:    { name: 'Geoden-Tisch',    icon: '💎', buy: 0, lvl: 1, cat: 'tische',   w: 1, d: 1, solid: true, rare: 'hoehle' },
});
FURNITURE.aquarium.tank = 'fish'; // das bekannte Aquarium bekommt Bewohner (Größe bleibt, alte Spielstände unverändert)
for (const [c, cn] of WOOL_COLORS) {
  FURNITURE[`wollteppich_${c}`] = { name: `Wollteppich (${cn})`, icon: '🟫', buy: 0, lvl: 1, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, rare: 'wool' };
  FURNITURE[`strickkissen_${c}`] = { name: `Strickkissen (${cn})`, icon: '🟣', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: false, sit: true, rare: 'wool' };
}
// Tapeten und Böden ohne Blender-Textur (werden im Spiel aus Grundformen gebaut) – nicht vorab laden
export const NO_TEX = new Set([]); // Tapeten/Böden ohne Blender-Textur (sonst baut das Spiel das Zimmer aus Grundformen) – seit 01.12.2026 alle mit Textur
export const WALLS = [
  ['vanille',   'Vanille',         '#fff1dc', 'plain'],
  ['rosa',      'Rosa Streifen',   '#ffe6ea', 'stripes', '#ffc9d4'],
  ['bluemchen', 'Blümchen',        '#fff5d9', 'flowers', '#ffb6c8'],
  ['holz',      'Holzvertäfelung', '#d39f6a', 'boards',  '#c58f5b'],
  ['ziegel',    'Backstein',       '#f4e6d6', 'bricks',  '#e3a28e'],
  ['sterne',    'Sternennacht',    '#3f4b80', 'stars',   '#ffe9a8'],
  ['karo',      'Himmelkaro',      '#e2f0ff', 'checker', '#b5d6f6'],
  ['mint',      'Mint',            '#cdeee0', 'wainscot', '#fffaf2'],
  ['pfingstrosen', 'Pfingstrosen',  '#ffe9ef', 'peonies',  '#ff9ac4'],
  ['herzchen',  'Herzchen',        '#ffeef3', 'hearts',  '#ff9fbf'],
  ['wolken',    'Zuckerwolken',    '#d9ecff', 'clouds',  '#ffffff'],
  // Inselleben 22: aus dem Farbenladen Pinselstrich (erst kaufen, dann überall zu haben – siehe extras22.js)
  ['kirschbluete', 'Kirschblüten-Tapete', '#fff2f6', 'sakura', '#ffb7cc'],
  ['damast',    'Rosé-Damast',     '#f9ece4', 'damask',  '#d9a896'],
  ['schuppen',  'Meerjungfrau',    '#dff4f0', 'scallop', '#8fd0c4'],
  ['efeu',      'Efeu-Ranken',     '#f2f6ea', 'ivy',     '#5fae7a'], // Inselleben 23: Farbenladen Stufe IV/V
  ['goldstuck', 'Goldstuck',       '#fbf3e2', 'gilded',  '#d9b056'],
];
export const FLOORS = [
  ['dielen',  'Helle Dielen',  '#e6c595', 'planks'],
  ['dunkel',  'Dunkles Holz',  '#a0704a', 'planks'],
  ['schach',  'Schachbrett',   '#fff4e4', 'checker', '#f4bcc6'],
  ['teppich', 'Rosa Teppich',  '#f7c6d0', 'carpet',  '#fbdbe2'],
  ['stein',   'Steinboden',    '#cdc3b8', 'stones',  '#9e948a'],
  ['moos',    'Moosboden',     '#93c97c', 'moss',    '#aedb92'],
  ['parkett', 'Parkett',       '#dcaa70', 'parquet', '#c8925a'],
  ['fliesen', 'Blaue Fliesen', '#94bfe8', 'tiles',   '#fdfbf6'],
  ['rosadielen', 'Rosa Dielen', '#f4c9d2', 'planks'],
  ['rosenparkett', 'Pfingstrosen-Parkett', '#f8d6de', 'parquet', '#f0b8c6'],
  ['flieder', 'Flieder-Teppich', '#dccbf2', 'carpet', '#efe4fb'],
  ['fischgraet', 'Fischgrät-Parkett', '#d9a46c', 'herring', '#bf8752'], // Inselleben 22: Farbenladen
  ['marmor', 'Weißer Marmor', '#f2efea', 'marble', '#c9c0b6'],
  ['mosaik', 'Mosaik', '#f4ece0', 'mosaic', '#6cc4ff'], // Inselleben 23
];

// ---------- Inselleben 17 „Traumhaus“ ----------
Object.assign(FURNITURE, {
  // Türen zu den Anbauten (liegen nach dem Bau in der Tasche, wie die Treppen)
  tuer_schlafzimmer: { name: 'Tür zum Schlafzimmer', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_kueche:       { name: 'Tür zur Wohnküche',    icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_bad:          { name: 'Tür zum Badezimmer',   icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_wintergarten: { name: 'Tür zum Wintergarten', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  // Raumgestalter: große Zimmer unterteilen
  halbwand:    { name: 'Halbwand',          icon: '🧱', buy: 380,  lvl: 2, cat: 'deko', w: 1, d: 1, solid: true },
  saeule:      { name: 'Säule',             icon: '🏛️', buy: 520,  lvl: 3, cat: 'deko', w: 1, d: 1, solid: true },
  paravent:    { name: 'Paravent',          icon: '🪭', buy: 640,  lvl: 2, cat: 'deko', w: 2, d: 1, solid: true },
  raumteiler:  { name: 'Regal-Raumteiler',  icon: '🗄️', buy: 950,  lvl: 3, cat: 'deko', w: 2, d: 1, solid: true },
  rundbogen:   { name: 'Rundbogen',         icon: '🌈', buy: 1400, lvl: 4, cat: 'deko', w: 2, d: 1, solid: false },
  haengelampe: { name: 'Hängelampe',        icon: '💡', buy: 480,  lvl: 2, cat: 'licht', w: 1, d: 1, solid: false, glow: true },
  // Belohnungen für Wohnideen und gemütliche Momente (nur dort)
  buecherwand:    { name: 'Bücherwand',        icon: '📚', buy: 0, lvl: 1, cat: 'deko',   w: 2, d: 1, solid: true, rare: 'h17' },
  kuecheninsel:   { name: 'Kücheninsel',       icon: '🍲', buy: 0, lvl: 1, cat: 'kueche', w: 2, d: 1, solid: true, rare: 'h17' },
  waschmaschine:  { name: 'Waschmaschine',     icon: '🫧', buy: 0, lvl: 1, cat: 'bad',    w: 1, d: 1, solid: true, rare: 'h17' },
  standuhr:       { name: 'Standuhr',          icon: '🕰️', buy: 0, lvl: 1, cat: 'deko',   w: 1, d: 1, solid: true, rare: 'h17' },
  gruenewand:     { name: 'Grüne Wand',        icon: '🌿', buy: 0, lvl: 1, cat: 'wand',   w: 1, d: 1, solid: false, wall: true, rare: 'h17' },
  goldrahmen:     { name: 'Gemälde im Goldrahmen', icon: '🖼️', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'h17' },
  deckenburg:     { name: 'Deckenburg',        icon: '⛺', buy: 0, lvl: 1, cat: 'sitzen', w: 2, d: 2, solid: true, sit: true, rare: 'h17' },
  servierwagen:   { name: 'Servierwagen',      icon: '🍰', buy: 0, lvl: 1, cat: 'kueche', w: 1, d: 1, solid: true, rare: 'h17' },
  kristallluester: { name: 'Kristall-Lüster',  icon: '💎', buy: 0, lvl: 1, cat: 'licht',  w: 1, d: 1, solid: false, glow: true, rare: 'h17' }, // hängt von der Decke: man läuft darunter durch
  hausmodell:     { name: 'Traumhaus-Modell',  icon: '🏡', buy: 0, lvl: 1, cat: 'deko',   w: 1, d: 1, solid: true, rare: 'h17' },
  momenteglas:    { name: 'Glas voller Momente', icon: '🫙', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'h17' },
  luemmelsofa:    { name: 'Lümmelsofa',        icon: '🛋️', buy: 0, lvl: 1, cat: 'sitzen', w: 2, d: 1, solid: true, sit: true, rare: 'h17' },
  sternprojektor: { name: 'Sternprojektor',    icon: '🌌', buy: 0, lvl: 1, cat: 'licht',  w: 1, d: 1, solid: true, glow: true, rare: 'h17' },
});

// ---------- Inselleben 18 „Wohnglück“ ----------
Object.assign(FURNITURE, {
  // Türen zu den vier weiteren Zimmern
  tuer_bibliothek: { name: 'Tür zur Bibliothek', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_ankleide: { name: 'Tür zum Ankleidezimmer', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_spielzimmer: { name: 'Tür zum Spielzimmer', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_gaestezimmer: { name: 'Tür zum Gästezimmer', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  // 🤍 Serie Nordlicht: helles Holz, Weiß, ein bisschen Nebelblau
  nord_sofa: { name: 'Nordlicht-Sofa', icon: '🛋️', buy: 1400, lvl: 3, cat: 'sitzen', w: 2, d: 1, solid: true, sit: true, set: 'nord' },
  nord_sessel: { name: 'Nordlicht-Sessel', icon: '💺', buy: 620, lvl: 2, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, set: 'nord' },
  nord_stuhl: { name: 'Nordlicht-Stuhl', icon: '🪑', buy: 220, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, set: 'nord' },
  nord_couchtisch: { name: 'Nordlicht-Couchtisch', icon: '☕', buy: 380, lvl: 2, cat: 'tische', w: 1, d: 1, solid: true, set: 'nord' },
  nord_esstisch: { name: 'Nordlicht-Esstisch', icon: '🍽️', buy: 760, lvl: 2, cat: 'tische', w: 2, d: 1, solid: true, set: 'nord' },
  nord_nachttisch: { name: 'Nordlicht-Nachttisch', icon: '🕯️', buy: 320, lvl: 2, cat: 'tische', w: 1, d: 1, solid: true, set: 'nord' },
  nord_sideboard: { name: 'Nordlicht-Sideboard', icon: '🗄️', buy: 980, lvl: 3, cat: 'betten', w: 2, d: 1, solid: true, set: 'nord' },
  nord_regal: { name: 'Nordlicht-Regal', icon: '📚', buy: 720, lvl: 3, cat: 'betten', w: 1, d: 1, solid: true, set: 'nord' },
  nord_bett: { name: 'Nordlicht-Bett', icon: '🛏️', buy: 1900, lvl: 3, cat: 'betten', w: 2, d: 2, solid: true, bed: true, set: 'nord' },
  nord_stehlampe: { name: 'Nordlicht-Bogenlampe', icon: '💡', buy: 540, lvl: 2, cat: 'licht', w: 1, d: 1, solid: true, glow: true, set: 'nord' },
  nord_teppich: { name: 'Nordlicht-Teppich', icon: '⬜', buy: 460, lvl: 2, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, set: 'nord' },
  nord_bild: { name: 'Nordlicht-Bild', icon: '🖼️', buy: 260, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, set: 'nord' },
  // 👑 Serie Samt & Gold: Smaragdgrün, Altrosa, Marmor und Messing
  samt_sofa: { name: 'Samtsofa', icon: '🛋️', buy: 2600, lvl: 5, cat: 'sitzen', w: 2, d: 1, solid: true, sit: true, set: 'samt' },
  samt_sessel: { name: 'Samtsessel', icon: '💺', buy: 1200, lvl: 4, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, set: 'samt' },
  samt_hocker: { name: 'Samthocker', icon: '🟢', buy: 420, lvl: 3, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, set: 'samt' },
  samt_tisch: { name: 'Marmortisch', icon: '⚪', buy: 980, lvl: 4, cat: 'tische', w: 1, d: 1, solid: true, set: 'samt' },
  samt_konsole: { name: 'Konsolentisch', icon: '🪞', buy: 1500, lvl: 5, cat: 'tische', w: 2, d: 1, solid: true, set: 'samt' },
  samt_bett: { name: 'Samtbett', icon: '🛏️', buy: 3800, lvl: 6, cat: 'betten', w: 2, d: 2, solid: true, bed: true, set: 'samt' },
  samt_schrank: { name: 'Goldschrank', icon: '🚪', buy: 2200, lvl: 5, cat: 'betten', w: 1, d: 1, solid: true, set: 'samt' },
  samt_lampe: { name: 'Messinglampe', icon: '💡', buy: 880, lvl: 4, cat: 'licht', w: 1, d: 1, solid: true, glow: true, set: 'samt' },
  samt_spiegel: { name: 'Sonnenspiegel', icon: '🪞', buy: 940, lvl: 4, cat: 'wand', w: 1, d: 1, solid: false, wall: true, set: 'samt' },
  samt_teppich: { name: 'Samtteppich', icon: '🟩', buy: 1100, lvl: 4, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, set: 'samt' },
  samt_vitrine: { name: 'Glasvitrine', icon: '🏺', buy: 1900, lvl: 5, cat: 'deko', w: 1, d: 1, solid: true, set: 'samt' },
  samt_barwagen: { name: 'Barwagen', icon: '🥂', buy: 1300, lvl: 4, cat: 'kueche', w: 1, d: 1, solid: true, set: 'samt' },
  // Kleine Deko – wie gemacht, um sie auf Tische, Kommoden und Regale zu stellen
  buecherstapel: { name: 'Bücherstapel', icon: '📚', buy: 120, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true },
  zeitschriften: { name: 'Zeitschriften', icon: '📰', buy: 90, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true },
  bilderrahmen: { name: 'Bilderrahmen', icon: '🖼️', buy: 160, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true },
  wecker: { name: 'Wecker', icon: '⏰', buy: 140, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true },
  obstschale: { name: 'Obstschale', icon: '🍎', buy: 180, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true },
  schmuckkaestchen: { name: 'Schmuckkästchen', icon: '💍', buy: 320, lvl: 2, cat: 'deko', w: 1, d: 1, solid: true },
  laptop: { name: 'Laptop', icon: '💻', buy: 900, lvl: 3, cat: 'deko', w: 1, d: 1, solid: true },
  spardose: { name: 'Sparschwein', icon: '🐷', buy: 260, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true },
  glasglocke: { name: 'Rose unter Glas', icon: '🌹', buy: 480, lvl: 3, cat: 'deko', w: 1, d: 1, solid: true },
  fruehstueckstablett: { name: 'Frühstückstablett', icon: '🥐', buy: 240, lvl: 2, cat: 'kueche', w: 1, d: 1, solid: true },
  kakteentrio: { name: 'Kakteen-Trio', icon: '🌵', buy: 150, lvl: 1, cat: 'pflanzen', w: 1, d: 1, solid: true },
  kristallvase: { name: 'Kristallvase', icon: '💐', buy: 340, lvl: 2, cat: 'pflanzen', w: 1, d: 1, solid: true },
  kerzenleuchter: { name: 'Kerzenleuchter', icon: '🕯️', buy: 300, lvl: 2, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
  duftkerze: { name: 'Duftkerze', icon: '🕯️', buy: 110, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
  windlicht: { name: 'Windlicht', icon: '🏮', buy: 170, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
  mondlicht: { name: 'Mond-Nachtlicht', icon: '🌙', buy: 280, lvl: 2, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
  // 💞 Persönliches (Handy ➜ Wohnen & Stil ➜ Traumhaus ➜ Persönliches): tragen eure Namen, euren Jahrestag, euer Lieblingstier
  namensmatte: { name: 'Fußmatte mit euren Namen', icon: '🚪', buy: 0, lvl: 1, cat: 'teppiche', w: 1, d: 1, solid: false, rug: true, rare: 'pers' },
  namensschild: { name: 'Namensschild', icon: '🪧', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'pers' },
  jahrestagskalender: { name: 'Jahrestags-Kalender', icon: '📅', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'pers' },
  lieblingstier: { name: 'Lieblingstier', icon: '🧸', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'pers' },
});

// Inselleben 21 „Aufstieg“ – exklusiv, gibt es nirgends sonst (excl: auch nicht aus Bäumen, Ballons oder vom Händler):
//  · Serie Kirschblüte aus dem Möbelhaus Hobelspan (Neue Gasse); lvl = Ladenstufe, ab der es das Stück gibt
//  · Sammlerstücke von Elster Elli (Kuriositäten Glitzerstein) – kosten Fundstücke, siehe extras21.js
//  · Levelgeschenke (Handy ➜ Levelweg)
Object.assign(FURNITURE, {
  sakura_stuhl: { name: 'Kirschblüten-Stuhl', icon: '🪑', buy: 900, lvl: 5, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_tisch: { name: 'Kirschblüten-Tisch', icon: '🌸', buy: 1400, lvl: 5, cat: 'tische', w: 1, d: 1, solid: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_lampe: { name: 'Kirschblüten-Lampion', icon: '🏮', buy: 1100, lvl: 5, cat: 'licht', w: 1, d: 1, solid: true, glow: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_teppich: { name: 'Kirschblüten-Teppich', icon: '🌸', buy: 1200, lvl: 5, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_sofa: { name: 'Kirschblüten-Sofa', icon: '🛋️', buy: 3200, lvl: 11, cat: 'sitzen', w: 2, d: 1, solid: true, sit: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_kommode: { name: 'Kirschblüten-Kommode', icon: '🗄️', buy: 2600, lvl: 11, cat: 'betten', w: 2, d: 1, solid: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_regal: { name: 'Kirschblüten-Regal', icon: '📚', buy: 2200, lvl: 11, cat: 'betten', w: 1, d: 1, solid: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_bild: { name: 'Kirschblüten-Rollbild', icon: '🖼️', buy: 1500, lvl: 11, cat: 'wand', w: 1, d: 1, solid: false, wall: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_bett: { name: 'Kirschblüten-Himmelbett', icon: '🛏️', buy: 5200, lvl: 17, cat: 'betten', w: 2, d: 2, solid: true, bed: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_schrank: { name: 'Kirschblüten-Schrank', icon: '🚪', buy: 4600, lvl: 17, cat: 'betten', w: 2, d: 1, solid: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_spiegel: { name: 'Kirschblüten-Spiegel', icon: '🪞', buy: 3400, lvl: 17, cat: 'deko', w: 1, d: 1, solid: true, set: 'sakura', rare: 'm21', excl: 1 },
  sakura_baum: { name: 'Kirschbäumchen im Kübel', icon: '🌸', buy: 4800, lvl: 17, cat: 'pflanzen', w: 1, d: 1, solid: true, set: 'sakura', rare: 'm21', excl: 1 },
  bernsteinlampe: { name: 'Bernsteinlampe', icon: '🟠', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  silberleuchter: { name: 'Silberner Kerzenleuchter', icon: '🕯️', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  perlmuttuhr: { name: 'Perlmutt-Spieluhr', icon: '🎶', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'k21', excl: 1 },
  goldglobus: { name: 'Goldener Globus', icon: '🌍', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'k21', excl: 1 },
  meteorvitrine: { name: 'Meteoriten-Vitrine', icon: '☄️', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  sternenkugel: { name: 'Sternenkugel', icon: '🔮', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  feenspiegel: { name: 'Feenspiegel', icon: '🪞', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  elstertruhe: { name: 'Schatztruhe der Elster', icon: '💰', buy: 0, lvl: 1, cat: 'deko', w: 2, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  lv_wolke: { name: 'Wolken-Nachtlicht', icon: '☁️', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_herzsessel: { name: 'Herzsessel', icon: '💗', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'lvl21', excl: 1 },
  lv_projektor: { name: 'Sternenprojektor', icon: '🌌', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_kristalllampe: { name: 'Kristall-Stehlampe', icon: '💎', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_schaukel: { name: 'Blumenschaukel', icon: '🌼', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'lvl21', excl: 1 },
  lv_aquarium: { name: 'Großes Aquarium', icon: '🐠', buy: 0, lvl: 1, cat: 'deko', w: 2, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_harfe: { name: 'Goldene Harfe', icon: '🎼', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'lvl21', excl: 1 },
  lv_brunnen: { name: 'Zimmerbrunnen', icon: '⛲', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'lvl21', excl: 1 },
  tuer_atelier: { name: 'Tür zum Atelier', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_musik: { name: 'Tür zum Musikzimmer', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_spa: { name: 'Tür zur Wellness-Oase', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_sternwarte: { name: 'Wendeltreppe zur Sternwarte', icon: '🪜', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  // Inselleben 23 „Gipfelglück“: Serie Sternenglanz (Möbelhaus Stufe IV/V), Sammlerstücke, Levelgeschenke 32–50, zwei Türen
  stern_sofa: { name: 'Sternenglanz-Sofa', icon: '🛋️', buy: 9000, lvl: 23, cat: 'sitzen', w: 2, d: 1, solid: true, sit: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_tisch: { name: 'Sternenglanz-Tisch', icon: '✨', buy: 6000, lvl: 23, cat: 'tische', w: 1, d: 1, solid: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_lampe: { name: 'Sternenglanz-Lampe', icon: '🌟', buy: 6500, lvl: 23, cat: 'licht', w: 1, d: 1, solid: true, glow: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_teppich: { name: 'Sternenglanz-Teppich', icon: '🌌', buy: 7000, lvl: 23, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_bett: { name: 'Sternenglanz-Bett', icon: '🛏️', buy: 16000, lvl: 29, cat: 'betten', w: 2, d: 2, solid: true, bed: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_schrank: { name: 'Sternenglanz-Schrank', icon: '🚪', buy: 13000, lvl: 29, cat: 'betten', w: 2, d: 1, solid: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_spiegel: { name: 'Sternenglanz-Spiegel', icon: '🪞', buy: 10000, lvl: 29, cat: 'deko', w: 1, d: 1, solid: true, glow: true, set: 'stern', rare: 'm21', excl: 1 },
  stern_leuchter: { name: 'Sternenglanz-Leuchter', icon: '💫', buy: 11000, lvl: 29, cat: 'licht', w: 1, d: 1, solid: true, glow: true, set: 'stern', rare: 'm21', excl: 1 },
  mondperlenlampe: { name: 'Mondperlen-Lampe', icon: '🌕', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  kronenkissen: { name: 'Krone auf Samtkissen', icon: '👑', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'k21', excl: 1 },
  phoenixlampe: { name: 'Phönix-Lampe', icon: '🔥', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  sammlervitrine: { name: 'Große Sammlervitrine', icon: '🏆', buy: 0, lvl: 1, cat: 'deko', w: 2, d: 1, solid: true, glow: true, rare: 'k21', excl: 1 },
  lv_wolkenbett: { name: 'Wolkenbett', icon: '☁️', buy: 0, lvl: 1, cat: 'betten', w: 2, d: 2, solid: true, bed: true, rare: 'lvl21', excl: 1 },
  lv_haengesessel: { name: 'Hängesessel', icon: '🪺', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'lvl21', excl: 1 },
  lv_kristallbaum: { name: 'Kristallbaum', icon: '💎', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_mondlampe: { name: 'Mond-Stehlampe', icon: '🌙', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_karussell: { name: 'Spieluhr-Karussell', icon: '🎠', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_regenbogen: { name: 'Regenbogen-Regal', icon: '🌈', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'lvl21', excl: 1 },
  lv_sternenbett: { name: 'Sternenhimmel-Bett', icon: '🌌', buy: 0, lvl: 1, cat: 'betten', w: 2, d: 2, solid: true, bed: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_goldfluegel: { name: 'Goldener Flügel', icon: '🎹', buy: 0, lvl: 1, cat: 'deko', w: 2, d: 2, solid: true, rare: 'lvl21', excl: 1 },
  lv_sternenuhr: { name: 'Sternen-Standuhr', icon: '🕰️', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  lv_statue: { name: 'Goldene Statue von euch beiden', icon: '🏆', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'lvl21', excl: 1 },
  tuer_kino: { name: 'Tür zum Heimkino', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  tuer_ballsaal: { name: 'Tür zum Ballsaal', icon: '🚪', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'xroom' },
  lv_thron: { name: 'Kuschelthron', icon: '👑', buy: 0, lvl: 1, cat: 'sitzen', w: 2, d: 1, solid: true, sit: true, rare: 'lvl21', excl: 1 },
});
// Inselleben 24 „Inselzauber“: Andenken von den Ständen, Belohnungen aus dem Entdeckerbuch, Tierfotos (Wildkamera), Falter-Mobiles
// (Raupenkasten), Kristalllampen (Kristallbecken), Grüße aus der Ferne (Flaschenpost) und Wunschlaternen – nur auf den Insel-Erweiterungen
Object.assign(FURNITURE, {
  fliegenpilzhocker: { name: 'Fliegenpilz-Hocker', icon: '🍄', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'i24', excl: 1, sell: 240 },
  zapfengirlande: { name: 'Zapfengirlande', icon: '🌰', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 600 },
  rindenlampe: { name: 'Rindenlampe', icon: '🪵', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 1600 },
  bienenlampe: { name: 'Bienenkorb-Lampe', icon: '🐝', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 240 },
  muehlenmodell: { name: 'Windmühlen-Modell', icon: '🌬️', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 1600 },
  gaensebluemchenteppich: { name: 'Gänseblümchen-Teppich', icon: '🌼', buy: 0, lvl: 1, cat: 'teppiche', w: 2, d: 2, solid: false, rug: true, rare: 'i24', excl: 1, sell: 600 },
  tropfsteinleuchte: { name: 'Tropfstein-Leuchte', icon: '💡', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 600 },
  amethystdruse: { name: 'Amethyst-Druse', icon: '💜', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 240 },
  edelsteintruhe: { name: 'Edelsteintruhe', icon: '💎', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 1600 },
  seesternkissen: { name: 'Seestern-Kissen', icon: '⭐', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 240 },
  leuchtturmlampe: { name: 'Leuchtturm-Lampe', icon: '🗼', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 600 },
  surfbrettregal: { name: 'Surfbrett-Regal', icon: '🏄', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 1600 },
  erntekorb: { name: 'Erntekorb', icon: '🧺', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 240 },
  apfellampe: { name: 'Apfel-Lampe', icon: '🍎', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 600 },
  obstkistenregal: { name: 'Obstkisten-Regal', icon: '📦', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 1600 },
  kirschbonsai: { name: 'Kirsch-Bonsai', icon: '🌸', buy: 0, lvl: 1, cat: 'pflanzen', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 240 },
  papierschirmlampe: { name: 'Papierschirm-Lampe', icon: '🏮', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 600 },
  teetisch: { name: 'Niedriger Teetisch', icon: '🍵', buy: 0, lvl: 1, cat: 'tische', w: 2, d: 1, solid: true, rare: 'i24', excl: 1, sell: 1600 },
  eulenbaum: { name: 'Eulenbaum-Regal', icon: '🦉', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 3000 },
  geodenbrunnen: { name: 'Geodenbrunnen', icon: '⛲', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 3000 },
  muschelsessel: { name: 'Muschelsessel', icon: '🐚', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, rare: 'i24', excl: 1, sell: 3000 },
  foto_fuchs: { name: 'Fuchs-Foto', icon: '🦊', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 150 },
  foto_reh: { name: 'Reh-Foto', icon: '🦌', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 150 },
  foto_dachs: { name: 'Dachs-Foto', icon: '🦡', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 150 },
  foto_wildschwein: { name: 'Wildschwein-Foto', icon: '🐗', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 150 },
  foto_uhu: { name: 'Uhu-Foto', icon: '🦉', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 150 },
  foto_luchs: { name: 'Luchs-Foto', icon: '🐈', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'i24', excl: 1, sell: 150 },
  falter_lavendel: { name: 'Lavendelfalter-Mobile', icon: '🦋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 300 },
  falter_rose: { name: 'Rosenfalter-Mobile', icon: '🦋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 300 },
  falter_blau: { name: 'Bläuling-Mobile', icon: '🦋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 300 },
  falter_orchidee: { name: 'Orchideenfalter-Mobile', icon: '🦋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 300 },
  falter_glas: { name: 'Glasflügler-Mobile', icon: '🦋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 300 },
  falter_gold: { name: 'Goldfalter-Mobile', icon: '🦋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 500 },
  kristalllampe_amethyst: { name: 'Amethyst-Kristalllampe', icon: '💜', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 1400 },
  kristalllampe_rubin: { name: 'Rubin-Kristalllampe', icon: '❤️', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 2800 },
  kristalllampe_saphir: { name: 'Saphir-Kristalllampe', icon: '💙', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 2800 },
  kristalllampe_opal: { name: 'Opal-Kristalllampe', icon: '🌈', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 5500 },
  kristalllampe_klar: { name: 'Bergkristall-Lampe', icon: '🤍', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 1800 },
  kristalllampe_gold: { name: 'Goldkristall-Lampe', icon: '💛', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 8500 },
  tikifigur: { name: 'Tiki-Figur', icon: '🗿', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  kokoswindspiel: { name: 'Kokos-Windspiel', icon: '🥥', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  muschelhorn: { name: 'Muschelhorn', icon: '🐚', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  nordlichtglas: { name: 'Nordlicht im Glas', icon: '🌌', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 100 },
  matroschka: { name: 'Matroschka', icon: '🪆', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  messingkanne: { name: 'Messing-Teekanne', icon: '🫖', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  kalimba: { name: 'Kalimba', icon: '🎶', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  minipyramide: { name: 'Mini-Pyramide', icon: '🔺', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'i24', excl: 1, sell: 100 },
  laterne_kirsch: { name: 'Kirschblüten-Laterne', icon: '🏮', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 80 },
  laterne_herz: { name: 'Herzlaterne', icon: '❤️', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 160 },
  laterne_stern: { name: 'Sternenlaterne', icon: '⭐', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 240 },
  laterne_mond: { name: 'Mondlaterne', icon: '🌙', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 320 },
  laterne_lotus: { name: 'Lotuslaterne', icon: '🪷', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 480 },
  laterne_gold: { name: 'Goldene Wunschlaterne', icon: '✨', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'i24', excl: 1, sell: 1500 },
});

// Inselleben 28 „Wohnzauber“: Designer-Kollektion aus dem Wohnstudio (Designpunkte – extras28.js)
Object.assign(FURNITURE, {
  ds_bluetenwand: { name: 'Blütenwand', icon: '🌸', buy: 0, lvl: 1, cat: 'wand', w: 2, d: 1, solid: false, wall: true, rare: 'ds28', excl: 1, sell: 1500 },
  ds_lichtervorhang: { name: 'Lichtervorhang', icon: '✨', buy: 0, lvl: 1, cat: 'licht', w: 2, d: 1, solid: false, wall: true, glow: true, rare: 'ds28', excl: 1, sell: 2000 },
  ds_traumkommode: { name: 'Pastell-Traumkommode', icon: '🎀', buy: 0, lvl: 1, cat: 'betten', w: 2, d: 1, solid: true, rare: 'ds28', excl: 1, sell: 2500 },
  ds_kuschelnest: { name: 'Kuschelnest', icon: '🪺', buy: 0, lvl: 1, cat: 'sitzen', w: 2, d: 2, solid: true, sit: true, rare: 'ds28', excl: 1, sell: 3000 },
  ds_mondschaukel: { name: 'Mondschaukel', icon: '🌙', buy: 0, lvl: 1, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true, glow: true, rare: 'ds28', excl: 1, sell: 3500 },
  ds_baumbank: { name: 'Blütenbaum-Bank', icon: '🌳', buy: 0, lvl: 1, cat: 'sitzen', w: 2, d: 2, solid: true, sit: true, rare: 'ds28', excl: 1, sell: 4500 },
  ds_rosenhimmelbett: { name: 'Rosen-Himmelbett', icon: '🌹', buy: 0, lvl: 1, cat: 'betten', w: 2, d: 2, solid: true, bed: true, rare: 'ds28', excl: 1, sell: 6000 },
  ds_goldfeder: { name: 'Goldene Feder', icon: '🪶', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'ds28', excl: 1, sell: 8000 },
});

for (const [k, v] of Object.entries(FURN25)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 25: 250 Möbel in zehn Serien und 100 Deko-Sachen
for (const [k, v] of Object.entries(FURN34)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 34: Fotos, Kunst, Mini-Skelette
for (const [k, v] of Object.entries(FURN35)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 35: Museumssockel, Klangfiguren, Basteleien aus Müll
for (const [k, v] of Object.entries(FURN36)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 36: Sternzeichen-Leuchten, Feststücke, Irrgarten
for (const [k, v] of Object.entries(FURN39)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 39: Meerjungfrau-Reihe, Winterschmuck, zehn Stücke für den Laden
for (const [k, v] of Object.entries(FURN41)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 41: Herbst-, Frost- und Tang-Möbel
for (const [k, v] of Object.entries(FURN43)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 43: 48 Möbel und Deko fürs Haus
for (const [k, v] of Object.entries(FURN31)) if (!FURNITURE[k]) FURNITURE[k] = v; // Inselleben 31: Teppiche für die älteren Serien, 50 Einzelstücke

// Deko auf Möbeln (Inselleben 18): top = Höhe der Abstellfläche (Zahl, oder je Kachel eine Liste), small = passt darauf,
// cut = steht auf einem eigenen Tischchen dieser Höhe (auf einer Abstellfläche wird nur der Teil darüber gezeigt).
// Die Angaben misst tools/furni-tops.cjs an den echten Modellen aus (src/furni-tops.js).
for (const [k, h] of Object.entries(FURN_TOP)) if (FURNITURE[k]) FURNITURE[k].top = h;
for (const k of FURN_SMALL) if (FURNITURE[k]) FURNITURE[k].small = true;
for (const [k, h] of Object.entries(FURN_CUT)) if (FURNITURE[k]?.small) FURNITURE[k].cut = h;
// Höhe der Abstellfläche an einer Kachel des Möbels (dx, dz ab seiner Nordwest-Kachel, r = Drehung); -1 = dort geht nichts
export function topAt(k, r, dx, dz) {
  const f = FURNITURE[k], t = f?.top;
  if (t === undefined) return -1;
  if (typeof t === 'number') return t;
  const [fw, fd] = r % 2 ? [f.d, f.w] : [f.w, f.d];
  let cx = dx - (fw - 1) / 2, cz = dz - (fd - 1) / 2;
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) [cx, cz] = [-cz, cx]; // von der Welt zurück ins ungedrehte Modell
  return t[Math.round(cx + (f.w - 1) / 2) * f.d + Math.round(cz + (f.d - 1) / 2)] ?? -1;
}

// Musterwerkstatt: eigene Tapeten und Böden heißen '~muster~grundfarbe~akzent' (Farben sechsstellig hex) – sie stehen
// wie eine Katalog-Nummer in wall/floor des Zimmers, brauchen also keinen eigenen Platz im Spielstand.
export const WALL_PATS = [['plain', 'Uni'], ['stripes', 'Streifen'], ['hstripes', 'Ringel'], ['dots', 'Punkte'], ['diamonds', 'Rauten'], ['checker', 'Karo'], ['flowers', 'Blümchen'],
  ['hearts', 'Herzchen'], ['stars', 'Sterne'], ['clouds', 'Wolken'], ['peonies', 'Rosen'], ['boards', 'Bretter'], ['bricks', 'Ziegel'], ['wainscot', 'Vertäfelung'],
  ['sakura', 'Kirschblüten', 'f22'], ['damask', 'Damast', 'f22'], ['scallop', 'Schuppen', 'f22'], ['ivy', 'Efeu', 'f22'], ['gilded', 'Goldstuck', 'f22']]; // 'f22': aus dem Farbenladen (Inselleben 22/23)
export const FLOOR_PATS = [['planks', 'Dielen'], ['parquet', 'Parkett'], ['checker', 'Schachbrett'], ['tiles', 'Fliesen'], ['carpet', 'Teppich'], ['stones', 'Stein'], ['moss', 'Moos'],
  ['herring', 'Fischgrät', 'f22'], ['marble', 'Marmor', 'f22'], ['mosaic', 'Mosaik', 'f22']];
export const MIX_COLORS = ['fff6e8', 'ffffff', 'ffe6ea', 'ffc9d4', 'ff9fbf', 'e8505a', 'ffd9b8', 'ffb37a', 'fff0a8', 'ffd95c', 'cdeee0', '8fd9b6', '5fae7a', 'd9ecff', '94bfe8', '4f7fc4',
  '3f4b80', 'e6d9ff', 'b39cff', 'e6c595', 'c58f5b', '8a5a3c', 'cdc3b8', '6f7684', '3a3440'];
export const mixId = (pat, a, b) => `~${pat}~${a}~${b}`;
// Katalog-Eintrag oder eigenes Muster als [id, Name, Grundfarbe, Muster, Akzent]; null = gibt es nicht
export function styleDef(kind, id) {
  const list = kind === 'wall' ? WALLS : kind === 'floor' ? FLOORS : [], hit = list.find(w => w[0] === id);
  if (hit) return hit;
  const m = /^~([a-z]+)~([0-9a-f]{6})~([0-9a-f]{6})$/.exec(typeof id === 'string' ? id : ''), pat = m && (kind === 'wall' ? WALL_PATS : kind === 'floor' ? FLOOR_PATS : []).find(p => p[0] === m[1]);
  return pat ? [id, 'Eigenes Muster: ' + pat[1], '#' + m[2], pat[0], '#' + m[3]] : null;
}

// ---------- Inselleben 18: Fenster, Vorhänge und Lichtstimmung je Zimmer ('' = wie bisher) ----------
export const WINDOWS = [['', 'Sprossenfenster'], ['bogen', 'Rundbogen'], ['rund', 'Bullauge'], ['gitter', 'Rautengitter'], ['gross', 'Panoramafenster'], ['keins', 'Ohne Fenster']];
// Inselleben 30 „Feuer und Ferien“: aus der Lavaschmiede auf der Vulkaninsel (features/volcano.js)
Object.assign(FURNITURE, {
  vulkanglasvase: { name: 'Vulkanglas-Vase', icon: '🏺', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'forge30', excl: 1, sell: 4000 },
  glutlampe: { name: 'Glutlampe', icon: '🔥', buy: 0, lvl: 1, cat: 'licht', w: 1, d: 1, solid: true, glow: true, rare: 'forge30', excl: 1, sell: 1800 },
  zimmervulkan: { name: 'Zimmervulkan', icon: '🌋', buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true, rare: 'forge30', excl: 1, sell: 2800 },
  obsidianspiegel: { name: 'Obsidianspiegel', icon: '🪞', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'forge30', excl: 1, sell: 7000 },
});
// Türen zu den Anbauten hängen direkt an der Wand (Inselleben 29) – wie Wandschmuck, nur zum Durchgehen
for (const [k, f] of Object.entries(FURNITURE)) if (k.startsWith('tuer_') && f.rare === 'xroom') Object.assign(f, { wall: true, solid: false, door: true });
export const CURTAINS = [['', 'Rosa', 'ffc9d6'], ['weiss', 'Weiß', 'ffffff'], ['creme', 'Creme', 'f6e7c8'], ['gelb', 'Sonnengelb', 'ffe08a'], ['mint', 'Mint', 'bfe8d6'], ['blau', 'Himmelblau', 'b9d8f2'],
  ['flieder', 'Flieder', 'd9c8f5'], ['rot', 'Kirschrot', 'e8707a'], ['gruen', 'Tannengrün', '4f8f6a'], ['keine', 'Ohne Vorhang', null]];
export const LIGHTS = [['', 'Tageslicht', null], ['warm', 'Kerzenschein', 'ffa860'], ['gold', 'Goldene Stunde', 'ffd070'], ['rosa', 'Rosenlicht', 'ff9ec4'], ['kuehl', 'Mondlicht', 'a8c8ff'],
  ['gruen', 'Waldlicht', 'a8e8b0'], ['lila', 'Abendzauber', 'c8a8ff'], ['bunt', 'Lichterfest', 'bunt'],
  ['polar', 'Polarlicht', '8ff0d8', 'f22'], ['abendrot', 'Abendrot', 'ff9a6a', 'f22'], ['sternzelt', 'Sternenzelt', '8a9aff', 'f22'], ['traumlicht', 'Traumlicht', 'e6b0ff', 'f22'], ['kerzenmeer', 'Kerzenmeer', 'ffb050', 'f22']]; // 'f22': Farbenladen
