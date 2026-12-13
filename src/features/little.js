// Inselleben 31 „Teppichwelt“: kleine Handgriffe im Haus und draußen – hinsetzen, baden, duschen und allerlei Kleinigkeiten
// an Möbeln und Deko, die sonst nichts können. Reine Daten: alles läuft beim Spieler und ändert keinen Spielstand
// (nichts zu speichern, nichts zu migrieren). Eingehängt in resolveHome/resolveDeco (state.js), gespielt von client/fun12.js.
// Art: sit = hinsetzen · bath = hineinsetzen, es blubbert · wash = darunterstellen, es plätschert · do = kurzer Handgriff
// Zeile: [Muster für den Schlüssel, Art, Schild, Schwebe-Symbol, Ton (oder Instrument: glocken, gitarre, trommel, floete, keys), Sprüche, in der Hand]
// {zeit} in einem Spruch = die Uhrzeit im Spiel.

export const LITTLE = [
  // Baden, Duschen, Waschen
  [/(^|_)wanne$|^badewanne$|^badezuber$/, 'bath', '🛁 Ein Bad nehmen', '🫧', 'bubble', ['Ahh, herrlich warm!', 'Ein Schaumbad – was will man mehr?', 'So lässt es sich aushalten.']],
  [/^dusche$/, 'wash', '🚿 Duschen', '💧', 'water', ['Erfrischend!', 'La la laaa … 🎶', 'Erst kalt, dann warm – brrr!']],
  [/(^|_)waschtisch$|^spuelstein$/, 'do', '🧼 Hände waschen', '🫧', 'water', ['Blitzsauber!', 'Mit Seife, wie es sich gehört.']],
  [/^waschmaschine$/, 'do', '🧺 Wäsche anstellen', '🫧', 'bubble', ['Rumpel, rumpel … das dauert.', 'Buntwäsche, 40 Grad.']],
  // Hinsetzen, wo es bisher nicht ging
  [/^schaukelpferd$/, 'sit', '🐴 Aufsitzen', '✨', 'plopp', ['Hü-hott!', 'Im Galopp durchs Wohnzimmer!']],
  [/^kissenstapel$/, 'sit', '🛋️ Hineinplumpsen', '💤', 'plopp', ['Uff – weich gelandet.']],
  [/^hantelbank$/, 'sit', '🏋️ Trainieren', '💪', 'plopp', ['Und hoch … und runter …', 'Noch drei!']],
  [/^(spieltipi|spielzelt|katzenhoehle)$/, 'sit', '⛺ Hineinkrabbeln', '✨', 'plopp', ['Geheimversteck!', 'Hier findet mich keiner.']],
  // Spiegel, Fernseher, Technik
  [/spiegel$/, 'do', '🪞 In den Spiegel schauen', '✨', 'click', ['Gut siehst du aus!', 'Die Frisur sitzt.', 'Einmal lächeln – perfekt.']],
  [/fernseh|_tvschrank$/, 'do', '📺 Fernsehen', '📺', 'click', ['Heute: „Kochen mit Bruno“.', 'Der Wetterbericht: morgen Sonne. Vielleicht.', 'Schon wieder „Liebe auf der Insel“ …']],
  [/^(computer|laptop)$/, 'do', '⌨️ Tippen', '💬', 'click', ['Klicker-di-klack.', 'Sie haben Post! … Nur Werbung.', 'Speichern nicht vergessen.']],
  [/^schreibmaschine$/, 'do', '⌨️ Tippen', '📝', 'click', ['Klack, klack, pling!', 'Kapitel eins: Es war einmal eine Insel …']],
  [/^(spielautomat|flipper)$/, 'do', '🕹️ Eine Runde zocken', '👾', 'coin', ['Neuer Rekord!', 'Game over – noch eine Runde?', 'Bling, bling, bling!']],
  [/^waehltelefon$/, 'do', '☎️ Anrufen', '📞', 'click', ['Tuut … tuut … keiner da.', '„Hier ist der Anrufbeantworter von Wanda …“', 'Falsch verbunden!']],
  [/^stativkamera$/, 'do', '📷 Lächeln!', '📸', 'shutter', ['Klick!', 'Bitte recht freundlich!']],
  [/^(mikroskop|sternteleskop)$/, 'do', '🔬 Durchschauen', '👀', 'click', ['Oh – das wimmelt ja!', 'Ganz schön klein. Oder ganz schön weit weg.']],
  // Musik
  [/^(harfe|lv_harfe|xylophon|kalimba|spieluhr|karussellspieluhr)$/, 'do', '🎵 Spielen', '🎶', 'glocken', ['Wie hübsch!', 'Kling, klang, klong.']],
  [/^klang_/, 'do', '🎶 Anstupsen', '🎶', 'glocken', ['Dong!', 'Plong.', 'Wipp, wipp – bimmel.']], // Inselleben 35: Klangfiguren
  [/^(gitarrenstaender|cello)$/, 'do', '🎸 Zupfen', '🎶', 'gitarre', ['Schrumm!', 'Fast schon ein Lied.']],
  [/^(schlagzeug|bongos)$/, 'do', '🥁 Trommeln', '🎶', 'trommel', ['Bumm, tschak!', 'Rhythmus im Blut.']],
  [/^(fluegel|lv_goldfluegel|keyboard|akkordeon)$/, 'do', '🎹 Klimpern', '🎶', 'keys', ['Für Elise … so ungefähr.', 'Zugabe!']],
  [/^(trompete|muschelhorn)$/, 'do', '🎺 Tröten', '🎶', 'floete', ['Täterätää!', 'Die Nachbarn freuen sich.']],
  [/^(grammophon|plattenspieler|dinerjukebox)$/, 'do', '🎶 Musik anmachen', '🎵', 'gitarre', ['Ein Ohrwurm!', 'Das war unser Lied.']],
  [/^(karaokeanlage|mikrofonstaender)$/, 'do', '🎤 Singen', '🎶', 'keys', ['La-la-laaa!', 'Applaus, Applaus!', 'Der Ton saß … fast.']],
  [/^discokugel$/, 'do', '🪩 Tanzen', '🎶', 'trommel', ['Yeah!', 'Die Tanzfläche gehört dir.']],
  // Sport und Spiel
  [/^boxsack$/, 'do', '🥊 Boxen', '💥', 'plopp', ['Links, rechts, links!', 'Bamm!']],
  [/^laufband$/, 'do', '🏃 Laufen', '💦', 'plopp', ['Puh – ein Kilometer!', 'Weiter, weiter!']],
  [/^billardtisch$/, 'do', '🎱 Eine Kugel stoßen', '🎱', 'plopp', ['Versenkt!', 'Knapp daneben.']],
  [/^tischkicker$/, 'do', '⚽ Kickern', '⚽', 'plopp', ['Tooor!', 'Abgewehrt!']],
  [/^tischtennisplatte$/, 'do', '🏓 Aufschlag üben', '🏓', 'plopp', ['Ping … pong!', 'Netzroller!']],
  [/^schachtisch$/, 'do', '♟️ Einen Zug machen', '♟️', 'click', ['Schach!', 'Hm … Springer nach f3.']],
  [/^(autorennbahn|holzeisenbahn)$/, 'do', '🏎️ Eine Runde drehen', '💨', 'whistle', ['Und los!', 'Rundenrekord!']],
  [/^(laufstall|spielzeugkiste|bauklotzturm|puppenhaus|kaufladen)$/, 'do', '🧸 Spielen', '✨', 'plopp', ['Hui!', 'Noch fünf Minuten!']],
  // Küche
  [/(^|_)kuehlschrank$/, 'do', '🧊 Reinschauen', '🧀', 'click', ['Noch Käse da!', 'Wer hat den Pudding gegessen?', 'Licht an – alles gut.']],
  [/^mikrowelle$/, 'do', '📦 Etwas aufwärmen', '♨️', 'click', ['Pling!', 'Vorsicht, heiß.']],
  [/^toaster$/, 'do', '🍞 Toasten', '🍞', 'plopp', ['Pling – goldbraun!', 'Mit Butter, bitte.']],
  [/^wasserspender$/, 'do', '🚰 Wasser zapfen', '💧', 'water', ['Gluck, gluck, gluck.', 'Schön kühl.'], 'cup'],
  [/^(kaffeemaschine|kakaoecke|teeservice|kaffeeservice)$/, 'do', '☕ Eine Tasse einschenken', '☕', 'bubble', ['Mmh, das duftet!', 'Erst mal eine Tasse.'], 'cup'], // 7. Feld: das hält man danach eine Weile in der Hand
  [/^popcornmaschine$/, 'do', '🍿 Popcorn holen', '🍿', 'plopp', ['Pop, pop, pop!', 'Süß oder salzig?']],
  [/^softeismaschine$/, 'do', '🍦 Eis zapfen', '🍦', 'plopp', ['Mit Streuseln!', 'Schnell, es tropft!']],
  // Haushalt und Wärme
  [/^staubsauger$/, 'do', '🧹 Saugen', '✨', 'burner', ['Wrrrmmm …', 'Kein Krümel mehr!']],
  [/^buegelbrett$/, 'do', '👕 Bügeln', '♨️', 'bubble', ['Zisch – glatt!']],
  [/^(naehtisch|naehmaschine)$/, 'do', '🧵 Nähen', '🧵', 'click', ['Ratter, ratter, ratter.', 'Ein neuer Knopf – sitzt.']],
  [/^tresor$/, 'do', '🔐 Am Rad drehen', '🔑', 'click', ['Klick … klick … zu!', 'Die Kombination? Vergessen.']],
  [/(^|_)kamin$|^(kaminofen|kachelofen|zimtofen|heizkoerper)$/, 'do', '🔥 Hände wärmen', '♨️', 'burner', ['Schön warm.', 'Knister, knister.']],
  [/^ventilator$/, 'do', '🌀 Anpusten lassen', '💨', 'whistle', ['Huiii!']],
  // Uhren, Globus und Kleinkram
  [/^(standuhr|wecker|glockenwecker|kaminuhr|perlmuttuhr|lv_sternenuhr)$/, 'do', '🕰️ Wie spät ist es?', '🕰️', 'click', ['Es ist {zeit}.']],
  [/globus$/, 'do', '🌍 Drehen', '🌍', 'click', ['Da! Unsere Insel!', 'Einmal um die Welt.']],
  [/^schneekugel$/, 'do', '❄️ Schütteln', '❄️', 'glocken', ['Es schneit!']],
  [/^spardose$/, 'do', '🐷 Schütteln', '🪙', 'coin', ['Klimper, klimper.']],
  [/^(buecherregal|buecherwand|buecherstapel|buecherturm|zeitschriften|kochbuch|regenbogenregal)$|_regal$/, 'do', '📖 Schmökern', '📖', 'click', ['„Die Schatzinsel“ – schon wieder.', 'Nur noch ein Kapitel …', 'Wo war ich stehen geblieben?']],
  // Tiere und Kuscheltiere
  [/^vogelkaefig$/, 'do', '🐦 Pfeifen', '🎶', 'whistle', ['Piep, piep!', 'Er pfeift zurück!']],
  [/^hamsterkaefig$/, 'do', '🐹 Hamster streicheln', '💗', 'love', ['Er mümmelt zufrieden.', 'Ab ins Laufrad!']],
  [/^futternaepfe$/, 'do', '🥣 Auffüllen', '🦴', 'plopp', ['Bitte sehr!']],
  [/^(hundekorb|kratzbaum)$/, 'do', '🐾 Aufschütteln', '🐾', 'plopp', ['Schön kuschelig.']],
  [/^(teddy|riesenteddy|riesenhase|traumschaf|lieblingstier)$|^(pluesch|kuscheltier)_/, 'do', '🧸 Knuddeln', '💗', 'love', ['Ganz weich!', 'Einmal fest drücken.']],
  [/^(wiege|kinderbettchen)$/, 'do', '👶 Sanft schaukeln', '💤', 'glocken', ['Schlaf, Kindlein, schlaf …']],
  // Inselleben 32: Wandschmuck – wer direkt davor steht
  [/^dartscheibe$/, 'do', '🎯 Einen Pfeil werfen', '🎯', 'plopp', ['Bullseye!', 'Dreifach-Zwanzig!', 'Knapp daneben – in die Tapete.', 'Eine Sieben. Immerhin.']],
  [/(^|_)wanduhr$|^(kuckucksuhr|eulenuhr|bahnhofsuhr|pendeluhr)$/, 'do', '🕰️ Wie spät ist es?', '🕰️', 'click', ['Es ist {zeit}.']],
  [/(^|_)bild$|^(bild|foto|puzzlebild)_|bild$|^(goldrahmen|bandposter|sternbildposter|sternkarte|notenrahmen|wandteller)$/, 'do', '🖼️ Gerade rücken', '✨', 'click', ['Jetzt hängt es gerade.', 'Hm. Jetzt ist es links zu tief.', 'Schönes Bild!']],
  [/^(wandukulele)$/, 'do', '🎸 Zupfen', '🎶', 'gitarre', ['Aloha!', 'Somewhere … über der Insel.']],
  [/^wandskateboard$/, 'do', '🛹 Rollen andrehen', '💨', 'whistle', ['Surrrr …']],
  [/(^|_)wandregal$|^(wandbord|tassenregal|hutablage)$/, 'do', '📖 Stöbern', '📖', 'click', ['Was haben wir denn da?', 'Staub wischen wäre auch mal dran.']],
  [/(^|_)vorhang$/, 'do', '🪟 Vorhang zurechtzupfen', '✨', 'plopp', ['Fällt schön.', 'Sonne rein!']],
  [/^(windspiel|schiffsglocke|sonnenfaenger|traumfaenger|sternmobile)$/, 'do', '🎐 Anstupsen', '🎶', 'glocken', ['Kling!', 'Wie schön das klingt.']],
  [/^(haengepflanze|blumenampel|kraeuterbund|gruenewand|blumenfenster|ds_bluetenwand)$/, 'do', '💧 Gießen', '💧', 'water', ['Danke, sagt die Pflanze.']],
  [/^(pinnwand|kreidetafel|menuetafel|schluesselbrett)$/, 'do', '📌 Draufschauen', '👀', 'click', ['„Milch kaufen!“', 'Wer hat das Herz gemalt?', 'Alles erledigt. Fast.']],
  [/^(spiegelschrank)$/, 'do', '🪞 In den Spiegel schauen', '✨', 'click', ['Gut siehst du aus!']],
  // Stauraum, Schreibtisch, Küche, Vitrinen (Inselleben 33) – stehen am Ende, damit die genaueren Zeilen oben zuerst greifen
  [/kommode$|nachttisch$|sideboard$|truhe$|schuhregal$|schrank$|^(seekiste|seemannskiste|waeschekorb)$/, 'do', '🗄️ Hineinschauen', '🧦', 'click', ['Socken, Socken, noch mehr Socken.', 'Ganz unten liegt ein alter Liebesbrief.', 'Ah, da ist das Ladekabel!', 'Ordentlich zusammengelegt. Fast.']],
  [/schreibtisch$|^(forschertisch|staffelei|schnitzbank)$/, 'do', '✏️ Etwas kritzeln', '✏️', 'click', ['Ein Herz mit zwei Buchstaben.', 'Einkaufsliste: Karotten, Karotten, Kuchen.', 'Ein kleines Bild von der Insel.']],
  [/kuechenzeile$|^(kuechentheke|landbuffet|kuechenbuffet)$/, 'do', '🔪 Schnippeln', '🥕', 'click', ['Schnipp, schnapp – fertig.', 'Zwiebeln … schnief.', 'Alles in feine Würfel.']],
  [/vitrine$|regal$/, 'do', '👀 Bestaunen', '✨', 'click', ['Alles an seinem Platz.', 'Das Lieblingsstück steht ganz vorn.', 'Hm, was nehme ich heute?']],
  [/paravent$/, 'do', '🫣 Dahinter verstecken', '👀', 'plopp', ['Kuckuck!', 'Hier findet mich keiner.']],
  [/mobile$/, 'do', '🎐 Anstupsen', '🎶', 'glocken', ['Es dreht sich ganz sacht.', 'Klimper, klimper.']],
  [/^(rettungsring|fischernetz|bullauge)$/, 'do', '⚓ Anfassen', '🌊', 'plopp', ['Ahoi!', 'Riecht nach Meer.']],
];
// Zimmerpflanzen und Sträuße: gießen – als Letztes, nach den Mustern oben
// Aufräumen als letzter Ausweg: kein Möbel zeigt nur noch seinen Namen (Inselleben 33)
const LINES = ['Blitzblank!', 'Kein Stäubchen mehr.', 'Sieht aus wie neu.'];
export const tidyOf = f => [null, 'do', f.cat === 'tische' ? `🧽 ${f.name} abwischen` : `✨ ${f.name} abstauben`, '✨', 'plopp', LINES];
const WATER = [null, 'do', '💧 Gießen', '💧', 'water', ['Danke, sagt die Pflanze.', 'Ein Schlückchen.', 'Frisches Wasser.']];
export const littleOf = (k, f) => LITTLE.find(r => r[0].test(k)) || (f?.cat === 'pflanzen' ? WATER : null);

