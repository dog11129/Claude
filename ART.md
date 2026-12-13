# Schönere Modelle & Icons – Anleitung

Alles im Spiel hat schon ein Modell und ein Bild. Wo noch kein Blender-Modell existiert, baut das Spiel einen **Platzhalter** aus einfachen Formen; jedes Icon wird aus dem 3D-Modell **gerendert**. Beides lässt sich Stück für Stück ersetzen, ohne Code anzufassen – fehlt eine Datei, nimmt das Spiel einfach wieder den Platzhalter. Spielstände sind davon nie betroffen.

## Überblick

| Werkzeug | Wofür |
|---|---|
| `tools/gallery.html` (im Browser über den lokalen Server öffnen: `http://localhost:8080/tools/gallery.html`) | Alle Dinge mit Bild, Modell-Name und Stand (🧊 eigenes Modell / ⚙️ Platzhalter, 🎨 eigenes Icon / 📷 gerendert). Antippen = 3D-Ansicht zum Drehen (1 Kästchen = 1 Feld). Filter „Ohne eigenes Modell/Icon“. Knopf **Alle Icons als ZIP** lädt alle gerenderten Icons als PNG – gut als Vorlage zum Nachmalen. |
| `npm run export-models` | Schreibt alle Platzhalter als GLB nach `art/export/` (`place.glb`, `furniture.glb`, `items.glb`, `crops.glb`) und die Liste `art/STATUS.md` (was ist schon aus Blender, was fehlt noch, mit Größe und Dreiecken). |
| `npm run icons -- ordner` | Übernimmt eigene Icons (siehe unten). |
| `blender/*.py` | Die bestehenden Blender-Skripte, aus denen die fertigen Pakete in `assets/models/` stammen (siehe README). |

## Ein Modell ersetzen

1. `npm run export-models`, dann in Blender **Datei → Importieren → glTF** und z. B. `art/export/place.glb` laden. Jedes Modell ist ein eigenes Wurzel-Objekt mit dem richtigen Namen, in richtiger Größe und Lage – ideal als Vorlage zum Nachbauen oder Verschönern.
2. Neu modellieren. Regeln:
   - **Maßstab:** 1 Blender-Einheit = 1 Feld (Kachel). Der Platzhalter zeigt die erlaubte Größe; Deko für ein Feld bleibt innerhalb von etwa 1 × 1.
   - **Ursprung** (Origin) unten in der Mitte, auf Bodenhöhe (Z = 0).
   - **Vorderseite** zeigt in Blender nach **−Y** (Ansicht *Vorne*, Num 1). Beim glTF-Export wird daraus +Z im Spiel.
   - **Farben als Vertex-Farben** (Farbattribut, z. B. per *Vertex Paint* oder Skript). Das Spiel ersetzt alle Materialien durch sein eigenes weiches Licht-Material – Texturen und Material-Farben gehen verloren. Schnee im Winter legt sich automatisch auf alles, was nach oben zeigt.
   - **Leuchtteile** (Lampen, Flammen, Fenster) bekommen `__glow` im Objekt-Namen, z. B. `strandgrill.flamme__glow`. Sie leuchten in ihrer Vertex-Farbe und werden nachts heller.
   - **Animation:** Keyframes (z. B. ein Rad, eine Fahne) laufen im Spiel als Schleife, wenn sie nur Teile desselben Modells bewegen.
   - **Sparsam:** Deko und Möbel möglichst unter ~3000 Dreiecken, kleine Items unter ~800 (Handys!). `art/STATUS.md` zeigt die Werte der Platzhalter zum Vergleich.
3. Das Wurzel-Objekt muss **genau** den Modell-Namen tragen (Tabelle unten, die Galerie zeigt ihn unter jedem Bild).
4. Export: alle neuen Modelle zusammen als `assets/models/custom.glb` (glTF Binary, *+Y Up*, Draco-Kompression an, Materialien aus, Vertex-Farben an – genau wie `export()` in `blender/kit.py`).
5. In `assets/models/packs.json` `"custom"` **ans Ende** der Liste setzen. Pakete werden in dieser Reihenfolge eingetragen; ein späteres Paket ersetzt gleichnamige Modelle aus früheren. So kann `custom.glb` auch vorhandene Blender-Modelle verbessern.
6. Prüfen: Galerie neu laden (Zähler „mit eigenem Modell“ steigt), `npm run export-models` (STATUS aktualisiert), Spiel öffnen.

### Modell-Namen

