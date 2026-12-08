// Teil von extras3.js (siehe dort für den Ablauf: Aktionen, Laden, Morgen).
import { NPC_DATA } from '../data.js';
import { FURNITURE } from '../furni-data.js';
import * as S from '../state.js';
import * as X from '../extras.js';
import { fmt } from './util.js';
import { VIS37 } from '../data37.js';

// =====================================================================
// Nachbarzimmer einrichten: drei Wünsche je Nachbar, am Ende ein Dankeschön
// =====================================================================
export const NWISH = {
  mira: [{ t: 'Ich hätte so gern etwas zum Backen in meinem Zimmer – eine Küchenzeile oder einen Herd!', cat: 'kueche', n: 1 }, { t: 'Zwei Pflanzen, dann duftet es wie im Garten.', cat: 'pflanzen', n: 2 }, { t: 'Und einen weichen Teppich für kalte Füße am Morgen.', cat: 'teppiche', n: 1 }],
  bruno: [{ t: 'Ich brauche einen ordentlichen Tisch. Zum Schnitzen. Und zum Essen.', cat: 'tische', n: 1 }, { t: 'Im Winter friert es mich. Ein Kamin oder ein Kachelofen wäre schön.', keys: ['kamin', 'kachelofen'], n: 1 }, { t: 'Zwei gemütliche Sitzplätze – dann kann mich jemand besuchen.', cat: 'sitzen', n: 2 }],
  pippa: [{ t: 'Etwas vom Meer! Ein Aquarium, ein Buddelschiff oder eine Muschellampe!', keys: ['aquarium', 'buddelschiff', 'muschellampe', 'gluecksboje'], n: 1 }, { t: 'Zwei Lampen, damit ich abends meine Angelhaken sortieren kann.', cat: 'licht', n: 2 }, { t: 'Ein bunter Teppich wär toll!', cat: 'teppiche', n: 1 }],
  lio: [{ t: 'Meine Wände sind so leer. Zwei Bilder oder Wandschmuck, bitte!', cat: 'wand', n: 2 }, { t: 'Ein Künstler braucht einen Spiegel. Oder eine Staffelei. Oder eine Kristalllampe.', keys: ['standspiegel', 'staffelei', 'kristalllampe'], n: 1 }, { t: 'Mehr! Mindestens acht Sachen im Zimmer – ich liebe es voll.', total: 8 }],
  kalle: [{ t: 'Ein Tischchen für meinen Tee … rund wäre schön.', keys: ['teeservice', 'teetischchen', 'rundtisch', 'couchtisch'], n: 1 }, { t: 'Drei Pflanzen. Grün beruhigt.', cat: 'pflanzen', n: 3 }, { t: 'Und ein Sessel zum Versinken. Ein Ohrensessel vielleicht?', keys: ['sessel', 'ohrensessel', 'schaukelstuhl', 'mondsessel', 'haengesessel'], n: 1 }],
  wanda: [{ t: 'Für meine Forschung: ein Sternenglobus, eine Sternkarte, ein Teleskop oder ein Forschertisch!', keys: ['sternglobus', 'sternkarte', 'sternteleskop', 'forschertisch'], n: 1 }, { t: 'Zwei Dekosachen zum Nachdenken.', cat: 'deko', n: 2 }, { t: 'Etwas mit Wasser – ein Aquarium oder ein Zimmerbrunnen!', keys: ['aquarium', 'zimmerbrunnen'], n: 1 }],
  // Zugezogene (Inselleben 13)
  flocke: [{ t: 'Ich hätte so gern etwas Kuscheliges zum Sitzen – einen Sessel, ein Sofa oder ein dickes Kissen!', cat: 'sitzen', n: 1 }, { t: 'Zwei Lampen, bitte. Im Dunkeln zähle ich sonst Schäfchen … also mich.', cat: 'licht', n: 2 }, { t: 'Und jetzt richtig gemütlich: Insgesamt sechs Sachen von euch wären ein Traum!', total: 6 }],
  pingo: [{ t: 'Etwas vom Meer! Ein Aquarium, eine Seekiste oder eine Muschellampe – brrr, herrlich!', keys: ['aquarium', 'seekiste', 'muschellampe', 'muschelregal', 'buddelschiff'], n: 1 }, { t: 'Ein Teppich für meine kalten Füße wäre fein.', cat: 'teppiche', n: 1 }, { t: 'Noch ein bisschen mehr – sechs Sachen von euch, dann rutsche ich vor Freude!', total: 6 }],
  olli: [{ t: 'Ein Tisch zum Muschelnsortieren! Den brauche ich dringend.', cat: 'tische', n: 1 }, { t: 'Zwei Dekosachen zum Bestaunen, ja?', cat: 'deko', n: 2 }, { t: 'Sechs Sachen von euch – dann ist meine Bude perfekt!', total: 6 }],
  kruemel: [{ t: 'Ein Regal oder etwas für die Küche! Ich muss doch meine Vorräte hamstern.', cat: 'kueche', n: 1 }, { t: 'Zwei Pflanzen zum Verstecken spielen, bitte!', cat: 'pflanzen', n: 2 }, { t: 'Und noch mehr Krimskrams: sechs Sachen von euch!', total: 6 }],
  koko: [{ t: 'Drei Pflanzen … dann fühle ich mich wie im Wald.', cat: 'pflanzen', n: 3 }, { t: 'Etwas zum Hinsetzen und Dösen wäre himmlisch.', cat: 'sitzen', n: 1 }, { t: 'Sechs Sachen von euch, und ich ziehe nie wieder aus.', total: 6 }],
  pia: [{ t: 'Zwei Bilder oder Wandschmuck – meine Wände sind so kahl!', cat: 'wand', n: 2 }, { t: 'Ein Tischchen für meinen Tee, das wäre lieb.', cat: 'tische', n: 1 }, { t: 'Und zum Schluss: sechs Sachen von euch, dann ist es mein Traumzimmer!', total: 6 }],
  // Inselleben 34
  rasmus: [{ t: 'Eine Truhe oder Kiste für meine Fundstücke – die stapeln sich schon!', keys: ['kiste', 'seekiste', 'kapitaenstruhe', 'piratentruhe'], n: 1 }, { t: 'Zwei Dekosachen zum Bestaunen.', cat: 'deko', n: 2 }, { t: 'Sechs Sachen von euch, und mein Schatzzimmer ist komplett!', total: 6 }],
  ella: [{ t: 'Zwei Lampen zum Lesen, bitte. Ich bin nachts wach.', cat: 'licht', n: 2 }, { t: 'Etwas für die Wand – eine Sternkarte wäre himmlisch.', cat: 'wand', n: 1 }, { t: 'Sechs Sachen von euch, dann ist es hier wie in einer Bibliothek.', total: 6 }],
  fiete: [{ t: 'Einen ordentlichen Tisch. Aus Holz, versteht sich.', cat: 'tische', n: 1 }, { t: 'Was zum Sitzen. Nach der Arbeit will man die Füße hochlegen.', cat: 'sitzen', n: 1 }, { t: 'Sechs Sachen von euch – dann sag ich auch nichts mehr gegen eure Brücken.', total: 6 }],
  nele: [{ t: 'Drei Pflanzen! Man kann nie genug Grün haben.', cat: 'pflanzen', n: 3 }, { t: 'Einen Teppich für meine Hufe, das wäre lieb.', cat: 'teppiche', n: 1 }, { t: 'Sechs Sachen von euch, dann blüht hier alles.', total: 6 }],
  momo: [{ t: 'Etwas für die Küche! Wo soll ich sonst die ganzen Vorräte lassen?', cat: 'kueche', n: 1 }, { t: 'Einen Tisch für Gäste. Es soll ja jeder satt werden.', cat: 'tische', n: 1 }, { t: 'Sechs Sachen von euch, und ich koche für die ganze Insel!', total: 6 }],
  theo: [{ t: 'Einen Sessel. Einen richtigen. Kein neumodischer Kram.', cat: 'sitzen', n: 1 }, { t: 'Zwei Lampen, es wird früh dunkel.', cat: 'licht', n: 2 }, { t: 'Sechs Sachen von euch … hmpf. Das wäre schon schön.', total: 6 }],
};
for (const [id, v] of Object.entries(VIS37)) NWISH[id] = v.wishes; // Inselleben 37
export function roomStuff(s, id) {
  const R = S.roomOf(s, id), all = [...Object.entries(R.items), ...Object.entries(R.rugs), ...Object.entries(R.walls)];
  return all.filter(([k, o]) => FURNITURE[o?.k] && !o.npc && !(k === '-2,-1' && o.k === 'einzelbett' && !o.by)).map(([, o]) => o.k); // nur, was ihr hingestellt habt
}
export function wishOk(s, id, w) {
  const W = NWISH[id]?.[w], list = roomStuff(s, id);
  if (!W) return false;
  if (W.total) return list.length >= W.total;
  return list.filter(k => (W.keys ? W.keys.includes(k) : FURNITURE[k].cat === W.cat)).length >= W.n;
}
export const wishNow = (s, id) => NWISH[id]?.[s.nhome?.[id]?.w || 0] || null;
export function nwish(s, a, out) {
  const id = a.id;
  if (!NWISH[id] || S.hearts(s, id) < 3 || (!NPC_DATA[id] && !s.residents?.[id])) return false;
  s.nhome[id] ||= S.nroomBlank(id);
  const h = s.nhome[id];
  if (h.w >= NWISH[id].length) { out.taleSay = 'Mein Zimmer ist perfekt. Ich bin so glücklich hier – danke!'; return true; }
  if (!wishOk(s, id, h.w)) { out.taleSay = `Hmm … noch nicht ganz. ${NWISH[id][h.w].t}`; return true; }
  h.w++;
  X.befriend(s, id, 80);
  S.questEventX(s, 'nwish', 1, out);
  const pay = 600 * h.w;
  s.money += pay; s.stats.earned += pay;
  out.snd = 'love';
  if (h.w >= NWISH[id].length) {
    S.addInvX(s, 'traumlampe', 1);
    out.got = 'traumlampe';
    (s.diary ||= []).push({ day: s.day, icon: '🏠', text: `${X.pname(id)}s Zimmer fertig eingerichtet` });
    X.moment(s, 'nroom:' + id, '🏠', `${X.pname(id)}s Traumzimmer`, `Jeder Wunsch erfüllt – ${X.pname(id)} strahlt über das ganze Gesicht.`, out);
    out.taleSay = 'Mein Traumzimmer! Ich weiß gar nicht, was ich sagen soll … Hier, meine Traumlampe – sie soll jetzt bei dir leuchten!';
    out.msg = `🏠 Alle Wünsche erfüllt! +${fmt(pay)} Taler, 🌙 Traumlampe`;
    return true;
  }
  out.taleSay = `Oh, wie schön! Genau so hab ich mir das vorgestellt! Darf ich noch etwas wünschen? ${NWISH[id][h.w].t}`;
  out.msg = `🏠 Wunsch erfüllt! +${fmt(pay)} Taler, +💕`;
  return true;
}
