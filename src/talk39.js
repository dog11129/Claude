// Inselleben 39 „Inselfieber“ – Texte und Tabellen (reine Daten, alles eigene Texte).
// Sammler: dienstags der Insektenfreund, donnerstags der Angelfreund (weekday: 0 = Sonntag)
export const COLLECT = {
  bug: { id: 'emil', wd: 2, name: 'Emil', icon: '🔍', what: 'Insekten', hello: 'Sechs Beine sind genau richtig viele! Zeig her, was krabbelt und flattert – ich zahle anderthalbmal so viel wie der Laden. Und aus drei gleichen baue ich dir ein Modell.' },
  fish: { id: 'hein', wd: 4, name: 'Hein', icon: '🎣', what: 'Fische und Meerestiere', hello: 'Moin! Alles, was Flossen, Scheren oder Fangarme hat, nehme ich zum anderthalbfachen Preis. Drei gleiche? Dann schnitze ich dir ein Modell daraus.' },
};
export const COL_PAY = 1.5, COL_MODEL_N = 3;
export const OTTER_SAY = [
  'Eine Muschel ist wie ein guter Gedanke: außen unscheinbar, innen schimmert es.',
  'Das Meer vergisst nichts. Es legt nur alles ein bisschen weiter weg.',
  'Wer auf dem Rücken treibt, sieht den Himmel zuerst.',
  'Die Flut kommt immer wieder. Warum also dem Wasser hinterherlaufen?',
  'Ein Stein ist auch nur ein sehr geduldiger Fisch.',
  'Man kann nicht zweimal in dieselbe Welle steigen. Ich hab es versucht.',
  'Hunger ist die ehrlichste Uhr, die ich kenne.',
  'Perlmutt entsteht aus einem Sandkorn, das nicht aufgegeben hat.',
];
export const WICHTEL_SAY = [
  'Für mich? Oh, wie schön! Frohes Lichterfest, {p}!', 'Ein Wichtelgeschenk! Ich packe es erst heute Abend aus. Vielleicht. Wahrscheinlich sofort.',
  'Du bist ein Schatz, {p}. Der Lichterbaum leuchtet heute nur halb so hell wie du.', 'Danke, {p}! Das stelle ich gleich neben den Kamin.',
  'Hach! Genau das hatte ich mir gewünscht. Glaube ich. Frohes Fest!', 'Dankeschön! Komm später vorbei – es gibt Plätzchen.',
];
export const STING_SAY = ['Ach du liebe Zeit, dein Auge! Hast du dich mit den Wespen angelegt? Da hilft nur Medizin – oder eine Nacht Schlaf.', 'Autsch, {p}! Das sieht nach einem Wespenstich aus. Nimm schnell Medizin, dann schwillt es ab.', 'Oje, dich hat es erwischt! Beim nächsten Mal: Kescher schwingen oder ab ins Haus.'];
// Geräuschkulisse je Zimmer
export const AMB = { meer: ['🌊', 'Meeresrauschen'], regen: ['🌧️', 'Regen am Fenster'], kamin: ['🔥', 'Kaminknistern'], grillen: ['🦗', 'Grillen bei Nacht'], wind: ['🍃', 'Wind ums Haus'] };
// Fotomodus: Filter und Rahmen
export const FILTERS = [['', 'Ohne'], ['warm', 'Warm'], ['kuehl', 'Kühl'], ['kraeftig', 'Kräftig'], ['sw', 'Schwarz-Weiß'], ['alt', 'Altes Foto'], ['traum', 'Traum']];
export const FRAMES = [['', 'Ohne'], ['sofort', 'Sofortbild'], ['film', 'Filmstreifen'], ['herz', 'Herzchen'], ['holz', 'Holzrahmen']];
export const MOVE_PRICE = 5000, STAMP_BASE = 300, KUGEL_MAX = 8;
