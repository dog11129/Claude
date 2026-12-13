// Inselleben 41 „Draußen daheim“: reine Daten ohne Abhängigkeiten – drei Bachfische (nur im Bachbecken der Blütenwiese),
// drei Bastelmaterialien und vier Sträucher, die je in einer Jahreszeit blühen. data.js, itemmodels.js und lore35.js hängen sie ein.

// Fische: [id, Name, Symbol, Preis, Gewicht je Angel-Stufe 1..3, Jahreszeiten|null, Ort, Schattengröße 1..6]
// Ort 'bach': beißen nirgends sonst (state.fish kennt nur Fluss, Teich, Meer) – geangelt wird über extras41.bach41
export const FISH41 = [
  ['bachschmerle', 'Bachschmerle', '🐟', 180, [30, 26, 22], null, 'bach', 1],
  ['bachforelle', 'Bachforelle', '🐠', 420, [14, 18, 20], null, 'bach', 3],
  ['muehlkoppe', 'Mühlkoppe', '🐟', 950, [4, 8, 11], ['spring', 'autumn', 'winter'], 'bach', 2],
];
// Aussehen: [Rücken, Bauch, Flossen, Form, Muster]
export const FISH_LOOK41 = {
  bachschmerle: [0x9a8a5a, 0xe8dcb0, 0x7a6a40, 'long', 0x5a4a2a], bachforelle: [0x7a7a4a, 0xf2e2a8, 0xc8823a, 'fish', 0xd8402a], muehlkoppe: [0x6a5a48, 0xd8c8a8, 0x8a7458, 'deep', 0x3a3028],
};
// Fangspruch und Museumswissen (lore35.js)
export const LORE41 = {
  bachschmerle: ['Flink wie ein Schatten am Kiesgrund.', 'Bachschmerlen tasten mit sechs Barteln den Grund ab und verstecken sich tagsüber unter Steinen.'],
  bachforelle: ['Rote Punkte, kaltes Wasser, großes Glück.', 'Jede Bachforelle trägt ihr eigenes Punktmuster – so einmalig wie ein Fingerabdruck.'],
  muehlkoppe: ['Dicker Kopf, kleiner Fisch.', 'Die Mühlkoppe hat keine Schwimmblase: Sie hüpft über den Bachgrund, statt zu schwimmen, und das Männchen bewacht die Eier.'],
};
// Bastelmaterial (ITEMS)
export const ITEMS41 = {
  ahornblatt:   { name: 'Ahornblatt',   icon: '🍁', sell: 90,  cat: 'mat', xp: 1, desc: 'Tanzt im Herbst durch die Luft – mit dem Kescher fangen, für Herbstschmuck an der Werkbank' },
  schneeflocke: { name: 'Schneeflocke', icon: '❄️', sell: 110, cat: 'mat', xp: 1, desc: 'Schwebt im Winter über die Insel – mit dem Kescher fangen, für Frostschmuck an der Werkbank' },
  seetang:      { name: 'Seetang',      icon: '🌿', sell: 70,  cat: 'mat', xp: 1, desc: 'Beim Tauchen aus dem Meeresgras gezupft – für Tang-Möbel an der Werkbank' },
};
// Sträucher (PLACE): grün das ganze Jahr, in ihrer Jahreszeit voller Blüten (bloom; world.js zeigt dann das Modell <name>_ready)
const shrub = (name, icon, buy, bloom, when) => ({ name, icon, buy, lvl: 2, kind: 'deco', solid: 1, garden: 1, bloom, desc: `Blüht ${when} – sonst ein grüner Strauch` });
export const PLACE41 = {
  azalee:     shrub('Azalee', '🌺', 900, 'spring', 'im Frühling'),
  hibiskus:   shrub('Hibiskus', '🌺', 900, 'summer', 'im Sommer'),
  duftbluete: shrub('Duftblüte', '🌼', 900, 'autumn', 'im Herbst'),
  kamelie:    shrub('Kamelie', '🌹', 900, 'winter', 'im Winter'),
};