| Was | Name des Wurzel-Objekts | Beispiel |
|---|---|---|
| Deko & Bauprojekte draußen | ID des Gegenstands | `strandgrill`, `schmetterlingshaus`, `ballonplatz` |
| Möbel | ID des Möbels | `spieltisch`, `sternenteppich` |
| Gegenstände in der Hand / im Rucksack (Fische, Insekten, Gerichte, Fundstücke …) | `item_<id>` | `item_grillfisch`, `item_dublone` |
| Beete / Pflanzen (3 Wachstumsstufen) | `crop_<id>_<stufe>`, Stufe 1–3 | `crop_erdbeere_3` |
| Sandburg je Ausbaustufe | `castle_<stufe>`, Stufe 1–5 | `castle_3` |
| Fahrrad (Räder drehen sich, wenn Teile so heißen) | `ride_fahrrad` mit Teilen `wheel_f`, `wheel_b` | |
| Drachen am Strand | `ride_drache` | |
| Geschenk-Ballon am Himmel | `skygift` | |
| Schiff im Wrack-Tauchgebiet (Ursprung = Mitte des Wracks) | `zone_wreck_ship` | |
| Schon vorhanden (aus `blender/*.py`), verbesserbar | `rock`, `pine`, `banana`, `fruit_<art>`, `shell_<art>`, `house_<n>`, `cloud_<n>`, `balloon`, `rainbow` … | |

Obstbäume teilen sich ein Modell (`ptree`), die Bananenstaude heißt `banana` – die Galerie zählt sie deshalb als vorhanden.

## Alles Neue auf einmal in Blender nachbauen

Für neue Dinge, die erst einmal nur als Platzhalter im Code stehen, gibt es einen Automatik-Weg:

1. `node tools/dump-models.mjs` – schreibt `art/remaster/plan.json`: jedes Platzhalter-Modell als Liste von Grundformen (Klotz, Kugel, Polster, Zylinder, Ring …) mit Maßen, Lage und Farbe; Formen, die sich nicht erkennen lassen (gebogene Stängel, Sterne), als Dreiecke. Dazu, welches Modell welches Icon zeigt.
2. In Blender `kit.py` laufen lassen, `PLAN = r"…\plan.json"` setzen und `blender/remaster.py` ausführen. Es baut alles in schön nach (runde Kanten, feinere Rundungen, weiche Schatten in Ritzen und am Boden), dünnt sehr dichte Modelle aus und schreibt `place2.glb`, `furniture2.glb`, `items2.glb`, `crops2.glb`. Erzeuger (Beerenstrauch, Bienenstock …) bekommen ein zweites Modell `<name>_ready` mit Ernte.
3. Die vier Dateien nach `assets/models/` und in `packs.json` eintragen (stehen schon drin).
4. Icons: `PACKDIR` (Ordner mit allen `.glb`) und `ICONDIR` setzen, `blender/icons2.py` ausführen, dann `python3 tools/import-icons.py --rand ordner`.

## Welt-Stücke (Orte, Fahrgeschäfte, Tiere) in Blender

Feste Teile der Orte (Höhle, Tiefen, Riff, Wrack, Grotte, Vulkan, Hochsee, Jahrmarkt, Moor, Bambushain, Tore), Fahrgeschäfte und Reittiere (Pony, Tandem, Bimmelbahn, Schlitten, Floß), Wildtiere, Erzfelsen, Pilze, Beerensträucher u. a. werden im Code über `bm('name', teile)` (`src/blend.js`) gebaut: Gibt es ein Blender-Modell mit dem Namen, wird es genommen, sonst die Grundformen.

1. `python3 tools/capture-world.py` – startet das Spiel im Bauplan-Modus, besucht alle Orte, öffnet die Tore und schreibt `art/remaster/world.json`.
2. In Blender `kit.py`, `PLAN = r"…\world.json"`, `PACKS = ['world']`, dann `blender/remaster.py` ➜ `world2.glb` (Segmente bleiben wie im Spiel, dazu runde Kanten und weiche Schatten).
3. `world2.glb` nach `assets/models/` (steht in `packs.json`).

Neue Figuren (Besucher, Hüte …): `node tools/dump-shapes.mjs`, dann in Blender `shapes_data.py` + `shapes.py` ➜ `characters.glb`.

## Ein Icon ersetzen

1. In der Galerie **Alle Icons als ZIP** laden – darin `<id>.png` für jedes Ding.
2. Eigenes Bild malen oder rendern: quadratisch, **transparenter Hintergrund**, Motiv groß und mittig, kräftige Umrisse (wird auf dem Handy klein gezeigt). Dateiname = ID, z. B. `apfel.png`, `strandgrill.png`.
3. `npm run icons -- pfad/zum/ordner` – bringt jedes Bild auf 256 × 256 (WebP), legt es in `assets/icons/` und trägt es in `assets/icons/index.json` ein. Unbekannte Dateinamen werden gemeldet und übersprungen.
4. Ein eigenes Icon entfernen: die `.webp` in `assets/icons/` löschen und `npm run icons -- --sync`.

