// Inselleben 34 „Inselalltag“: reine Tabellen (keine Abhängigkeiten) – mehr Fische, Insekten, Meerestiere,
// Fossilien, die sich zu Skeletten fügen, dazu Kopfschmuck zum Verschenken und Medizin. data.js hängt sie an.

// [id, Name, Symbol, Preis, Gewicht je Angelstufe, Jahreszeiten, Gewässer, Schattengröße]
export const FISH34 = [
  ['elritze', 'Elritze', '🐟', 90, [14, 12, 8], null, 'river', 1], ['groppe', 'Groppe', '🐟', 130, [10, 10, 8], ['spring', 'summer'], 'river', 1],
  ['aesche', 'Äsche', '🐟', 520, [4, 8, 10], ['autumn', 'winter'], 'river', 3], ['zander', 'Zander', '🐟', 950, [2, 6, 9], ['summer', 'autumn'], 'river', 4],
  ['aal', 'Aal', '🐍', 780, [3, 6, 8], ['summer'], 'river', 4], ['barbe', 'Barbe', '🐟', 340, [6, 9, 9], ['spring', 'summer'], 'river', 3],
  ['regenbogenforelle', 'Regenbogenforelle', '🌈', 640, [3, 7, 9], ['spring', 'autumn'], 'river', 3], ['stoer', 'Stör', '🐟', 5200, [0, 2, 4], ['autumn', 'winter'], 'river', 5],
  ['huchen', 'Huchen', '🐟', 3800, [0, 2, 4], ['winter'], 'river', 5],
  ['karausche', 'Karausche', '🐟', 110, [14, 12, 8], null, 'pond', 2], ['moderlieschen', 'Moderlieschen', '🐟', 70, [14, 10, 6], ['spring', 'summer'], 'pond', 1],
  ['sonnenbarsch', 'Sonnenbarsch', '🐠', 420, [5, 8, 9], ['summer'], 'pond', 2], ['bitterling', 'Bitterling', '🐟', 260, [7, 9, 8], ['spring'], 'pond', 1],
  ['schlammpeitzger', 'Schlammpeitzger', '🐍', 560, [3, 6, 8], ['autumn'], 'pond', 2], ['spiegelkarpfen', 'Spiegelkarpfen', '🎏', 880, [2, 5, 8], ['autumn', 'winter'], 'pond', 4],
  ['graskarpfen', 'Graskarpfen', '🎏', 1500, [1, 3, 6], ['summer'], 'pond', 4], ['schleierschwanz', 'Schleierschwanz', '🐠', 2400, [0, 2, 5], ['spring', 'summer'], 'pond', 2],
  ['sardine', 'Sardine', '🐟', 90, [16, 12, 8], null, 'sea', 1], ['wolfsbarsch', 'Wolfsbarsch', '🐟', 620, [4, 8, 9], ['summer', 'autumn'], 'sea', 4],
  ['seezunge', 'Seezunge', '🐟', 540, [5, 8, 8], ['spring', 'autumn'], 'sea', 3], ['knurrhahn', 'Knurrhahn', '🐟', 380, [6, 9, 8], ['winter', 'spring'], 'sea', 3],
  ['hornhecht', 'Hornhecht', '🐟', 460, [5, 8, 8], ['spring'], 'sea', 4], ['papageifisch', 'Papageifisch', '🐠', 1300, [1, 4, 7], ['summer'], 'sea', 3],
  ['clownfisch', 'Clownfisch', '🐠', 900, [2, 5, 7], ['summer'], 'sea', 1], ['doktorfisch', 'Doktorfisch', '🐠', 1200, [1, 4, 7], ['spring', 'summer'], 'sea', 2],
  ['muraene', 'Muräne', '🐍', 2800, [0, 3, 5], ['autumn'], 'sea', 5], ['zackenbarsch', 'Zackenbarsch', '🐟', 3400, [0, 2, 5], ['autumn', 'winter'], 'sea', 5],
  ['hammerhai', 'Hammerhai', '🦈', 9000, [0, 1, 3], ['autumn'], 'sea', 6], ['mantarochen', 'Mantarochen', '🐟', 6500, [0, 1, 3], ['summer', 'autumn'], 'sea', 5],
  ['seeteufel', 'Seeteufel', '🐡', 4200, [0, 2, 4], ['winter'], 'sea', 4],
];

