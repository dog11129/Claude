// Inselleben 37: mehr Sätze je Persönlichkeit – nach Wetter, Tageszeit, Jahreszeit und nach dem, was ihr gerade getan habt.
// {p} = Name oder Spitzname, {x} = das Ding, um das es ging. Reine Daten; npc.talkLine mischt sie in die Auswahl.
// Taten: fish (geangelt), bug (gekeschert), dig (ausgegraben), donate (gespendet), craft (gebaut oder gekocht),
// garden (gepflanzt, gegossen, geerntet, geschüttelt), decor (eingerichtet), sell (verkauft)
export const TALK37 = {
  gemuetlich: {
    sun: ['So ein Sonnentag ist wie gemacht für ein Nickerchen im Gras.', 'Bei dem Wetter schmeckt das zweite Frühstück draußen am besten.'],
    rain: ['Regen heißt: Tee kochen und dem Dach zuhören.', 'Bei Regen bleibt man am besten liegen. Sagt mein Bauch.'], snow: ['Schnee! Da hat man endlich eine Ausrede, drinnen zu bleiben.'], storm: ['Donner? Ich dachte, das war mein Magen.'],
    morning: ['Morgen, {p}. Ich bin noch nicht ganz da – frag mich nach dem Frühstück.'], day: ['Mittagszeit ist die schönste Zeit. Gleich nach der Kaffeezeit.'], evening: ['Abends schmeckt alles doppelt so gut. Wissenschaftlich erwiesen. Von mir.'], night: ['Noch wach, {p}? Ich suche nur noch schnell einen Mitternachtssnack.'],
    spring: ['Im Frühling wächst alles. Auch mein Appetit.'], summer: ['Sommer! Die Hängematte und ich sind wieder ein Paar.'], autumn: ['Herbst ist Kürbiszeit. Ich habe schon Hunger.'], winter: ['Im Winter esse ich für zwei. Mich und den Winterspeck.'],
    deed: { fish: 'Oh, {x}! Den würde ich ja gleich in die Pfanne legen.', bug: '{x} gefangen? Ich wäre viel zu langsam dafür. Respekt.', dig: 'Du hast gegraben? Bei mir käme höchstens eine Kartoffel heraus.', donate: '{x} fürs Museum! Ich hätte es ja aufgegessen. Gut, dass du es warst.',
      craft: 'Du hast {x} gemacht? Darf man das essen? Nein? Schade.', garden: 'Gartenarbeit! Ich schaue dir gern dabei zu. Im Sitzen.', decor: 'Neu eingerichtet? Hauptsache, es gibt etwas zum Hinsetzen.', sell: 'Gut verkauft? Dann gibt es heute Kuchen, oder?' },
    any: ['Ich habe eine Wolke beobachtet. Sie hat sich nicht bewegt. Ich auch nicht.', 'Wer langsam geht, kommt auch an – und hat unterwegs gevespert.', 'Sag mal, riecht es hier nach Kuchen, oder wünsche ich mir das nur?', 'Ich übe gerade Nichtstun. Es klappt schon ganz gut.'],
  },
  sportlich: {
    sun: ['Sonne! Perfekt für zehn Runden um die Insel.', 'Bei dem Wetter wird draußen trainiert. Keine Ausreden, {p}!'], rain: ['Regen ist nur Wasser von oben. Weiterlaufen!', 'Nasse Wiese, gutes Training fürs Gleichgewicht.'], snow: ['Schnee! Schneeschippen zählt als Krafttraining.'], storm: ['Bei Gewitter mache ich Liegestütze. Drinnen. Vernünftig bleiben!'],
    morning: ['Guten Morgen! Ich bin schon dreimal um den Teich gelaufen.'], day: ['Mittags ist die beste Zeit für Dehnübungen. Mach mit!'], evening: ['Abendlauf am Strand – kommst du mit, {p}?'], night: ['So spät noch auf? Schlaf ist auch Training!'],
    spring: ['Frühling! Die Laufsaison ist eröffnet.'], summer: ['Im Sommer schwimme ich bis zur Boje und zurück. Zweimal.'], autumn: ['Herbstlaub macht den Waldlauf weich. Herrlich.'], winter: ['Kalt? Dann lauf schneller!'],
    deed: { fish: '{x} an der Angel! Gute Armarbeit, {p}.', bug: '{x} erwischt – das nenne ich Reaktion!', dig: 'Graben trainiert den Rücken. Sauber gemacht!', donate: '{x} gespendet? Mannschaftsgeist! Gefällt mir.',
      craft: '{x} selbst gebaut? Handarbeit hält fit.', garden: 'Im Garten gewesen? Gießkanne heben zählt als Hanteltraining.', decor: 'Möbel geschleppt? Das spart das Fitnessstudio.', sell: 'Ordentlich verkauft! Tragen, laufen, handeln – ein Dreikampf.' },
    any: ['Wetten, ich schaffe mehr Kniebeugen als du? Zähl mit!', 'Mein Rekord im Seilspringen steht bei zweihundert. Dann riss das Seil.', 'Wer rastet, der rostet. Also los!', 'Ich habe einen neuen Trainingsplan. Er heißt: einfach mehr.'],
  },
  vertraeumt: {
    sun: ['Die Sonne malt heute Kringel aufs Wasser. Hast du es gesehen?', 'Bei Sonne werfen sogar die Blumen kleine Schatten. Niedlich.'], rain: ['Jeder Regentropfen ist einmal eine Wolke gewesen. Stell dir das vor.', 'Ich zähle die Tropfen an der Scheibe. Ich bin bei vierzig … oder vier.'], snow: ['Jede Flocke ist anders. Ich versuche, mir alle zu merken.'], storm: ['Der Donner klingt, als würde der Himmel umräumen.'],
    morning: ['Oh, es ist schon Morgen? Ich habe noch vom Mond geträumt.'], day: ['Um die Mittagszeit sind die Schatten am kürzesten. Wohin gehen sie wohl?'], evening: ['Abends wird der Himmel rosa, als würde er sich schämen.'], night: ['Die Sterne blinzeln heute. Ich blinzle zurück.'],
    spring: ['Im Frühling riecht die Luft nach Anfang.'], summer: ['Sommernächte summen. Hörst du es auch?'], autumn: ['Ein Blatt ist mir auf den Kopf gefallen. Ich glaube, es wollte Hallo sagen.'], winter: ['Im Winter schläft die Insel unter einer weißen Decke.'],
    deed: { fish: '{x} … ob er wohl vom Meer geträumt hat?', bug: 'Du hast {x} gefangen? Hoffentlich war es gerade nicht mitten in einem Gedanken.', dig: 'Unter der Erde liegen Geschichten. Du hast eine gefunden!', donate: '{x} wohnt jetzt im Museum. Ob es nachts die anderen besucht?',
      craft: '{x} – aus lauter Einzelteilen wird etwas Ganzes. Wie Zauberei.', garden: 'Du warst im Garten. Die Blumen tuscheln schon über dich – nur Gutes.', decor: 'Dein Zimmer sieht jetzt anders aus. Die Möbel müssen sich erst kennenlernen.', sell: 'Verkauft? Ich hoffe, es kommt in gute Hände.' },
    any: ['Wenn Fische blinzeln könnten – würden sie es tun?', 'Ich habe einen Gedanken verloren. Falls du ihn findest: er war lila.', 'Manchmal bleibe ich stehen und höre der Insel beim Atmen zu.', 'Wohin fliegen eigentlich die Seifenblasen, wenn sie platzen?'],
  },
  herzlich: {
    sun: ['So ein schöner Tag – und dann treffe ich auch noch dich!', 'Bei Sonne lächeln alle ein bisschen mehr. Du auch, {p}!'], rain: ['Hast du einen Schirm? Sonst komm unter meinen.', 'Bei Regen rücken alle näher zusammen. Das mag ich.'], snow: ['Zieh dir etwas Warmes an, ja? Ich stricke dir sonst etwas.'], storm: ['Bleib bei Gewitter lieber drinnen, {p}. Ich mache mir sonst Sorgen.'],
    morning: ['Guten Morgen, {p}! Hast du gut geschlafen?'], day: ['Hast du schon etwas gegessen? Ich teile gern.'], evening: ['Wie war dein Tag? Erzähl, ich habe Zeit.'], night: ['Ab ins Bett mit dir – aber erst noch eine Umarmung in Gedanken.'],
    spring: ['Alles blüht! Ich pflücke dir nachher einen Strauß.'], summer: ['Im Sommer treffen sich alle am Strand. Du kommst doch auch?'], autumn: ['Im Herbst backe ich für die ganze Nachbarschaft.'], winter: ['Im Winter ist es am schönsten, wenn alle beieinander sitzen.'],
    deed: { fish: '{x}! Ich freue mich mit dir, {p}.', bug: 'Du hast {x} gefangen? Zeig her! Wie schön.', dig: 'Etwas ausgegraben? Ich bin ganz gespannt, was es ist!', donate: '{x} fürs Museum – du bist so großzügig. Alle werden staunen.',
      craft: '{x} selbst gemacht! Du kannst wirklich alles.', garden: 'Du kümmerst dich so lieb um den Garten. Man sieht es ihm an.', decor: 'Neu eingerichtet? Darf ich mal vorbeikommen und staunen?', sell: 'Gut verkauft? Das freut mich für dich!' },
    any: ['Ich habe eben an dich gedacht – und da bist du.', 'Wenn du mal etwas brauchst: einfach klopfen.', 'Die Insel ist wie eine große Familie, findest du nicht?', 'Du siehst heute besonders fröhlich aus, {p}.'],
  },
  munter: {
    sun: ['Sonne! Wer zuerst am Strand ist!', 'Heute ist so ein Tag, an dem alles klappt. Ich spüre das!'], rain: ['Pfützen! Überall Pfützen! Spring mit!', 'Regen macht die schönsten Geräusche auf dem Hut.'], snow: ['Schneeballschlacht? Ich habe schon dreißig vorbereitet!'], storm: ['Huch, das hat gekracht! Noch mal! Nein, lieber doch nicht.'],
    morning: ['Morgen! Ich bin schon seit einer Stunde aufgeregt und weiß nicht warum.'], day: ['Was machen wir heute noch? Ich habe siebzehn Ideen.'], evening: ['Schon Abend? Aber ich bin noch gar nicht fertig mit heute!'], night: ['Ich kann nicht schlafen, die Sterne sind zu spannend.'],
    spring: ['Frühling! Alles hüpft. Ich auch.'], summer: ['Sommer heißt: jeden Tag ins Wasser. Jeden!'], autumn: ['Laubhaufen sind zum Reinspringen da. Das ist ein Gesetz.'], winter: ['Schlittenfahren! Rodeln! Kufen wachsen lassen!'],
    deed: { fish: '{x}! Wie groß war er? SO groß? Boah!', bug: '{x} gefangen! Zeig, zeig, zeig!', dig: 'Du hast gebuddelt? Ich will auch! Wo ist die Schaufel?', donate: '{x} ist jetzt im Museum? Ich renne gleich hin und gucke!',
      craft: '{x} gebaut! Bringst du mir bei, wie das geht?', garden: 'Du warst im Garten! Darf ich beim nächsten Mal gießen? Bitte!', decor: 'Du hast umgeräumt! Ich will es sehen, sofort!', sell: 'Verkauft! Und jetzt? Kaufen wir etwas Lustiges?' },
    any: ['Rate, was ich heute gefunden habe! Nein, rate!', 'Ich habe einen Purzelbaum geschafft. Fast.', 'Wusstest du, dass man auf einem Bein viel weiter gucken kann? Stimmt nicht, macht aber Spaß.', 'Heute ist mein Lieblingstag. Gestern war auch einer.'],
  },
  vornehm: {
    sun: ['Ein prächtiger Tag. Das Licht schmeichelt mir heute besonders.', 'Bei Sonnenschein trägt man Hut. Das versteht sich.'], rain: ['Regen. Wie überaus unpassend für meine Frisur.', 'Ein Regentag will mit Stil verbracht werden: Tee, Buch, Kerze.'], snow: ['Schnee ist die eleganteste aller Wetterlagen.'], storm: ['Dieses Gepolter am Himmel ist entschieden zu laut.'],
    morning: ['Guten Morgen. Ich nehme meinen Tee um diese Zeit mit Zitrone.'], day: ['Zur Mittagszeit promeniert man. Begleitest du mich, {p}?'], evening: ['Der Abend verlangt nach guter Garderobe und besserer Gesellschaft.'], night: ['Zu dieser Stunde noch unterwegs? Wie verwegen.'],
    spring: ['Der Frühling kleidet die Insel ganz vorzüglich.'], summer: ['Im Sommer bevorzuge ich den Schatten. Der Teint, du verstehst.'], autumn: ['Herbstfarben – endlich passt die Natur zu meinem Schal.'], winter: ['Der Winter hat Stil. Schlichtes Weiß, sehr geschmackvoll.'],
    deed: { fish: '{x}? Ein respektabler Fang, das muss ich zugeben.', bug: '{x} mit dem Kescher – wie sportlich. Und wie mutig.', dig: 'Du hast in der Erde gewühlt? Nun … das Ergebnis zählt.', donate: '{x} dem Museum zu überlassen zeugt von Geschmack.',
      craft: '{x} eigenhändig gefertigt? Handwerk hat etwas Edles.', garden: 'Ein gepflegter Garten ist die Visitenkarte einer Insel. Sehr schön.', decor: 'Du hast dich neu eingerichtet? Ich hoffe, es harmoniert farblich.', sell: 'Ein gutes Geschäft gemacht? Über Geld spricht man nicht – aber gratuliere.' },
    any: ['Wahre Eleganz erkennt man daran, wie jemand eine Teetasse hält.', 'Ich überlege, meine Vorhänge zu wechseln. Zum dritten Mal diesen Monat.', 'Ein Kompliment am Tag hält die Laune in Form. Deins war noch nicht dran.', 'Man kann nie zu gut angezogen sein. Nur zu früh.'],
  },
  brummig: {
    sun: ['Sonne. Blendet. Aber gut, besser als Regen.', 'Schönes Wetter, ja ja. Morgen regnet es bestimmt.'], rain: ['Regen. Hab ich doch gesagt.', 'Nasse Füße, nasser Hut. Wunderbar. Ganz wunderbar.'], snow: ['Schnee. Wer schippt den wieder weg? Ich.'], storm: ['Dieser Krach. Früher war der Donner leiser.'],
    morning: ['Morgen. Mehr sage ich vor dem Kaffee nicht.'], day: ['Mittag schon? Und nichts geschafft. Typisch.'], evening: ['Abend. Endlich Ruhe. Na ja – du darfst bleiben.'], night: ['Um diese Zeit schläft man. Ich nicht, aber man.'],
    spring: ['Frühling. Überall Pollen. Hatschi.'], summer: ['Zu heiß. Sag nichts, ich weiß, im Winter ist es mir zu kalt.'], autumn: ['Laub. Den ganzen Tag Laub. Wer hat sich das ausgedacht?'], winter: ['Kalt. Aber wenigstens summt nichts.'],
    deed: { fish: '{x}. Hm. Nicht schlecht. Hab schon größere gesehen. Aber nicht schlecht.', bug: '{x} gefangen? Dann summt wenigstens einer weniger.', dig: 'Löcher graben. Hauptsache, du machst sie wieder zu.', donate: '{x} im Museum. Na gut. Da verstaubt es wenigstens ordentlich.',
      craft: '{x} selbst gebaut? Hält bestimmt. Hoffentlich.', garden: 'Du gießt die Blumen. Schön. Dann muss ich es nicht tun.', decor: 'Umgeräumt. Jetzt findet man wieder nichts.', sell: 'Verkauft? Die Preise sind auch nicht mehr, was sie waren.' },
    any: ['Hmpf. Du schon wieder. … Bleib ruhig.', 'Früher war mehr Ruhe. Aber weniger Besuch. Schwierig.', 'Ich beschwere mich nicht. Ich stelle nur fest.', 'Sag es keinem, aber heute ist ein ganz passabler Tag.'],
  },
  fuersorglich: {
    sun: ['Hast du dich eingecremt? Die Sonne meint es heute gut.', 'Trink genug bei der Wärme, ja?'], rain: ['Du bist ja ganz nass! Komm, ich habe ein Handtuch.', 'Bei Regen gibt es bei mir Suppe. Für alle.'], snow: ['Mütze auf! Und den Schal bis über die Nase.'], storm: ['Bei Gewitter bleibst du bitte im Haus. Versprochen?'],
    morning: ['Guten Morgen! Hast du ordentlich gefrühstückt?'], day: ['Mach mal eine Pause, {p}. Du rennst schon den ganzen Tag.'], evening: ['Iss noch etwas Warmes, bevor es dunkel wird.'], night: ['So spät noch auf? Ich stelle dir einen Tee hin.'],
    spring: ['Im Frühling zieht es noch – nimm eine Jacke mit.'], summer: ['Im Sommer stelle ich Wasser für alle vor die Tür.'], autumn: ['Herbst ist Suppenzeit. Ich koche gleich einen großen Topf.'], winter: ['Warme Socken, {p}! Das ist das Wichtigste im Winter.'],
    deed: { fish: '{x}! Aber pass am Wasser auf, die Steine sind glatt.', bug: '{x} gefangen? Hat es dich auch nicht gestochen?', dig: 'Du hast gegraben? Zeig mal deine Hände. Blasen?', donate: '{x} fürs Museum – da ist es gut aufgehoben. Wie lieb von dir.',
      craft: '{x} gebaut? Hoffentlich hast du dir nicht auf den Daumen gehauen.', garden: 'Der Garten sieht gut versorgt aus. Du auch? Hast du getrunken?', decor: 'Schön eingerichtet! Ist es auch warm genug bei dir?', sell: 'Gut verkauft? Leg dir etwas zurück, für schlechte Tage.' },
    any: ['Du siehst ein bisschen müde aus. Setz dich, ich hole dir etwas.', 'Ich habe zu viel gekocht. Schon wieder. Nimm etwas mit!', 'Hast du heute schon jemanden umarmt? Sonst übernehme ich das.', 'Wenn alle satt und warm sind, bin ich zufrieden.'],
  },
};
// Welche Tat gehört zu welcher Aktion (state.act) – alles andere merkt sich niemand
export const DEED37 = { fish: 'fish', bug: 'bug', dig: 'dig', donate: 'donate', craft: 'craft', plant: 'garden', water: 'garden', harvest: 'garden', shake: 'garden', hplace: 'decor', sell: 'sell' };