Eigene Icons haben Vorrang vor gerenderten; alle anderen werden weiter automatisch erzeugt.

## Ohne PC-Blender

Die Platzhalter-GLBs aus `art/export/` lassen sich in jedem Programm öffnen, das glTF kann (z. B. Blender, aber auch Web-Editoren auf dem Tablet). Wichtig sind nur die Regeln oben: Name, Maßstab, Ursprung, Vertex-Farben.

## Schwere Modelle verschlanken (Inselleben 12)

`blender/slim.py` (nach `kit.py`) lädt `nature.glb` und `crops.glb`, dünnt sehr dichte Netze aus (Palmwedel 6.888 → 2.600 Dreiecke,
Baumkronen → 1.700, Felsen → 650, reife Beete → 1.000) und schreibt die Pakete zurück; Namen, Gelenke, Animationen und Vertex-Farben
bleiben gleich, die Originale liegen als `*_orig.glb` daneben. Zusammen mit den Schatten, die nur noch jedes zweite Bild neu
berechnet werden, sind es im Schnitt rund 58 % weniger Zeichenaufrufe und 43 % weniger Dreiecke pro Bild.

## Inselleben 13–15: alles aus Blender (Lauf vom 27.11.2026)

Die Stücke aus „Gartenzeit“, „Lieblingsplätze“ und „Winterzauber“ sind in Blender nachgebaut; `CODE_ONLY` in
`test/remaster.test.mjs` ist wieder leer. Was dazugehört und wie es entsteht:

- **Deko, Möbel, Beete** (`place2/furniture2/items2/crops2.glb`): `node tools/dump-models.mjs` ➜ `remaster.py`. Im Bauplan stehen
  auch je Zaunart 15 Stücke `zaun_<art>_<maske>` (Maske: 1 = Norden, 2 = Osten, 4 = Süden, 8 = Westen) und je Tor
  `tor_<art>_rahmen` und `tor_<art>_fluegel` (Ursprung des Flügels = Angel). Zaunstücke stehen in langen Reihen und werden
  deshalb auf höchstens 1.800 Dreiecke ausgedünnt (`NAME_CAP` in `remaster.py`).
- **Zusammengesetzte Stücke** bekommen einen eigenen Namen (`BLEND_14` in `src/models-14.js`, `BLEND_15` in `src/models-15.js`):
  `hase14` (die Schleife bleibt aus Grundformen, sie hat die gewählte Farbe), `schneemann14_1…3` (Kugeln) und
  `schneemann14_nose/eyes/arms/scarf/hat`, `schneehaufen14`, `salon14`, die Fassade je Farbe als EIN Stück
  (`tuer14_<farbe>`, `laden14_<farbe>`, `kasten14_<farbe>` – das Spiel schiebt Läden und Kästen an die Fenster), der
  Erinnerungsbaum als `baum15_sockel` + `baum15_<jahreszeit>_<stufe 0–4>` und die Koi als `koi15_<sorte>`.
  Das Spiel nimmt die Blender-Fassung, wenn es sie gibt, sonst die Grundformen (`am()` in `world-extra11/12.js`).
- **Bleibt aus Grundformen:** Liebesschlösser (viele kleine, je in eigener Farbe und Lage), Anhänger und Zettel am
  Erinnerungsbaum (Anzahl wechselt), der Federball, das Gelände (Hügel, Wasser). Die Bilder auf Polaroids und Puzzlebildern
  sind Texturen aus dem Spiel (`src/world-extra12.js`, `src/motifs15.js`), die Rahmen sind Modelle.
- **Figuren** (`characters.glb`): `node tools/dump-shapes.mjs` ➜ `shapes.py`. Neu dabei: sechs Salon-Frisuren, vier Kostüm-Hüte,
  Nagellack (`av_nail_<id>`) und Schmuck (`av_neck_/av_ear_/av_wrist_<id>`, feste Farben ohne Schlüsselfarbe).
- **Welt** (`world2.glb`): `python3 tools/capture-world.py` ➜ `remaster.py` mit `PACKS = ['world']`. Neu: die Gebiete
  (`zone13_*`) und ihre Tiere (`zone9_*`).
- **Icons:** `icons2.py` für alle neuen Dinge; nur die sechs Polaroids und sechs Puzzlebilder bleiben vom Spiel gerendert
  (ihr Bild ist eine Textur).

## Inselleben 16–23: aus Blender (Lauf vom 01.12.2026, ohne PC)

Diesmal lief Blender als Python-Modul in der Cloud (`pip install bpy==5.3.0`, braucht Python 3.13) – das geht überall, wo Python
läuft: `tools/blender-run.py` lädt `kit.py` und führt danach die Blender-Skripte aus, genau wie die Python-Konsole in Blender.

