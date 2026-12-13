// 120 weitere Möbel in zwölf Serien (reine Daten, ohne three.js). Modelle: src/models-furn2.js.
// Wer vier verschiedene Stücke einer Serie im Haus hat, bekommt beim Wohnwert-Verein einen Serien-Bonus.
// Neue Schlüssel nur anhängen – nichts Bestehendes überschreiben (siehe test/furni2.test.mjs).
import { SERIES25 } from './furni-data25.js';
export const FURN_SETS = {
  pfingstrose: ['🩷', 'Pfingstrosen'],
  landhaus: ['🏡', 'Landhaus'], strand: ['🏖️', 'Strandhaus'], pilz: ['🍄', 'Pilzwald'], retro: ['🎵', 'Retro-Diner'],
  sterne: ['🚀', 'Sternenreise'], kinder: ['🧸', 'Kinderzimmer'], musik: ['🎻', 'Musikzimmer'], atelier: ['🎨', 'Atelier & Büro'],
  bad: ['🛁', 'Badezimmer'], winter: ['❄️', 'Winterhütte'], cafe: ['☕', 'Café & Bäckerei'], garten: ['🌻', 'Gartenzimmer'],
  herzchen: ['💗', 'Herzchen & Wolken'], wintergarten: ['🪴', 'Wintergarten'],
  nord: ['🤍', 'Nordlicht'], samt: ['👑', 'Samt & Gold'], sakura: ['🌸', 'Kirschblüte'], stern: ['✨', 'Sternenglanz'], // Kirschblüte: Inselleben 21, nur im Möbelhaus Hobelspan // Inselleben 18 (Stücke in furni-data.js)
};
for (const [k, ic, n] of SERIES25) FURN_SETS[k] ||= [ic, n]; // Inselleben 25: zehn Serien für jedes Zimmer (furni-data25.js)
export const SET_MIN = 4, SET_BONUS = 1500;
// Laden-Suche: Groß/klein und ä/ae egal
export const norm = t => String(t).toLowerCase().replace(/<[^>]*>/g, '').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
export const match = (name, q) => norm(name).includes(norm(q));
// Möbel nach Zimmern: aus Art, Serie und Name abgeleitet (ein Stück gehört genau in ein Zimmer)
export const ROOMS = [['wohnen', '🛋️', 'Wohnzimmer', '#ffd9c2'], ['schlafen', '🛏️', 'Schlafzimmer', '#d9e4ff'], ['kueche', '🍳', 'Küche & Essen', '#ffe9a8'], ['bad', '🛁', 'Bad', '#c9ecf5'], ['kinder', '🧸', 'Kinderzimmer', '#ffd0e0'],
  ['arbeit', '🎨', 'Arbeiten & Hobby', '#e9dcff'], ['garten', '🪴', 'Pflanzen & Wintergarten', '#d9f2e0'], ['licht', '💡', 'Lampen', '#fff1b8'], ['wand', '🖼️', 'Wand', '#f2e6c9'], ['teppich', '🟫', 'Teppiche', '#ead2bd'], ['deko', '🏺', 'Deko', '#f7dce8']];
