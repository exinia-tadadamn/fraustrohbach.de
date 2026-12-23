// Der Kurs: 12 Sektoren, ein Sektor pro Monat.
// Aufbau je Sektor: Woche 1 Grundlage, Woche 2 Anwendung, Woche 3 Mutation
// (kopieren und verändern), Woche 4 Bossbild. Dazu freiwillig eine Malspur.
// check = Fragen für die Selbstkritik nach dem Hochladen.

export const SEKTOREN = [
  {
    n: 1, name: 'Signal', thema: 'Linie', theorie: 'Linie als Bewegung',
    kurz: 'Aus einem Strich wird ein Planet.',
    idee: 'Paul Klee nannte die Linie einen Punkt, der spazieren geht. Eine Linie ist also eine Bewegung, die Spuren hinterlässt. Wenn du langsam und ängstlich ziehst, sieht man genau das. Wenn du den Strich vorher in der Luft planst und dann in einem Zug fährst, wirkt er sicher, auch wenn er danebengeht.',
    regeln: ['Erst zielen, dann ziehen: Bewegung zweimal in der Luft üben, dann ein Zug.', 'Lange Linien kommen aus Schulter und Ellenbogen, kurze aus dem Handgelenk.', 'Dick heißt nah, schwer oder Schatten. Dünn heißt fern, leicht oder Licht.'],
    muster: 'Deine Kreise mit den Echolinien: Jede Linie folgt der vorigen und weicht den Kreisen aus. Genau damit baust du jetzt Kugeln und Planeten.',
    drache: 'Er flüstert: „Zittert ja.“ Gegenmittel: schneller ziehen und die schiefe Linie stehen lassen. Zwei Linien nebeneinander wirken lebendig, Radieren wirkt ängstlich.',
    drills: ['gerade', 'echo', 'kreis'],
    missionen: [
      { t: 'Zehn Planeten aus Linien', min: 40, s: ['Zeichne zehn Kreise in verschiedenen Größen auf eine Seite, jeden in einem Zug.', 'Fülle jeden nur mit Linien, die sich um die Kugel biegen. Bei jedem Planeten eine andere Richtung.', 'Mach bei jedem die Seite, die vom Licht weg zeigt, mit dickeren Linien schwerer.'], c: ['Die Linien biegen sich an den Rändern stärker als in der Mitte.', 'Man erkennt dicke und dünne Linien.', 'Ich habe nichts ausradiert.'] },
      { t: 'Katzenkopf als Echo-Signal', min: 40, s: ['Zeichne einen kleinen Katzenkopf in die Mitte: Kreis, zwei Ohren, zwei Augen.', 'Lege Echo-Linien darum, bis zum Rand des Blattes. Jede folgt der vorigen.', 'Setze eine einzige Störung hinein: einen Satelliten, um den die Linien ausweichen müssen.'], c: ['Die Abstände bleiben ungefähr gleich.', 'Die Ohren sind auch weit draußen noch zu ahnen.', 'Die Störung verändert wirklich den Lauf der Linien.'] },
      { t: 'Mutation: ein altes Muster wird Landschaft', min: 50, s: ['Such in deinen Meditationsnotizen ein Muster aus und zeichne einen Ausschnitt davon ab.', 'Zeichne es ein zweites Mal, aber jetzt ist es der Boden eines fremden Planeten: vorne groß, hinten klein und eng.', 'Setze eine winzige Katze hinein, damit man die Größe versteht.'], c: ['Das Original ist noch wiederzuerkennen.', 'Vorne ist größer und kräftiger als hinten.', 'Die Katze macht den Maßstab klar.'] }
    ],
    boss: { t: 'Planetenkatze', min: 90, s: ['Eine Katze, so groß wie ein Planet, nur aus Linien. Keine ausgefüllten Flächen.', 'Mache zuerst drei daumengroße Skizzen und wähle eine aus.', 'Das Fell besteht aus Linien, die ihrer Rundung folgen. Ein kleines Schiff fliegt vorbei.'], c: ['Der Körper wirkt rund, obwohl es nur Linien sind.', 'Linienstärken sind bewusst verteilt.', 'Man versteht sofort, wie riesig die Katze ist.'] },
    mal: 'Male zehn Pinselstriche mit einer Farbe: vom Haarstrich bis zur vollen Breite, jeder in einem Zug.'
  },
  {
    n: 2, name: 'Schattenkatzen', thema: 'Form', theorie: 'Silhouette und Formensprache',
    kurz: 'Figuren, die man auch als Schatten erkennt.',
    idee: 'Im Figurendesign zählt zuerst der Umriss. Ist die Figur als schwarzer Fleck lesbar, funktioniert sie. Grundformen tragen dabei Stimmung: Kreise wirken freundlich, Quadrate stabil, spitze Dreiecke gefährlich. Der leere Raum um die Figur zeichnet genauso mit.',
    regeln: ['Vom Großen zum Kleinen: erst drei Grundformen, dann Umriss, zuletzt Details.', 'Teste als Fleck: Fülle die Figur schwarz. Erkennst du sie noch?', 'Schau auf die Löcher: Der Raum zwischen Schwanz und Körper ist auch eine Form.'],
    muster: 'Deine Katze im Cockpit: Wir sehen sie nur von hinten, und trotzdem erkennt man sie sofort. Ohren, Pfoten, Schwanz, mehr braucht eine Silhouette nicht.',
    drache: 'Er will sofort Schnurrhaare und Knöpfe zeichnen. Gegenmittel: Erst wenn der Fleck stimmt, bekommt er Details zu fressen.',
    drills: ['kreis', 'geist', 'teilen'],
    missionen: [
      { t: 'Zwanzig Katzenflecken', min: 40, s: ['Zeichne zwanzig kleine Katzen nur als schwarze Flecken, jede in höchstens zwei Minuten.', 'Benutze echte Katzenfotos als Anregung: strecken, lauern, schlafen, springen.', 'Kreise die drei ein, die man am schnellsten erkennt.'], c: ['Mindestens zehn sind ohne Erklärung erkennbar.', 'Die Haltungen unterscheiden sich deutlich.', 'Es gibt Lücken zwischen Beinen, Schwanz und Körper.'] },
      { t: 'Crew aus drei Formen', min: 50, s: ['Entwirf drei Katzen einer Raumschiff-Crew: eine rund, eine eckig, eine spitz.', 'Gib jeder eine Aufgabe an Bord, die zu ihrer Form passt.', 'Zeichne alle drei nebeneinander, erst als Fleck, darunter mit Details.'], c: ['Jede Figur hat eine klare Grundform.', 'Man ahnt die Aufgabe ohne Text.', 'Die Größen sind unterschiedlich.'] },
      { t: 'Mutation: Alltagsding wird Raumwesen', min: 40, s: ['Nimm einen Gegenstand aus der Küche und zeichne seinen Umriss.', 'Zeichne den Umriss viermal und verändere ihn jedes Mal: strecken, spiegeln, verdoppeln, mit Katzenohren kreuzen.', 'Arbeite die beste Version als Wesen aus.'], c: ['Der Gegenstand steckt noch darin.', 'Die vier Versionen sind wirklich verschieden.', 'Das Wesen hat eine erkennbare Vorderseite.'] }
    ],
    boss: { t: 'Fahndungsplakat', min: 90, s: ['Eine berüchtigte Weltraumkatze auf einem Plakat, nur Schwarz und Weiß.', 'Arbeite mit gefüllten Flächen. Weiße Linien entstehen, indem du sie aussparst.', 'Der Umriss muss aus zwei Metern Entfernung funktionieren. Prüfe es wirklich.'], c: ['Aus der Ferne erkennbar.', 'Schwarz und Weiß sind ungleich verteilt, eines überwiegt.', 'Die Figur hat Charakter.'] },
    mal: 'Male eine Katze nur über den Hintergrund: Streiche alles drumherum dunkel, die Katze bleibt Papier.'
  },
  {
    n: 3, name: 'Fraktalgarten', thema: 'Wiederholung', theorie: 'Selbstähnlichkeit und Rekursion',
    kurz: 'Eine Regel, die sich selbst aufruft, wächst zum Wald.',
    idee: 'Ein Fraktal braucht nur eine Regel: Ersetze jeden Teil durch eine kleinere Kopie des Ganzen. Farne, Blitze, Flüsse und Adern arbeiten ähnlich. Von Hand gezeichnet wird daraus etwas Eigenes, denn jede kleine Abweichung wächst mit. Benoît Mandelbrot hat diese raue Geometrie der Natur beschrieben.',
    regeln: ['Schreib die Regel zuerst als Satz auf, etwa „Jeder Ast teilt sich in zwei, jeder ist zwei Drittel so lang“.', 'Vier bis fünf Ebenen reichen. Danach ergänzt das Auge den Rest.', 'Brich die Regel an genau einer Stelle. Dort schaut man hin.'],
    muster: 'Dein Spiegeldreieck: Im Dreieck steckt ein Dreieck, und darin noch eins. Das ist Rekursion, und du hast sie schon fotografiert.',
    zweit: 'Auch deine Rauten enthalten sich selbst: Raute in Raute.',
    drache: 'Er will auf Ebene zwei schon fertig sein. Gegenmittel: Stell den Timer auf 15 Minuten und zeichne nur bis er klingelt. Morgen wächst der Baum weiter.',
    drills: ['teilen', 'echo', 'gerade'],
    missionen: [
      { t: 'Drei Regeln, drei Bäume', min: 45, s: ['Schreibe drei verschiedene Wachstumsregeln auf.', 'Zeichne nach jeder einen Baum bis zur fünften Ebene.', 'Ändere bei einem Baum nur den Winkel und schau, wie sich der Charakter ändert.'], c: ['Jeder Baum folgt seiner Regel.', 'Die Äste werden dünner und kürzer.', 'Die drei Bäume wirken wie drei Arten.'] },
      { t: 'Katze aus Katzen', min: 50, s: ['Zeichne einen großen Katzenumriss in Bleistift.', 'Fülle ihn mit kleineren Katzen, die Lücken wieder mit kleineren.', 'Geh mindestens drei Größen tief.'], c: ['Die große Katze bleibt erkennbar.', 'Drei Größen sind klar unterscheidbar.', 'Die kleinen Katzen folgen der Form der großen.'] },
      { t: 'Mutation: Küste einer fremden Welt', min: 45, s: ['Zeichne ein großes Dreieck. Setze auf jede Seite in die Mitte eine Zacke, dann auf jede neue Seite wieder.', 'Ab der dritten Runde würfelst du: Zacke nach innen oder nach außen.', 'Mach aus der Küste eine Landkarte mit Häfen für Raumschiffe und erfundenen Namen.'], c: ['Die Küste ist rau in jeder Größe.', 'Die Ausgangsform ist noch zu ahnen.', 'Die Karte erzählt etwas über den Ort.'] }
    ],
    boss: { t: 'Der Fraktalgarten', min: 120, s: ['Ein Garten auf einer Raumstation, in dem jede Pflanze einer eigenen Regel folgt.', 'Mindestens drei Pflanzen, eine davon wächst aus einer Katze oder wird zu einer.', 'Lass eine Zone ruhig und leer, damit das Dichte wirkt.'], c: ['Man kann die Regeln erkennen.', 'Es gibt eine ruhige Stelle.', 'Der Garten hat ein Zentrum, an dem der Blick landet.'] },
    mal: 'Lass verdünnte Farbe übers Papier laufen und puste sie mit einem Strohhalm in Äste. Zeichne trocken weiter.'
  },
  {
    n: 4, name: 'Raumwerft', thema: 'Volumen', theorie: 'Konstruktion aus Körpern',
    kurz: 'Raumschiffe aus Kisten, Röhren und Kugeln.',
    idee: 'Fast alles lässt sich aus Kiste, Zylinder, Kugel und Kegel bauen. Industriedesigner denken so: erst die Achse, dann Querschnitte, dann die Haut. Du zeichnest durch die Form hindurch, als wäre sie aus Glas. Erst dadurch sitzen Fenster und Triebwerke richtig.',
    regeln: ['Zeichne auch die Kanten, die man nicht sieht. Ganz leicht.', 'Querschnitte sind Ellipsen. Je mehr du von oben schaust, desto runder werden sie.', 'Linien auf der Oberfläche folgen der Form und verraten sie.'],
    muster: 'Dein Kristall wirkt gewölbt, weil sich die Linien an den vier Spitzen verdichten. Dieses Auge für Wölbung brauchst du jetzt.',
    drache: 'Er drückt alles platt. Gegenmittel: Lege um jede Form ein Gummiband, also eine Linie, die sich herumwölbt.',
    drills: ['ellipse', 'gerade', 'kreis'],
    missionen: [
      { t: 'Ersatzteillager', min: 45, s: ['Zeichne je fünf Kisten, Zylinder und Kegel in verschiedenen Drehungen.', 'Zeichne die verdeckten Kanten zart mit.', 'Verbinde immer zwei Teile zu einem Bauteil: Kiste mit Rohr, Kugel mit Kegel.'], c: ['Die Ellipsen haben runde Enden, keine Spitzen.', 'Man sieht, wie die Teile ineinandergreifen.', 'Gegenüberliegende Kanten laufen ähnlich.'] },
      { t: 'Ein Schiff, drei Ansichten', min: 60, s: ['Baue ein kleines Schiff aus höchstens fünf Körpern.', 'Zeichne es von der Seite, von schräg vorne und von oben.', 'Gib ihm ein Cockpit, in das eine Katze passt.'], c: ['Es ist in allen Ansichten dasselbe Schiff.', 'Die Körper sind noch zu erkennen.', 'Man weiß, wo vorne ist.'] },
      { t: 'Mutation: Muster umwickelt Körper', min: 50, s: ['Zeichne Kugel, Zylinder und Kiste.', 'Lege eines deiner Muster auf jede Oberfläche, so dass es sich mitbiegt.', 'Mach aus dem gelungensten Körper ein Raumfahrzeug.'], c: ['Das Muster wird zum Rand hin schmaler.', 'Der Körper wirkt durch das Muster runder.', 'Der Übergang zum Fahrzeug passt.'] }
    ],
    boss: { t: 'Dein Katzenschiff', min: 120, s: ['Entwirf das Raumschiff deiner Katze mit einer erkennbaren Funktion: Forschung, Fracht, Flucht oder Nickerchen.', 'Mache sechs kleine Umrisse, wähle einen, baue ihn aus Körpern.', 'Zeichne ein aufgeschnittenes Stück, in dem man ins Innere schaut.'], c: ['Das Schiff hat Volumen.', 'Seine Funktion ist erkennbar.', 'Der Einblick passt zur Außenform.'] },
    mal: 'Male eine Kugel, einen Zylinder und eine Kiste mit nur drei Mischungen: hell, mittel, dunkel.', kapsel: true
  },
  {
    n: 5, name: 'Endloskorridor', thema: 'Raum', theorie: 'Perspektive und ihre Störung',
    kurz: 'Linien, die in die Tiefe stürzen.',
    idee: 'Perspektive ist ein Trick: Parallele Linien, die in die Tiefe laufen, treffen sich in einem Punkt auf Augenhöhe. Mehr brauchst du am Anfang nicht. Danach darfst du den Trick brechen, wie M. C. Escher, der mehrere Blickrichtungen in ein Bild baute.',
    regeln: ['Der Horizont ist immer deine Augenhöhe. Schau als Katze, und er liegt tief.', 'Alles, was in die Tiefe läuft, zielt auf den Fluchtpunkt.', 'Gleiche Abstände werden nach hinten immer enger.'],
    muster: 'Deine offenen Kästen: In der Mitte schaust du gerade hinein, am Rand siehst du die Wände. Das ist ein Fluchtpunkt, und du hast ihn als Muster gezeichnet.',
    drache: 'Er kippt dir Wände um und lacht. Gegenmittel: Markiere den Fluchtpunkt dick und zieh jede Tiefenlinie wirklich bis dorthin.',
    drills: ['flucht', 'gerade', 'ellipse'],
    missionen: [
      { t: 'Der Gang der Station', min: 45, s: ['Zeichne einen Korridor mit einem Fluchtpunkt.', 'Setze Rahmen, Türen und Leuchten hinein, die nach hinten enger werden.', 'Zeichne denselben Gang noch einmal auf Katzenhöhe.'], c: ['Alle Tiefenlinien treffen sich.', 'Die Abstände schrumpfen nach hinten.', 'Die Katzensicht fühlt sich anders an.'] },
      { t: 'Station über Eck', min: 60, s: ['Setze zwei Fluchtpunkte weit auseinander, gern außerhalb des Blattes auf Klebestreifen.', 'Baue daraus ein Modul der Station, das man über Eck sieht.', 'Hänge zwei weitere Module an.'], c: ['Senkrechte Kanten stehen senkrecht.', 'Beide Seiten laufen zu ihrem eigenen Punkt.', 'Die Module gehören zum selben Raum.'] },
      { t: 'Mutation: Schwerkraft kaputt', min: 50, s: ['Zeichne einen Raum mit einem Fluchtpunkt.', 'Dreh das Blatt und zeichne in denselben Raum einen zweiten Boden.', 'Lass auf jedem Boden eine Katze laufen, als wäre alles normal.'], c: ['Jede Katze steht glaubwürdig auf ihrem Boden.', 'Der Raum kippt beim Hinsehen um.', 'Beide Böden benutzen denselben Fluchtpunkt.'] }
    ],
    boss: { t: 'Korridor ohne Ende', min: 120, s: ['Ein Gang, der in sich selbst zurückführt oder nie aufhört.', 'Dein eigenes Muster bedeckt Boden, Wände oder Decke und verkürzt sich mit.', 'Eine Katze führt den Blick hinein.'], c: ['Die Tiefe zieht den Blick hinein.', 'Das Muster folgt der Perspektive.', 'Der Bruch in der Logik ist Absicht und wirkt so.'] },
    mal: 'Male einen Gang nur mit Hell und Dunkel: vorne kräftig, hinten immer blasser.'
  },
  {
    n: 6, name: 'Rückkopplung', thema: 'Feedback Loops', theorie: 'Kybernetik und Prozesskunst',
    kurz: 'Das Bild zeichnet sich aus sich selbst weiter.',
    idee: 'In einer Rückkopplung wird das Ergebnis wieder zum Eingang. Eine Kamera filmt ihren Bildschirm, ein Mikrofon hört seinen Lautsprecher. Beim Zeichnen heißt das: Der letzte Strich bestimmt den nächsten. Prozesskunst legt die Regel fest und überlässt dem Ablauf das Bild.',
    regeln: ['Verstärken: Jede Runde übertreibt, was vorher schon da war.', 'Dämpfen: Jede Runde glättet und beruhigt.', 'Ein gutes System braucht beides, sonst explodiert es oder schläft ein.'],
    muster: 'Deine Paradox-Wirbel: Jede Gerade setzt dort an, wo die vorige endete, und plötzlich dreht sich alles. Das ist gezeichnete Rückkopplung.',
    zweit: 'Spiegel im Spiegel: Das Bild füttert sich selbst.',
    drache: 'Er will, dass du vorher weißt, was herauskommt. Gegenmittel: Regel aufschreiben, loslegen, nicht eingreifen. Das System darf dich überraschen.',
    drills: ['echo', 'geist', 'teilen'],
    missionen: [
      { t: 'Kopie der Kopie', min: 45, s: ['Zeichne eine Katze in eine Minute.', 'Decke sie ab und zeichne nur aus der Erinnerung. Dann die Kopie von der Kopie, achtmal.', 'Übertreibe jedes Mal, was dir auffällt.'], c: ['Die achte unterscheidet sich stark von der ersten.', 'Man kann die Entwicklung verfolgen.', 'Mindestens eine Überraschung war dabei.'] },
      { t: 'Bild im Bild im Bild', min: 50, s: ['Eine Katze hält einen Bildschirm, auf dem dieselbe Szene zu sehen ist.', 'Drehe den Bildschirm leicht. Jede Ebene erbt die Drehung.', 'Geh mindestens vier Ebenen tief.'], c: ['Jede Ebene ist gleich stark verkleinert.', 'Durch die Drehung entsteht eine Spirale.', 'Die innerste Ebene hat eine Pointe.'] },
      { t: 'Mutation: Würfelsystem', min: 45, s: ['Erfinde sechs Zeichenregeln, für jede Augenzahl eine. Beispiel: 1 = Echo-Linie, 2 = spiegeln, 3 = Auge hinein.', 'Würfle dreißigmal und befolge jede Regel auf dem, was schon da ist.', 'Finde danach ein Wesen im Ergebnis und hebe es hervor.'], c: ['Ich habe die Regeln eingehalten.', 'Die Schritte bauen aufeinander auf.', 'Das Wesen ist für andere sichtbar.'] }
    ],
    boss: { t: 'Die Schleife', min: 120, s: ['Ein Bild, in dem Ursache und Wirkung im Kreis laufen: Die Katze zeichnet das Schiff, das die Katze baut.', 'Plane den Kreis zuerst als vier Stichworte.', 'Der Blick soll einmal ganz herumwandern und wieder am Anfang ankommen.'], c: ['Man findet weder Anfang noch Ende.', 'Der Blick läuft wirklich im Kreis.', 'Die Übergänge sind weich.'] },
    mal: 'Male eine Fläche, drücke ein zweites Blatt darauf, male dessen Abdruck weiter und drücke zurück. Fünf Runden.'
  },
  {
    n: 7, name: 'Terminator', thema: 'Licht', theorie: 'Hell, dunkel und Lichtlogik',
    kurz: 'Die Grenze zwischen Tag und Nacht auf jedem Planeten.',
    idee: 'Auf Planeten heißt die Grenze zwischen Tag und Nacht Terminator. Jede Form hat so eine Grenze. Licht verrät Form, Tageszeit und Stimmung in einem. Bevor du Farbe benutzt, müssen die Grauwerte stimmen, denn sie tragen das Bild.',
    regeln: ['Entscheide zuerst, woher das Licht kommt. Zeichne einen Pfeil an den Rand.', 'Drei Werte genügen: hell, mittel, dunkel. Einer davon soll überwiegen.', 'Schatten auf der Form ist weich, Schatten auf dem Boden hat eine Kante.'],
    muster: 'Dein Planet mit der Katze: oben feine Linien, unten fast schwarz. So entsteht ein Schatten, und aus dem Kreis wird eine Kugel.',
    zweit: 'Hier macht die Brille das Licht, und nur ihre Umgebung taucht aus dem Dunkel auf.',
    drache: 'Er legt über alles dasselbe mittlere Grau. Gegenmittel: Trau dich an echtes Schwarz und lass echtes Weiß stehen.',
    drills: ['grau', 'ellipse', 'echo'],
    missionen: [
      { t: 'Sechs Monde, sechs Phasen', min: 45, s: ['Zeichne eine Skala mit fünf Stufen, nur aus Schraffur.', 'Zeichne sechs Monde, bei denen das Licht jeweils aus einer anderen Richtung kommt.', 'Gib jedem einen Schatten auf der Fläche darunter.'], c: ['Die fünf Stufen sind klar getrennt.', 'Licht und Schatten passen zusammen.', 'Der dunkelste Teil liegt nicht ganz am Rand.'] },
      { t: 'Katze am Bullauge', min: 60, s: ['Eine Katze sitzt vor einem runden Fenster, das einzige Licht kommt von draußen.', 'Lege zuerst drei Werte fest und fülle große Flächen.', 'Setze ganz zum Schluss das Randlicht auf Fell und Ohren.'], c: ['Das Licht hat eine klare Quelle.', 'Die Katze hebt sich vom Hintergrund ab.', 'Drei Werte sind klar unterscheidbar.'] },
      { t: 'Mutation: Filmstandbild in drei Tönen', min: 40, s: ['Halte einen Sci-Fi-Film an einer starken Stelle an.', 'Übersetze das Bild in drei Töne, so klein wie eine Postkarte.', 'Verschiebe dann die Lichtquelle und zeichne es noch einmal.'], c: ['Die Komposition ist auch klein lesbar.', 'Es sind wirklich nur drei Töne.', 'Die zweite Fassung hat eine andere Stimmung.'] }
    ],
    boss: { t: 'Finsternis', min: 120, s: ['Eine Sonnenfinsternis über einer fremden Stadt oder Station.', 'Mindestens die Hälfte des Bildes ist dunkel.', 'Das wenige Licht zeigt genau auf das, was wichtig ist.'], c: ['Das Dunkel überwiegt mutig.', 'Der Blick landet beim Wichtigen.', 'Es gibt ein echtes Weiß.'] },
    mal: 'Male dieselbe Katze zweimal nur mit Schwarz und Weiß: einmal Mittag, einmal Mitternacht.'
  },
  {
    n: 8, name: 'Schwerelos', thema: 'Bewegung', theorie: 'Gestik statt Anatomie-Pauken',
    kurz: 'Katzen, die wirklich fliegen, fallen und jagen.',
    idee: 'Gestisches Zeichnen fängt mit einer einzigen Linie an, die durch den ganzen Körper läuft. Diese Aktionslinie entscheidet, ob eine Figur lebt. Knochen und Muskeln brauchst du nur so weit, dass du weißt, wo es knickt. Bei Katzen sind das zwei Ovale mit einer sehr biegsamen Brücke.',
    regeln: ['Erst die Aktionslinie, dann zwei Ovale für Brustkorb und Becken, dann der Rest.', 'Übertreibe die Kurve um ein Drittel. Auf Papier wirkt alles steifer als gedacht.', 'Lieber dreißig schnelle als eine perfekte.'],
    muster: 'Deine schwebenden Ovale kippen hin und her, und keines berührt das andere. Dieser Rhythmus steckt auch in einem springenden Körper.',
    zweit: 'Dreiecke und Balken, alle in dieselbe Richtung gekippt: So entsteht Tempo.',
    drache: 'Er zeichnet Katzen wie Möbel. Gegenmittel: Timer auf 30 Sekunden. In der Zeit kann man gar nicht steif werden.',
    drills: ['blitz', 'geist', 'echo'],
    missionen: [
      { t: 'Dreißig Blitzkatzen', min: 40, s: ['Such ein Video einer spielenden Katze und halte es an.', 'Zeichne zehn Posen in 30 Sekunden, zehn in einer Minute, zehn in zwei Minuten.', 'Markiere bei jeder die Aktionslinie farbig.'], c: ['Man spürt die Richtung der Bewegung.', 'Die Ovale liegen auf der Aktionslinie.', 'Die späteren sind nicht steifer als die ersten.'] },
      { t: 'Katze ohne Schwerkraft', min: 50, s: ['Zeichne eine Katze, die durch ein Schiff schwebt, in vier Phasen.', 'Denk an Dinge, die mitfliegen: Halsband, Wassertropfen, Futter.', 'Ziehe eine Bahn durch alle vier Phasen.'], c: ['Die vier Phasen ergeben eine Bewegung.', 'Nichts steht aus Versehen auf einem Boden.', 'Fell und Schwanz reagieren.'] },
      { t: 'Mutation: ein anderer Körperbau', min: 50, s: ['Nimm deine beste Blitzkatze und behalte nur die Aktionslinie.', 'Baue auf dieselbe Linie drei andere Wesen: eins mit sechs Beinen, eins mit Flossen, eins aus Metall.', 'Alle drei sollen dieselbe Bewegung machen.'], c: ['Die Bewegung ist bei allen gleich.', 'Die Gelenke knicken glaubwürdig.', 'Die drei gehören in dieselbe Welt.'] }
    ],
    boss: { t: 'Verfolgungsjagd', min: 120, s: ['Zwei Figuren jagen sich durch den Weltraum oder eine Station.', 'Lege zuerst nur die Aktionslinien an, sie sollen durchs ganze Bild ziehen.', 'Lass etwas angeschnitten aus dem Bild ragen.'], c: ['Man sieht, wer wen jagt.', 'Die großen Linien ziehen in eine Richtung.', 'Das Bild wirkt schnell.'] },
    mal: 'Male fünf Katzen mit einem dicken Pinsel in je höchstens sieben Strichen.', kapsel: true
  },
  {
    n: 9, name: 'Nebula', thema: 'Farbe', theorie: 'Farbe als Beziehung',
    kurz: 'Paletten für Welten, die es nicht gibt.',
    idee: 'Eine Farbe allein sagt wenig. Josef Albers zeigte in „Interaction of Color“, dass dieselbe Farbe je nach Nachbarn völlig anders aussieht. Darum wählst du keine einzelnen Farben, du wählst eine kleine Familie mit klaren Rollen: eine herrscht, eine begleitet, eine stört.',
    regeln: ['Drei Rollen: viel Hauptfarbe, etwas Begleitfarbe, ein Tupfen Störfarbe.', 'Der Grauwert trägt das Bild, die Farbe gibt die Stimmung.', 'Schatten sind selten nur dunkler. Meist wechseln sie auch den Farbton.'],
    muster: 'Dein Bild kommt fast nur mit Violett und Türkis aus. Die Brille leuchtet, weil alles um sie herum dunkel bleibt. Mit solchen Beziehungen arbeitest du jetzt.',
    drache: 'Er mischt alles mit allem, bis es braun ist. Gegenmittel: höchstens drei Tuben auf dem Tisch, plus Weiß.',
    drills: ['farbe', 'grau', 'kreis'],
    missionen: [
      { t: 'Eine Szene, vier Atmosphären', min: 60, s: ['Zeichne eine einfache Szene viermal klein: Himmel, Planet, Katze.', 'Male jede mit einer anderen Palette: einfarbig, Nachbarfarben, Gegenfarben, frei erfunden.', 'Schreib unter jede ein Gefühl.'], c: ['Die vier Stimmungen unterscheiden sich klar.', 'Jede Palette hat eine Hauptfarbe.', 'Hell und dunkel stimmen auch auf einem Schwarz-Weiß-Foto.'] },
      { t: 'Nebel gießen', min: 50, s: ['Arbeite nass in nass mit Aquarell oder verdünnter Farbe, höchstens drei Farben.', 'Lass Ränder verlaufen und halte eine Stelle hell.', 'Spritze Sterne mit einer Zahnbürste und finde eine Katze im Nebel.'], c: ['Die Farben sind klar geblieben.', 'Es gibt weiche und harte Kanten.', 'Die helle Stelle leuchtet.'] },
      { t: 'Mutation: geklaute Palette', min: 45, s: ['Such ein Bild, dessen Farben du liebst, und mische fünf davon nach.', 'Benutze sie für ein völlig anderes Sci-Fi-Motiv.', 'Tausche danach Haupt- und Störfarbe und male eine zweite Fassung.'], c: ['Die Farben sind nah am Vorbild.', 'Das Motiv ist ganz meins.', 'Der Tausch verändert die Aussage.'] }
    ],
    boss: { t: 'Geburt eines Sterns', min: 150, s: ['Ein gemaltes Bild, in dem eine Katze die Entstehung eines Sterns beobachtet oder auslöst.', 'Lege vorher drei Farbskizzen in Briefmarkengröße an.', 'Die Störfarbe kommt nur an einer einzigen Stelle vor.'], c: ['Die Farbe trägt die Stimmung.', 'Die Störfarbe sitzt an der wichtigsten Stelle.', 'Es gibt ruhige und dichte Zonen.'] },
    mal: 'Dieser ganze Sektor ist Malspur. Extra: Mische zwanzig verschiedene Schwarz ohne schwarze Farbe.'
  },
  {
    n: 10, name: 'Terraformer', thema: 'Komposition', theorie: 'Bildaufbau und Tiefe',
    kurz: 'Ganze Welten auf einem Blatt.',
    idee: 'Komposition heißt entscheiden, wohin jemand zuerst schaut. In der Konzeptkunst entstehen dafür viele winzige Skizzen, bevor eine groß wird. Tiefe entsteht durch Ebenen: vorne dunkel, scharf und detailreich, hinten hell, weich und einfach. So arbeitet auch Luft auf der Erde.',
    regeln: ['Mindestens sechs Daumenskizzen, bevor du groß anfängst.', 'Drei Ebenen: Vordergrund, Mitte, Ferne. Jede mit eigenem Grauwert.', 'Der stärkste Kontrast gehört dorthin, wo der Blick landen soll.'],
    muster: 'Deine Strahlen teilen das Blatt an einem Horizont, und die dunklen Felder ziehen den Blick zu zwei Punkten. Das ist Komposition: Gewichte verteilen.',
    drache: 'Er zeigt dir das leere Blatt und sagt nichts. Gegenmittel: Zwölf winzige Rahmen aufs Papier, und schon ist es nicht mehr leer.',
    drills: ['teilen', 'flucht', 'grau'],
    missionen: [
      { t: 'Zwölf Welten in Briefmarkengröße', min: 45, s: ['Zeichne zwölf kleine Rahmen in verschiedenen Formaten.', 'Fülle jeden in zwei Minuten mit einer Landschaft aus drei Grautönen.', 'Setze überall eine Figur hinein, mal riesig, mal winzig.'], c: ['Die zwölf unterscheiden sich im Aufbau.', 'Drei Ebenen sind erkennbar.', 'Mindestens zwei möchte ich groß sehen.'] },
      { t: 'Zwei Monde über der Stadt', min: 75, s: ['Wähle deine beste kleine Skizze und vergrößere sie.', 'Beginne hinten und hell, arbeite dich nach vorne und dunkel.', 'Spare Details für die Mitte des Interesses auf.'], c: ['Die Ferne ist blasser und einfacher.', 'Der Aufbau der kleinen Skizze blieb erhalten.', 'Details sitzen nur dort, wo sie zählen.'] },
      { t: 'Mutation: dein Weg zum Bäcker auf einem Exoplaneten', min: 60, s: ['Zeichne einen Ort ab, den du oft siehst.', 'Ändere drei Naturgesetze: Schwerkraft, Pflanzen, Licht oder Wetter.', 'Zeichne ihn neu, als wäre das dort ganz normal.'], c: ['Der echte Ort steckt noch darin.', 'Die drei Änderungen sind sichtbar.', 'Der Ort wirkt bewohnt.'] }
    ],
    boss: { t: 'Panorama einer fremden Welt', min: 180, s: ['Ein großes Querformat mit mindestens vier Tiefenebenen.', 'Baue Perspektive, Licht und Muster aus früheren Sektoren ein.', 'Eine kleine Katze gibt den Maßstab und schaut dorthin, wo wir hinschauen sollen.'], c: ['Man kann ins Bild hineinlaufen.', 'Der Blick wird geführt.', 'Die Welt hat eigene Regeln.'] },
    mal: 'Male eine Landschaft in fünf Schichten. Mische für jede hintere Ebene mehr Himmelsfarbe hinein.'
  },
  {
    n: 11, name: 'Biomechanik', thema: 'Design', theorie: 'Funktion, Detail und Weltenbau',
    kurz: 'Maschinen und Wesen, denen man glaubt.',
    idee: 'Glaubwürdige Erfindungen mischen Bekanntes mit Fremdem. Wer weiß, wie sich ein Bagger oder ein Käfer bewegt, kann einen Mech bauen, der funktioniert. Details setzt man in Gruppen, sonst rauschen sie. Im Modellbau für Filme heißt dieses kleine technische Zeug „Greebles“.',
    regeln: ['Frag immer: Was tut es, was frisst es, wo geht es kaputt?', 'Große, mittlere und kleine Formen mischen. Kleine nur in Gruppen.', 'Nimm mindestens zwei echte Vorbilder, eins aus Natur, eins aus Technik.'],
    muster: 'Die Brille in deinem Bild hat Skala, Zahnrad und Leiterbahnen. Kleine Details behaupten eine Funktion, und schon glaubt man die Technik.',
    drache: 'Er streut überall Schrauben hin. Gegenmittel: Lass große Flächen glatt. Das Detail braucht Stille neben sich.',
    drills: ['ellipse', 'gerade', 'teilen'],
    missionen: [
      { t: 'Sezieren', min: 50, s: ['Such dir ein Insekt und ein Haushaltsgerät als Vorbild.', 'Zeichne von beiden Gelenke, Hüllen und Öffnungen groß heraus.', 'Notiere, was welches Teil tut.'], c: ['Ich habe wirklich hingeschaut und nicht geraten.', 'Die Gelenke sind verständlich.', 'Die Notizen erklären Funktionen.'] },
      { t: 'Katzenmech', min: 75, s: ['Baue einen Mech mit den Bewegungen einer Katze.', 'Benutze Gelenke und Hüllen von deinem Sezierblatt.', 'Setze kleine Details nur an zwei Stellen.'], c: ['Er könnte wirklich laufen.', 'Man erkennt die Katze.', 'Es gibt glatte und dichte Flächen.'] },
      { t: 'Mutation: Evolution in fünf Schritten', min: 60, s: ['Links steht eine normale Katze, rechts ein Wesen, das an eine Extremwelt angepasst ist.', 'Zeichne drei Stufen dazwischen.', 'Jede Stufe hat einen Grund: Hitze, Druck, Dunkelheit, Säure.'], c: ['Die Reihe ist nachvollziehbar.', 'Jede Veränderung hat einen Grund.', 'Das letzte Wesen überrascht.'] }
    ],
    boss: { t: 'Lexikonseite eines Wesens', min: 150, s: ['Eine Doppelseite aus einem Forschungsbuch über ein Wesen oder eine Maschine deiner Welt.', 'Hauptansicht, Detail, Größenvergleich mit einer Katze, Spuren und Notizen.', 'Ordne alles so, dass das Auge zuerst die Hauptansicht findet.'], c: ['Man glaubt, dass es existiert.', 'Die Seite ist übersichtlich.', 'Bild und Notizen ergänzen sich.'] },
    mal: 'Male Metall: harte Kanten, starke Kontraste, eine Spiegelung vom Himmel und eine vom Boden.'
  },
  {
    n: 12, name: 'Ereignishorizont', thema: 'Erzählung', theorie: 'Bildfolge und eigene Handschrift',
    kurz: 'Aus Bildern wird deine Welt.',
    idee: 'Im Comic passiert das Wichtigste zwischen den Bildern. Scott McCloud nennt das „closure“: Unser Kopf schließt die Lücke. Und Stil ist kein Kostüm, das man anzieht. Er ist das, was übrig bleibt, wenn du ein Jahr lang entscheidest, was dir wichtig ist. Jetzt liest du deine eigene Galerie.',
    regeln: ['Jedes Bild beantwortet eine Frage und stellt eine neue.', 'Wechsle Nah, Mittel und Weit.', 'Stil finden heißt: sammeln, was in deinen Bildern immer wiederkommt, und es übertreiben.'],
    muster: 'Ein Gesicht, viele Spiegelbilder und das Wort „immortals“: Sofort will man wissen, was davor und danach passiert. Darauf läuft das ganze Jahr hinaus.',
    drache: 'Er zeigt dir nur fremde Galerien. Gegenmittel: Öffne deine eigene und vergleiche die Zeitkapsel vom ersten Tag mit heute.',
    drills: ['blitz', 'geist', 'farbe'],
    missionen: [
      { t: 'Vier Bilder, eine Schleife', min: 60, s: ['Erzähle in vier Bildern ohne Worte. Das vierte führt wieder ins erste.', 'Skizziere drei Fassungen winzig, bevor du dich entscheidest.', 'Benutze mindestens eine Nahaufnahme und eine Totale.'], c: ['Man versteht es ohne Erklärung.', 'Die Schleife schließt sich.', 'Die Bildausschnitte wechseln.'] },
      { t: 'Stil-Forensik', min: 45, s: ['Schau deine ganze Galerie durch und notiere, was dreimal oder öfter vorkommt.', 'Wähle drei dieser Eigenheiten.', 'Zeichne eine neue Katze, die alle drei stark übertreibt.'], c: ['Ich habe drei echte Eigenheiten gefunden.', 'Sie sind im neuen Bild deutlich.', 'Es sieht nach mir aus.'] },
      { t: 'Mutation: altes Bild, neue Hand', min: 90, s: ['Such eine Arbeit aus den ersten drei Sektoren, die eine gute Idee hatte.', 'Zeichne oder male sie mit allem neu, was du jetzt kannst.', 'Behalte die Idee, ändere Ausschnitt und Licht.'], c: ['Die Idee ist dieselbe geblieben.', 'Der Unterschied ist sichtbar.', 'Ich kann sagen, was besser wurde.'] }
    ],
    boss: { t: 'Deine Welt', min: 240, s: ['Dein großes Jahresbild oder eine Serie aus drei Bildern. Technik und Format sind frei.', 'Sci-Fi, Katzen, Fraktal und Rückkopplung dürfen alle hinein.', 'Skizzen, Grauwertplan, Farbskizze, dann groß. Gib ihm einen Titel.'], c: ['Es ist meine Welt.', 'Ich habe es zu Ende gebracht.', 'Ich will das nächste schon anfangen.'] },
    mal: 'Male das Titelbild für ein Buch über deine Welt.', kapsel: true
  }
];