- **172 Stücke** (Badefass, Eis, Türen, Raumteiler, Belohnungsmöbel, Serien Nordlicht, Samt, Kirschblüte und Sternenglanz,
  Deko-Stücke, Sammlerstücke, Levelgeschenke, Gartenschmuck, Fundstücke, Metalldetektor): `remaster.py` mit
  `ONLY_MODELS` (alle, die noch in keinem Paket stehen) und `SUFFIX = '3'` ➜ `place3.glb`, `furniture3.glb`, `items3.glb`.
  Die alten `*2.glb` bleiben unverändert. `CODE_ONLY` in `test/remaster.test.mjs` ist wieder leer.
- **Die Läden der Neuen Gasse** je Stufe als eigenes Modell (`moebel21_0` … `reise21_5`, Stufe 0 = Baustelle) und die
  Stufen-Deko vor den alten Läden (`shopdeko_2` … `shopdeko_5`): `dump-models.mjs` legt sie als Paket `shops` in den
  Bauplan, `remaster.py` mit `PACKS = ['shops']`, `SUFFIX = '3'` ➜ `shops3.glb`. `building()` in `src/buildings.js` nimmt sie
  über `assetName` (`<id>_<stufe>`).
- **Icons:** `icons2.py` mit `ONLY` = die neuen Dinge, dann `python3 tools/import-icons.py --rand ordner`.
- **Tapeten und Böden aus dem Farbenladen:** `blender/textures3.py` (Kirschblüten, Rosé-Damast, Meerjungfrau, Efeu-Ranken,
  Goldstuck, Fischgrät-Parkett, Weißer Marmor, Mosaik) ➜ `assets/tex/*.webp`; `NO_TEX` in `src/furni-data.js` ist leer.

Zwei Dinge kann das Python-Modul nicht selbst: **Draco** (danach `npx @gltf-transform/cli draco ein.glb aus.glb
--quantize-position 12 --quantize-normal 8 --quantize-color 8`) und **Eevee ohne Grafikkarte** (dafür Mesa installieren:
`apt-get install libegl1 libgl1-mesa-dri`).

**Welt-Stücke:** Sonnenbucht, Sonnenhang mit Früchten, Ferienhäuschen (Bauplatz und fertig), die Betriebe auf jeder Stufe und die
Verschönerung der Gebiete (`src/world-extra14.js`), Treibgut, Wimpel, Picknickdecke und Notenständer (`src/world-extra15.js`) und
die Blüteninsel je Stufe als ein Stück `bluete22_<stufe>` (`src/world-extra17.js`). Jede dieser Dateien hat ein `__capture()`, das
alle Varianten einmal baut; `python3 tools/capture-world.py` ruft es auf ➜ `art/remaster/world.json`, dann `remaster.py` mit
`PACKS = ['world']`, `ONLY_MODELS` = die neuen Namen und `SUFFIX = '3'` ➜ `world3.glb`.
Die persönlichen Stücke (Namensmatte, Namensschild, Kalender, Lieblingstier) behalten im Spiel ihre Schrift und Farbe aus dem
Code; das Blender-Modell zeigt nur das Icon.

## Inselleben 24 „Inselzauber“: gleich aus Blender (01.12.2026)

Die 98 neuen Stücke (30 Entdeckungen, 24 Andenken, sechs Belohnungen, Tierfotos, Falter-Mobiles, Kristalllampen, Grüße aus der
Ferne, Vogelscheuchen, Wunschlaternen – Vorlagen in `src/models-24.js`) sind im selben Lauf wie das Spiel entstanden:
`dump-models.mjs` (dafür die `*4.glb` kurz aus `assets/models/` nehmen, sonst gelten sie als vorhanden) ➜ `remaster.py` mit
`ONLY_MODELS` und `SUFFIX = '4'` ➜ `place4.glb`, `furniture4.glb`, `items4.glb`; Icons mit `icons2.py`. Die Welt-Stücke
(sechs Andenkenstände `stand24_<ort>`, `cam24`, `raupe24`, `becken24`, `post24`, `scare24`, `laterne24`, `flasche24`) baut
`src/world-extra18.js` (`__capture()`), über `capture-world.py` und `remaster.py` mit `PACKS = ['world']` ➜ `world4.glb`.

## Inselleben 25 „Wohnträume“: 350 Stücke gleich aus Blender (03.12.2026)

250 Möbel (zehn Serien × 25 Möbelarten) und 100 Deko-Sachen. Die Vorlagen stehen in `src/models-25.js`: je Möbelart ein
Bauplan (`BUILD`), je Serie ein Stil (`STYLE`: Farben, Beinform, Lampenschirm, Motiv, Teppichmuster) – so sieht jede Serie
anders aus, ohne 250 Einzelmodelle. Lauf wie bei Inselleben 24: `dump-models.mjs` ➜ `remaster.py` mit `ONLY_MODELS` (die
350 neuen Namen) und `SUFFIX = '5'` ➜ `furniture5.glb` (in `packs.json` hinten); Icons mit `icons2.py` (`ONLY` = dieselben
Namen) ➜ `import-icons.py --rand`. Danach `tools/furni-tops.cjs` neu laufen lassen (Abstellflächen und kleine Deko).

