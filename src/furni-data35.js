// Inselleben 35 „Wie im Original“: Museumssockel (steht nur im Museum), acht Klangfiguren (nach Regentagen auszugraben)
// und drei Basteleien aus geangeltem Müll. Reine Daten.
export const KLANG35 = [['brummel', 'Brummel'], ['klimper', 'Klimper'], ['troet', 'Tröt'], ['pling', 'Pling'], ['dong', 'Dong'], ['wippel', 'Wippel'], ['summs', 'Summs'], ['rassel', 'Rassel']];
const one = { lvl: 1, w: 1, d: 1, buy: 0, rare: 'u35', excl: true };
export const FURN35 = {
  mus_sockel: { name: 'Museumssockel', icon: '🏛️', cat: 'deko', solid: true, ...one },
  ...Object.fromEntries(KLANG35.map(([id, name], i) => ['klang_' + id, { name: `Klangfigur „${name}“`, icon: '🎶', cat: 'deko', solid: true, small: true, klang: i + 1, ...one }])),
  stiefeltopf: { name: 'Stiefel-Blumentopf', icon: '🥾', cat: 'pflanzen', solid: true, small: true, craft: { alterstiefel: 1, holz: 1 }, ...one },
  dosenlaterne: { name: 'Dosenlaterne', icon: '🏮', cat: 'licht', solid: true, small: true, glow: true, craft: { blechdose: 2 }, ...one },
  reifenschaukel: { name: 'Reifenschaukel', icon: '🛞', cat: 'deko', solid: true, craft: { altreifen: 1, holz: 4 }, ...one },
};
