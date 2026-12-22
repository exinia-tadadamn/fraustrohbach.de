// Sektoren 1–3: Schrift, Vokalzeichen, Klang.
// Markup: [[…]] = Sanskrit in IAST (wird als Devanāgarī + Umschrift gezeigt, abspielbar, antippbar), **fett**.
// Aufgaben: ['mc', Frage, [richtig, falsch, …], Warum] · ['gap', Satz mit ___, Deutsch, [richtig, …], Warum]
//           ['build', Satz, Deutsch, [falsche Kacheln]] · ['echo', Satz, Deutsch] · ['write', Wort, Deutsch]

export const lipi = [
  { id: 'l1', planet: 'Bindu', title: 'Om und die ersten Vokale', goal: 'Du schreibst dein erstes heiliges Zeichen und die Vokale a, ā, i, ī.',
    signs: ['ॐ', 'अ', 'आ', 'इ', 'ई'],
    concepts: [
      { h: 'Keine Hieroglyphen, sondern ein Baukasten', p: 'Devanāgarī sieht geheimnisvoll aus, ist aber eine der logischsten Schriften der Welt: **Man schreibt genau, was man spricht**, und spricht genau, was man schreibt. Es gibt etwa 48 Grundzeichen, und alles Weitere ist daraus gebaut. Es gibt keine Großbuchstaben. Gelesen wird von links nach rechts.' },
      { h: 'So wird geschrieben', p: 'Fast jedes Zeichen hängt an einer **Kopflinie** (śirorekhā), wie Wäsche an der Leine. Die Reihenfolge ist fast immer: **1. der Körper** links, **2. der Pfosten** von oben nach unten, **3. die Kopflinie** zuletzt, von links nach rechts. Bei einem Wort ziehst du die Kopflinie am Ende über alle Buchstaben.' },
      { h: 'Kurz und lang sind verschiedene Laute', p: 'Ein langer Vokal dauert **doppelt so lang** wie ein kurzer. Das ändert die Bedeutung, darum hat jede Länge ihr eigenes Zeichen. In der Umschrift trägt der lange Vokal einen Strich: a – ā, i – ī.' }],
    vocab: [['oṃ', 'Om, die Ursilbe']],
    drills: [
      ['mc', 'In welcher Reihenfolge schreibst du ein Zeichen?', ['Körper, Pfosten, Kopflinie', 'Kopflinie, Pfosten, Körper', 'Pfosten, Kopflinie, Körper'], 'Die Kopflinie kommt zuletzt und verbindet das ganze Wort.'],
      ['mc', 'Was bedeutet der Strich über ā?', ['Der Vokal ist doppelt so lang', 'Die Silbe wird betont', 'Der Vokal wird nasal'], 'Makron = Länge. Betonung zeigt die Umschrift gar nicht an.'],
      ['mc', 'Was unterscheidet आ von अ?', ['ein zweiter Pfosten', 'eine Feder oben', 'ein Haken unten'], 'Doppelter Pfosten, doppelte Länge.']],
    summary: ['Reihenfolge: **Körper → Pfosten → Kopflinie**.', '[[a]] und [[ā]] unterscheiden sich durch einen zweiten Pfosten, [[i]] und [[ī]] durch die Feder.', '[[oṃ]] hat ein eigenes Zeichen, ohne Kopflinie.', 'Lange Vokale dauern genau doppelt so lang.'] },
  { id: 'l2', planet: 'Spirale', title: 'u, ū und die Vokale ṛ, ṝ, ḷ', goal: 'Du lernst Vokale, die es im Deutschen gar nicht gibt.',
    signs: ['उ', 'ऊ', 'ऋ', 'ॠ', 'ऌ'],
    concepts: [
      { h: 'r als Vokal?', p: 'Im Sanskrit kann ein **r** allein eine Silbe tragen, wie im tschechischen „Brno“. Heute spricht man [[ṛ]] meist als kurzes, getipptes „ri“. Deshalb schreiben manche „Krishna“ und „Rishi“, obwohl im Original ṛ steht.' },
      { h: 'Selten, aber gut zu kennen', p: '[[ṝ]] kommt fast nur in Endungen vor, [[ḷ]] nur in einer einzigen Wurzel. Schreibe sie ein paarmal, damit sie dich nicht erschrecken. Üben musst du sie nicht viel.' }],
    vocab: [],
    drills: [
      ['mc', 'Wie spricht man ṛ heute meistens?', ['als kurzes „ri“', 'als „er“', 'als Rachen-r'], 'Deshalb wurde aus ṛṣi das bekannte „Rishi“.'],
      ['mc', 'Welcher Vokal ist im Alltag des Lesens am seltensten?', ['ḷ', 'ṛ', 'u'], 'ḷ kommt nur in der Wurzel kḷp vor.']],
    summary: ['[[u]] ist eine 3 ohne Pfosten, [[ū]] hat dazu einen Rüssel.', '[[ṛ]] ist ein **Vokal**, gesprochen wie ein kurzes „ri“.', '[[ṝ]] und [[ḷ]] sind selten.'] },
  { id: 'l3', planet: 'Doppelstern', title: 'e, ai, o, au', goal: 'Die vier zusammengesetzten Vokale. Danach kennst du alle.',
    signs: ['ए', 'ऐ', 'ओ', 'औ'],
    concepts: [
      { h: 'e und o sind immer lang', p: 'Sie sind aus zwei Vokalen entstanden: a + i → **e**, a + u → **o**. Darum sind sie immer lang, auch ohne Strich in der Umschrift. Sag „Seele“ und „Boot“, nie „Bett“ und „Gott“.' },
      { h: 'Federn zählen', p: 'Eine Feder über der Linie: e oder o. Zwei Federn: ai oder au. ([[e]] am Wortanfang hat noch keine Feder, [[ai]] hat eine: Hier ist das Zeichen selbst schon die erste.)' }],
    vocab: [],
    drills: [
      ['mc', 'Wie klingt e im Sanskrit?', ['immer lang wie in „See“', 'kurz wie in „Bett“', 'mal lang, mal kurz'], 'e und o sind aus zwei Lauten verschmolzen, deshalb immer lang.'],
      ['mc', 'Woraus ist o entstanden?', ['a + u', 'a + i', 'o + o'], 'Das begegnet dir beim Sandhi wieder: sūrya + udaya → sūryodaya.']],
    summary: ['[[e]] und [[o]] sind **immer lang**.', 'a + i = e, a + u = o. Diese Rechnung ist der Schlüssel zum Sandhi.', '[[o]] und [[au]] sind [[ā]] mit einer oder zwei Federn.'] },
  { id: 'l4', planet: 'Kaṇṭha', title: 'Die Kehle: k, kh, g, gh, ṅ', goal: 'Die erste Konsonanten-Reihe und deine ersten ganzen Wörter.',
    signs: ['क', 'ख', 'ग', 'घ', 'ङ'],
    concepts: [
      { h: 'Das eingebaute a', p: 'Jeder Konsonant bringt ein kurzes **a** mit: क heißt nicht „k“, sondern [[ka]]. Darum ist [[khaga]] mit nur zwei Zeichen geschrieben: ख + ग. Eine solche Schreib-Einheit heißt [[akṣara]], „das Unvergängliche“.' },
      { h: 'Immer dieselbe Fünfer-Reihe', p: 'Jede Reihe geht gleich: **stumm, stumm mit Hauch, stimmhaft, stimmhaft mit Hauch, Nase**. Also k, kh, g, gh, ṅ. Der Hauch ist ein echtes h. Halte die Hand vor den Mund: Bei kh musst du den Luftstoß spüren, bei k nicht.' }],
    vocab: [['eka', 'eins, ein'], ['khaga', 'Vogel („der durch den Himmel geht“)'], ['agha', 'Übel, Schuld'], ['ogha', 'Flut, Strom']],
    drills: [
      ['mc', 'Welcher Vokal steckt in क schon drin?', ['kurzes a', 'keiner', 'langes ā'], 'Jeder Konsonant bringt ein kurzes a mit.'],
      ['mc', 'Wie geht jede Reihe weiter: k, kh, g, …?', ['gh, ṅ', 'ṅ, gh', 'c, ch'], 'Stumm, stumm + Hauch, stimmhaft, stimmhaft + Hauch, Nase.']],
    summary: ['Jeder Konsonant enthält ein kurzes **a**: क = [[ka]].', 'Reihe: k, kh, g, gh, ṅ.', 'kh und gh haben einen **hörbaren Hauch**.', '[[khaga]], der Vogel: zwei Zeichen, zwei Silben.'] },
  { id: 'l5', planet: 'Tālu', title: 'Der Gaumen: c, ch, j, jh, ñ', goal: 'Tsch und dsch, und warum c nie wie k klingt.',
    signs: ['च', 'छ', 'ज', 'झ', 'ञ'],
    concepts: [
      { h: 'c ist immer „tsch“', p: 'Die Umschrift hat ihre eigenen Regeln: **c = tsch**. „Chakra“ schreibt man in IAST deshalb [[cakra]] und spricht „tschakra“. **ch** ist dasselbe mit Hauch.' },
      { h: 'j ist „dsch“', p: '[[japa]], das Wiederholen eines Mantras, klingt also „dschapa“. Unser deutsches j schreibt man in der Umschrift als **y**: [[yoga]].' }],
    vocab: [['aja', 'ungeboren; Ziegenbock'], ['gaja', 'Elefant'], ['kaca', 'Haar']],
    drills: [
      ['mc', 'Wie klingt c in der Umschrift?', ['tsch', 'k', 'z'], 'cakra = „tschakra“.'],
      ['mc', 'Wie klingt j in der Umschrift?', ['dsch', 'j wie in „ja“', 'sch'], 'Das deutsche j ist in IAST das y.']],
    summary: ['c = **tsch**, j = **dsch**, y = deutsches j.', '[[gaja]] ist der Elefant.', 'ñ steht fast nur vor c und j oder in jñ.'] },
  { id: 'l6', planet: 'Mūrdhan', title: 'Das Zungendach: ṭ, ṭh, ḍ, ḍh, ṇ', goal: 'Der Klang, der Sanskrit nach Indien klingen lässt.',
    signs: ['ट', 'ठ', 'ड', 'ढ', 'ण'],
    concepts: [
      { h: 'Zunge zurück', p: 'Biege die Zungenspitze nach oben und hinten, bis sie das Dach des Mundes berührt. Sag jetzt „t“. Es klingt dunkler und hohler. In der Umschrift zeigt ein **Punkt unter dem Buchstaben** diese Stellung.' },
      { h: 'Vier Zeichen ohne Pfosten', p: 'ट, ठ, ड und ढ haben keinen Pfosten, sie hängen an einem kurzen Faden. Das ist später wichtig: Sie verbinden sich anders mit ihren Nachbarn.' }],
    vocab: [['gaṇa', 'Schar, Gefolge'], ['ghaṭa', 'Krug'], ['kaṇa', 'Korn, Teilchen'], ['ṛṇa', 'Schuld(en)'], ['jaḍa', 'starr, leblos']],
    drills: [
      ['mc', 'Was bedeutet der Punkt unter ṭ, ḍ, ṇ?', ['Zunge zurückgebogen', 'Hauch', 'stumm'], 'Mūrdhanya: die Zunge am „Kopf“, dem Dach des Mundes.'],
      ['mc', 'Welches Zeichen hat einen Pfosten?', ['ण', 'ट', 'ड'], 'Nur ण hat in dieser Reihe einen Pfosten.']],
    summary: ['Punkt unten = **Zunge zurückgebogen**.', 'ट ठ ड ढ haben **keinen Pfosten**.', '[[gaṇa]] steckt in [[gaṇeśa]], dem Herrn der Scharen.'] },
  { id: 'l7', planet: 'Danta', title: 'Die Zähne: t, th, d, dh, n', goal: 'Halbzeit: Danach liest du ganze Wörter wie jana und dhana.',
    signs: ['त', 'थ', 'द', 'ध', 'न'],
    concepts: [
      { h: 'Zunge an die Zähne', p: 'Das deutsche t liegt zwischen den beiden indischen: Für [[ta]] berührt die Zunge die oberen Schneidezähne, weich und ohne Hauch. **th** ist niemals das englische „th“, sondern t + h: [[atha]].' },
      { h: 'Offene Kopflinie', p: 'Bei थ, ध und भ bleibt die Kopflinie links **offen**. Daran unterscheidest du ध (dha) von घ (gha) und später भ (bha) von म (ma). Achte beim Schreiben auf die kleine Locke.' }],
    vocab: [['jana', 'Mensch, Leute'], ['dhana', 'Reichtum'], ['gata', 'gegangen'], ['atha', 'nun, jetzt beginnt'], ['ghana', 'dicht; Wolke'], ['nata', 'verneigt, gebeugt'], ['gagana', 'Himmel']],
    drills: [
      ['mc', 'Woran unterscheidest du ध und घ?', ['ध hat links oben eine Locke und offene Kopflinie', 'घ hat keinen Pfosten', 'ध hat einen Punkt'], 'Offen und gelockt: dha. Geschlossen und eckig: gha.'],
      ['mc', 'Wie spricht man th?', ['t mit Hauch, wie in „Rathaus“', 'wie englisch „thing“', 'wie „z“'], 'Aspiriert heißt: Laut plus h.']],
    summary: ['t und d liegen **an den Zähnen**, ṭ und ḍ am Gaumendach.', 'ध ist offen, घ geschlossen.', '[[atha]] ist oft das erste Wort eines Lehrbuchs: „Nun …“'] },
  { id: 'l8', planet: 'Oṣṭha', title: 'Die Lippen: p, ph, b, bh, m', goal: 'Die letzte der fünf großen Reihen.',
    signs: ['प', 'फ', 'ब', 'भ', 'म'],
    concepts: [
      { h: 'ph ist kein f', p: 'Es gibt im Sanskrit **kein f**. फ ist p + h, wie in „Schlapphut“. Ebenso ist भ ein b mit Hauch: [[bhaga]].' },
      { h: 'Von innen nach außen', p: 'Die fünf Reihen wandern durch deinen Mund: Kehle, Gaumen, Dach, Zähne, Lippen. Das Alphabet ist eine **Landkarte des Mundes**. Kein anderes Alphabet der Antike war so durchdacht.' }],
    vocab: [['pada', 'Schritt, Wort, Stelle'], ['mama', 'mein'], ['bhaga', 'Glück, Anteil'], ['gamana', 'das Gehen'], ['mata', 'Meinung; gedacht'], ['bhajana', 'Verehrung, Lobgesang'], ['mada', 'Rausch'], ['japa', 'Mantra-Wiederholung']],
    drills: [
      ['mc', 'In welcher Reihenfolge wandert das Alphabet durch den Mund?', ['Kehle, Gaumen, Dach, Zähne, Lippen', 'Lippen, Zähne, Dach, Gaumen, Kehle', 'Zähne, Lippen, Kehle, Gaumen, Dach'], 'Von hinten nach vorn: k, c, ṭ, t, p.'],
      ['mc', 'भ oder म: Bei welchem ist die Kopflinie links offen?', ['भ', 'म'], 'म ist geschlossen, wie dein Mund beim m.']],
    summary: ['ph = p + Hauch, **nie f**.', 'भ ist offen, म geschlossen.', 'Das Alphabet wandert von der **Kehle zu den Lippen**.'] },
  { id: 'l9', planet: 'Antara', title: 'Die Halbvokale: y, r, l, v', goal: 'Vier häufige Zeichen, mit denen sich der Wortschatz öffnet.',
    signs: ['य', 'र', 'ल', 'व'],
    concepts: [
      { h: 'Zwischen Vokal und Konsonant', p: 'y, r, l, v sind mit Vokalen verwandt: i ↔ y, ṛ ↔ r, ḷ ↔ l, u ↔ v. Deshalb wird im Satz aus [[iti api]] ein [[ityapi]]. Das ist Sandhi, dazu kommen wir im dritten Sektor.' },
      { h: 'र ist besonders', p: 'र ist das wandelbarste Zeichen. Für sich ist es eine schlichte Kurve, in Verbindungen verwandelt es sich in einen Haken oben oder einen Strich unten.' }],
    vocab: [['nara', 'Mann, Mensch'], ['vana', 'Wald'], ['jala', 'Wasser'], ['phala', 'Frucht'], ['bala', 'Kraft'], ['nagara', 'Stadt'], ['kamala', 'Lotus'], ['jaya', 'Sieg'], ['bhaya', 'Angst'], ['varada', 'Wünsche gewährend'], ['bhava', 'das Werden; sei!'], ['nava', 'neu; neun']],
    drills: [
      ['mc', 'Mit welchem Vokal ist y verwandt?', ['i', 'u', 'a'], 'i vor einem anderen Vokal wird zu y.'],
      ['mc', 'Wie klingt v?', ['weiches w', 'f wie in „Vogel“', 'u'], '[[veda]] klingt „weeda“.']],
    summary: ['i ↔ y, u ↔ v, ṛ ↔ r: verwandte Laute.', '[[vana]] Wald, [[jala]] Wasser, [[phala]] Frucht, [[nara]] Mensch.', 'ब hat den Querstrich, व ist leer.'] },
  { id: 'l10', planet: 'Ūṣman', title: 'Zischlaute und Hauch: ś, ṣ, s, h', goal: 'Die letzten Zeichen. Danach kennst du das ganze Alphabet.',
    signs: ['श', 'ष', 'स', 'ह', 'ळ'],
    concepts: [
      { h: 'Drei Zischlaute', p: '**ś** ist ein helles sch (Zunge vorn), **ṣ** ein dunkles sch (Zunge zurück), **s** ist immer scharf, nie summend wie in „Sonne“. [[śiva]] spricht man also „schiwa“ mit hellem sch.' },
      { h: 'Du hast es geschafft', p: 'Du kennst jetzt alle Grundzeichen. ळ kommt nur im Veda vor, gleich im ersten Vers des Ṛgveda. Schreibe das Alphabet einmal am Tag durch, dann sitzt es nach zwei Wochen.' }],
    vocab: [['śaśa', 'Hase'], ['rasa', 'Saft, Geschmack, Essenz'], ['daśa', 'zehn'], ['saha', 'mit, zusammen'], ['hara', 'Hara (Śiva), „der Wegnehmende“'], ['śaraṇa', 'Zuflucht'], ['vaśa', 'Wille, Macht'], ['hasana', 'das Lachen'], ['sakala', 'ganz, vollständig'], ['śata', 'hundert']],
    drills: [
      ['mc', 'Welcher Zischlaut hat die Zunge zurückgebogen?', ['ṣ', 'ś', 's'], 'Der Punkt unten zeigt es an, wie bei ṭ.'],
      ['mc', 'Wie klingt s?', ['immer scharf', 'summend wie in „Sonne“', 'wie sch'], 'Stimmhaftes s gibt es im Sanskrit nicht.']],
    summary: ['ś hell, ṣ dunkel, s **immer scharf**.', 'Du kennst jetzt **alle Grundzeichen**.', '[[śaraṇa]] ist die Zuflucht: „buddhaṃ śaraṇaṃ gacchāmi“.'] }
];