## Inselleben 26 „Wohnträume II“: 300 Möbel (03.12.2026)

Zwölf weitere Serien in `SERIES25` (`src/furni-data25.js`), ihr Stil in `STYLE` (`src/models-25.js`) mit neuen Beinen
(`capped`, `stack`, `peg`, `hoof`, `pipe`), Lampenschirmen, Motiven und Teppichmustern. Lauf wie bei Inselleben 25, nur
mit den 300 neuen Namen und `SUFFIX = '6'` ➜ `furniture6.glb`; Icons mit `icons2.py`; danach `tools/furni-tops.cjs`.

**Nächstes Mal:** neue Stücke wieder in `CODE_ONLY` eintragen. Beim Lauf entweder alles neu bauen (`remaster.py` ohne
`ONLY_MODELS`, schreibt die `*2.glb`) oder nur die neuen mit `ONLY_MODELS` und `SUFFIX = '4'` als eigenes Paket (in
`packs.json` hinten eintragen).

## Inselleben 27 „Meisterweg“: zwei Level-Hüte (03.12.2026)

`lorbeer` (Lorbeerkranz, Level 30) und `sternkrone` (Sternenkrone, Level 50) in `hatParts` (`src/avatar.js`), nur aus
Grundformen (der Stern `starP` aus Kegeln und einer Kugel – `dump-shapes.mjs` kennt keine Extrude-Formen). Lauf:
`node tools/dump-shapes.mjs`, dann `blender-run.py shapes_data.py,shapes.py '{"OUT": …}'` ➜ `characters.glb`, mit
Draco wie oben nach `assets/models/`. Dabei kamen auch `room_window`/`room_window_f` im aktuellen Stand mit.

## Inselleben 28 „Wohnzauber“: Designer-Kollektion (04.12.2026)

Acht Belohnungsmöbel `ds_*` (Vorlagen in `src/models-28.js`). Lauf: `node tools/dump-models.mjs`, `remaster.py` mit
`ONLY_MODELS` = die acht Namen und `SUFFIX = '8'` ➜ `furniture8.glb` (Draco wie oben, in `packs.json` hinten); Icons mit
`icons2.py` (`PACKDIR` = Ordner nur mit dem neuen, unkomprimierten Paket, `ONLY` = dieselben Namen) ➜
`import-icons.py --rand`; danach `tools/furni-tops.cjs` (Traumkommode und Himmelbett als Abstellfläche, Goldene Feder als
kleine Deko). Blütenwand, Baumbank und Himmelbett wurden auf 4000 Dreiecke ausgedünnt.

## Inselleben 29 „Bunte Vielfalt“: 335 Stücke aus Blender (06.12.2026, Cloud)

Zwölf Inselprojekte und zwanzig Deko-Sachen (`src/models-29.js`), fünf Möbelserien und sechs Möbelarten
(`STYLE`/`BUILD`/`MOTIF` in `src/models-25.js`, zusammen 287 Möbel), acht Fische und acht Insekten (`src/itemmodels.js`).
Lauf: `node tools/dump-models.mjs`, `remaster.py` mit `ONLY_MODELS` = die 335 Namen und `SUFFIX = '9'` ➜ `place9.glb`,
`furniture9.glb`, `items9.glb` (Draco, in `packs.json` hinten); danach `tools/furni-tops.cjs`.

**Wartende Stücke:** Was es erst im Code gibt, steht in `blender/pending.json` (Namen wie im Bauplan, Gegenstände mit
`item_`). `test/remaster.test.mjs` nimmt genau diese Liste als „nur im Code“; sie ist zugleich `ONLY_MODELS` für den
nächsten Lauf und danach wieder `[]`.

**Icons ohne Grafikkarte:** In der Cloud rendert Eevee in Software. Dabei braucht im selben Prozess jedes Bild nach dem
ersten rund 24 s statt 3 s (335 Icons: über zwei Stunden). `tools/icons-cloud.py <Ordner mit den unkomprimierten .glb>
<Ausgabe> <ids.json>` gibt deshalb jedem Icon einen eigenen Prozess, der nur sein Modell lädt (`blender/icons_split.py`
zerlegt die Pakete vorher) – 335 Icons in rund 20 Minuten. Danach wie immer `import-icons.py --rand`. `icons2.py` wirft
mit `ONLY` jetzt alle anderen Modelle aus der Szene.

