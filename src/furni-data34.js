import { VIS37 } from './data37.js';
// Inselleben 34 „Inselalltag“: Möbel, die es nur im Spielverlauf gibt – Fotos der Nachbarn (beste Freundschaft),
// Kunstwerke vom Kunsthändler (echt oder gefälscht) und Mini-Skelette (vollständige Skelette im Museum).
// Reine Daten; Modelle: src/models-34.js. Neue Schlüssel nur anhängen.

// Porträtfarben: [Fell, Gesicht, Kleidung, Ohren: r rund | p spitz | b Schnabel | n keine | s seitlich]
export const PHOTO34 = {
  mira: [0x8d5f3d, 0xf8e7cf, 0xf3a0b5, 'r', 'Mira'], bruno: [0x9b6b43, 0xebd3ae, 0x5f9467, 'r', 'Bruno'], pippa: [0xfffcf4, 0xfffcf4, 0xffcf3a, 'b', 'Pippa'],
  lio: [0xef8a3c, 0xfff4e6, 0x3fb6a8, 'p', 'Lio'], kalle: [0xc08a56, 0xe8cfa8, 0x8fd694, 'r', 'Kalle'], wanda: [0xf27fae, 0xffd0e0, 0x6a5acd, 's', 'Wanda'],
  flocke: [0xf6f2ea, 0x3b3232, 0x9fd0ff, 's', 'Flocke'], pingo: [0x2f3a52, 0xffffff, 0xff6b6b, 'b', 'Pingo'], olli: [0x8a6040, 0xe9d2b4, 0x7fd8d0, 'r', 'Olli'],
  kruemel: [0xf0b46a, 0xfff2e0, 0xffd23f, 'r', 'Krümel'], koko: [0x9aa0a8, 0xd8dce0, 0x8fd694, 'r', 'Koko'], pia: [0xfbfbfb, 0xfbfbfb, 0xff8fab, 'r', 'Pia'],
  rasmus: [0x8a8a92, 0xe8e8ee, 0xffb347, 'r', 'Rasmus'], ella: [0xa8825a, 0xf0e0c0, 0x6a5acd, 'b', 'Ella'], fiete: [0x7a5234, 0xd8b890, 0x5aa0d8, 'r', 'Fiete'],
  nele: [0xc89060, 0xf4e4c8, 0x8fd694, 's', 'Nele'], momo: [0xc8c8d0, 0xf4f0f0, 0xffd23f, 'r', 'Momo'], theo: [0x4a4a52, 0xf4f4f4, 0xb85a3a, 'r', 'Theo'],
};
for (const [id, v] of Object.entries(VIS37)) PHOTO34[id] = [...v.photo, v.name]; // Inselleben 37
// Kunstwerke: [id, Name, Art]. Jedes gibt es echt (kunst_<id>) und als Fälschung (kunst_<id>_f) mit einem sichtbaren Unterschied.
export const ART34 = [
  ['abendhafen', 'Abend am Hafen', 'bild'], ['seerosenteich', 'Seerosen am Teich', 'bild'], ['apfelstill', 'Stillleben mit Äpfeln', 'bild'], ['bergsee', 'Bergsee im Morgenlicht', 'bild'],
  ['mohnfeld', 'Mohnfeld', 'bild'], ['fensterkatze', 'Katze am Fenster', 'bild'], ['leuchtturmnacht', 'Leuchtturm bei Nacht', 'bild'], ['kraniche', 'Tanzende Kraniche', 'bild'],
  ['herbstallee', 'Herbstallee', 'bild'], ['sternennacht', 'Sternenhimmel über der Insel', 'bild'],
  ['denkerfrosch', 'Grübelnder Frosch', 'statue'], ['muschelfee', 'Die Muschelfee', 'statue'], ['steinhase', 'Lauschender Hase', 'statue'], ['wellenreiter', 'Der Wellenreiter', 'statue'],
];
export const ART_REAL = ART34.map(a => 'kunst_' + a[0]);
export const isFake = id => /^kunst_.*_f$/.test(id);
const SKEL = { trex: 'Tyrannosaurus', trice: 'Triceratops', stego: 'Stegosaurus', brachio: 'Brachiosaurus', ptera: 'Pteranodon', plesio: 'Plesiosaurus', mammut: 'Mammut', saebel: 'Säbelzahnkatze' };

export const FURN34 = {};
const rare = { buy: 0, lvl: 1, w: 1, d: 1, rare: 'u34', excl: true };
for (const [id, v] of Object.entries(PHOTO34)) FURN34['foto_' + id] = { name: `Foto von ${v[4]}`, icon: '🖼️', cat: 'deko', solid: false, small: true, ...rare };
for (const [id, name, kind] of ART34) for (const f of ['', '_f']) FURN34[`kunst_${id}${f}`] = kind === 'bild'
  ? { name: `Gemälde „${name}“`, icon: '🖼️', cat: 'wand', solid: false, wall: true, ...rare } : { name: `Statue „${name}“`, icon: '🗿', cat: 'deko', solid: true, ...rare };
for (const [id, name] of Object.entries(SKEL)) FURN34['skelett_' + id] = { name: `Mini-Skelett: ${name}`, icon: '🦴', cat: 'deko', solid: true, ...rare };
