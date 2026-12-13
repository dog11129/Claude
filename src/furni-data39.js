// Inselleben 39 „Inselfieber“ – Möbel (reine Daten):
//  · Meerjungfrau-Reihe: Baupläne nur vom Otter (otter: true), gebaut aus Perlmutt und Strandgut
//  · Winterschmuck aus Zierkugeln (im Winter von den Bäumen geschüttelt), Wichtel-Geschenkeberg (Lichterfest)
//  · zehn Stücke für den Laden
// Sammlermodelle (modell_<tier>) hängt data.js an – sie brauchen die Tierlisten.
const meer = (name, icon, cat, w, d, craft, more = {}) => ({ name, icon, cat, w, d, lvl: 1, buy: 0, solid: true, rare: 'u39', excl: true, otter: true, craft, ...more });
const winter = (name, icon, cat, craft, more = {}) => ({ name, icon, cat, w: 1, d: 1, lvl: 1, buy: 0, solid: true, rare: 'u39', excl: true, gem: 1, craft, ...more });
export const FURN39 = {
  meer_bett:     meer('Muschelbett', '🐚', 'betten', 2, 2, { perlmutt: 4, herzmuschel: 3, holz: 10 }, { bed: true }),
  meer_sofa:     meer('Wellensofa', '🌊', 'sitzen', 2, 1, { perlmutt: 3, kauri: 3, holz: 8 }, { sit: true }),
  meer_sessel:   meer('Muschelsessel', '🐚', 'sitzen', 1, 1, { perlmutt: 2, jakobsmuschel: 2 }, { sit: true }),
  meer_tisch:    meer('Korallentisch', '🪸', 'tische', 1, 1, { perlmutt: 2, koralle: 2 }),
  meer_kommode:  meer('Schatzkommode', '🧰', 'deko', 1, 1, { perlmutt: 3, holz: 8 }),
  meer_lampe:    meer('Perlenlampe', '🔮', 'licht', 1, 1, { perlmutt: 2, sanddollar: 1 }, { glow: true, small: true }),
  meer_spiegel:  meer('Muschelspiegel', '🪞', 'deko', 1, 1, { perlmutt: 2, herzmuschel: 2 }),
  meer_harfe:    meer('Wellenharfe', '🎶', 'deko', 1, 1, { perlmutt: 4, koralle: 1 }),
  kugelkranz:    winter('Kugelkranz', '🎄', 'wand', { zierkugel: 4, holz: 2 }, { wall: true, solid: false }),
  leuchtstern:   winter('Leuchtstern', '⭐', 'licht', { zierkugel: 3 }, { glow: true, small: true }),
  kugelbaum:     winter('Kugelbäumchen', '🎄', 'pflanzen', { zierkugel: 6, holz: 4 }, { small: true }),
  kugelgirlande: winter('Kugelgirlande', '🔴', 'wand', { zierkugel: 5 }, { wall: true, solid: false }),
  wichtelberg:   { name: 'Geschenkeberg', icon: '🎁', cat: 'deko', w: 1, d: 1, lvl: 1, buy: 0, solid: true, rare: 'u39', excl: true },
  // Laden
  sitzsack:        { name: 'Sitzsack', icon: '🫘', buy: 520, lvl: 2, cat: 'sitzen', w: 1, d: 1, solid: true, sit: true },
  leiterregal:     { name: 'Leiterregal', icon: '🪜', buy: 780, lvl: 3, cat: 'deko', w: 1, d: 1, solid: true },
  teewagen:        { name: 'Teewagen', icon: '🫖', buy: 900, lvl: 3, cat: 'kueche', w: 1, d: 1, solid: true },
  kraeuterregal:   { name: 'Kräuterregal', icon: '🌿', buy: 640, lvl: 2, cat: 'pflanzen', w: 1, d: 1, solid: true },
  globusbar:       { name: 'Globus', icon: '🌍', buy: 1300, lvl: 4, cat: 'deko', w: 1, d: 1, solid: true },
  schminktisch:    { name: 'Schminktisch', icon: '💄', buy: 1250, lvl: 4, cat: 'deko', w: 1, d: 1, solid: true },
  garderobe:       { name: 'Garderobe', icon: '🧥', buy: 700, lvl: 2, cat: 'deko', w: 1, d: 1, solid: true },
  zimmerzelt:      { name: 'Zimmerzelt', icon: '⛺', buy: 1500, lvl: 5, cat: 'deko', w: 2, d: 2, solid: true },
  kaugummiautomat: { name: 'Kaugummiautomat', icon: '🔴', buy: 980, lvl: 3, cat: 'deko', w: 1, d: 1, solid: true, small: true },
  jukebox:         { name: 'Musikbox', icon: '🎵', buy: 2400, lvl: 6, cat: 'licht', w: 1, d: 1, solid: true, glow: true },
};