## Inselleben 43 „Werkstatt Blender“: 331 Stücke (10.12.2026, Cloud)

- **180 Serien-Möbel** (vier neue Serien, `STYLE` in `src/models-25.js`), **12 Inselprojekte**, **37 Deko-Sachen**, **48 Möbel**
  (`src/models-43.js`), **3 Zäune × 15 Stücke und 3 Zaun-Gegenstände, 2 Tore × Rahmen/Flügel und 2 Tor-Gegenstände** (`src/models-13.js`).
- Neu im Bauplan: Drehkörper (`LatheGeometry`, Helfer `L`) für Vasen, Töpfe, Kessel und Glocken und Halbkugeln (`dome`) für Kuppeln –
  `remaster.py` baut beide mit feineren Segmenten nach. Giebel (`gable`) sind dreieckige Prismen (3 Segmente, bleiben kantig).
- Lauf: `node tools/dump-models.mjs`, die 331 Namen nach `blender/pending.json`, `remaster.py` mit `PACKS = ['place', 'furniture']` und
  `SUFFIX = '20'` ➜ `place20.glb`, `furniture20.glb` (Draco, in `packs.json` hinten; `furniture20` lädt wie alle Möbel-Pakete nach dem Start).
  Icons mit `tools/icons-cloud.py`, dann `import-icons.py --rand`, `node tools/furni-tops.cjs` und `node tools/place-wide.mjs`.

## Inselleben 41 „Draußen daheim“: 25 Stücke, größere Gebiete, Hitbox-Maske (10.12.2026, Cloud)

- **4 Sträucher** (`place19.glb`, je mit `_ready` = in Blüte), **11 Möbel** (`furniture19.glb`), **6 Dinge** (`items19.glb`: Ahornblatt,
  Schneeflocke, Seetang, drei Bachfische) – alles in `src/models-41.js`. Lauf wie zuvor mit `SUFFIX = '19'`; 21 Icons mit
  `tools/icons-cloud.py`, dann `import-icons.py --rand` und `node tools/furni-tops.cjs` (zwei neue Abstellflächen, vier kleine Deko).
- **48 Welt-Stücke** (`world19.glb`): die gewachsenen Gebiete (Grenzen, Fernes, Deko, Erzfelsen `zone_ore_48` … `_65`), die neuen Tore
  `gate41_*`, Baumkronenpfad `a41_krone`/`a41_wipfel`, Bach `a41_bach`, Gleis und Kristalle `a41_gleis`/`a41_gem_*`, `lore41`,
  `kiste41`/`kiste41_voll`. `python3 tools/capture-world.py`, `remaster.py` mit `PACKS = ['world']`, `SUFFIX = '19'`, danach
  `python3 tools/prune-packs.py` (alte Fassungen und die alten Tore `gate_*` raus aus `world2.glb`/`world5.glb`).
- **Vulkaninsel** (`world20.glb`): nur `zone_volcano`, weil der dritte Obsidianfels aus dem Berg herausgerückt ist. Lauf wie oben mit
  `ONLY_MODELS = ['zone_volcano']`, `SUFFIX = '20'`, danach `python3 tools/prune-packs.py`.
- **Hitboxen aus den Modellen:** `python3 tools/area-mask.py` misst die feste Deko der drei Gebiete und der übrigen Orte (`ZONES`) im Browser aus ➜ `src/areas-mask.js`;
  `node tools/place-wide.mjs` misst die Inselprojekte ➜ `src/place-wide.js`. Beide neu laufen lassen, wenn sich dort Modelle ändern.

## Inselleben 39 „Inselfieber“: 27 Stücke, drei Figuren, Bambushain (09.12.2026, Cloud)

- **23 Möbel** (`furniture18.glb`, `src/models-39.js`): Meerjungfrau-Reihe (acht), Winterschmuck (vier), Geschenkeberg, zehn für den Laden.
  **4 Dinge** (`items18.glb`): Geschenkpapier, Wespe, Zierkugel, Perlmutt. Lauf wie zuvor mit `SUFFIX = '18'`.
- **Drei Figuren** (Emil das Erdmännchen, Hein der Reiher, Ole der Otter) ➜ `characters.glb` (528 Teile).
- **Bambushain** (`world18.glb`): `python3 tools/capture-world.py`, dann `remaster.py` mit `PLAN = art/remaster/world.json`,
  `PACKS = ['world']`, `SUFFIX = '18'` und `ONLY_MODELS` = `zone_bambus` + alle `bambus_clump_*`; danach `python3 tools/prune-packs.py`
  (nimmt die alten Fassungen aus `world2.glb`).
- Die 200 Sammlermodelle sind keine eigenen Modelle: Museumssockel + Tier, zur Laufzeit zusammengesetzt.