const ROOM_MEMO = new Map();
export function roomOf(id, f) {
  let r = ROOM_MEMO.get(id);
  if (r) return r;
  const n = f.name, c = f.cat;
  r = f.set === 'kinder' || /Kaufladen|Teddy|Schaukelpferd|Bauklötze|Spielzeug|Spielzelt|Puppenhaus|Eisenbahn|Maltafel|Hochbett|Kinder/.test(n) ? 'kinder'
    : c === 'bad' || f.set === 'bad' || f.bath || /Zuber/.test(n) ? 'bad'
    : f.set === 'atelier' || f.set === 'musik' || /Schreibtisch|Drehstuhl|Aktenschrank|Zeichentisch|Nähtisch|Forschertisch|Webstuhl|Schreibmaschine|Staffelei|Klavier|Harfe|Cello|Pinnwand|Kreidetafel/.test(n) ? 'arbeit'
    : c === 'kueche' || f.cook || f.set === 'cafe' || /Esstisch|Bistro|Barhocker|Stuhl$|Bauerntisch|Eckbank/.test(n) && !/Schaukelstuhl/.test(n) ? 'kueche'
    : c === 'betten' && !/Bücherregal|Sideboard|Regal/.test(n) || /Nachttisch|Frisiertisch|Wäschekorb/.test(n) ? 'schlafen'
    : c === 'pflanzen' || f.set === 'garten' || f.set === 'wintergarten' ? 'garten'
    : c === 'licht' ? 'licht' : c === 'wand' ? 'wand' : c === 'teppiche' ? 'teppich'
    : c === 'sitzen' || c === 'tische' || c === 'betten' || /Garderobe/.test(n) ? 'wohnen' : 'deko';
  ROOM_MEMO.set(id, r);
  return r;
}
// [id, Name, Icon, Preis, Level, Kategorie, Breite, Tiefe, Extras]
const L = [
  // 🏡 Landhaus
  ['landbuffet', 'Küchenbuffet', '🍽️', 1400, 2, 'kueche'], ['holzherd', 'Holzherd', '🔥', 1800, 3, 'kueche', 1, 1, { glow: true }],
  ['spuelstein', 'Spülstein', '🚰', 900, 2, 'kueche'], ['brotregal', 'Brotregal', '🥖', 700, 1, 'kueche'],
  ['eckbank', 'Eckbank', '🪑', 1200, 2, 'sitzen', 2, 1, { sit: true }], ['bauerntisch', 'Bauerntisch', '🍽️', 900, 2, 'tische', 2, 1],
  ['kraeuterbund', 'Kräuterbund', '🌿', 260, 1, 'wand', 1, 1, { wall: true }], ['milchkanne', 'Milchkanne', '🥛', 300, 1, 'deko'],
  ['flickenteppich', 'Flickenteppich', '🟫', 600, 1, 'teppiche', 2, 2, { rug: true }], ['petroleumlampe', 'Petroleumlampe', '🪔', 520, 1, 'licht', 1, 1, { glow: true }],
  // 🏖️ Strandhaus
  ['strandkorbsessel', 'Strandkorb-Sessel', '🏖️', 1600, 2, 'sitzen', 1, 1, { sit: true }], ['zimmerhaengematte', 'Zimmer-Hängematte', '🌴', 2200, 3, 'sitzen', 2, 1, { sit: true }],
  ['rettungsring', 'Rettungsring', '🛟', 400, 1, 'wand', 1, 1, { wall: true }], ['bullauge', 'Bullauge', '🪟', 650, 2, 'wand', 1, 1, { wall: true, glow: true }],
  ['fischernetz', 'Fischernetz', '🎣', 380, 1, 'wand', 1, 1, { wall: true }], ['seekiste', 'Seemannskiste', '🧳', 700, 1, 'deko'],
  ['ankerlampe', 'Ankerlampe', '⚓', 800, 2, 'licht', 1, 1, { glow: true }], ['muschelregal', 'Muschelregal', '🐚', 900, 2, 'deko'],
  ['wellenteppich', 'Wellenteppich', '🌊', 700, 1, 'teppiche', 2, 2, { rug: true }], ['surfdeko', 'Surfbrett zum Anlehnen', '🏄', 1100, 2, 'deko'],
  // 🍄 Pilzwald
  ['pilztisch', 'Pilztisch', '🍄', 600, 1, 'tische'], ['pilzbett', 'Pilzbett', '🛏️', 1800, 3, 'betten', 1, 2, { bed: true }],
  ['pilzschrank', 'Pilzschrank', '🍄', 1400, 2, 'betten'], ['moossessel', 'Moossessel', '🌿', 900, 2, 'sitzen', 1, 1, { sit: true }],
  ['wurzelregal', 'Wurzelregal', '🪵', 800, 2, 'deko'], ['glockenlampe', 'Glockenblumen-Lampe', '🔔', 650, 1, 'licht', 1, 1, { glow: true }],
  ['moosteppich', 'Moosteppich', '🟩', 500, 1, 'teppiche', 2, 2, { rug: true }], ['eichelvase', 'Eichelvase', '🌰', 350, 1, 'pflanzen'],
  ['farntopf', 'Farn im Topf', '🌿', 420, 1, 'pflanzen'], ['schneckenhocker', 'Schneckenhocker', '🐌', 480, 1, 'sitzen', 1, 1, { sit: true }],
  // 🎵 Retro-Diner
  ['dinerjukebox', 'Diner-Musikbox', '🎵', 3800, 4, 'deko', 1, 1, { glow: true }], ['dinerbank', 'Diner-Bank', '🛋️', 1500, 3, 'sitzen', 2, 1, { sit: true }],
  ['dinertisch', 'Diner-Tisch', '🍔', 700, 2, 'tische'], ['barhocker', 'Barhocker', '🪑', 450, 2, 'sitzen', 1, 1, { sit: true }],
  ['shaketheke', 'Milchshake-Theke', '🥤', 1600, 3, 'kueche'], ['neonherz', 'Neon-Herz', '💗', 900, 2, 'wand', 1, 1, { wall: true, glow: true }],
  ['flipper', 'Flipperautomat', '🎰', 4200, 5, 'deko', 1, 1, { glow: true }], ['lavalampe', 'Lavalampe', '🫧', 600, 1, 'licht', 1, 1, { glow: true }],
  ['karoteppich', 'Karoteppich', '🏁', 650, 2, 'teppiche', 2, 2, { rug: true }], ['roehrenfernseher', 'Röhrenfernseher', '📺', 1300, 2, 'deko', 1, 1, { glow: true }],
  // 🚀 Sternenreise
  ['raketenregal', 'Raketenregal', '🚀', 1200, 2, 'deko'], ['planetenlampe', 'Planetenlampe', '🪐', 900, 2, 'licht', 1, 1, { glow: true }],
  ['mondbett', 'Mondbett', '🌙', 3200, 4, 'betten', 2, 2, { bed: true }], ['sternhocker', 'Sternhocker', '⭐', 380, 1, 'sitzen', 1, 1, { sit: true }],
  ['ufolampe', 'UFO-Leuchte', '🛸', 1500, 3, 'licht', 1, 1, { glow: true }], ['astronautenhelm', 'Raumfahrerhelm', '👩‍🚀', 1100, 2, 'deko'],
  ['galaxieteppich', 'Galaxie-Teppich', '🌌', 900, 2, 'teppiche', 2, 2, { rug: true }], ['sternbildposter', 'Sternbild-Poster', '✨', 450, 1, 'wand', 1, 1, { wall: true }],
  ['meteorit', 'Meteorit', '☄️', 1600, 3, 'deko', 1, 1, { glow: true }], ['saturnsessel', 'Ringplaneten-Sessel', '🪐', 1800, 3, 'sitzen', 1, 1, { sit: true }],
  // 🧸 Kinderzimmer
  ['schaukelpferd', 'Schaukelpferd', '🐴', 900, 1, 'deko'], ['bauklotzturm', 'Bauklötze', '🧱', 300, 1, 'deko'],
  ['spielzeugkiste', 'Spielzeugkiste', '🧸', 600, 1, 'deko'], ['spielzelt', 'Spielzelt', '⛺', 1200, 2, 'deko'],
  ['hochbett', 'Hochbett', '🛏️', 2400, 3, 'betten', 1, 2, { bed: true }], ['maltafel', 'Maltafel', '🖍️', 500, 1, 'deko'],
  ['holzeisenbahn', 'Holzeisenbahn', '🚂', 800, 2, 'deko', 2, 2], ['wolkenkissen', 'Wolkenkissen', '☁️', 350, 1, 'sitzen', 1, 1, { sit: true, solid: false }],
  ['sternmobile', 'Sternen-Mobile', '🌟', 400, 1, 'wand', 1, 1, { wall: true }], ['abcteppich', 'ABC-Teppich', '🔤', 550, 1, 'teppiche', 2, 2, { rug: true }],
  // 🎻 Musikzimmer
  ['harfe', 'Harfe', '🎵', 3400, 4, 'deko'], ['cello', 'Cello', '🎻', 2600, 3, 'deko'],
  ['schlagzeug', 'Schlagzeug', '🥁', 3000, 3, 'deko', 2, 1], ['notenpult', 'Notenpult', '🎼', 400, 1, 'deko'],
  ['gitarrenstaender', 'Gitarre im Ständer', '🎸', 1200, 2, 'deko'], ['grammophon', 'Grammophon', '📯', 2200, 3, 'deko'],
  ['fluegel', 'Flügel', '🎹', 6500, 6, 'deko', 2, 2], ['xylophon', 'Xylophon', '🎶', 700, 1, 'deko'],
  ['notenrahmen', 'Notenblatt-Rahmen', '🎼', 350, 1, 'wand', 1, 1, { wall: true }], ['akkordeon', 'Akkordeon', '🪗', 1500, 2, 'deko'],
  // 🎨 Atelier & Büro
  ['zeichentisch', 'Zeichentisch', '📐', 1300, 2, 'tische'], ['drehstuhl', 'Drehstuhl', '💺', 700, 1, 'sitzen', 1, 1, { sit: true }],
  ['aktenschrank', 'Aktenschrank', '🗄️', 900, 2, 'betten'], ['pinnwand', 'Pinnwand', '📌', 350, 1, 'wand', 1, 1, { wall: true }],
  ['globus', 'Globus', '🌍', 1100, 2, 'deko'], ['kreidetafel', 'Kreidetafel', '🖍️', 500, 1, 'wand', 1, 1, { wall: true }],
  ['farbregal', 'Farbregal', '🎨', 800, 1, 'deko'], ['schneiderpuppe', 'Schneiderpuppe', '👗', 1200, 2, 'deko'],
  ['leselampe', 'Leselampe', '💡', 450, 1, 'licht', 1, 1, { glow: true }], ['papierkorb', 'Papierkorb', '🗑️', 150, 1, 'deko'],
  // 🛁 Badezimmer
  ['badewanne', 'Badewanne', '🛁', 2400, 2, 'bad', 2, 1], ['waschtisch', 'Waschtisch', '🚰', 1100, 1, 'bad'],
  ['toilette', 'Toilette', '🚽', 900, 1, 'bad', 1, 1, { sit: true }], ['dusche', 'Dusche', '🚿', 1600, 2, 'bad'],
  ['spiegelschrank', 'Spiegelschrank', '🪞', 700, 1, 'bad', 1, 1, { wall: true }], ['handtuchhalter', 'Handtuchhalter', '🧺', 300, 1, 'bad', 1, 1, { wall: true }],
  ['badvorleger', 'Badvorleger', '🟦', 250, 1, 'bad', 1, 1, { rug: true }], ['waeschekorb', 'Wäschekorb', '🧺', 350, 1, 'bad'],
  ['badregal', 'Badregal mit Entchen', '🦆', 600, 1, 'bad'], ['badschrank', 'Badschrank', '🧴', 800, 1, 'bad'],
  // ❄️ Winterhütte
  ['kaminholz', 'Kaminholz', '🪵', 300, 1, 'deko'], ['holzschlitten', 'Holzschlitten', '🛷', 700, 1, 'deko'],
  ['huettensofa', 'Hüttensofa', '🛋️', 2000, 3, 'sitzen', 2, 1, { sit: true }], ['fellteppich', 'Schaffell-Teppich', '🐑', 900, 2, 'teppiche', 2, 2, { rug: true }],
  ['kakaoecke', 'Kakao-Ecke', '☕', 1100, 2, 'kueche'], ['schneeflockenlampe', 'Schneeflockenlampe', '❄️', 700, 1, 'licht', 1, 1, { glow: true }],
  ['sternlaterne', 'Sternlaterne', '🌟', 550, 1, 'licht', 1, 1, { glow: true }], ['adventskranz', 'Adventskranz', '🕯️', 600, 1, 'deko', 1, 1, { glow: true }],
  ['tannenbaum', 'Tannenbäumchen', '🎄', 1500, 2, 'pflanzen', 1, 1, { glow: true }], ['schneemannfigur', 'Schneemann-Figur', '⛄', 500, 1, 'deko'],
  // ☕ Café & Bäckerei
  ['tortenvitrine', 'Tortenvitrine', '🍰', 2200, 3, 'kueche', 1, 1, { glow: true }], ['kaffeemaschine', 'Kaffeemaschine', '☕', 1400, 2, 'kueche'],
  ['bistrotisch', 'Bistrotisch', '🥐', 600, 1, 'tische'], ['bistrostuhl', 'Bistrostuhl', '🪑', 400, 1, 'sitzen', 1, 1, { sit: true }],
  ['etagere', 'Kuchen-Etagere', '🧁', 650, 1, 'deko'], ['steinbackofen', 'Steinbackofen', '🍞', 2600, 3, 'kueche', 1, 1, { glow: true }],
  ['menuetafel', 'Menütafel', '📋', 450, 1, 'wand', 1, 1, { wall: true }], ['tassenregal', 'Tassenregal', '☕', 500, 1, 'wand', 1, 1, { wall: true }],
  ['donutkissen', 'Donut-Sitzkissen', '🍩', 380, 1, 'sitzen', 1, 1, { sit: true, solid: false }], ['bonbonglas', 'Bonbonglas', '🍬', 300, 1, 'deko'],
  // 🌻 Gartenzimmer
  ['pflanzenleiter', 'Pflanzenleiter', '🪜', 900, 2, 'pflanzen'], ['blumenampel', 'Blumenampel', '🌸', 450, 1, 'wand', 1, 1, { wall: true }],
  ['zitronenbaum', 'Zitronenbäumchen', '🍋', 1400, 2, 'pflanzen'], ['sukkulenten', 'Sukkulentenschale', '🌵', 350, 1, 'pflanzen'],
  ['sonnenblumenvase', 'Sonnenblumenvase', '🌻', 400, 1, 'pflanzen'], ['kraeutertoepfe', 'Kräutertöpfe', '🌱', 450, 1, 'kueche'],
  ['zinkkanne', 'Zinkgießkanne', '🫗', 300, 1, 'deko'], ['gartenbank', 'Gartenbank', '🪑', 1100, 1, 'sitzen', 2, 1, { sit: true }],
  ['rosenspalier', 'Rosenspalier', '🌹', 650, 2, 'pflanzen'], ['lavendeltopf', 'Lavendeltopf', '💜', 380, 1, 'pflanzen'],
];
const SET_ORDER = ['landhaus', 'strand', 'pilz', 'retro', 'sterne', 'kinder', 'musik', 'atelier', 'bad', 'winter', 'cafe', 'garten']; // je zehn Stücke in L, in dieser Reihenfolge
export const FURN2 = {};
L.forEach(([id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}], i) => {
  const set = SET_ORDER[Math.floor(i / 10)];
  FURN2[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, set, ...x };
});
// 🩷 Pfingstrosen-Serie: alles in Rosa mit Pfingstrosen-Blüten (eigene Liste, Serie steht dabei)
const PEONY_SET = [
  ['pfingstrosensofa', 'Pfingstrosen-Sofa', '🛋️', 2400, 2, 'sitzen', 2, 1, { sit: true }], ['pfingstrosensessel', 'Pfingstrosen-Sessel', '🩷', 1400, 2, 'sitzen', 1, 1, { sit: true }],
  ['pfingstrosenpouf', 'Pfingstrosen-Pouf', '🌸', 500, 1, 'sitzen', 1, 1, { sit: true }], ['pfingstrosenbett', 'Pfingstrosen-Bett', '🛏️', 3600, 3, 'betten', 2, 2, { bed: true }],
  ['pfingstrosenkommode', 'Pfingstrosen-Kommode', '🗄️', 1500, 2, 'betten'], ['pfingstrosenschrank', 'Pfingstrosen-Kleiderschrank', '🚪', 2200, 3, 'betten'],
  ['pfingstrosentisch', 'Pfingstrosen-Tisch', '🍽️', 1100, 2, 'tische'], ['pfingstrosenschminktisch', 'Pfingstrosen-Frisiertisch', '💄', 2600, 3, 'tische'],
  ['pfingstrosenlampe', 'Pfingstrosen-Stehlampe', '💡', 1200, 2, 'licht', 1, 1, { glow: true }], ['pfingstrosenleuchte', 'Pfingstrosen-Wandleuchte', '🌸', 800, 1, 'licht', 1, 1, { wall: true, glow: true }],
  ['pfingstrosenteppich', 'Pfingstrosen-Teppich', '🩷', 900, 1, 'teppiche', 2, 2, { rug: true }], ['pfingstrosenvase', 'Pfingstrosen-Vase', '🏺', 600, 1, 'pflanzen'],
  ['pfingstrosenspiegel', 'Pfingstrosen-Spiegel', '🪞', 1100, 2, 'wand', 1, 1, { wall: true }], ['pfingstrosenbild', 'Pfingstrosen-Gemälde', '🖼️', 700, 1, 'wand', 1, 1, { wall: true }],
  ['pfingstrosenbogen', 'Pfingstrosen-Blumenbogen', '🌸', 2000, 2, 'deko', 2, 1, { solid: false }],
];
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of PEONY_SET) FURN2[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, set: 'pfingstrose', ...x };
// 💗 Herzchen & Wolken (Inselleben 10): zartrosa, Herzen, Zuckerwatte-Wolken – plus Kätzchen-Ecke und Blumenbinde-Tisch
const HEART_SET = [
  ['herzbett', 'Herzchen-Bett', '🛏️', 3400, 3, 'betten', 2, 2, { bed: true }], ['herzsofa', 'Herz-Sofa', '🛋️', 2200, 2, 'sitzen', 2, 1, { sit: true }],
  ['herzsessel', 'Herz-Sessel', '💗', 1200, 2, 'sitzen', 1, 1, { sit: true }], ['zuckerwattelampe', 'Zuckerwatte-Lampe', '☁️', 900, 1, 'licht', 1, 1, { glow: true }],
  ['herzspiegel', 'Herz-Spiegel', '🪞', 800, 1, 'wand', 1, 1, { wall: true }], ['herzregal', 'Herzchen-Regal', '📚', 1100, 2, 'betten'],
  ['zuckerwattebaum', 'Zuckerwatte-Bäumchen', '🌸', 700, 1, 'pflanzen'], ['wolkenteppich', 'Wolken-Teppich', '☁️', 900, 1, 'teppiche', 2, 2, { rug: true }],
  ['herzlichterkette', 'Herz-Lichterkette', '💡', 600, 1, 'licht', 1, 1, { wall: true, glow: true }], ['herzfrisiertisch', 'Herz-Frisiertisch', '💄', 2400, 2, 'tische'],
  ['toertchenetagere', 'Törtchen-Etagere', '🧁', 800, 1, 'kueche'],
];
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of HEART_SET) FURN2[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, set: 'herzchen', ...x };
for (const [id, name, icon, buy, lvl, cat] of [['kratzbaum', 'Kratzbaum', '🐈', 1300, 1, 'deko'], ['wollkorb', 'Wollknäuel-Korb', '🧶', 400, 1, 'deko'], ['blumentisch', 'Blumenbinde-Tisch', '💐', 1200, 1, 'tische']])
  FURN2[id] = { name, icon, buy, lvl, cat, w: 1, d: 1, solid: true };