// Deko draußen
export const LITTLE_OUT = [
  [/^(planschbecken|whirlpool)$/, 'bath', '💦 Hineinsetzen', '🫧', 'splash', ['Platsch!', 'Herrlich!', 'Noch fünf Minuten …']],
  [/^fasssauna$/, 'bath', '🧖 In die Sauna gehen', '♨️', 'burner', ['Puh, ist das heiß!', 'Aufguss!']],
  [/^gartendusche$/, 'wash', '🚿 Duschen', '💧', 'water', ['Huch, kalt!', 'Erfrischend!']],
  [/^wippe$/, 'sit', '⚖️ Wippen', '✨', 'plopp', ['Hoch … und runter!']],
  [/^rikscha$/, 'sit', '🛺 Einsteigen', '✨', 'plopp', ['Einmal um die Insel, bitte!']],
  [/^bushaeuschen$/, 'sit', '🚏 Auf den Bus warten', '💤', 'plopp', ['Der Bus kommt … nie. Hier fährt keiner.', 'Gleich. Bestimmt.']],
  [/^trampolin$/, 'do', '🤸 Hüpfen', '⬆️', 'plopp', ['Boing!', 'Höher!']],
  [/^basketballkorb$/, 'do', '🏀 Auf den Korb werfen', '🏀', 'plopp', ['Swish – drin!', 'Vom Ring abgeprallt.', 'Drei Punkte!']],
  [/^fussballtor$/, 'do', '⚽ Aufs Tor schießen', '⚽', 'plopp', ['Tooor!', 'Latte!', 'Drüber …']],
  [/^(kletterwand|klettergeruest)$/, 'do', '🧗 Klettern', '💪', 'plopp', ['Oben!', 'Fast abgerutscht.']],
  [/^(schlauchwagen|hydrant|gartenpumpe)$/, 'do', '💦 Wasser marsch', '💦', 'splash', ['Pschhhh!', 'Alles nass!']],
  [/^(blumenkasten|kraeuterspirale)$/, 'do', '💧 Gießen', '💧', 'water', ['Danke, sagen die Blumen.']],
  [/^wetterhahn$/, 'do', '🐓 Wohin weht der Wind?', '💨', 'whistle', ['Aus Westen.', 'Aus Süden – es wird warm.', 'Er dreht sich im Kreis …']],
  [/^buntwindrad$/, 'do', '🌀 Anpusten', '💨', 'whistle', ['Es dreht sich!']],
  [/^kaninchenstall$/, 'do', '🐰 Kaninchen streicheln', '💗', 'love', ['Es mümmelt eine Möhre.', 'Ganz weiches Fell.']],
  [/^fahnenmast$/, 'do', '🚩 Fahne hissen', '🎺', 'fanfare', ['Stillgestanden!']],
  [/^flohmarkttisch$/, 'do', '🏷️ Stöbern', '🔎', 'click', ['Ein Teekännchen ohne Deckel …', 'Schnäppchen!']],
  [/^parkeimer$/, 'do', '🗑️ Müll wegwerfen', '✨', 'plopp', ['Die Insel bleibt sauber.']],
  [/^fahrradstaender$/, 'do', '🔔 Klingeln', '🔔', 'glocken', ['Kling, kling!']],
  [/^waescheleine$/, 'do', '👚 Wäsche aufhängen', '🧦', 'plopp', ['Bei dem Wind ist sie gleich trocken.']],
  [/^(feuerkorb|gartenkamin)$/, 'do', '🔥 Hände wärmen', '♨️', 'burner', ['Schön warm.']],
  [/^zengarten$/, 'do', '🪨 Harken', '✨', 'plopp', ['Ganz ruhig … ommm.']],
  [/^insektenhotel$/, 'do', '🐝 Hineinschauen', '🐝', 'click', ['Alle Zimmer belegt!']],
];
export const littleOut = k => LITTLE_OUT.find(r => r[0].test(k)) || null;

// Aus einer Zeile wird das, was die Aktionstaste macht. x, z = Mitte des Stücks, r = seine Drehung.
export function littleRes(L, x, z, r, wide) {
  if (!L) return null;
  const [, kind, label, fx, snd, say, hold] = L, sits = kind === 'sit' || kind === 'bath';
  const sr = kind === 'bath' && wide ? (r + 1) % 4 : r; // in der Wanne sitzt man längs
  return { little: { kind, label, fx, snd, say, x, z, r, ...(hold ? { hold } : {}) }, ...(sits ? { sit: { x, z, r: sr } } : {}), label };
}