## Inselleben 37 „Volle Insel“: 50 Stücke und zwölf Figuren (08.12.2026, Cloud)

- **38 Tiere** (`items17.glb`): 22 Fische über `FISH_LOOK37` (nur Farben und Form), 6 Insekten und 10 Meerestiere aus den
  vorhandenen Bausteinen (`butterfly`, `kaefer`, `haus34`, `crab` …) in `src/itemmodels.js`.
- **Zwölf Fotos** der neuen Zuzügler (`furniture17.glb`, entstehen aus `PHOTO34`).
- **Zwölf Figuren** (`VIS37` in `src/data37.js`): Eichhörnchen, Wildschwein, Katze, Hund, Schwan, Robbe, Frosch, Hahn, Kuh,
  Waschbär, Schildkröte, Panda ➜ `characters.glb` (504 Teile). Gesten sind Bewegung im Code, keine neuen Teile.
- Lauf wie zuvor mit `SUFFIX = '17'`.

## Inselleben 36 „Noch näher dran“: 27 Stücke und zwei Figuren (08.12.2026, Cloud)

- **18 Möbel** (`src/models-36.js`): zwölf Sternzeichen-Leuchten (nachtblauer Sockel, goldener Stab, leuchtende Kugel, obenauf
  das Sinnbild), Federlampe, Federfächer, Festtrommel, Festtafel, Irrgarten-Hecke, Heckenfigur ➜ `furniture16.glb`.
- **Acht Gegenstände** (`NEW_MODELS`): Unbestimmtes Fossil, Perfekte Frucht, drei Federn, Zeichensplitter, Zauberstab, Floh
  ➜ `items16.glb`. Der Grashügel in `place16.glb` wird seit Inselleben 37 nicht mehr benutzt.
- **Zwei Figuren** in `src/npc.js`: Tänzerin Rosalie (Flamingo), Koch Bertram (Dachs) ➜ `characters.glb` (408 Teile).
- Lauf wie zuvor: `dump-models.mjs`, die 27 Namen nach `blender/pending.json`, `remaster.py` mit `SUFFIX = '16'`, Draco,
  `icons-cloud.py`, `import-icons.py --rand`, `furni-tops.cjs`.

## Inselleben 35 „Wie im Original“: 24 Stücke und drei Figuren (07.12.2026, Cloud)

- **Zwölf Gegenstände** (`NEW_MODELS` in `src/itemmodels.js`): Alter Stiefel, Blechdose, Altreifen, Fallgrube, Luftballon,
  Windrädchen, Seifenblasen, Wunderkerze, Fundsache, Funkteil, Talersaat, Talerbaum. Lauf wie zuvor mit `SUFFIX = '15'` ➜ `items15.glb`.
- **Zwölf Möbel** (`src/models-35.js`): Museumssockel, acht Klangfiguren (eigene Entwürfe – runde Kerlchen mit je anderem
  Kopfschmuck), Stiefeltopf, Dosenlaterne, Reifenschaukel. `SUFFIX = '14'` ➜ `furniture14.glb`.
- **Drei Figuren** in `src/npc.js` (`EXTRA35`): Professor Grabowski (Maulwurf, Museum), Jonte (Möwe, Strand), Fenja
  (Fledermaus, Dorfplatz) – dazu vier Sachen für die Hand in `HELD` (`src/avatar.js`). Sie zeigen nach oben und sind
  schräg nach außen geneigt (vierter Wert), sonst stecken sie im großen Kopf der Figur.
  `node tools/dump-shapes.mjs`, dann `shapes_data.py` + `shapes.py` ➜ `characters.glb` (392 Teile).
- Im Museum zeigt `museumDecor` (`src/world-35.js`) die echten Gegenstands-Modelle in Becken, Terrarien und auf Sockeln –
  dafür gibt es keine eigenen Modelle.

## Inselleben 34 „Inselalltag“: 171 Stücke und sechs Nachbarn (07.12.2026, Cloud)

- **117 Gegenstände** (`src/items34.js`, Formen in `src/itemmodels.js`): 30 Fische (`FISH_LOOK`), 26 Insekten (Helfer `kaefer`,
  `schwaermer`, `huepfer`), 20 Meerestiere (`stern34`, `qualle34`, `haus34`), 32 Skelett-Teile (`SKEL34`), sechs Hüte, Medizin,
  Leiter, Sprungstab. Lauf wie zuvor mit `SUFFIX = '14'` ➜ `items14.glb`.
- **54 Möbel** (`src/models-34.js`): 18 Nachbar-Fotos, 14 Kunstwerke je echt und gefälscht (die Fälschung weicht in einem
  Detail ab), acht Mini-Skelette. `SUFFIX = '13'` ➜ `furniture13.glb`.
