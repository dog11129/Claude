// Inselleben 41 „Draußen daheim“ – Texte und Tabellen (reine Daten).
// Verschenkkiste vor dem Rathaus: höchstens so viele Fächer; Nachbarn legen morgens etwas hinein, solange Platz ist
export const KISTE_MAX = 8, KISTE_NPC_MAX = 4, KISTE_KEEP = 3; // KEEP: nach so vielen Tagen räumen Nachbarn ihr Fach wieder leer
export const KISTE_GIFTS = [['apfel', 3], ['kirsche', 3], ['orange', 3], ['pfirsich', 3], ['birne', 3], ['holz', 5], ['stein', 4], ['lehm', 3], ['ast', 5], ['honig', 1], ['heu', 2],
  ['herzmuschel', 2], ['jakobsmuschel', 1], ['s_tulpe', 3], ['s_kosmee', 3], ['kiefernzapfen', 3], ['waldmoos', 2], ['geschenkpapier', 1], ['medizin', 1]];
export const KISTE_SAY = ['Hab ich übrig – greift zu!', 'Für euch, einfach so.', 'Lag bei mir nur herum.', 'Vielleicht könnt ihr das brauchen?', 'Ein kleiner Gruß aus meinem Garten.'];
// Saisonmaterial in der Luft: [Gegenstand, Symbol, Name, Fang-Text]
export const DRIFT = { autumn: ['ahornblatt', '🍁', 'Ahornblatt'], winter: ['schneeflocke', '❄️', 'Schneeflocke'] };
export const DRIFT_N = 6, DRIFT_MAX = 30;
// Bachbecken der Blütenwiese: so oft beißt es am Tag; dazu zwei Fische, die es auch im Fluss gibt
export const BACH_MAX = 8, BACH_EXTRA = [['gruendling', 14], ['forelle', 8]];
// Baumkronenpfad: was in den Nestern liegt (je Nest und Spieler einmal am Tag)
export const NEST_LOOT = [['feder', 40], ['kiefernzapfen', 30], ['harz', 18], ['eulenfeder', 10], ['goldharz', 2]];
// Lorenfahrt: so viele Kristalle stecken am Gleis; je Kristall Taler, je drei ein Kristall, für alle ein Edelstein
export const LORE_N = 12, LORE_PAY = 40, LORE_GEMS = ['amethyst', 'rubin', 'saphir'];
// Seetang: so oft hängt beim Tauchen einer dran
export const TANG_CHANCE = 0.4;