// Nicht im Laden (rare): kommen in furni-data.js dazu
export const RARE10 = {};
const MORE10 = [
  // nur aus dem Herzensbuch (gemeinsame Herzpunkte)
  ['herzkissen', 'Herz-Kissen', '💗', 0, 1, 'sitzen', 1, 1, { sit: true, rare: 'love' }], ['liebesschaukel', 'Liebesschaukel', '💞', 0, 1, 'sitzen', 2, 1, { sit: true, rare: 'love' }],
  ['sternennachtlicht', 'Sternen-Nachtlicht', '🌟', 0, 1, 'licht', 1, 1, { glow: true, rare: 'love' }], ['herzbogen', 'Herz-Rosenbogen', '💘', 0, 1, 'deko', 2, 1, { solid: false, rare: 'love' }],
  ['baldachinbett', 'Prinzessinnen-Himmelbett', '👑', 0, 1, 'betten', 2, 2, { bed: true, rare: 'love' }], ['herzbrunnen', 'Herzchen-Brunnen', '⛲', 0, 1, 'deko', 1, 1, { rare: 'love' }],
  // nur vom Blumenbinde-Tisch: Sträuße in der Vase – zum Aufstellen oder Verschenken
  ['rosenstrauss', 'Rosenstrauß', '🌹', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }], ['tulpenstrauss', 'Tulpenstrauß', '🌷', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }],
  ['wiesenstrauss', 'Wiesenstrauß', '💐', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }], ['lavendelstrauss', 'Lavendelstrauß', '💜', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }],
  ['pfingstrosenstrauss', 'Pfingstrosen-Strauß', '🩷', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }], ['regenbogenstrauss', 'Regenbogen-Strauß', '🌈', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }],
  ['sonnenblumenstrauss', 'Sonnenblumen-Strauß', '🌻', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }], ['vergissmeinnichtstrauss', 'Vergissmeinnicht-Strauß', '💙', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }],
];
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of MORE10) RARE10[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, ...x };
// Inselleben 14: Saisonkatalog (nur in ihrer Jahreszeit) und neue Sträuße & Kränze vom Blumenbinde-Tisch
const MORE14 = [
  ['bluetenlampe', 'Blüten-Stehlampe', '🌸', 0, 1, 'licht', 1, 1, { glow: true, rare: 'saison' }], ['pastellsessel', 'Pastell-Sessel', '🛋️', 0, 1, 'sitzen', 1, 1, { sit: true, rare: 'saison' }],
  ['eierkorb', 'Eierkorb', '🧺', 0, 1, 'deko', 1, 1, { rare: 'saison' }], ['veilchenbild', 'Veilchen-Bild', '🖼️', 0, 1, 'wand', 1, 1, { wall: true, rare: 'saison' }],
  ['fruehlingsteppich', 'Frühlingswiesen-Teppich', '🌼', 0, 1, 'teppiche', 2, 2, { rug: true, rare: 'saison' }],
  ['ventilator', 'Standventilator', '🌀', 0, 1, 'deko', 1, 1, { rare: 'saison' }], ['muschelspiegel', 'Muschel-Spiegel', '🐚', 0, 1, 'wand', 1, 1, { wall: true, rare: 'saison' }],
  ['limokrug', 'Limonaden-Krug', '🍋', 0, 1, 'deko', 1, 1, { rare: 'saison' }], ['surfregal', 'Surfbrett-Regal', '🏄', 0, 1, 'regale', 1, 1, { rare: 'saison' }],
  ['hawaiilampe', 'Hawaii-Lampe', '🌺', 0, 1, 'licht', 1, 1, { glow: true, rare: 'saison' }],
  ['kuerbislampe', 'Kürbis-Lampe', '🎃', 0, 1, 'licht', 1, 1, { glow: true, rare: 'saison' }], ['strickhocker', 'Strick-Hocker', '🧶', 0, 1, 'sitzen', 1, 1, { sit: true, rare: 'saison' }],
  ['apfelkiste', 'Apfelkiste', '🍎', 0, 1, 'deko', 1, 1, { rare: 'saison' }], ['laubgirlande', 'Laub-Girlande', '🍁', 0, 1, 'wand', 1, 1, { wall: true, rare: 'saison' }],
  ['kastanienschale', 'Kastanien-Schale', '🌰', 0, 1, 'deko', 1, 1, { rare: 'saison' }],
  ['winterdorf', 'Mini-Winterdorf', '🏘️', 0, 1, 'deko', 1, 1, { glow: true, rare: 'saison' }], ['kaminofen', 'Kaminofen', '🔥', 0, 1, 'deko', 1, 1, { glow: true, rare: 'saison' }],
  ['kakaotablett', 'Kakao-Tablett', '☕', 0, 1, 'deko', 1, 1, { rare: 'saison' }], ['sternlichterkette', 'Stern-Lichterkette', '⭐', 0, 1, 'wand', 1, 1, { wall: true, glow: true, rare: 'saison' }],
  ['norwegerteppich', 'Norweger-Teppich', '❄️', 0, 1, 'teppiche', 2, 2, { rug: true, rare: 'saison' }],
  ['veilchenstrauss', 'Veilchenstrauß', '💜', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }], ['irisstrauss', 'Schwertlilien-Strauß', '⚜️', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }],
  ['ranunkelstrauss', 'Ranunkel-Strauß', '🌼', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }], ['herbststrauss', 'Herbststrauß', '🍂', 0, 1, 'pflanzen', 1, 1, { rare: 'bind' }],
  ['kranz_fruehling', 'Frühlingskranz', '🌷', 0, 1, 'wand', 1, 1, { wall: true, rare: 'bind' }], ['kranz_sommer', 'Sommerkranz', '🌻', 0, 1, 'wand', 1, 1, { wall: true, rare: 'bind' }],
  ['kranz_herbst', 'Herbstkranz', '🍁', 0, 1, 'wand', 1, 1, { wall: true, rare: 'bind' }], ['kranz_winter', 'Winterkranz', '🎄', 0, 1, 'wand', 1, 1, { wall: true, rare: 'bind' }],
];
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of MORE14) RARE10[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, ...x };
// Inselleben 15 „Winterzauber“: Puzzletisch und fertige Puzzlebilder, Adventskalender und seine Geschenke, Polaroids
const MORE15 = [
  ['puzzletisch', 'Puzzletisch', '🧩', 0, 1, 'tische', 1, 1, { rare: 'i15' }], ['adventskalender', 'Adventskalender', '🎄', 0, 1, 'wand', 1, 1, { wall: true, rare: 'i15' }],
  ['nikolausstiefel', 'Nikolausstiefel', '👢', 0, 1, 'deko', 1, 1, { rare: 'advent' }], ['nussknacker', 'Nussknacker', '💂', 0, 1, 'deko', 1, 1, { rare: 'advent' }],
  ['adventsstern', 'Leuchtstern', '⭐', 0, 1, 'wand', 1, 1, { wall: true, glow: true, rare: 'advent' }], ['weihnachtspyramide', 'Weihnachtspyramide', '🎄', 0, 1, 'deko', 1, 1, { glow: true, rare: 'advent' }],
  ...['Abend auf der Insel', 'Leuchtturm am Morgen', 'Blumenwiese', 'Sternennacht', 'Winterhütte', 'Ballonfahrt zu zweit'].map((n, i) => ['puzzlebild' + (i + 1), 'Puzzle: ' + n, '🧩', 0, 1, 'wand', 1, 1, { wall: true, rare: 'puzzle' }]),
  ...[1, 2, 3, 4, 5, 6].map(n => ['polaroid' + n, 'Polaroid ' + n, '🖼️', 0, 1, 'wand', 1, 1, { wall: true, rare: 'pola' }]),
];
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of MORE15) RARE10[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, ...x };
// 🕹️ Inselleben 11 „Für zwei“: Greifautomat mit Kuscheltieren, Dinnertisch für zwei, Jahrestags-Bild
FURN2.greifautomat = { name: 'Greifautomat', icon: '🕹️', buy: 2800, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, glow: true };
FURN2.dinnertisch = { name: 'Dinnertisch für zwei', icon: '🕯️', buy: 3200, lvl: 2, cat: 'tische', w: 2, d: 1, solid: true, glow: true };
export const KUSCHEL = {
  kuscheltier_teddy: ['Kuschel-Teddy', '🧸', 14], kuscheltier_katze: ['Kuschel-Kätzchen', '🐱', 14], kuscheltier_pinguin: ['Kuschel-Pinguin', '🐧', 12],
  kuscheltier_kueken: ['Kuschel-Küken', '🐥', 12], kuscheltier_frosch: ['Kuschel-Frosch', '🐸', 11], kuscheltier_panda: ['Kuschel-Panda', '🐼', 10],
  kuscheltier_wal: ['Kuschel-Wal', '🐳', 9], kuscheltier_fuchs: ['Kuschel-Fuchs', '🦊', 9], kuscheltier_einhorn: ['Kuschel-Einhorn', '🦄', 6], kuscheltier_gold: ['Goldener Teddy', '🌟', 3],
};
for (const [id, [name, icon]] of Object.entries(KUSCHEL)) RARE10[id] = { name, icon, buy: 0, lvl: 1, cat: 'deko', w: 1, d: 1, solid: true, rare: 'plush' };
RARE10.jahrestagsbild = { name: 'Jahrestags-Bild', icon: '💍', buy: 0, lvl: 1, cat: 'wand', w: 1, d: 1, solid: false, wall: true, rare: 'love' };
// 🪴 Wintergarten (Inselleben 12): Rattan, Jute und ganz viel Grün
const WINTERGARTEN = [
  ['rattansessel', 'Rattansessel', '🪑', 1300, 2, 'sitzen', 1, 1, { sit: true }], ['rattansofa', 'Rattansofa', '🛋️', 2300, 3, 'sitzen', 2, 1, { sit: true }],
  ['rattantisch', 'Rattantisch', '🧺', 900, 2, 'tische'], ['rattanlampe', 'Rattan-Bogenlampe', '💡', 800, 2, 'licht', 1, 1, { glow: true }],
  ['juteteppich', 'Jute-Teppich', '🟤', 900, 1, 'teppiche', 2, 2, { rug: true }], ['makramee', 'Makramee-Ampel', '🧶', 600, 1, 'wand', 1, 1, { wall: true }],
  ['blumenfenster', 'Blumenfenster', '🪟', 1200, 2, 'wand', 1, 1, { wall: true }], ['geigenfeige', 'Geigenfeige', '🌿', 700, 1, 'pflanzen'],
  ['strelitzie', 'Strelitzie', '🌴', 900, 2, 'pflanzen'], ['gummibaum', 'Gummibaum', '🪴', 600, 1, 'pflanzen'], ['pampasvase', 'Pampas-Vase', '🌾', 500, 1, 'pflanzen'],
  ['kakteenregal', 'Kakteenregal', '🌵', 1000, 2, 'pflanzen'], ['pflanzenregal', 'Pflanzentreppe', '🪜', 1200, 3, 'pflanzen'],
];
for (const [id, name, icon, buy, lvl, cat, w = 1, d = 1, x = {}] of WINTERGARTEN) FURN2[id] = { name, icon, buy, lvl, cat, w, d, solid: !(x.rug || x.wall) && x.solid !== false, set: 'wintergarten', ...x };
// Serien-Bonus: wie viele Serien sind mit mindestens vier verschiedenen Stücken vertreten?
export function setsIn(keys, FURN) {
  const by = {};
  for (const k of keys) { const st = FURN[k]?.set; if (st) (by[st] ||= new Set()).add(k); }
  return Object.entries(by).filter(([, v]) => v.size >= SET_MIN).map(([k]) => k);
}