export const SEKTOR = n => SEKTOREN[n - 1];

export const KAPSEL = {
  t: 'Zeitkapsel', min: 15,
  text: 'Zeichne in 15 Minuten aus dem Kopf: eine Katze steuert ein Raumschiff. Ohne Vorlage, ohne Vorbereitung. Dasselbe Motiv kommt in Sektor 4, 8 und 12 wieder. In der Galerie legst du die Bilder übereinander.'
};

// Freiflug-Generator
export const IMPULS = {
  wer: ['Eine Katze mit Quantenfell', 'Ein uralter Kater im Raumanzug', 'Drei Kätzchen mit einem Jetpack', 'Eine Katze aus Glas', 'Ein Roboter, der eine Katze sein will', 'Eine Katze mit einer Galaxie im Bauch', 'Ein Bärtierchen auf Reisen', 'Eine Katze, die nur aus Schatten besteht', 'Ein Pilzwesen mit Schnurrhaaren', 'Eine blinde Navigatorkatze', 'Ein Katzenschwarm', 'Eine Katze, älter als die Sonne'],
  wo: ['in einem Aufzug zum Mond', 'am Rand eines schwarzen Lochs', 'in einem Garten aus Kristallen', 'auf einem Planeten, der atmet', 'in einer Station aus Papier', 'im Innern einer Uhr', 'auf einem Markt für gebrauchte Sterne', 'in einem Ozean ohne Boden', 'in einer Bibliothek ohne Schwerkraft', 'auf dem letzten Asteroiden', 'in einem Tunnel aus Licht', 'in der Küche eines Raumfrachters'],
  was: ['entdeckt sich selbst', 'repariert die Zeit', 'verpasst den Weltuntergang beim Schlafen', 'füttert etwas sehr Großes', 'zeichnet ihren eigenen Ausgang', 'verliert ihren Schatten', 'bekommt Post aus der Zukunft', 'jagt einen Lichtpunkt', 'baut ein Nest', 'hört einem Signal zu', 'schmuggelt einen Stern', 'wächst und wächst'],
  regel: ['nur eine einzige durchgehende Linie', 'jede Form enthält sich selbst noch einmal', 'nur drei Töne', 'die schwache Hand zeichnet', 'das Blatt bei jeder Minute drehen', 'mindestens die Hälfte bleibt leer', 'alles aus Dreiecken', 'der Hintergrund ist ein Muster von dir', 'der letzte Strich ist auch der erste', 'nur mit dickem Stift oder Pinsel', 'von oben gesehen', 'aus Katzenhöhe gesehen']
};

export const TIPPS = [
  'Vier kurze Sitzungen pro Woche schlagen eine lange am Sonntag.',
  'Dreh das Blatt. Linien ziehst du am besten in deine Lieblingsrichtung.',
  'Schau dein Bild im Spiegel an. Schiefes fällt sofort auf.',
  'Halte dein Bild zwei Meter weit weg. Erkennst du noch, worum es geht?',
  'Vorlagen benutzen ist kein Schummeln. Profis tun es ständig.',
  'Die Hälfte deiner Zeit gehört dem Freiflug. Da lernst du, dass es Spaß macht.',
  'Schreib das Datum auf jedes Blatt. Dein Zukunfts-Ich freut sich.',
  'Zu früh aufgehört ist besser als zu lange gequält. Morgen geht es weiter.',
  'Blinzle beim Anschauen. So siehst du nur Hell und Dunkel.',
  'Hässliche Zeichnungen sind Treibstoff. Du musst viele davon verbrennen.',
  'Wenn etwas nicht klappt, zeichne es kleiner und öfter.',
  'Ein Skizzenbuch darf Müll enthalten. Dafür ist es da.'
];