// [id, Name, Symbol, Preis, Jahreszeiten, Tageszeit, Gewicht]
export const BUGS34 = [
  ['aurorafalter', 'Aurorafalter', '🦋', 420, ['spring'], 'day', 10], ['distelfalter', 'Distelfalter', '🦋', 380, ['summer'], 'day', 10],
  ['kaisermantel', 'Kaisermantel', '🦋', 900, ['summer'], 'day', 5], ['apollofalter', 'Apollofalter', '🦋', 1800, ['summer'], 'day', 3],
  ['schachbrettfalter', 'Schachbrettfalter', '🦋', 560, ['summer'], 'day', 7], ['c_falter', 'C-Falter', '🦋', 480, ['autumn'], 'day', 8],
  ['landkaertchen', 'Landkärtchen', '🦋', 620, ['spring', 'summer'], 'day', 6], ['segelfalter', 'Segelfalter', '🦋', 2200, ['spring'], 'day', 2],
  ['hummel', 'Hummel', '🐝', 260, ['spring', 'summer'], 'day', 10], ['heidelibelle', 'Heidelibelle', '🪰', 700, ['summer', 'autumn'], 'day', 5],
  ['heupferd', 'Grünes Heupferd', '🦗', 520, ['summer', 'autumn'], 'day', 6], ['gottesanbeterin', 'Gottesanbeterin', '🦗', 1500, ['autumn'], 'day', 3],
  ['streifenwanze', 'Streifenwanze', '🐞', 300, ['summer'], 'any', 8], ['mistkaefer', 'Mistkäfer', '🪲', 700, ['autumn', 'winter'], 'any', 5],
  ['nashornkaefer', 'Nashornkäfer', '🪲', 3200, ['summer'], 'night', 2], ['alpenbock', 'Alpenbock', '🪲', 2600, ['summer'], 'day', 2],
  ['prachtkaefer', 'Prachtkäfer', '🪲', 2000, ['summer'], 'day', 3], ['zikade', 'Zikade', '🦗', 450, ['summer'], 'day', 7],
  ['feldgrille', 'Feldgrille', '🦗', 340, ['summer', 'autumn'], 'night', 8], ['wasserlaeufer', 'Wasserläufer', '🦟', 280, ['spring', 'summer'], 'any', 8],
  ['ohrwurm', 'Ohrwurm', '🐛', 220, ['autumn'], 'night', 8], ['taubenschwaenzchen', 'Taubenschwänzchen', '🦋', 1300, ['summer'], 'day', 4],
  ['totenkopfschwaermer', 'Totenkopfschwärmer', '🦋', 3500, ['autumn'], 'night', 2], ['nachtpfauenauge', 'Nachtpfauenauge', '🦋', 1700, ['spring'], 'night', 3],
  // Gefährlich: Gewicht 0 – sie kommen nicht mit dem Kescherschwung, sondern jagen einen nachts (Index 9: 'danger', extras34.js)
  ['vogelspinne', 'Vogelspinne', '🕷️', 6000, ['spring', 'summer', 'autumn'], 'night', 0, null, null, 'danger'], ['skorpion', 'Skorpion', '🦂', 6000, ['summer', 'autumn'], 'night', 0, null, null, 'danger'],
];

// [id, Name, Symbol, Preis, Gewicht]
export const SEA34 = [
  ['miesmuschel', 'Miesmuschel', '🦪', 300, 14], ['venusmuschel', 'Venusmuschel', '🐚', 900, 9], ['wellhornschnecke', 'Wellhornschnecke', '🐚', 700, 9],
  ['schwimmkrabbe', 'Schwimmkrabbe', '🦀', 450, 12], ['porzellankrebs', 'Porzellankrebs', '🦀', 1000, 8], ['taschenkrebs', 'Taschenkrebs', '🦀', 1600, 6],
  ['languste', 'Languste', '🦞', 3800, 3], ['seespinne', 'Seespinne', '🦀', 2600, 4], ['kammstern', 'Kammstern', '⭐', 650, 10], ['sonnenstern', 'Sonnenstern', '☀️', 1500, 6],
  ['federstern', 'Federstern', '⭐', 800, 8], ['feuerqualle', 'Feuerqualle', '🪼', 1300, 6], ['kompassqualle', 'Kompassqualle', '🪼', 900, 8],
  ['seepocken', 'Seepocken', '🪨', 350, 12], ['seescheide', 'Seescheide', '🫧', 600, 9], ['federwurm', 'Federwurm', '🪶', 1200, 6],
  ['fadenschnecke', 'Fadenschnecke', '🐌', 2000, 5], ['sepia', 'Sepia', '🦑', 2400, 4], ['seepferdchen', 'Seepferdchen', '🐴', 3000, 3], ['perlboot', 'Perlboot', '🐚', 5000, 2],
];

// Skelette: acht Urzeit-Tiere aus je vier Teilen. Teil-Id: fx_<tier>_<teil>
export const SKELETONS = {
  trex: ['Tyrannosaurus', '🦖'], trice: ['Triceratops', '🦏'], stego: ['Stegosaurus', '🦕'], brachio: ['Brachiosaurus', '🦕'],
  ptera: ['Pteranodon', '🦅'], plesio: ['Plesiosaurus', '🐉'], mammut: ['Mammut', '🦣'], saebel: ['Säbelzahnkatze', '🐅'],
};
export const SKEL_PARTS = { kopf: 'Schädel', rumpf: 'Rumpf', schwanz: 'Schwanz', bein: 'Beine' };
const PART_NAME = { ptera: { schwanz: 'Flügel' }, plesio: { bein: 'Flossen' }, mammut: { schwanz: 'Stoßzähne' }, saebel: { schwanz: 'Wirbelsäule' } };
export const skelParts = id => Object.keys(SKEL_PARTS).map(p => `fx_${id}_${p}`);
export const skelOf = item => (item.startsWith('fx_') ? item.split('_')[1] : null);
// [id, Name, Symbol, Preis, Gewicht]
export const FOSSILS34 = Object.entries(SKELETONS).flatMap(([id, [name]], i) => Object.keys(SKEL_PARTS).map((p, j) =>
  [`fx_${id}_${p}`, `${name}: ${PART_NAME[id]?.[p] || SKEL_PARTS[p]}`, '🦴', 2200 + i * 150 + (p === 'kopf' ? 900 : j * 100), 5]));

// Kopfschmuck zum Verschenken: Nachbarn tragen, was sie zuletzt bekommen haben (extras34.js)
export const HATS34 = {
  strohhut: ['Strohhut', '👒', 600], bommelmuetze: ['Bommelmütze', '🧶', 600], blumenkranz: ['Blumenkranz', '🌼', 800],
  zylinder: ['Zylinder', '🎩', 1200], schleife: ['Haarschleife', '🎀', 500], kochmuetze: ['Kochmütze', '👨‍🍳', 700],
};