export const matra = [
  { id: 'm1', planet: 'Kāla', title: 'ā, i, ī am Konsonanten', goal: 'Vokale nach einem Konsonanten werden zu kleinen Anhängseln, den Mātrās.',
    signs: ['का', 'कि', 'की'],
    concepts: [
      { h: 'Mātrā: das Vokalzeichen', p: 'Die großen Vokale stehen nur am Wortanfang. Nach einem Konsonanten **ersetzt** ein Zeichen das eingebaute a: क ka, का kā, कि ki, की kī. Es kommt nicht dazu, es tritt an seine Stelle.' },
      { h: 'Der Trick mit dem kurzen i', p: 'Das kurze i steht **links** vom Konsonanten, wird aber **danach** gesprochen. कि heißt „ki“, nicht „ik“. Schreibe erst den Konsonanten, dann das i davor und zieh den Bogen hinüber.' }],
    vocab: [['nāma', 'Name; namens'], ['mālā', 'Kranz, Gebetskette'], ['śiva', 'gütig; Śiva'], ['jīva', 'Lebewesen, Seele'], ['gītā', 'Gesang'], ['nadī', 'Fluss'], ['giri', 'Berg'], ['kavi', 'Dichter, Seher'], ['himālaya', 'Himālaya, „Wohnstätte des Schnees“'], ['kāla', 'Zeit'], ['nātha', 'Beschützer, Herr'], ['bālikā', 'Mädchen']],
    drills: [
      ['mc', 'Wo steht das Zeichen für kurzes i?', ['links vom Konsonanten', 'rechts vom Konsonanten', 'darunter'], 'Links geschrieben, danach gesprochen.'],
      ['mc', 'Was passiert mit dem eingebauten a, wenn eine Mātrā kommt?', ['Es wird ersetzt', 'Es bleibt zusätzlich', 'Es wird lang'], 'ki, nicht „kai“.']],
    summary: ['Eine Mātrā **ersetzt** das eingebaute a.', 'Kurzes i steht **links**, klingt aber nach dem Konsonanten.', '[[gītā]], [[mālā]], [[śiva]]: Diese Wörter kannst du jetzt lesen.'] },
  { id: 'm2', planet: 'Mūla', title: 'u, ū, ṛ unter dem Fuß', goal: 'Drei Zeichen, die unten hängen, und die Ausnahme ru.',
    signs: ['कु', 'कू', 'कृ'], combos: [['रु', 'ru', 'r + u: Das u sitzt an der Seite, nicht unten.'], ['रू', 'rū', 'r + ū: ebenso seitlich, mit längerem Schwanz.'], ['हृ', 'hṛ', 'h + ṛ: Der Haken rutscht in den Bauch.']],
    concepts: [
      { h: 'Unten angehängt', p: 'कु ku, कू kū, कृ kṛ. Beim kurzen u schaut das offene Ende zurück nach links, beim langen läuft der Schwanz nach rechts weiter.' },
      { h: 'Ausnahme: ru und rū', p: 'Bei र hängt das u an der **Seite**: रु ru, रू rū. Du brauchst das für [[guru]]. Bei ह sitzt das ṛ im Inneren: [[hṛdaya]].' }],
    vocab: [['guru', 'Lehrer; schwer'], ['sukha', 'Glück'], ['bhūmi', 'Erde, Boden'], ['mūla', 'Wurzel'], ['mukha', 'Gesicht, Mund'], ['pūjā', 'Verehrung'], ['madhura', 'süß'], ['amṛta', 'Unsterblichkeit, Nektar'], ['hṛdaya', 'Herz'], ['kṛpā', 'Mitgefühl'], ['mṛga', 'Reh'], ['sādhu', 'gut; Heiliger'], ['ṛṣi', 'Seher']],
    drills: [
      ['mc', 'Wo sitzt das u in रु (ru)?', ['an der Seite', 'unten', 'oben'], 'र macht wieder einmal eine Ausnahme.'],
      ['mc', '„Rishi“ schreibt man in IAST …', ['ṛṣi', 'riśi', 'rishi'], 'Vokal ṛ, dann dunkles ṣ.']],
    summary: ['u schaut nach **links**, ū läuft nach **rechts**.', 'Ausnahme: रु und रू tragen ihr u an der Seite.', '[[guru]], [[hṛdaya]], [[amṛta]].'] },
  { id: 'm3', planet: 'Pakṣa', title: 'e, ai, o, au mit Federn', goal: 'Vier Zeichen, eine Regel: Federn zählen.',
    signs: ['के', 'कै', 'को', 'कौ'],
    concepts: [
      { h: 'Federn und Pfosten', p: 'Eine Feder: **e**. Zwei Federn: **ai**. Pfosten + eine Feder: **o**. Pfosten + zwei Federn: **au**. Vergleiche: [[ke]], [[kai]], [[ko]], [[kau]].' },
      { h: 'Du liest jetzt echte Wörter', p: '[[yoga]], [[veda]], [[deva]]. Achte auf die Länge: „jooga“, „weeda“, „deewa“, und das a am Ende ist kurz, wird aber gesprochen.' }],
    vocab: [['yoga', 'Verbindung, Yoga'], ['deva', 'Gott, Leuchtender'], ['devī', 'Göttin'], ['veda', 'Wissen, Veda'], ['loka', 'Welt, Raum'], ['megha', 'Wolke'], ['mauna', 'Schweigen'], ['gaurī', 'die Helle (Pārvatī)'], ['bodha', 'Erwachen, Verstehen'], ['śaila', 'Fels, Berg'], ['keśava', 'Keśava (Kṛṣṇa)'], ['gaṇeśa', 'Gaṇeśa, Herr der Scharen'], ['maitrī', 'liebende Güte']],
    drills: [
      ['mc', 'Zwei Federn und ein Pfosten ergeben …', ['au', 'ai', 'o'], 'Pfosten = o/au, zwei Federn = au.'],
      ['mc', 'Wird das a am Ende von [[yoga]] gesprochen?', ['Ja, kurz', 'Nein, es ist stumm', 'Ja, lang'], 'Im Hindi fällt es weg („Yog“), im Sanskrit nie.']],
    summary: ['1 Feder e, 2 Federn ai; mit Pfosten o und au.', 'Das **a am Wortende** wird im Sanskrit immer gesprochen.', '[[deva]], [[devī]], [[yoga]], [[veda]].'] },
  { id: 'm4', planet: 'Bindu-Visarga', title: 'Punkt, Doppelpunkt, Fußstrich', goal: 'Vier kleine Zeichen mit großer Wirkung, unverzichtbar für Mantras.',
    signs: ['कं', 'कः', 'क्', 'ऽ'],
    concepts: [
      { h: 'Anusvāra ṃ', p: 'Der Punkt über der Linie lässt den Vokal durch die **Nase** nachklingen. Vor einem anderen Konsonanten passt er sich an, am Ende klingt er wie ein summendes m: [[haṃsa]].' },
      { h: 'Visarga ḥ', p: 'Der Doppelpunkt ist ein Hauch. Am Satzende hört man ein kurzes **Echo des Vokals**: [[namaḥ]] klingt „namaha“, [[hariḥ]] klingt „harihi“.' },
      { h: 'Virāma und Avagraha', p: 'Der Fußstrich **Virāma** löscht das eingebaute a: त् ist nur „t“. **Avagraha** ऽ ist stumm und zeigt, dass ein a verschluckt wurde: [[so \'ham]], „Er bin ich“.' }],
    vocab: [['haṃsa', 'Schwan; Seele'], ['namaḥ', 'Verneigung'], ['aham', 'ich'], ['tat', 'das'], ['vāk', 'Rede, Sprache'], ['jagat', 'Welt, das sich Bewegende'], ['saṃsāra', 'Kreislauf des Werdens'], ['rāmaḥ', 'Rāma (als Subjekt)'], ['hariḥ', 'Hari (als Subjekt)'], ['sukham', 'Glück'], ["so 'ham", 'Er bin ich'], ['ahiṃsā', 'Gewaltlosigkeit']],
    drills: [
      ['mc', 'Wie klingt [[namaḥ]] am Satzende?', ['namaha', 'namach', 'nama'], 'Hauch plus Echo des letzten Vokals.'],
      ['mc', 'Wie klingt [[hariḥ]] am Satzende?', ['harihi', 'hariha', 'harisch'], 'Das Echo richtet sich nach dem Vokal davor.'],
      ['mc', 'Was macht der Strich unter त् ?', ['Er löscht das a', 'Er macht das a lang', 'Er macht den Laut nasal'], 'Virāma heißt „Anhalten“.']],
    summary: ['ṃ = Punkt = Nasenklang, ḥ = Doppelpunkt = **Hauch mit Echo**.', 'Virāma löscht das a: [[tat]].', 'ऽ ist stumm: [[so \'ham]].'] },
  { id: 'm5', planet: 'Saṃyoga', title: 'Verbindungen I: halbe Buchstaben', goal: 'Treffen zwei Konsonanten aufeinander, verliert der erste seinen Pfosten.',
    signs: [], combos: [['स्त', 'sta', 's + t: स ohne Pfosten, dann त'], ['न्त', 'nta', 'n + t'], ['त्य', 'tya', 't + y'], ['त्त', 'tta', 't + t: Das erste t wird zum Querstrich.'], ['ष्प', 'ṣpa', 'ṣ + p'], ['न्य', 'nya', 'n + y'], ['त्म', 'tma', 't + m'], ['स्य', 'sya', 's + y: die Genitiv-Endung']],
    concepts: [
      { h: 'Pfosten weg', p: 'Folgen zwei Konsonanten ohne Vokal dazwischen, verschmelzen sie zu **einem** Akṣara. Meist verliert der erste einfach seinen **Pfosten**: स + त → स्त. So wird aus na-ma-ste [[namaste]].' },
      { h: 'Lesen in Stücken', p: 'Suche beim Lesen zuerst die Pfosten: Was vor einem Pfosten klebt, gehört zusammen. Die Silben-Grenze beim Sprechen liegt dagegen **mitten in** der Verbindung: nam-as-te.' }],
    vocab: [['namaste', 'Verneigung dir'], ['śānti', 'Frieden, Stille'], ['satya', 'Wahrheit'], ['asti', 'er/sie/es ist'], ['citta', 'Geist, Bewusstsein'], ['hasta', 'Hand'], ['ātmā', 'Selbst, Seele'], ['puṣpa', 'Blume'], ['kanyā', 'Mädchen'], ['tasya', 'dessen'], ['sattva', 'Klarheit, Sein'], ['tapasyā', 'Übung, Askese']],
    drills: [
      ['mc', 'Was verliert स in स्त?', ['seinen Pfosten', 'die Kopflinie', 'seinen Körper'], 'Der Pfosten steht für das a, und das ist hier weg.'],
      ['mc', 'In welche Akṣaras zerfällt [[namaste]] beim Schreiben?', ['na · ma · ste', 'na · mas · te', 'nam · as · te'], 'Geschrieben gehört das s zum t, gesprochen zur Silbe davor.']],
    summary: ['Der erste Konsonant verliert den **Pfosten**.', 'Geschrieben na·ma·ste, gesprochen na-mas-te.', '[[śānti]], [[satya]], [[ātmā]].'] },
  { id: 'm6', planet: 'Repha', title: 'Verbindungen II: das wandelbare r', goal: 'r sitzt mal als Haken oben, mal als Strich unten.',
    signs: ['त्र', 'श्र'], combos: [['र्म', 'rma', 'r VOR einem Konsonanten: Haken oben'], ['र्क', 'rka', 'r VOR k: Haken oben'], ['र्व', 'rva', 'r VOR v: Haken oben'], ['क्र', 'kra', 'r NACH einem Konsonanten: Strich unten'], ['प्र', 'pra', 'r NACH p: Strich unten'], ['न्द्र', 'ndra', 'drei Konsonanten: n + d + r'], ['र्य', 'rya', 'r VOR y: Haken oben']],
    concepts: [
      { h: 'r davor: Haken oben', p: 'Kommt r **vor** einem anderen Konsonanten, fliegt es als Haken über die Linie und landet am **Ende** des Akṣaras: [[dharma]] = ध + र्म. Lies den Haken also vor dem Buchstaben, über dem er sitzt.' },
      { h: 'r danach: Strich unten', p: 'Kommt r **nach** dem Konsonanten, wird es ein kleiner Schrägstrich unten links: क्र kra, प्र pra. Bei त्र und श्र verschmilzt es ganz.' }],
    vocab: [['dharma', 'Ordnung, Pflicht, Lehre'], ['karma', 'Handlung, Tat'], ['mantra', 'Mantra, „Denk-Werkzeug“'], ['sūtra', 'Faden, Leitsatz'], ['candra', 'Mond'], ['sūrya', 'Sonne'], ['śrī', 'Glanz, Heil'], ['prāṇa', 'Atem, Lebenskraft'], ['mitra', 'Freund'], ['sarva', 'all, ganz'], ['mārga', 'Weg'], ['cakra', 'Rad'], ['prema', 'Liebe'], ['pārvatī', 'Pārvatī, Tochter des Berges']],
    drills: [
      ['mc', 'Wo sitzt das r in र्म (rma)?', ['als Haken oben', 'als Strich unten', 'links als ganzer Buchstabe'], 'r vor Konsonant → Haken (Repha).'],
      ['mc', 'Wo sitzt das r in प्र (pra)?', ['als Strich unten', 'als Haken oben', 'gar nicht'], 'r nach Konsonant → Strich.']],
    summary: ['r **davor** → Haken oben: [[dharma]].', 'r **danach** → Strich unten: [[prāṇa]].', '[[mantra]] = man (denken) + tra (Werkzeug).'] },
  { id: 'm7', planet: 'Rahasya', title: 'Verbindungen III: die geheimen Zeichen', goal: 'kṣ, jñ und andere, die man als eigenes Bild lernen muss.',
    signs: ['क्ष', 'ज्ञ'], combos: [['द्ध', 'ddha', 'd + dh: übereinander'], ['द्य', 'dya', 'd + y'], ['ह्म', 'hma', 'h + m'], ['द्म', 'dma', 'd + m'], ['ष्ण', 'ṣṇa', 'ṣ + ṇ'], ['ङ्ग', 'ṅga', 'ṅ + g: übereinander'], ['त्त्व', 'ttva', 't + t + v'], ['श्व', 'śva', 'ś + v'], ['क्त', 'kta', 'k + t'], ['च्छ', 'ccha', 'c + ch']],
    concepts: [
      { h: 'Bilder statt Bausteine', p: 'क्ष [[kṣa]] und ज्ञ [[jña]] verraten ihre Teile nicht. Sie sind so häufig, dass sie wie eigene Buchstaben gelten: [[mokṣa]], [[jñāna]].' },
      { h: 'Ohne Pfosten wird gestapelt', p: 'Buchstaben ohne Pfosten (द, ह, ट, ङ) können ihn nicht verlieren. Deshalb hängt der zweite Buchstabe **darunter oder darin**: [[buddha]], [[brahma]], [[gaṅgā]].' }],
    vocab: [['akṣara', 'Silbe; unvergänglich'], ['mokṣa', 'Befreiung'], ['jñāna', 'Erkenntnis'], ['buddha', 'erwacht; der Buddha'], ['vidyā', 'Wissen'], ['brahma', 'das Absolute'], ['padma', 'Lotus'], ['kṛṣṇa', 'dunkel; Kṛṣṇa'], ['viṣṇu', 'Viṣṇu'], ['gaṅgā', 'Ganges'], ['tattva', 'das So-Sein, Wirklichkeit'], ['viśva', 'All, alles'], ['bhakti', 'Hingabe'], ['yajña', 'Opfer, Weihe'], ['kṣetra', 'Feld']],
    drills: [
      ['mc', 'Welches Wort heißt „Erkenntnis“?', ['[[jñāna]]', '[[mokṣa]]', '[[padma]]'], 'jñā- ist verwandt mit deutsch „kennen“ und griechisch „Gnosis“.'],
      ['mc', 'Warum wird bei द gestapelt?', ['Weil द keinen Pfosten hat', 'Weil द ein Vokal ist', 'Weil es schöner aussieht'], 'Ohne Pfosten kann man keinen wegnehmen.']],
    summary: ['क्ष = kṣ und ज्ञ = jñ: als Bild lernen.', 'Zeichen ohne Pfosten **stapeln**: [[buddha]].', '[[akṣara]] heißt Silbe und zugleich „unvergänglich“.'] },
  { id: 'm8', planet: 'Śūnya', title: 'Zahlen und Satzzeichen', goal: 'Verse finden, Verse zählen: Danach kannst du eine Textseite ordnen.',
    signs: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
    concepts: [
      { h: 'Unsere Zahlen kommen von hier', p: 'Die „arabischen“ Ziffern stammen aus Indien, samt der Null: [[śūnyam]], „das Leere“. ०, २ und ३ erkennst du sofort wieder. Tückisch: १ ist **1**, ९ ist **9**, ७ ist **7**.' },
      { h: 'Zwei Satzzeichen genügen', p: 'Ein senkrechter Strich । (daṇḍa) beendet einen Halbvers oder Satz, zwei ॥ beenden den **Vers**. Dahinter steht oft die Versnummer. Komma und Fragezeichen gab es nicht.' }],
    vocab: [['śūnyam', 'null, Leere'], ['ekam', 'eins'], ['dve', 'zwei'], ['trīṇi', 'drei'], ['catvāri', 'vier'], ['pañca', 'fünf'], ['ṣaṭ', 'sechs'], ['sapta', 'sieben'], ['aṣṭa', 'acht'], ['nava', 'neun'], ['daśa', 'zehn']],
    drills: [
      ['mc', 'Welche Zahl ist १०८ ?', ['108', '708', '905'], 'So viele Perlen hat eine [[mālā]].'],
      ['mc', 'Was bedeutet ॥ ?', ['Ende des Verses', 'Fragezeichen', 'Pause im Satz'], 'Ein Strich: Halbvers. Zwei Striche: Vers.'],
      ['mc', 'Welche Zahl ist २४ ?', ['24', '34', '28'], 'Die Gāyatrī hat 24 Silben.']],
    summary: ['० १ २ ३ ४ ५ ६ ७ ८ ९', '। beendet den Halbvers, ॥ den Vers.', '१०८ = 108, die Zahl der Perlen einer [[mālā]].'] }
];

