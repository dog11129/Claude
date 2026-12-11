// Inselleben 36 „Noch näher dran“: Texte und Tabellen (reine Daten) – Feste, Besuch, Briefe, Kescher-Streich, Sternzeichen,
// Glücksfarbe. Die Regeln stehen in extras36.js.

// Federfest (Frühling, 2. Tag): drei gleiche Federn gegen ein Feststück, die seltene goldene zählt allein
export const FEATHERS = ['feder_rot', 'feder_blau', 'feder_gold'];
export const FEATHER_TRADE = { feder_rot: [3, 'federlampe'], feder_blau: [3, 'federfaecher'], feder_gold: [1, 'festtrommel'] };

// Erntefest (Herbst, 3. Tag): Koch Bertram braucht Zutaten für vier Gerichte
export const DISHES = [
  ['Kürbissuppe', '🎃', { kuerbis: 2, karotte: 2 }],
  ['Erntebrot', '🍞', { weizen: 4 }],
  ['Ofengemüse', '🍅', { tomate: 2, kartoffel: 2, mais: 1 }],
  ['Apfelkompott', '🍎', { apfel: 3 }],
];

// Sternzeichen: zwölf Zeichen übers Jahr (28 Tage), je eine Leuchte – der Bauplan kommt in einer Sternschnuppen-Nacht seines Zeichens
export const ZODIAC = [
  ['widder', 'Widder', '♈'], ['stier', 'Stier', '♉'], ['zwillinge', 'Zwillinge', '♊'], ['krebs', 'Krebs', '♋'], ['loewe', 'Löwe', '♌'], ['jungfrau', 'Jungfrau', '♍'],
  ['waage', 'Waage', '♎'], ['skorpion', 'Skorpion', '♏'], ['schuetze', 'Schütze', '♐'], ['steinbock', 'Steinbock', '♑'], ['wassermann', 'Wassermann', '♒'], ['fische', 'Fische', '♓'],
];

// Glücksfarbe: Farbton des Oberteils in sechs Gruppen (−1 = Weiß, Grau, Schwarz – zählt nie)
export const LUCKY = ['Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Lila oder Rosa'];
export function hueClass(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(typeof hex === 'number' ? hex.toString(16).padStart(6, '0') : String(hex || ''));
  if (!m) return -1;
  const n = parseInt(m[1], 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.12 || mx < 0.15) return -1;
  const h = (60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360;
  return h < 15 || h >= 352 ? 0 : h < 45 ? 1 : h < 70 ? 2 : h < 170 ? 3 : h < 260 ? 4 : 5;
}

// Kescher-Streich: erst verdutzt, dann genervt, dann beleidigt (ohne Folgen)
export const BONK = [
  ['Huch?!', 'Nanu – was war das?', 'Oh! Du hast mich erschreckt.'],
  ['Hey! Ich bin doch kein Schmetterling.', 'Lass das, das kitzelt!', 'Noch einmal und ich fange DICH.'],
  ['Hmpf. Sehr witzig.', 'Jetzt reicht es aber wirklich!', 'Ich rede erst wieder mit dir, wenn der Kescher weg ist.'],
];
export const FLEA_SAY = 'Mich juckt es heute so … (kratz, kratz) Ob da ein Floh sitzt? Mit dem Kescher bekämst du ihn bestimmt.';
export const FLEA_THANKS = ['Ahhh, endlich Ruhe! Danke – du hast einen Floh gefangen.', 'Erwischt! Du bist meine Rettung.'];

// Bastelnde Nachbarn
export const CRAFT_SAY = ['Ich bastle gerade an etwas – willst du sehen, wie es geht?', 'Schau mal, was ich hier zusammenschraube! Den Plan dazu schenke ich dir gern.'];

// Besuch bei euch zu Hause: ein Satz je Möbelart, sonst etwas Allgemeines
export const VISIT_CAT = {
  sitzen: 'Darf ich mich setzen? Das sieht furchtbar gemütlich aus.', licht: 'Dieses Licht! So eine Lampe hätte ich auch gern.', pflanzen: 'Deine Pflanzen sehen prächtig aus – redest du mit ihnen?',
  deko: 'So viele hübsche Kleinigkeiten. Hier gibt es an jeder Ecke etwas zu entdecken.', wand: 'An euren Wänden könnte ich mich nicht sattsehen.', betten: 'Das Bett sieht aus, als käme man nie wieder heraus.',
};
export const VISIT_ANY = ['Schön habt ihr es hier!', 'Hier riecht es nach Zuhause.', 'Ich komme viel zu selten vorbei.', 'Darf ich noch ein bisschen bleiben?'];
export const VISIT_HELLO = 'Klopf, klopf! Ich war gerade in der Gegend und dachte, ich schaue mal bei euch herein.';
export const INVITE_SAY = 'Komm doch heute bei mir zu Hause vorbei – ich habe Tee gekocht und etwas für dich beiseitegelegt!';
export const INVITE_HOME = 'Da bist du ja! Setz dich, der Tee ist noch warm. Und das hier ist für dich.';

// Wiedersehen nach einer Pause
export const BACK = ['{p}! Da bist du ja wieder – {n} Tage warst du weg. Die Insel war ganz still ohne dich.', 'Na endlich, {p}! {n} Tage ohne dich – wir haben schon Wetten abgeschlossen, wann du wiederkommst.', 'Oh, {p}! Nach {n} Tagen! Ich habe dir so viel zu erzählen.'];

// Briefe an Nachbarn: Antwort am nächsten Morgen
export const LETTER_REPLY = ['über deinen Brief habe ich mich riesig gefreut. Ich habe ihn gleich zweimal gelesen!', 'Post von dir! Der Tag war gerettet.', 'danke für deine lieben Zeilen. So etwas hebe ich auf.'];
export const PHRASE_SPREAD = 'Das sagt {a} neuerdings ständig – jetzt bekomme ich es nicht mehr aus dem Kopf.';
