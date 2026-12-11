// Inselleben 41 „Draußen daheim“ – Möbel (reine Daten): Schmuck aus Saisonmaterial und Seetang.
// Alles ohne Bauplan (gem: 1): wer das Material hat, baut es an der Werkbank.
const made = (name, icon, cat, craft, more = {}) => ({ name, icon, cat, w: 1, d: 1, lvl: 1, buy: 0, solid: true, rare: 'u41', excl: true, gem: 1, craft, ...more });
export const FURN41 = {
  // Herbst: Ahornblätter (mit dem Kescher aus der Luft gefangen)
  ahornkranz:  made('Ahornkranz', '🍁', 'wand', { ahornblatt: 5, ast: 2 }, { wall: true, solid: false }),
  ahornlampe:  made('Ahornlampe', '🍁', 'licht', { ahornblatt: 3, holz: 2 }, { glow: true, small: true }),
  ahorntisch:  made('Ahorntisch', '🍂', 'tische', { ahornblatt: 4, holz: 6 }),
  ahornhocker: made('Ahornhocker', '🍂', 'sitzen', { ahornblatt: 2, holz: 3 }, { sit: true }),
  // Winter: Schneeflocken
  frostkranz:  made('Frostkranz', '❄️', 'wand', { schneeflocke: 5 }, { wall: true, solid: false }),
  frostlampe:  made('Frostlampe', '❄️', 'licht', { schneeflocke: 3, eisen: 1 }, { glow: true, small: true }),
  frosttisch:  made('Eistisch', '🧊', 'tische', { schneeflocke: 4, stein: 4 }),
  frosthocker: made('Eishocker', '🧊', 'sitzen', { schneeflocke: 2, stein: 2 }, { sit: true }),
  // Seetang (beim Tauchen)
  tangvorhang: made('Tangvorhang', '🌿', 'wand', { seetang: 5 }, { wall: true, solid: false }),
  tanglampe:   made('Tanglampe', '🌿', 'licht', { seetang: 3, herzmuschel: 1 }, { glow: true, small: true }),
  tangkorb:    made('Tangkorb', '🧺', 'deko', { seetang: 4 }, { small: true }),
};