- **Sechs Nachbarn** (Waschbär, Eule, Biber, Reh, Maus, Dachs) in `VIS` und die Kunsthändlerin Elvira (Elster, steht nur am
  Kunststand – `SHAPES.elvira`) in `src/npc.js`: `node tools/dump-shapes.mjs`, dann
  `shapes_data.py` + `shapes.py` ➜ `characters.glb`.
- Hohe Hügel, Bergseen und Wasserfälle zeichnet `hillGeo` in `src/world-extra11.js` – ohne eigenes Modell.

## Inselleben 33 „Meisterbeute“: zehn Gegenstände (07.12.2026, Cloud)

- Drei Fische (`FISH_LOOK`/`FISH_EXTRA`), zwei Falter (`BUG_MODELS`), Riesenmuschel (`SEA_MODELS`), Schwarze Perle, Diamant,
  Goldharz und Sonnenfrucht (`NEW_MODELS`) in `src/itemmodels.js`. Lauf wie zuvor mit `SUFFIX = '13'` ➜ `items13.glb`, Icons mit
  `tools/icons-cloud.py`.

## Inselleben 32 „Lebendiges Zuhause“: Deckenlampen und Vorhänge (06.12.2026, Cloud)

- **62 Stücke:** `deckenlampe` (hängt bei y ≈ 1,7–2,3, liegt mit `ceil` in der Teppich-Ebene) und `vorhang` (Wandschmuck) für
  alle 31 Serien – `BUILD` in `src/models-25.js`. Lauf wie bei Inselleben 31 mit `SUFFIX = '12'` ➜ `furniture12.glb`.
- **Ausgeknipst:** Die Welt blendet bei `o.off` alle Teile mit `__glow` aus – ein Modell braucht dafür nichts Eigenes.

## Inselleben 31 „Teppichwelt“: 587 Stücke (06.12.2026, Cloud)

- **Serien (496):** vier neue Serien (Erdbeerfeld, Sonnenblumenfeld, Dschungel, Schneekristall) und zwölf neue Möbelarten
  für alle 31 Serien – Läufer, Vorleger, Wohnteppich (3×2), Beistelltisch, Sitzsack, Truhe, Etagenbett, Wandregal,
  Paravent, Kamin, Fernsehschrank, Schuhregal. Bauplan je Möbelart in `BUILD`, Stil je Serie in `STYLE`
  (`src/models-25.js`); `flat()` legt das Serienmotiv flach auf einen Teppich, `S.i` wechselt drei Muster durch.
- **Einzelstücke (91):** 23 Teppiche für die älteren Serien, 50 Einzelstücke (`FURN_31`) und 18 Deko-Sachen für draußen
  (`PLACE_31`), alle in `src/models-31.js`; Daten in `src/furni-data31.js`.
- **Lauf:** wie bei Inselleben 29 in der Cloud (`bpy` aus pip): `node tools/dump-models.mjs`, die 587 Namen nach
  `blender/pending.json`, `remaster.py` mit `SUFFIX = '11'` ➜ `place11.glb`, `furniture11.glb`; Draco wie gehabt;
  Icons mit `tools/icons-cloud.py` (ein Blender-Prozess je Icon), dann `tools/import-icons.py --rand` und
  `node tools/furni-tops.cjs`.

## Inselleben 30 „Feuer und Ferien“: Lavaschmiede, Vulkaninsel, Ferienhaus-Stufen (06.12.2026, Cloud)

- **Acht Stücke:** Obsidianlaterne, Glutbrunnen (`PLACE_30`), Vulkanglas-Vase, Glutlampe, Zimmervulkan, Obsidianspiegel
  (`FURN_30`, beide in `src/models-29.js`), Schwefelkristall und Quellen-Ei (`src/itemmodels.js`). Lauf wie bei
  Inselleben 29 mit `SUFFIX = '10'` ➜ `place10.glb`, `furniture10.glb`, `items10.glb`; Icons mit `tools/icons-cloud.py`.
- **Welt-Stücke:** `zone_volcano30` (Schmiede, Geysir-Hügel, Kochkorb, Fackeln, Basaltsäulen, Glutrisse, Feuerlilien –
  `buildVolcano` in `src/world-extra.js`; das alte `zone_volcano` bleibt unverändert) und die Ausbaustufen der
  Ferienhäuser `cot19_<haus>_2` … `_5` (`cottage(id, built, up)` in `src/world-extra14.js`; `_0` Bauplatz und `_1` Haus
  wie bisher). `python3 tools/capture-world.py`, dann `remaster.py` mit `PLAN = world.json`, `PACKS = ['world']`,
  `ONLY_MODELS` = die 13 Namen und `SUFFIX = '7'` ➜ `world7.glb`. Die Geysir-Fontänen sind bewegt und bleiben im Code.
