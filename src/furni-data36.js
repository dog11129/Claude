// Inselleben 36 „Noch näher dran“: zwölf Sternzeichen-Leuchten (Bauplan aus Sternschnuppen-Nächten), Feststücke vom Federfest,
// die Festtafel vom Erntefest, Hecke und Heckenfigur aus dem Irrgarten. Reine Daten.
import { ZODIAC } from './talk36.js';
const one = { lvl: 1, w: 1, d: 1, buy: 0, rare: 'u36', excl: true };
export const FURN36 = {
  ...Object.fromEntries(ZODIAC.map(([id, name, icon]) => ['zeichen_' + id, { name: `${name}-Leuchte`, icon, cat: 'licht', solid: true, small: true, glow: true, star: true, craft: { zeichensplitter: 1, sternsplitter: 2 }, ...one }])),
  federlampe: { name: 'Federlampe', icon: '🪶', cat: 'licht', solid: true, small: true, glow: true, ...one },
  federfaecher: { name: 'Federfächer', icon: '🪭', cat: 'deko', solid: true, small: true, ...one },
  festtrommel: { name: 'Festtrommel', icon: '🥁', cat: 'deko', solid: true, ...one },
  festtafel: { name: 'Festtafel', icon: '🥧', cat: 'deko', solid: true, ...one },
  irr_hecke: { name: 'Irrgarten-Hecke', icon: '🌿', cat: 'pflanzen', solid: true, ...one },
  heckenfigur: { name: 'Heckenfigur', icon: '🐇', cat: 'pflanzen', solid: true, ...one },
};