export const nada = [
  { id: 'n1', planet: 'Mukha', title: 'Der Mund als Instrument', goal: 'Du hörst und sprichst den Unterschied zwischen k und kh, t und ṭ.',
    concepts: [
      { h: 'Die Tafel der 25', p: 'Fünf Orte mal fünf Arten ergeben 25 Laute. Sprich jede Reihe laut und spüre, wie der Ort wandert: [[ka]] [[kha]] [[ga]] [[gha]] [[ṅa]], [[ca]] [[cha]] [[ja]] [[jha]] [[ña]], [[ṭa]] [[ṭha]] [[ḍa]] [[ḍha]] [[ṇa]], [[ta]] [[tha]] [[da]] [[dha]] [[na]], [[pa]] [[pha]] [[ba]] [[bha]] [[ma]].' },
      { h: 'Echo-Methode', p: 'So lernen Kinder den Veda seit 3000 Jahren: Der Lehrer spricht **einmal**, die Schüler wiederholen **zweimal**. In den Echo-Übungen lässt dir die App genau diese beiden Pausen.' },
      { h: 'Hauch prüfen', p: 'Halte ein Blatt Papier vor den Mund. Bei [[phala]] muss es flattern, bei [[pada]] nicht. Deutsche Zungen hauchen k, p, t automatisch. Übe also vor allem das **un**behauchte p.' }],
    vocab: [['kathā', 'Geschichte'], ['bhāṣā', 'Sprache'], ['śabda', 'Klang, Wort'], ['nāda', 'Ton, Urklang'], ['mukham', 'Mund, Gesicht'], ['dhvani', 'Klang'], ['chandas', 'Versmaß'], ['pāṭha', 'Rezitation, Lesung']],
    pairs: [['kala', 'khala'], ['pala', 'phala'], ['gana', 'ghana'], ['bāla', 'bhāla'], ['tāla', 'ṭāla'], ['dāna', 'dhāna'], ['jala', 'jāla'], ['śama', 'sama'], ['kula', 'kūla'], ['dina', 'dīna']],
    drills: [
      ['mc', 'Was fällt deutschen Zungen am schwersten?', ['p, t, k OHNE Hauch', 'das m', 'das lange ā'], 'Deutsch haucht automatisch: „Tasse“ klingt für indische Ohren wie „Thasse“.'],
      ['echo', 'ka kha ga gha ṅa', 'Kehle'], ['echo', 'ṭa ṭha ḍa ḍha ṇa', 'Zungendach'], ['echo', 'ta tha da dha na', 'Zähne'], ['echo', 'pa pha ba bha ma', 'Lippen']],
    quest: { title: 'Das Echo im Kristall', intro: 'Ein Kristall wiederholt nur, was richtig zugeordnet ist. Wähle das passende Wort.', lines: [['{{śabda|śaśa|śata}} nāda', 'Klang und Ton'], ['{{bhāṣā|bhūmi|bhaya}} kathā', 'Sprache und Geschichte'], ['{{phala|jala|bala}} pada', 'Frucht und Schritt'], ['mukham {{hasta|citta|satya}}', 'Mund und Hand']] },
    summary: ['25 Laute = **5 Orte × 5 Arten**.', 'k, p, t **ohne** Hauch sprechen, kh, ph, th mit.', 'Lernen im Echo: einmal hören, zweimal sprechen.'] },
  { id: 'n2', planet: 'Tāla', title: 'Leicht und schwer: der Rhythmus', goal: 'Du erkennst laghu und guru. Das ist der Puls jedes Mantras.',
    concepts: [
      { h: 'Laghu und Guru', p: 'Eine Silbe ist **leicht** (laghu, ein Schlag), wenn sie auf einen kurzen Vokal endet. Sie ist **schwer** (guru, zwei Schläge), wenn der Vokal lang ist **oder** zwei Konsonanten, ṃ oder ḥ folgen. In [[dharma]] ist die erste Silbe schwer: dhar-ma.' },
      { h: 'Wo liegt die Betonung?', p: 'Faustregel: Ist die **vorletzte** Silbe schwer, wird sie betont: gu-**rū**-ṇām. Ist sie leicht, rückt der Ton nach vorn auf die nächste schwere: hi-**mā**-la-ya, also Hi-MAA-la-ja und nicht wie im Deutschen „Hima-LAA-ja“. Nie wird die letzte Silbe betont.' },
      { h: 'e und o zählen lang', p: 'Vergiss nicht: e, o, ai und au sind immer lang, also immer schwer. [[yoge]] hat zwei schwere Silben.' }],
    vocab: [['laghu', 'leicht'], ['guru', 'schwer; Lehrer'], ['mātrā', 'Maß, Schlag; Vokalzeichen'], ['tāla', 'Takt, Klatschen'], ['śloka', 'Vers, Śloka'], ['pāda', 'Fuß, Viertelvers'], ['gāna', 'Gesang'], ['vṛtta', 'Versmaß, Kreis']],
    drills: [
      ['mc', 'Ist die erste Silbe von [[dharma]] leicht oder schwer?', ['schwer', 'leicht'], 'r + m folgen: dhar- ist geschlossen, also schwer.'],
      ['mc', 'Ist die erste Silbe von [[nara]] leicht oder schwer?', ['leicht', 'schwer'], 'Kurzer Vokal, nur ein Konsonant danach.'],
      ['mc', 'Welches Wort hat das Muster schwer–schwer?', ['[[yoge]]', '[[nara]]', '[[guru]]'], 'o und e sind immer lang.'],
      ['mc', 'Welche Silbe wird in [[himālaya]] betont?', ['mā', 'la', 'ya'], 'Die vorletzte (la) ist leicht, also rückt der Ton auf mā.'],
      ['mc', 'Wie viele Schläge hat eine schwere Silbe?', ['zwei', 'einen', 'drei'], 'guru = zwei Mātrās.'],
      ['echo', 'himālaya', 'Himālaya'], ['echo', 'dharma karma mantra', 'Ordnung, Tat, Mantra']],
    quest: { title: 'Die Trommel des Taktes', intro: 'Setze das Wort ein, dessen Rhythmus passt (‿ = leicht, – = schwer).', lines: [['{{guru|yoge|śāntiḥ}} (‿ ‿)', 'leicht, leicht'], ['{{mantraḥ|nara|laghu}} (– –)', 'schwer, schwer'], ['{{deva|śiva|jala}} (– ‿)', 'schwer, leicht'], ['{{namaḥ|yoga|mālā}} (‿ –)', 'leicht, schwer']] },
    summary: ['**Leicht**: kurzer Vokal, höchstens ein Konsonant danach.', '**Schwer**: langer Vokal, Doppelkonsonant, ṃ oder ḥ.', 'Betont wird die vorletzte Silbe, wenn sie schwer ist, sonst eine davor.', 'e und o sind immer schwer.'] },
  { id: 'n3', planet: 'Sandhyā I', title: 'Vokal-Sandhi: wenn Vokale sich küssen', goal: 'Du verstehst, warum aus na asti ein nāsti wird.',
    concepts: [
      { h: 'Sandhi heißt Verbindung', p: 'Im Deutschen sagen wir „haste“ statt „hast du“, schreiben es aber nicht. Sanskrit **schreibt**, was der Mund wirklich tut. Das macht Texte erst einmal dicht. Aber es sind nur wenige Regeln, und die meisten sind reine Bequemlichkeit.' },
      { h: 'Gleich zu gleich: lang', p: 'a + a → **ā**, i + i → **ī**, u + u → **ū**.', ex: [['na asti → nāsti', 'ist nicht'], ['hima ālaya → himālaya', 'Schnee-Wohnstätte']] },
      { h: 'a trifft i, u, ṛ: Guṇa', p: 'a + i → **e**, a + u → **o**, a + ṛ → **ar**.', ex: [['gaṇa īśa → gaṇeśa', 'Herr der Scharen'], ['sūrya udaya → sūryodaya', 'Sonnenaufgang'], ['mahā ṛṣi → maharṣi', 'großer Seher']] },
      { h: 'a trifft e, o: Vṛddhi. i und u werden y und v', p: 'a + e → **ai**, a + o → **au**. Und i, u vor fremdem Vokal werden zu **y, v**.', ex: [['tatra eva → tatraiva', 'genau dort'], ['iti api → ityapi', 'auch so']] }],
    vocab: [['sandhi', 'Verbindung'], ['na', 'nicht'], ['iti', 'so (schließt ein Zitat)'], ['api', 'auch'], ['eva', 'genau, eben, nur'], ['tatra', 'dort'], ['atra', 'hier'], ['udaya', 'Aufgang'], ['ālaya', 'Wohnstätte']],
    drills: [
      ['mc', '[[na]] + [[asti]] = ?', ['[[nāsti]]', '[[nesti]]', '[[naasti]]'], 'a + a → ā'],
      ['mc', '[[gaṇa]] + [[īśa]] = ?', ['[[gaṇeśa]]', '[[gaṇāśa]]', '[[gaṇaiśa]]'], 'a + ī → e'],
      ['mc', '[[tatra]] + [[eva]] = ?', ['[[tatraiva]]', '[[tatreva]]', '[[tatrāva]]'], 'a + e → ai'],
      ['mc', '[[iti]] + [[api]] = ?', ['[[ityapi]]', '[[itīpi]]', '[[iteapi]]'], 'i vor fremdem Vokal → y'],
      ['mc', '[[sūrya]] + [[udaya]] = ?', ['[[sūryodaya]]', '[[sūryūdaya]]', '[[sūryaudaya]]'], 'a + u → o'],
      ['mc', 'Woraus besteht [[himālaya]]?', ['[[hima]] + [[ālaya]]', '[[himā]] + [[laya]]', '[[him]] + [[ālaya]]'], 'Schnee + Wohnstätte'],
      ['mc', 'Woraus besteht [[maharṣi]]?', ['[[mahā]] + [[ṛṣi]]', '[[maha]] + [[riṣi]]', '[[mahar]] + [[ṣi]]'], 'ā + ṛ → ar'],
      ['write', 'nāsti', 'ist nicht'], ['write', 'tatraiva', 'genau dort']],
    quest: { title: 'Die Brücke der Vokale', intro: 'Baue die Brücke: Wähle die richtig verbundene Form.', lines: [['{{nāsti|nasti|nesti}}', 'na + asti: ist nicht'], ['{{cāpi|cepi|cāipi}}', 'ca + api: und auch'], ['{{neti|nāti|naiti}}', 'na + iti: „nicht so“ – die berühmte Formel der Upaniṣaden'], ['{{atraiva|atreva|atrāva}}', 'atra + eva: genau hier'], ['{{yogeśvara|yogāśvara|yogiśvara}}', 'yoga + īśvara: Herr des Yoga']] },
    summary: ['Gleiche Vokale → **lang**: [[nāsti]].', 'a + i → e, a + u → o, a + ṛ → ar: [[gaṇeśa]].', 'a + e → ai, a + o → au: [[tatraiva]].', 'i → y, u → v vor fremdem Vokal: [[ityapi]].'] },
  { id: 'n4', planet: 'Sandhyā II', title: 'Visarga-Sandhi: das wandernde ḥ', goal: 'Die häufigste Verwandlung überhaupt: Warum aus namaḥ ein namo wird.',
    concepts: [
      { h: 'aḥ wird o', p: 'Vor einem **stimmhaften** Konsonanten (g, j, d, b, n, m, y, r, l, v, h …) wird aḥ zu **o**.', ex: [['namaḥ namaḥ → namo namaḥ', 'Verneigung, Verneigung'], ['rāmaḥ gacchati → rāmo gacchati', 'Rāma geht']] },
      { h: 'aḥ + a wird o ऽ', p: 'Das zweite a wird verschluckt und durch ऽ ersetzt.', ex: [["saḥ aham → so 'ham", 'Er bin ich'], ["rāmaḥ atra → rāmo 'tra", 'Rāma ist hier']] },
      { h: 'ḥ wird s, ś oder r', p: 'Vor **t** wird ḥ zu **s**, vor **c** zu **ś**. Nach i, u, e, o wird es vor Stimmhaftem zu **r**.', ex: [['namaḥ te → namaste', 'Verneigung dir'], ['hariḥ oṃ → hariroṃ', 'Hari Om'], ['yogaḥ ca → yogaśca', 'und Yoga']] },
      { h: 'Wann ḥ bleibt', p: 'Vor k, p und Zischlauten bleibt ḥ stehen, ebenso am Satzende: [[namaḥ śivāya]].' }],
    vocab: [['namaḥ', 'Verneigung'], ['saḥ', 'er, jener'], ['devaḥ', 'Gott (Subjekt)'], ['gacchati', 'er/sie geht'], ['ca', 'und (steht dahinter)'], ['te', 'dir, dein'], ['punaḥ', 'wieder'], ['agniḥ', 'Feuer (Subjekt)']],
    drills: [
      ['mc', '[[namaḥ]] + [[te]] = ?', ['[[namaste]]', '[[namo te]]', '[[namaḥ te]]'], 'ḥ vor t → s'],
      ['mc', '[[namaḥ]] + [[namaḥ]] = ?', ['[[namo namaḥ]]', '[[namas namaḥ]]', '[[namā namaḥ]]'], 'aḥ vor stimmhaftem n → o'],
      ['mc', '[[saḥ]] + [[aham]] = ?', ["[[so 'ham]]", '[[saham]]', '[[sa aham]]'], 'aḥ + a → o ऽ'],
      ['mc', '[[devaḥ]] + [[gacchati]] = ?', ['[[devo gacchati]]', '[[devas gacchati]]', '[[devā gacchati]]'], 'aḥ vor g → o'],
      ['mc', '[[namaḥ]] + [[śivāya]] = ?', ['[[namaḥ śivāya]]', '[[namo śivāya]]', '[[namar śivāya]]'], 'Vor Zischlauten bleibt ḥ.'],
      ['mc', '[[agniḥ]] + [[atra]] = ?', ['[[agniratra]]', "[[agno 'tra]]", '[[agni atra]]'], 'Nach i wird ḥ zu r.'],
      ['echo', 'namo namaḥ', 'Verneigung, Verneigung'], ['write', 'namo namaḥ', 'Verneigung, Verneigung']],
    quest: { title: 'Das gestaltwandelnde Tor', intro: 'Das Tor öffnet sich nur, wenn das ḥ die richtige Gestalt annimmt.', lines: [['oṃ {{namo|namaḥ|namas}} nārāyaṇāya', 'Om, Verneigung vor Nārāyaṇa'], ['oṃ {{namaḥ|namo|namas}} śivāya', 'Om, Verneigung vor Śiva'], ['{{namaste|namo te|namaḥ te}} devi', 'Verneigung dir, Göttin'], ["{{so 'ham|saḥ aham|sa ham}}", 'Er bin ich'], ['{{rāmo|rāmaḥ|rāmas}} vadati', 'Rāma spricht']] },
    summary: ['aḥ + Stimmhaftes → **o**: [[namo namaḥ]].', "aḥ + a → **o ऽ**: [[so 'ham]].", 'ḥ + t → **s**: [[namaste]]. ḥ + c → **ś**.', 'Nach i, u, e, o → **r**. Vor k, p, ś, ṣ, s bleibt ḥ.'] },
  { id: 'n5', planet: 'Sandhyā III', title: 'Konsonanten-Sandhi', goal: 'm, t und n passen sich an. Danach kannst du verschmolzene Wörter trennen.',
    concepts: [
      { h: 'm wird ṃ', p: 'Vor Konsonanten wird ein m am Wortende zum Punkt ṃ. Vor Vokalen und am Satzende bleibt es m.', ex: [['devam vande → devaṃ vande', 'Ich verehre den Gott']] },
      { h: 't wird, was es will', p: 'Vor Stimmhaftem wird t zu **d**, vor Nasalen zu **n**, vor c, j, l gleicht es sich an.', ex: [['tat eva → tadeva', 'genau das'], ['tat na → tan na', 'das nicht'], ['tat ca → tacca', 'und das'], ['sat jana → sajjana', 'guter Mensch']] },
      { h: 'Zurückrechnen', p: 'Beim Lesen gehst du den Weg rückwärts: Siehst du **-o** vor einem stimmhaften Laut, denke -aḥ. Siehst du **ऽ**, setze ein a ein. Siehst du **cc** oder **jj** an einer Wortfuge, denke t. Die Wort-Lupe in dieser App macht genau das.' }],
    vocab: [['vande', 'ich verehre'], ['tat', 'das'], ['sat', 'seiend, wahr, gut'], ['cit', 'Bewusstsein'], ['ānanda', 'Glückseligkeit'], ['sajjana', 'guter Mensch'], ['jagannātha', 'Herr der Welt'], ['saccidānanda', 'Sein-Bewusstsein-Seligkeit']],
    drills: [
      ['mc', '[[tat]] + [[eva]] = ?', ['[[tadeva]]', '[[taceva]]', '[[taneva]]'], 't vor Vokal → d'],
      ['mc', '[[jagat]] + [[nātha]] = ?', ['[[jagannātha]]', '[[jagadnātha]]', '[[jagatnātha]]'], 't vor n → n'],
      ['mc', '[[sat]] + [[cit]] + [[ānanda]] = ?', ['[[saccidānanda]]', '[[satcitānanda]]', '[[sadcittānanda]]'], 't + c → cc, t + ā → dā'],
      ['mc', '[[śivam]] + [[vande]] = ?', ['[[śivaṃ vande]]', '[[śivan vande]]', '[[śivo vande]]'], 'm vor Konsonant → ṃ'],
      ['mc', 'Woraus besteht [[sajjana]]?', ['[[sat]] + [[jana]]', '[[saj]] + [[jana]]', '[[sa]] + [[jana]]'], 'jj an der Fuge verrät ein t.'],
      ['write', 'saccidānanda', 'Sein-Bewusstsein-Seligkeit']],
    quest: { title: 'Rückwärts durch den Spiegel', intro: 'Welche Form ergibt sich, wenn die Wörter zusammenwachsen?', lines: [['{{tadeva|tateva|taceva}} satyam', 'tat + eva: Genau das ist wahr'], ['{{devaṃ|devam|devan}} vande', 'Ich verehre den Gott'], ['{{tacca|tatca|tadca}} nāsti', 'tat + ca: Und das ist nicht'], ['{{jagannāthaṃ|jagadnāthaṃ|jagatnāthaṃ}} namāmi', 'Ich verneige mich vor dem Herrn der Welt']] },
    summary: ['m → **ṃ** vor Konsonant.', 't → **d** vor Stimmhaftem, **n** vor Nasal, gleicht sich an c und j an.', '[[saccidānanda]] = [[sat]] + [[cit]] + [[ānanda]].', 'Rückwärts lesen: -o ← -aḥ, ऽ ← a, cc ← t+c.'] },
  { id: 'n6', planet: 'Japa', title: 'Erste Mantras sprechen', goal: 'Klang, Rhythmus und Schrift kommen zusammen: Du liest und schreibst dein erstes ganzes Mantra.',
    concepts: [
      { h: 'Oṃ namaḥ śivāya', p: 'Sechs Silben. [[oṃ]], dann [[namaḥ]] „Verneigung“, dann [[śivāya]] „dem Śiva, dem Gütigen“. Vor ś bleibt das ḥ stehen und wird leicht gehaucht. Betone śi-**VĀ**-ya.' },
      { h: 'Oṃ maṇipadme hūṃ', p: 'Das bekannteste Mantra des Buddhismus: [[maṇi]] Juwel, [[padma]] Lotus, gerahmt von [[oṃ]] und der Keimsilbe [[hūṃ]].' },
      { h: 'So übst du', p: 'Lies ein Mantra erst Akṣara für Akṣara. Dann im Takt: leichte Silben einen Schlag, schwere zwei. Dann im Fluss. Schreibe es anschließend aus dem Kopf. [[japa]] geht auch mit dem Stift, das heißt [[likhita japa]].' }],
    vocab: [['japa', 'Mantra-Wiederholung'], ['maṇi', 'Juwel'], ['padma', 'Lotus'], ['śivāya', 'dem Śiva, dem Gütigen'], ['hūṃ', 'Keimsilbe hūṃ'], ['likhita', 'geschrieben'], ['nārāyaṇāya', 'dem Nārāyaṇa'], ['śāntiḥ', 'Frieden']],
    drills: [
      ['mc', 'Was heißt [[namaḥ śivāya]]?', ['Verneigung dem Śiva', 'Śiva ist groß', 'Śiva, komm!'], '-āya ist der Dativ: „dem“.'],
      ['mc', 'Welche Silbe wird in [[śivāya]] betont?', ['vā', 'śi', 'ya'], 'Die vorletzte ist lang, also schwer.'],
      ['echo', 'oṃ namaḥ śivāya', 'Om, Verneigung dem Śiva'], ['echo', 'oṃ maṇipadme hūṃ', 'Om, Juwel im Lotus, hūṃ'], ['echo', 'oṃ śāntiḥ śāntiḥ śāntiḥ', 'Om, Frieden, Frieden, Frieden'],
      ['write', 'namaḥ śivāya', 'Verneigung dem Śiva'], ['write', 'oṃ maṇipadme hūṃ', 'Om, Juwel im Lotus, hūṃ']],
    quest: { title: 'Die Höhle des Klangs', intro: 'An der Wand stehen drei Mantras, aber Stücke sind herausgebrochen.', lines: [['oṃ namaḥ {{śivāya|śivaḥ|śivam}}', 'Om, Verneigung dem Śiva'], ['oṃ {{maṇipadme|maṇipada|manapadme}} hūṃ', 'Om, Juwel im Lotus, hūṃ'], ['oṃ śāntiḥ śāntiḥ {{śāntiḥ|śāstra|satya}}', 'Om, Frieden, Frieden, Frieden'], ['oṃ namo {{nārāyaṇāya|nārāyaṇaḥ|nārāyaṇam}}', 'Om, Verneigung dem Nārāyaṇa']] },
    summary: ['[[oṃ namaḥ śivāya]]: Verneigung dem Gütigen.', '[[oṃ maṇipadme hūṃ]].', 'Erst Akṣara, dann Takt, dann Fluss, dann Schreiben.', '[[likhita japa]]: das Mantra mit der Hand wiederholen.'] }
];

export const overview = {
  S1: { title: 'Die Urzeichen', points: ['Körper → Pfosten → Kopflinie.', 'Jeder Konsonant trägt ein **a** in sich.', 'Fünf Orte: Kehle, Gaumen, Dach, Zähne, Lippen.', 'Offene Kopflinie links: थ, ध, भ. Geschlossen: य, घ, म.'] },
  S2: { title: 'Zeichen verbinden', points: ['Mātrās ersetzen das a. Kurzes i steht links.', 'Federn zählen: 1 = e/o, 2 = ai/au.', 'ṃ summt, ḥ haucht mit Echo, Virāma löscht das a.', 'Verbindungen: Pfosten weg oder stapeln. r oben = davor, r unten = danach.'] },
  S3: { title: 'Klang und Verschmelzung', points: ['Leicht = 1 Schlag, schwer = 2 Schläge.', 'Gleiche Vokale → lang, a + i → e, a + u → o.', 'aḥ → o vor Stimmhaftem, ḥ + t → s.', 'm → ṃ, t → d/n/c/j.'] }
};
