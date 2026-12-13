// Inselleben 35: Texte für Gespräche mit Auswahl, Spitznamen, Streit, Fundsachen, Plaudereien unter Nachbarn (reine Daten).

// Frage des Tages: [Frage ({p} = Name), drei Antworten als [Text, Ton]]. Der Ton entscheidet, wem die Antwort gefällt.
export const QUESTIONS = [
  ['Sag mal, {p}: Was ist das Schönste an einem Regentag?', [['Mit Tee am Fenster sitzen', 'warm'], ['In Pfützen springen!', 'frech'], ['Dem Regen zuhören und nachdenken', 'klug']]],
  ['Wenn du einen Tag lang ein Tier wärst – welches?', [['Eine Katze auf der Ofenbank', 'warm'], ['Ein Delfin, der Saltos schlägt', 'frech'], ['Eine Eule, die alles weiß', 'klug']]],
  ['Was machst du, wenn du nicht schlafen kannst?', [['Warme Milch mit Honig', 'warm'], ['Heimlich an den Kühlschrank', 'frech'], ['Sterne zählen und benennen', 'klug']]],
  ['Ich überlege, was ich heute koche. Hast du eine Idee?', [['Suppe, die nach Zuhause riecht', 'warm'], ['Pfannkuchen – hoch geworfen!', 'frech'], ['Etwas mit Kräutern aus dem Garten', 'klug']]],
  ['Was ist ein gutes Geschenk für jemanden, den man mag?', [['Etwas Selbstgemachtes', 'warm'], ['Ein Streich mit Schleife drum', 'frech'], ['Ein Buch mit Widmung', 'klug']]],
  ['Glaubst du, die Fische im Teich erkennen uns?', [['Bestimmt, sie freuen sich immer', 'warm'], ['Nur, wenn wir Futter dabeihaben', 'frech'], ['Karpfen merken sich Gesichter, heißt es', 'klug']]],
  ['Was würdest du auf einer einsamen Insel vermissen?', [['Euch alle', 'warm'], ['Wir sind doch schon auf einer!', 'frech'], ['Eine gute Bibliothek', 'klug']]],
  ['Morgens oder abends – wann ist die Insel am schönsten?', [['Abends, wenn alle beisammen sind', 'warm'], ['Mittags, wenn was los ist!', 'frech'], ['Frühmorgens, wenn der Nebel steigt', 'klug']]],
  ['Ich hab mir den Zeh gestoßen. Was hilft?', [['Pusten und ein Pflaster', 'warm'], ['Auf einem Bein weiterhüpfen', 'frech'], ['Kühlen und hochlegen', 'klug']]],
  ['Wie würdest du unsere Insel in einem Wort beschreiben, {p}?', [['Zuhause', 'warm'], ['Abenteuerspielplatz', 'frech'], ['Kleinod', 'klug']]],
];
export const TONE = { gemuetlich: 'warm', sportlich: 'frech', vertraeumt: 'klug', herzlich: 'warm', munter: 'frech', brummig: 'klug', vornehm: 'klug', fuersorglich: 'warm' };
export const REPLY = { warm: 'Ach, das hast du schön gesagt.', frech: 'Haha! Genau mein Humor.', klug: 'Ein kluger Gedanke. Den merke ich mir.', no: 'Hm. So kann man es auch sehen.' };
// Spitznamen je Persönlichkeit
export const NICKS = { gemuetlich: ['Schnuckel', 'Kuschelkeks'], sportlich: ['Champ', 'Sportsfreund'], vertraeumt: ['Sternchen', 'Wolkenkind'], herzlich: ['Sonnenschein', 'Herzchen'],
  munter: ['Wirbelwind', 'Hüpfer'], brummig: ['Grünschnabel', 'Kleines'], vornehm: ['Goldstück', 'Juwel'], fuersorglich: ['Spätzchen', 'Schätzchen'] };
export const FEUD = ['die schönsten Blumen der Insel', 'das letzte Stück Kuchen', 'einen verliehenen Regenschirm', 'ein verlorenes Kartenspiel', 'zu lautes Singen am Morgen'];
export const LOST = [['ein Notizbuch', '📓'], ['einen Schlüsselbund', '🔑'], ['eine Brille', '👓'], ['einen einzelnen Handschuh', '🧤'], ['ein Täschchen', '👛']];
export const TRADE_WANT = ['apfel', 'kirsche', 'orange', 'pfirsich', 'birne', 'holz', 'stein'], TRADE_GIVE = ['topfpflanze', 'zimmerpalme', 'hocker', 'teeservice'];
// Was Nachbarn untereinander sagen, je nach Persönlichkeit ({n} = der andere)
export const TYPE_CHAT = {
  gemuetlich: ['Komm doch nachher auf einen Kakao vorbei, {n}.', 'Ich könnte schon wieder ein Nickerchen machen.'],
  sportlich: ['Wettrennen bis zum Steg, {n}?', 'Zwanzig Kniebeugen vor dem Frühstück – probier das mal!'],
  vertraeumt: ['Die Wolke da sieht aus wie du, {n}.', 'Manchmal frage ich mich, wohin der Wind geht.'],
  herzlich: ['Du siehst heute richtig gut aus, {n}!', 'Ich hab dir was gebacken. Also fast – es ist schon aufgegessen.'],
  munter: ['Hast du schon gehört, {n}? Nein? Ich auch nicht!', 'Heute passiert was Tolles, das spür ich.'],
  brummig: ['Früher war mehr Ruhe auf der Insel, {n}.', 'Hmpf. Schöner Tag. Leider.'],
  vornehm: ['Dein Kragen sitzt ein wenig schief, {n}. Reizend.', 'Ein Hauch mehr Stil, und die Insel wäre vollkommen.'],
  fuersorglich: ['Hast du heute genug getrunken, {n}?', 'Zieh dir was über, am Hafen zieht es.'],
};
// Treffen sich zwei, die gerade Streit haben, wird nicht geplaudert
export const FEUD_CHAT = ['Hmpf.', 'Pah!', 'Mit dir rede ich heute nicht, {n}.', 'Du weißt genau, was du gesagt hast, {n}!', '… (schaut demonstrativ weg)'];
export const TRASH_QUIP = { alterstiefel: 'Der passt … niemandem.', blechdose: 'Leer. Natürlich.', altreifen: 'Rund ist er noch.' };
