// Gesprächs-Simulator: Die Familie fragt, du antwortest.
// Jeder Zug: q = Frage (NL), qDe = Übersetzung, a = deine Antwort (NL), aDe = Bedeutung,
// x = zwei Antwort-Bedeutungen, die NICHT passen (zum Auswählen).
export default [
  {
    id: 'aankomst', title: 'Ankunft an Weihnachten', who: 'Moeder', intro: 'Du klingelst. Die Mutter deines Freundes macht die Tür auf.',
    turns: [
      { q: 'Hallo! Wat leuk dat je er bent! Kom binnen.', qDe: 'Hallo! Wie schön, dass du da bist! Komm rein.', a: 'Dank je wel voor de uitnodiging.', aDe: 'Vielen Dank für die Einladung.', x: ['Wo ist der Bahnhof?', 'Ich bin wirklich satt.'] },
      { q: 'Hoe was de reis?', qDe: 'Wie war die Reise?', a: 'Goed, maar een beetje lang.', aDe: 'Gut, aber ein bisschen lang.', x: ['Ich esse keine tierischen Produkte.', 'Bis zum nächsten Mal!'] },
      { q: 'Wat spreek je al goed Nederlands!', qDe: 'Du sprichst ja schon gut Niederländisch!', a: 'Dank je! Ik leer Nederlands voor jullie.', aDe: 'Danke! Ich lerne Niederländisch für euch.', x: ['Kannst du das wiederholen?', 'Darüber rede ich lieber nicht.'] },
      { q: 'Wil je iets drinken? Koffie of thee?', qDe: 'Möchtest du etwas trinken? Kaffee oder Tee?', a: 'Graag een koffie met havermelk, als jullie die hebben.', aDe: 'Gern einen Kaffee mit Hafermilch, wenn ihr welche habt.', x: ['Ich habe mich verlaufen.', 'Frohes neues Jahr!'] },
      { q: 'Natuurlijk! Ik heb speciaal havermelk gekocht.', qDe: 'Natürlich! Ich habe extra Hafermilch gekauft.', a: 'Wat lief van je!', aDe: 'Wie lieb von dir!', x: ['Das stimmt nicht.', 'Wo kann ich meine Jacke aufhängen?'] }
    ]
  },
  {
    id: 'kerstdiner', title: 'Veganes Weihnachtsessen', who: 'Vader', intro: 'Alle sitzen am Tisch. Es wird gegourmet.',
    turns: [
      { q: 'Eet smakelijk allemaal!', qDe: 'Guten Appetit, alle zusammen!', a: 'Eet smakelijk!', aDe: 'Guten Appetit!', x: ['Gute Nacht!', 'Herzlichen Glückwunsch!'] },
      { q: 'Wat eet jij eigenlijk niet?', qDe: 'Was isst du eigentlich nicht?', a: 'Ik eet geen dierlijke producten.', aDe: 'Ich esse keine tierischen Produkte.', x: ['Ich komme aus Deutschland.', 'Ich arbeite als Dolmetscherin.'] },
      { q: 'Dus ook geen kaas?', qDe: 'Also auch keinen Käse?', a: 'Nee, ook geen zuivel en geen eieren.', aDe: 'Nein, auch keine Milchprodukte und keine Eier.', x: ['Ja, gern noch ein bisschen.', 'Morgen habe ich Geburtstag.'] },
      { q: 'Waarom eigenlijk?', qDe: 'Warum eigentlich?', a: 'Ik doe het voor de dieren, het klimaat en mijn gezondheid.', aDe: 'Ich mache es für die Tiere, das Klima und meine Gesundheit.', x: ['Weil ich müde bin.', 'Weil der Zug Verspätung hatte.'] },
      { q: 'Maar waar haal je dan je eiwitten vandaan?', qDe: 'Aber woher bekommst du dann deine Proteine?', a: 'Uit peulvruchten, tofu en noten.', aDe: 'Aus Hülsenfrüchten, Tofu und Nüssen.', x: ['Aus dem Supermarkt am Bahnhof.', 'Das ist privat.'] },
      { q: 'Smaakt het je?', qDe: 'Schmeckt es dir?', a: 'Het is heerlijk! Dank je wel.', aDe: 'Es ist köstlich! Vielen Dank.', x: ['Ich verstehe es nicht ganz.', 'Soll ich abwaschen?'] }
    ]
  },
  {
    id: 'poly', title: 'Polyamorie erklären', who: 'Tante', intro: 'Nach dem Essen setzt sich die Tante neben dich. Sie hat etwas gehört …',
    turns: [
      { q: 'Klopt het dat je getrouwd bent én nog andere partners hebt?', qDe: 'Stimmt es, dass du verheiratet bist und noch andere Partner hast?', a: 'Ja, dat klopt. Ik ben polyamoureus.', aDe: 'Ja, das stimmt. Ich bin polyamor.', x: ['Nein, ich wohne in Berlin.', 'Ja, ich bin Vegetarierin.'] },
      { q: 'Hoe zit dat dan?', qDe: 'Wie ist das denn?', a: 'Peik is mijn man, Justus en Ringo zijn mijn partners.', aDe: 'Peik ist mein Mann, Justus und Ringo sind meine Partner.', x: ['Ich habe zwei Katzen.', 'Mein Bruder wohnt in Hamburg.'] },
      { q: 'Is dat niet gewoon een fase?', qDe: 'Ist das nicht einfach eine Phase?', a: 'Nee, ik weet al heel lang dat ik zo ben.', aDe: 'Nein, ich weiß schon sehr lange, dass ich so bin.', x: ['Ja, nächste Woche ist es vorbei.', 'Ich habe keine Zeit.'] },
      { q: 'Heb je daar zelf voor gekozen?', qDe: 'Hast du dich selbst dafür entschieden?', a: 'Nee, het is een geaardheid, net als homoseksualiteit.', aDe: 'Nein, es ist eine Orientierung, genau wie Homosexualität.', x: ['Ja, aus dem Katalog.', 'Ja, weil es billiger ist.'] },
      { q: 'En ben je dan nooit jaloers?', qDe: 'Und bist du dann nie eifersüchtig?', a: 'Soms wel, maar dan praten we erover.', aDe: 'Manchmal schon, aber dann reden wir darüber.', x: ['Ich bin nie müde.', 'Ich spreche kein Englisch.'] },
      { q: 'Ben je steeds op zoek naar nieuwe mensen?', qDe: 'Bist du ständig auf der Suche nach neuen Menschen?', a: 'Nee, zelf ben ik nooit op zoek naar nieuwe partners.', aDe: 'Nein, selbst bin ich nie auf der Suche nach neuen Partnern.', x: ['Ja, jeden Tag im Internet.', 'Ich suche meinen Schlüssel.'] },
      { q: 'Ik vind het mooi dat je zo open bent.', qDe: 'Ich finde es schön, dass du so offen bist.', a: 'Dank je, dat betekent veel voor me.', aDe: 'Danke, das bedeutet mir viel.', x: ['Das Fenster ist offen.', 'Das ist mir egal.'] }
    ]
  },
  {
    id: 'beroep', title: 'Was machst du beruflich?', who: 'Oom', intro: 'Der Onkel schenkt Tee nach und wird neugierig.',
    turns: [
      { q: 'Wat doe jij eigenlijk voor werk?', qDe: 'Was machst du eigentlich beruflich?', a: 'Ik ben kunstenares en schrijfster.', aDe: 'Ich bin Künstlerin und Schriftstellerin.', x: ['Ich esse vegan.', 'Ich wohne seit fünf Jahren hier.'] },
      { q: 'Kun je daarvan leven?', qDe: 'Kannst du davon leben?', a: 'Daarnaast werk ik als tolk bij politie, rechtbank en ziekenhuizen.', aDe: 'Außerdem arbeite ich als Dolmetscherin bei Polizei, Gericht und in Krankenhäusern.', x: ['Ich lebe in einer Wohnung.', 'Ich mag keinen Käse.'] },
      { q: 'Tolken bij de rechtbank? Is dat niet zwaar?', qDe: 'Dolmetschen vor Gericht? Ist das nicht schwer?', a: 'Soms wel, maar ik vind het mooi om met taal te werken.', aDe: 'Manchmal schon, aber ich finde es schön, mit Sprache zu arbeiten.', x: ['Nein, der Koffer ist leicht.', 'Ja, ich trage schwere Taschen.'] },
      { q: 'En wat schrijf je?', qDe: 'Und was schreibst du?', a: 'Ik schrijf gedichten, blogposts en korte verhalen.', aDe: 'Ich schreibe Gedichte, Blogposts und Kurzgeschichten.', x: ['Ich schreibe eine Einkaufsliste.', 'Ich schreibe nie E-Mails.'] },
      { q: 'Heb je al iets gepubliceerd?', qDe: 'Hast du schon etwas veröffentlicht?', a: 'Ja, dit jaar heb ik twee boeken in eigen beheer uitgegeven.', aDe: 'Ja, dieses Jahr habe ich zwei Bücher im Selbstverlag veröffentlicht.', x: ['Ja, ein Foto auf Instagram.', 'Nein, ich habe keinen Drucker.'] },
      { q: 'Wat staat er in het eerste boek?', qDe: 'Was steht im ersten Buch?', a: 'Het eerste deel is een gedicht in elf delen, het tweede deel een gedichtenbundel.', aDe: 'Der erste Teil ist ein Gedicht in elf Teilen, der zweite Teil eine Gedichtsammlung.', x: ['Rezepte für elf Personen.', 'Ein Roman über elf Katzen.'] },
      { q: 'En het tweede?', qDe: 'Und das zweite?', a: 'Mijn blogposts zijn viraal gegaan, dus heb ik ze tot een boek bewerkt.', aDe: 'Meine Blogposts sind viral gegangen, also habe ich sie zu einem Buch umgearbeitet.', x: ['Das habe ich verloren.', 'Das ist noch nicht gedruckt, weil der Drucker kaputt ist.'] },
      { q: 'Viraal? Hoeveel mensen lezen je blog dan?', qDe: 'Viral? Wie viele Leute lesen denn deinen Blog?', a: 'Mijn blog heeft meer dan tweeduizend volgers – en het is gewoon tekst, zonder foto’s.', aDe: 'Mein Blog hat über zweitausend Follower – und es ist nur Text, ohne Bilder.', x: ['Nur meine Mutter.', 'Zweitausend Fotos pro Tag.'] },
      { q: 'Kan ik het ergens kopen?', qDe: 'Kann ich es irgendwo kaufen?', a: 'Je kunt het online bestellen – of ik geef je een exemplaar.', aDe: 'Du kannst es online bestellen – oder ich gebe dir ein Exemplar.', x: ['Nur in Australien.', 'Nein, es ist geheim.'] },
      { q: 'Wat leuk! Mogen we ook eens iets van je zien?', qDe: 'Wie schön! Dürfen wir auch mal etwas von dir sehen?', a: 'Mag ik jullie een paar foto’s van mijn werk laten zien?', aDe: 'Darf ich euch ein paar Fotos von meiner Arbeit zeigen?', x: ['Darf ich das Fenster aufmachen?', 'Darf ich kurz das WLAN benutzen?'] }
    ]
  },
  {
    id: 'spokenword', title: 'Spoken Word', who: 'Neef', intro: 'Der junge Cousin hat dich auf Instagram gefunden.',
    turns: [
      { q: 'Ik heb een filmpje van je gezien. Wat doe je daar precies?', qDe: 'Ich habe ein Video von dir gesehen. Was machst du da genau?', a: 'Ik ben spoken word-artiest.', aDe: 'Ich bin Spoken-Word-Künstlerin.', x: ['Ich bin Ärztin.', 'Ich bin müde.'] },
      { q: 'Wat is spoken word eigenlijk?', qDe: 'Was ist Spoken Word eigentlich?', a: 'Spoken word is poëzie die je hoort, niet alleen leest.', aDe: 'Spoken Word ist Poesie, die man hört, nicht nur liest.', x: ['Das ist eine Sportart.', 'Das ist ein Gericht mit Bohnen.'] },
      { q: 'Ben je niet zenuwachtig op het podium?', qDe: 'Bist du auf der Bühne nicht nervös?', a: 'Een beetje, maar zodra ik begin, is de spanning weg.', aDe: 'Ein bisschen, aber sobald ich anfange, ist die Anspannung weg.', x: ['Nein, ich habe kein Podium.', 'Ja, deshalb fahre ich nie Zug.'] },
      { q: 'Waar gaan je teksten over?', qDe: 'Worum geht es in deinen Texten?', a: 'Mijn teksten gaan over liefde, vrijheid en dieren.', aDe: 'Meine Texte handeln von Liebe, Freiheit und Tieren.', x: ['Sie liegen im Koffer.', 'Über das Wetter von morgen.'] },
      { q: 'Wil je er eentje voordragen?', qDe: 'Willst du einen vortragen?', a: 'Graag! Misschien schrijf ik ooit een tekst in het Nederlands.', aDe: 'Gern! Vielleicht schreibe ich mal einen Text auf Niederländisch.', x: ['Nein, ich muss abwaschen.', 'Wo ist die Toilette?'] }
    ]
  },
  {
    id: 'liefde', title: 'Ein zärtlicher Morgen', who: 'Peik', intro: 'Sonntagmorgen. Peik wacht neben dir auf.',
    turns: [
      { q: 'Goedemorgen, schat. Heb je lekker geslapen?', qDe: 'Guten Morgen, Schatz. Hast du gut geschlafen?', a: 'Heerlijk. Kom eens lekker tegen me aan liggen.', aDe: 'Herrlich. Komm, kuschel dich an mich.', x: ['Ich muss zum Bahnhof.', 'Wo ist die Apotheke?'] },
      { q: 'Zullen we nog even blijven liggen?', qDe: 'Wollen wir noch ein bisschen liegen bleiben?', a: 'Graag. Zullen we lepeltje-lepeltje liggen?', aDe: 'Gern. Wollen wir Löffelchen liegen?', x: ['Nein, ich gehe joggen.', 'Kann ich mit Karte zahlen?'] },
      { q: 'Wat ben je mooi vanochtend.', qDe: 'Wie schön du heute Morgen bist.', a: 'Je maakt me gelukkig.', aDe: 'Du machst mich glücklich.', x: ['Das Wetter ist schön.', 'Ich habe Hunger.'] },
      { q: 'Ik hou van je, weet je dat?', qDe: 'Ich liebe dich, weißt du das?', a: 'Ik hou ook van jou. Bij jou voel ik me thuis.', aDe: 'Ich liebe dich auch. Bei dir fühle ich mich zu Hause.', x: ['Ich wohne nicht hier.', 'Ich weiß es nicht.'] },
      { q: 'Zal ik koffie maken?', qDe: 'Soll ich Kaffee machen?', a: 'Doe maar rustig aan. Eerst nog een kusje.', aDe: 'Mach ruhig langsam. Erst noch ein Küsschen.', x: ['Ohne Zucker, schnell!', 'Ich trinke nie Kaffee.'] }
    ]
  },
  {
    id: 'kunst', title: 'Im Museum', who: 'Zus', intro: 'Mit der Schwester deines Freundes im Rijksmuseum.',
    turns: [
      { q: 'Wat vind je van dit schilderij?', qDe: 'Was hältst du von diesem Bild?', a: 'Wat me opvalt, is het licht.', aDe: 'Was mir auffällt, ist das Licht.', x: ['Das Museum schließt um fünf.', 'Ich habe Durst.'] },
      { q: 'Het is wel heel donker, toch?', qDe: 'Es ist schon sehr dunkel, oder?', a: 'Ja, maar het schilderij straalt veel rust uit.', aDe: 'Ja, aber das Bild strahlt viel Ruhe aus.', x: ['Ja, mach bitte das Licht an.', 'Nein, es ist erst Mittag.'] },
      { q: 'Schilder jij ook zo?', qDe: 'Malst du auch so?', a: 'Nee, ik teken meestal met inkt.', aDe: 'Nein, ich zeichne meistens mit Tinte.', x: ['Ich streiche gerade meine Küche.', 'Ich male nie etwas.'] },
      { q: 'Waar laat jij je door inspireren?', qDe: 'Wovon lässt du dich inspirieren?', a: 'Ik laat me inspireren door dromen en dieren.', aDe: 'Ich lasse mich von Träumen und Tieren inspirieren.', x: ['Vom Fahrplan der Bahn.', 'Von meinem Steuerberater.'] },
      { q: 'Vind je kunst belangrijk voor de maatschappij?', qDe: 'Findest du Kunst wichtig für die Gesellschaft?', a: 'Ja, kunst is geen luxe, maar een noodzaak.', aDe: 'Ja, Kunst ist kein Luxus, sondern eine Notwendigkeit.', x: ['Nein, ich gehe lieber einkaufen.', 'Das weiß ich nicht.'] }
    ]
  },
  {
    id: 'afscheid', title: 'Abschied', who: 'Moeder', intro: 'Der letzte Abend. Die Koffer stehen im Flur.',
    turns: [
      { q: 'Wat jammer dat je al weggaat!', qDe: 'Wie schade, dass du schon gehst!', a: 'Ik ga jullie missen.', aDe: 'Ich werde euch vermissen.', x: ['Ich habe meinen Schlüssel verloren.', 'Ich bin satt.'] },
      { q: 'Vond je het leuk hier?', qDe: 'Hat es dir hier gefallen?', a: 'Het was heel leuk om jullie te leren kennen.', aDe: 'Es war sehr schön, euch kennenzulernen.', x: ['Ich habe Kopfschmerzen.', 'Ich weiß den Weg nicht.'] },
      { q: 'Je bent altijd welkom, hoor.', qDe: 'Du bist immer willkommen.', a: 'Komen jullie ook eens naar Duitsland?', aDe: 'Kommt ihr auch mal nach Deutschland?', x: ['Wann fährt der Bus?', 'Ich esse kein Fleisch.'] },
      { q: 'Goede reis en tot snel!', qDe: 'Gute Reise und bis bald!', a: 'Bedankt voor alles! Tot de volgende keer!', aDe: 'Danke für alles! Bis zum nächsten Mal!', x: ['Gute Nacht und schlaf gut!', 'Prost!'] }
    ]
  },
  {
    id: 'tijdmachine', title: 'Meine Zeitmaschine', who: 'Neef', intro: 'Peiks Cousin hat dein YouTube-Video gesehen und will alles wissen.',
    turns: [
      { q: 'Ik heb je video gezien! Wat is dat voor project?', qDe: 'Ich habe dein Video gesehen! Was ist das für ein Projekt?', a: 'Op dit moment werk ik aan een tijdmachineproject.', aDe: 'Gerade arbeite ich an einem Zeitmaschinen-Projekt.', x: ['Ich habe meine Uhr verloren.', 'Ich repariere gerade mein Fahrrad.'] },
      { q: 'Hoe maak je die beelden?', qDe: 'Wie machst du diese Bilder?', a: 'Met de recursieve optiek van mijn tijdmachine.', aDe: 'Mit der rekursiven Optik meiner Zeitmaschine.', x: ['Mit dem Handy meiner Mutter.', 'Die kaufe ich im Internet.'] },
      { q: 'Is dat allemaal digitaal?', qDe: 'Ist das alles digital?', a: 'Nee, alles is volledig analoog.', aDe: 'Nein, alles ist komplett analog.', x: ['Ja, nur mit künstlicher Intelligenz.', 'Das weiß ich nicht genau.'] },
      { q: 'En die patronen dan?', qDe: 'Und diese Muster?', a: 'Digitaal maak ik fractals om mijn video’s interessanter te maken.', aDe: 'Digital erstelle ich Fraktale, um meine Videos interessanter zu machen.', x: ['Die sind ein Fehler der Kamera.', 'Die hat mein Nachbar gemalt.'] },
      { q: 'Wie schrijft het verhaal?', qDe: 'Wer schreibt die Geschichte?', a: 'Ik schrijf de verhaallijnen zelf en neem de audio zelf op.', aDe: 'Ich schreibe die Handlungen selbst und nehme die Audios selbst auf.', x: ['Das schreibt ein Freund von mir.', 'Es gibt keine Geschichte.'] },
      { q: 'Kan ik je werk ook echt zien?', qDe: 'Kann ich deine Werke auch wirklich sehen?', a: 'Ja! Volgend jaar wordt mijn werk tentoongesteld in een nieuwe galerie.', aDe: 'Ja! Nächstes Jahr werden meine Werke in einer neuen Galerie ausgestellt.', x: ['Nein, alles ist geheim.', 'Nur im Fernsehen.'] },
      { q: 'Wat doe je nog meer, naast de tijdmachine?', qDe: 'Was machst du sonst noch, neben der Zeitmaschine?', a: 'Ik schrijf, ik maak sieraden van edelstenen en ik teken met inkt.', aDe: 'Ich schreibe, ich mache Schmuck aus Edelsteinen und ich zeichne mit Tinte.', x: ['Ich schlafe vor allem viel.', 'Ich arbeite in einer Bank.'] },
      { q: 'Wauw. En wat is dat instrument op je kamer?', qDe: 'Wow. Und was ist das für ein Instrument in deinem Zimmer?', a: 'Dat is een mondharp – in het Russisch heet die vargan.', aDe: 'Das ist eine Maultrommel – auf Russisch heißt sie Vargan.', x: ['Das ist eine Gitarre ohne Saiten.', 'Das gehört Peik.'] },
      { q: 'Zullen we straks een spelletje doen?', qDe: 'Wollen wir nachher ein Spiel spielen?', a: 'Graag! Ik speel heel graag bordspellen en kaartspellen.', aDe: 'Gern! Ich spiele sehr gern Brett- und Kartenspiele.', x: ['Nein, ich hasse Spiele.', 'Ich muss leider schon schlafen.'] }
    ]
  }
];
