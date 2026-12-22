// Jedes Zeichen: d = Devanāgarī, t = Umschrift, g = Gruppe, h = Laut, m = Merkbild, a = was angesagt wird
const Z = (g, rows) => rows.map(([d, t, h, m, a]) => ({ d, t, g, h, m, a: a || (/^[aāiīuūṛṝḷeo]/.test(t) ? t : t + 'a') }));

export const ZEICHEN = [
  ...Z('Vokal', [
    ['ॐ', 'oṃ', 'langes o, dann summt das m aus', 'Die „3“ sind Wachen und Schlafen, der Schwung rechts ist der Traum, der Punkt oben die Stille.', 'oṃ'],
    ['अ', 'a', 'kurz und dunkel, wie in „hat“, fast ein Murmellaut', 'Eine 3, die sich mit einem Steg an einem Pfosten festhält.'],
    ['आ', 'ā', 'lang wie in „Bahn“', 'अ mit einem zweiten Pfosten: doppelter Pfosten, doppelte Länge.'],
    ['इ', 'i', 'kurz wie in „mit“', 'Eine Schlange, die von der Kopflinie hängt und unten mit dem Schwanz wippt.'],
    ['ई', 'ī', 'lang wie in „Lied“', 'Die Schlange इ trägt jetzt eine Feder auf dem Kopf.'],
    ['उ', 'u', 'kurz wie in „bunt“', 'Eine 3 ohne Pfosten, mit weit ausholendem Bauch.'],
    ['ऊ', 'ū', 'lang wie in „gut“', 'उ mit einem langen Rüssel nach rechts.'],
    ['ऋ', 'ṛ', 'ein kurzes, getipptes „ri“ – zählt als Vokal', 'Ein Pfosten mit Flügeln links und einem Blitz rechts.'],
    ['ॠ', 'ṝ', 'dasselbe, aber lang: „rii“', 'ऋ mit einem zweiten Häkchen unten: wieder heißt mehr Tinte mehr Länge.'],
    ['ऌ', 'ḷ', 'ein kurzes „lri“, sehr selten (nur in kḷp „ordnen“)', 'Ein ल, dem eine Welle aus der Schulter fließt.'],
    ['ए', 'e', 'immer lang wie in „See“', 'Ein Haken mit offener Tür: rechts bleibt ein Spalt.'],
    ['ऐ', 'ai', '„ai“ wie in „Mai“', 'ए mit einer Feder obenauf.'],
    ['ओ', 'o', 'immer lang wie in „Boot“', 'आ mit einer Feder.'],
    ['औ', 'au', '„au“ wie in „Haus“', 'आ mit zwei Federn.']
  ]),
  ...Z('Kehle (kaṇṭhya)', [
    ['क', 'k', 'k ohne Hauch, wie im französischen „café“', 'Ein Pfosten mit Schleife links und Haken rechts: ein Knoten im Band.'],
    ['ख', 'kh', 'k mit deutlichem Hauch, wie „Block-haus“', 'Links eine र-ähnliche Kurve, rechts eine Schlaufe am Pfosten.'],
    ['ग', 'g', 'g wie in „gut“', 'Ein Gehstock neben einem Pfosten.'],
    ['घ', 'gh', 'g mit Hauch, wie „Berg-hütte“ schnell gesprochen', 'Eine eckige 3, die am Pfosten lehnt.'],
    ['ङ', 'ṅ', 'ng wie in „singen“', 'Ein ड mit einem Punkt daneben: der Nasenring.']
  ]),
  ...Z('Gaumen (tālavya)', [
    ['च', 'c', 'tsch wie in „Tschechien“', 'Ein waagrechter Strich und ein Kelch darunter.'],
    ['छ', 'ch', 'tsch mit Hauch', 'Eine liegende Acht, in sich verschlungen.'],
    ['ज', 'j', 'dsch wie in „Dschungel“', 'Ein Haken, der sich am Pfosten festhält.'],
    ['झ', 'jh', 'dsch mit Hauch, selten', 'इ, mit einem Steg am Pfosten befestigt.'],
    ['ञ', 'ñ', 'nj wie in „Champagner“', 'Eine kleine Welle, die an den Pfosten schwappt.']
  ]),
  ...Z('Zungendach (mūrdhanya)', [
    ['ट', 'ṭ', 't mit zurückgebogener Zunge', 'Ein hängender Haken, unten offen.'],
    ['ठ', 'ṭh', 'dasselbe mit Hauch', 'Ein Kreis an einem Faden: ein Pendel.'],
    ['ड', 'ḍ', 'd mit zurückgebogener Zunge', 'Ein S, das von der Linie hängt.'],
    ['ढ', 'ḍh', 'dasselbe mit Hauch', 'Ein Haken, der sich unten zu einer Schlinge einrollt.'],
    ['ण', 'ṇ', 'n mit zurückgebogener Zunge', 'Ein U und ein Pfosten: drei Beine unter einem Dach.']
  ]),
  ...Z('Zähne (dantya)', [
    ['त', 't', 't an den Zähnen, ohne Hauch', 'Ein gebeugter Rücken am Pfosten.'],
    ['थ', 'th', 't mit Hauch, wie „Rat-haus“ (nie englisches th!)', 'Oben eine Locke, dann ein Kelch: die Kopflinie bleibt links offen.'],
    ['द', 'd', 'd an den Zähnen', 'Ein Haken mit Fußspitze.'],
    ['ध', 'dh', 'd mit Hauch, wie „Mond-haus“', 'घ mit einer Locke oben: die Kopflinie bleibt links offen.'],
    ['न', 'n', 'n wie in „Nase“', 'Ein Punkt, der mit einem Steg am Pfosten hängt.']
  ]),
  ...Z('Lippen (oṣṭhya)', [
    ['प', 'p', 'p ohne Hauch', 'Ein Becher am Pfosten.'],
    ['फ', 'ph', 'p mit Hauch, wie „Schlapp-hut“ (nie f!)', 'प mit einem Haken rechts.'],
    ['ब', 'b', 'b wie in „Baum“', 'व mit einem Querstrich im Bauch.'],
    ['भ', 'bh', 'b mit Hauch, wie „Ab-hang“', 'Locke links, eckiger Fuß: Kopflinie links offen.'],
    ['म', 'm', 'm wie in „Mond“', 'Wie भ, aber oben geschlossen: der Mund ist zu.']
  ]),
  ...Z('Halbvokal (antaḥstha)', [
    ['य', 'y', 'j wie in „Jahr“', 'Ein Bogen mit Knick, der zum Pfosten schwingt.'],
    ['र', 'r', 'r mit der Zungenspitze getippt', 'Nur eine Kurve und ein schräges Bein: der einzige ohne Pfosten in dieser Reihe.'],
    ['ल', 'l', 'l wie in „Licht“', 'Zwei Hügel vor einem Pfosten.'],
    ['व', 'v', 'w, weich wie in „Wasser“', 'Ein leerer Kreis am Pfosten.']
  ]),
  ...Z('Zischlaut & Hauch (ūṣman)', [
    ['श', 'ś', 'sch, vorne am Gaumen, hell', 'Eine Locke mit Fuß neben dem Pfosten.'],
    ['ष', 'ṣ', 'sch mit zurückgebogener Zunge, dunkel', 'प mit einem Schrägstrich.'],
    ['स', 's', 's immer scharf wie in „Fluss“', 'र, mit einem Steg am Pfosten festgebunden.'],
    ['ह', 'h', 'h, stimmhaft und warm', 'Ein Haken, der sich dreht und nach unten ausläuft.'],
    ['ळ', 'ḻ', 'l mit zurückgebogener Zunge, nur im Veda', 'Eine liegende Acht am Faden.']
  ]),
  ...Z('Vokalzeichen (mātrā)', [
    ['का', 'kā', 'ā: ein Pfosten rechts', 'Der zweite Pfosten macht lang.'],
    ['कि', 'ki', 'i: steht VOR dem Konsonanten, klingt aber DANACH', 'Der Bogen springt von links über den Buchstaben.'],
    ['की', 'kī', 'ī: Pfosten rechts, Bogen darüber', 'Pfosten hinten, also bleibt Zeit: lang.'],
    ['कु', 'ku', 'u: Schlinge unten, öffnet nach links', 'Kurzes u: der Haken schaut zurück.'],
    ['कू', 'kū', 'ū: Schlinge unten, Schwanz nach rechts', 'Langes ū: der Schwanz läuft weiter.'],
    ['कृ', 'kṛ', 'ṛ: offener Haken unten, wie ein c', 'Ein kleines c unter dem Fuß.'],
    ['के', 'ke', 'e: eine Feder oben', 'Eine Feder: e.'],
    ['कै', 'kai', 'ai: zwei Federn oben', 'Zwei Federn: ai.'],
    ['को', 'ko', 'o: Pfosten mit einer Feder', 'ā-Pfosten plus eine Feder.'],
    ['कौ', 'kau', 'au: Pfosten mit zwei Federn', 'ā-Pfosten plus zwei Federn.'],
    ['कं', 'kaṃ', 'Anusvāra: der Punkt summt durch die Nase', 'Bindu, der Punkt des Nachklangs.', 'kaṃ'],
    ['कः', 'kaḥ', 'Visarga: ein Hauch mit Echo des Vokals („kaha“)', 'Zwei Punkte: Klang und Echo.', 'kaḥ'],
    ['क्', 'k (ohne a)', 'Virāma: löscht das eingebaute a', 'Der Fußstrich sagt: Halt, kein a.', 'vāk'],
    ['ऽ', "'", 'Avagraha: stumm, zeigt ein verschlucktes a', 'Ein S, das nur ein Platzhalter ist.', "so 'ham"]
  ].map(r => r[4] ? r : [r[0], r[1], r[2], r[3], r[1]])),
  ...Z('Verbindung (saṃyoga)', [
    ['क्ष', 'kṣ', 'k + ṣ: „ksch“', 'Sieht aus wie keiner seiner Teile: als eigenes Zeichen lernen.', 'kṣa'],
    ['ज्ञ', 'jñ', 'j + ñ: „dschnja“, in Indien oft „gja“', 'Auch ein Bild für sich: das Zeichen in jñāna, Wissen.', 'jñāna'],
    ['त्र', 'tr', 't + r', 'Das r ist nur noch der schräge Strich links unten.', 'tra'],
    ['श्र', 'śr', 'ś + r', 'Die Schleife von श mit dem Schrägstrich des r: der Anfang von śrī.', 'śrī']
  ]),
  ...Z('Zahl', [['०', '0', 'śūnya', 'Der leere Kreis: Indiens Geschenk an die Mathematik.', 'śūnyam'], ['१', '1', 'eka', 'Wie eine 9 mit Schwung.', 'ekam'], ['२', '2', 'dvi', 'Fast unsere 2.', 'dve'], ['३', '3', 'tri', 'Fast unsere 3, mit Schwanz.', 'trīṇi'], ['४', '4', 'catur', 'Eine Schleife, oben offen.', 'catvāri'], ['५', '5', 'pañca', 'Ein Haken mit Bein.', 'pañca'], ['६', '6', 'ṣaṭ', 'Eine gespiegelte ३.', 'ṣaṭ'], ['७', '7', 'sapta', 'Eine Spirale nach innen.', 'sapta'], ['८', '8', 'aṣṭa', 'Ein schräger Zelteingang.', 'aṣṭa'], ['९', '9', 'nava', 'Eine Schleife mit Bein: Verwechsle sie nicht mit १.', 'nava']])
];
export const Z_BY = Object.fromEntries(ZEICHEN.map(z => [z.d, z]));
// Leicht zu verwechseln – für gezielte Falsch-Antworten
export const ZWILLINGE = [['घ', 'ध'], ['भ', 'म'], ['थ', 'य'], ['प', 'ष'], ['प', 'य'], ['ब', 'व'], ['व', 'क'], ['ड', 'ङ'], ['ड', 'इ'], ['ट', 'ठ'], ['ट', 'ढ'], ['द', 'ढ'], ['त', 'न'], ['ग', 'म'], ['स', 'र'], ['स', 'म'], ['ह', 'इ'], ['ख', 'स'], ['ण', 'प'], ['ज', 'च'], ['ञ', 'त'], ['झ', 'इ'], ['ए', 'प'], ['उ', 'अ'], ['ओ', 'औ'], ['ए', 'ऐ'], ['कि', 'की'], ['कु', 'कू'], ['के', 'कै'], ['को', 'कौ'], ['कृ', 'कु'], ['कं', 'कः'], ['क', 'फ'], ['१', '९'], ['३', '६'], ['क्ष', 'ज्ञ'], ['त्र', 'श्र'], ['अ', 'आ'], ['इ', 'ई'], ['उ', 'ऊ'], ['ऋ', 'ॠ'], ['ल', 'ऌ'], ['श', 'ष'], ['छ', 'ळ'], ['७', '०'], ['८', '५'], ['२', '३'], ['४', '५']];
