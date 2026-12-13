// Inselleben 33 „Meisterbeute“: Zubehör für die Werkzeuge (Krämerladen ➜ Werkzeuge). Sechs Teile, je drei Stufen:
// mehr Beute, Seltenes öfter – und Legenden, die es nur mit Zubehör gibt. Kein eigener Zustand: die Stufen stehen in
// s.up (bait, lure, pick, resin, basket, lamp) und gelten wie alle Ausbauten für die ganze Insel.
const lv = (s, k) => Math.max(0, Math.min(3, s.up?.[k] | 0));
const chance = (s, k, p) => Math.random() < p[lv(s, k)];
const LEGEND = [0, 0, 0.02, 0.04];

// Angel, Kescher, Tauchen: Seltenes (ab 1.000 Taler) wiegt mehr; ab Stufe 2 manchmal ein Stück mehr
export const rareX = (s, k) => [1, 1.4, 1.9, 2.5][lv(s, k)];
export const extra = (s, k) => chance(s, k, [0, 0, 0.15, 0.3]);
export const legendFish = (s, where) => (chance(s, 'bait', LEGEND) ? { river: 'koenigslachs', pond: 'kaiserkoi', sea: 'quastenflosser' }[where] || null : null);
export const legendBug = (s, night) => (chance(s, 'lure', LEGEND) ? (night ? 'mondspinner' : 'regenbogenfalter') : null);
// Tauchen: Perlen öfter, mit Stufe 3 ist jede fünfte schwarz; die Riesenmuschel gibt es nur mit Lampe
export function diveFind(s) {
  if (chance(s, 'lamp', [0.04, 0.05, 0.065, 0.08])) return lv(s, 'lamp') >= 3 && Math.random() < 0.2 ? 'schwarzeperle' : 'perle';
  return chance(s, 'lamp', LEGEND) ? 'riesenmuschel' : null;
}

// Spitzhacke: ein Stück Material mehr und manchmal ein Edelstein – [id, Gewicht, ab Stufe]
const ORE = [['kristall', 30, 1], ['amethyst', 30, 1], ['rubin', 14, 2], ['saphir', 14, 2], ['opal', 7, 3], ['diamant', 5, 3]];
export const pickMore = s => chance(s, 'pick', [0, 0.35, 0.65, 1]);
export function pickGem(s) {
  if (!chance(s, 'pick', [0, 0.04, 0.06, 0.09])) return null;
  const list = ORE.filter(o => o[2] <= lv(s, 'pick'));
  let r = Math.random() * list.reduce((n, o) => n + o[1], 0);
  for (const o of list) if ((r -= o[1]) < 0) return o[0];
  return list[0][0];
}

// Harzmesser: beim Hacken tropft Harz – meist eine Harzperle, ab Stufe 2 auch Bernstein, mit Stufe 3 selten Goldharz
export function resinDrop(s) {
  if (!chance(s, 'resin', [0, 0.04, 0.06, 0.08])) return null;
  const l = lv(s, 'resin'), r = Math.random();
  return l >= 3 && r < 0.1 ? 'goldharz' : l >= 2 && r < 0.35 ? 'bernstein' : 'harzperle';
}

// Erntekorb: mehr Obst je Baum, öfter ein Stück mehr vom Beet, selten eine Sonnenfrucht
export const fruitMore = s => [0, 1, 1, 2][lv(s, 'basket')];
export const cropMore = s => (chance(s, 'basket', [0, 0.2, 0.4, 0.6]) ? 1 : 0);
export const sunFruit = s => chance(s, 'basket', [0, 0, 0.05, 0.1]);
