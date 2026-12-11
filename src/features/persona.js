import { VIS37 } from '../data37.js';
// Inselleben 34 „Inselalltag“: Persönlichkeit der Nachbarn – acht Typen mit eigenen Sprüchen, ein Hobby und eine
// Floskel je Nachbar. Reine Daten (npc.js mischt die Sprüche in die Gespräche, world.js zeigt die Hobbys).
export const TYPES = {
  gemuetlich: ['gemütlich', ['Ich hab heute schon zweimal gefrühstückt. Man gönnt sich ja sonst nichts.', 'Ein Nickerchen in der Sonne … gibt es etwas Schöneres?', 'Eile mit Weile, sag ich immer. Vor allem mit Weile.', 'Ich überlege schon seit heute Morgen, was es zum Abendessen gibt.', 'Wer rastet, der … äh … rastet eben. Auch schön.']],
  sportlich: ['sportlich', ['Zwanzig Kniebeugen vor dem Frühstück – das weckt die Lebensgeister!', 'Wetten, ich bin schneller am Strand als du?', 'Muskeln wachsen nicht vom Zuschauen! Aber zuschauen ist auch okay.', 'Heute schon gedehnt? Ich zeig dir gern, wie das geht.', 'Ich trainiere für den Inselrekord im Dauerlauf. Noch gibt es keinen. Also halte ich ihn!']],
  vertraeumt: ['verträumt', ['Die Wolke da oben sieht aus wie ein Wal mit Hut. Siehst du es auch?', 'Manchmal frage ich mich, wohin die Wellen gehen, wenn sie fertig sind.', 'Ich habe heute Nacht von einer Insel aus Zuckerwatte geträumt.', 'Wenn man ganz still ist, hört man die Blumen wachsen. Glaube ich.', 'Oh! Entschuldige, ich war gerade ganz woanders.']],
  herzlich: ['herzlich', ['Schön, dass du da bist – der Tag ist gleich ein bisschen heller.', 'Hast du genug gegessen? Du siehst aus, als könntest du einen Keks vertragen.', 'Ich hab an dich gedacht, als ich die ersten Blumen heute gesehen habe.', 'Sag Bescheid, wenn du Hilfe brauchst. Dafür sind Nachbarn doch da!', 'Ein Lächeln kostet nichts und macht die ganze Insel wärmer.']],
  munter: ['munter', ['Heute wird der beste Tag der Woche, das spüre ich in den Zehenspitzen!', 'Ich könnte die ganze Insel umarmen! Passt aber nicht in meine Arme.', 'Rate mal, was ich gefunden habe! Nichts! Aber es war trotzdem aufregend!', 'Lass uns irgendwann ein Fest feiern. Einfach so. Für den Dienstag!', 'Ich hab so viel Energie, ich könnte Purzelbäume bis zum Leuchtturm schlagen!']],
  brummig: ['brummig', ['Früher waren die Sommer länger. Und die Kekse größer.', 'Hmpf. Schon wieder so ein fröhlicher Tag.', 'Ich sag ja nichts. Aber wenn ich was sagen würde …', 'Lärm, Trubel, gute Laune – na ja. Dich mag ich trotzdem.', 'Mein Rücken sagt, es gibt Regen. Mein Rücken irrt sich nie. Fast nie.']],
  vornehm: ['vornehm', ['Man muss die Dinge mit Stil tun – oder gar nicht.', 'Ich überlege, mein Wohnzimmer neu einzurichten. Zum dritten Mal diesen Monat.', 'Ein guter Tee braucht Zeit. Wie ein gutes Kompliment.', 'Dein Auftritt heute: tadellos. Wirklich.', 'Ich sammle keine Sachen. Ich kuratiere sie.']],
  fuersorglich: ['fürsorglich', ['Zieh dir was über, abends wird es frisch am Wasser.', 'Ich hab Suppe gekocht. Viel zu viel. Du nimmst doch was mit?', 'Pass auf dich auf, hörst du? Und trink genug.', 'Wenn dich jemand ärgert, sagst du es mir. Dann rede ich mal ein ernstes Wörtchen.', 'Du machst das gut. Das wollte ich nur mal gesagt haben.']],
};
// Hobby: Symbol, Name, Zeilen, Platz (relativ zu festen Punkten, siehe hobbySpot)
export const HOBBIES = {
  angeln: ['🎣', 'angelt', ['Pssst – gleich beißt einer an!', 'Beim Angeln denke ich an gar nichts. Herrlich.']],
  singen: ['🎵', 'singt', ['🎶 La la laaa … oh, hörst du zu?', '🎶 Insel im Wind, la la la …']],
  turnen: ['🤸', 'turnt', ['Und eins, und zwei – mach mit!', 'Noch zehn! … Na gut, noch drei.']],
  lesen: ['📖', 'liest', ['Gleich kommt die spannendste Stelle!', 'Dieses Buch hab ich schon viermal gelesen.']],
};
// [Typ, Hobby, Floskel]
export const PERSONA = {
  mira: ['herzlich', 'lesen', 'hihi'], bruno: ['gemuetlich', 'angeln', 'brumm'], pippa: ['munter', 'singen', 'quak'], hoppel: ['munter', 'turnen', 'hopp'],
  lio: ['sportlich', 'turnen', 'jawoll'], kalle: ['gemuetlich', 'angeln', 'mmh'], wanda: ['vertraeumt', 'lesen', 'blubb'],
  flocke: ['fuersorglich', 'lesen', 'määh'], pingo: ['sportlich', 'angeln', 'ahoi'], olli: ['munter', 'angeln', 'platsch'], kruemel: ['herzlich', 'turnen', 'mampf'],
  koko: ['vertraeumt', 'lesen', 'gääähn'], pia: ['vornehm', 'singen', 'oh là là'],
  rasmus: ['munter', 'turnen', 'tadaa'], ella: ['vornehm', 'lesen', 'schuhu'], fiete: ['brummig', 'angeln', 'tja'], nele: ['herzlich', 'singen', 'ach du'], momo: ['fuersorglich', 'singen', 'piep'], theo: ['brummig', 'lesen', 'hmpf'],
};
for (const [id, v] of Object.entries(VIS37)) PERSONA[id] = v.persona; // Inselleben 37
export const typeOf = id => TYPES[PERSONA[id]?.[0]] || null;
export const hobbyOf = id => PERSONA[id]?.[1] || null;
export const phraseOf = id => PERSONA[id]?.[2] || '';
// Floskel ans Satzende hängen: „Schöner Tag heute, quak!“
export const withPhrase = (line, id, own) => { const p = own || phraseOf(id); return p ? String(line).replace(/([.!?…]+)$/, `, ${p}$1`) : line; };
// Hobby-Zeit: jeden Tag zwei Stunden, je Nachbar zu einer anderen Zeit (10–17 Uhr)
const hash = id => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const hobbyHour = id => 10 + hash(id) % 6;
export const hobbyTime = (id, hour) => !!hobbyOf(id) && hour >= hobbyHour(id) && hour < hobbyHour(id) + 2;
