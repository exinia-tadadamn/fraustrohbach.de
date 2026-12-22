// Weitere Planeten für B2 und C1 sowie Extra-Planeten (immer offen).

export const b2more = [
  {
    id: 'b2-3', level: 'B2', planet: 'Wat-als', title: 'Was wäre, wenn … – Irrealis mit zou, had & was',
    goal: 'Über Möglichkeiten, verpasste Chancen und Wünsche sprechen: „hätte“, „würde“, „wäre“.',
    concepts: [
      { h: 'Gegenwart: Als ik … had, zou ik …', p: 'Unwirkliches in der Gegenwart: **als** + Imperfekt im Nebensatz (Verb am Ende), dann **zou** + Infinitiv. Der Nebensatz zählt als Platz 1, darum folgt sofort **zou**: [[Als ik meer tijd had, zou ik elke dag schilderen.]]', ex: [['Als ik meer tijd had, zou ik elke dag schilderen.', 'Wenn ich mehr Zeit hätte, würde ich jeden Tag malen.'], ['Als ik in Utrecht woonde, zou ik vaker fietsen.', 'Wenn ich in Utrecht wohnte, würde ich öfter Rad fahren.'], ['Wat zou je doen als je de loterij won?', 'Was würdest du tun, wenn du im Lotto gewinnen würdest?']] },
      { h: 'Vergangenheit: Als ik dat had geweten …', p: 'Verpasste Chance: **als** + **had/was** + Partizip, und im Hauptsatz **had/was** + Partizip (oder [[zou … hebben]]). Die kurze Form ist im Alltag am häufigsten: [[Als ik dat had geweten, was ik eerder gekomen.]]', ex: [['Als ik dat had geweten, was ik eerder gekomen.', 'Wenn ich das gewusst hätte, wäre ich früher gekommen.'], ['Als we elkaar eerder hadden ontmoet, hadden we meer tijd gehad.', 'Wenn wir uns früher kennengelernt hätten, hätten wir mehr Zeit gehabt.'], ['Ik zou het anders hebben gedaan.', 'Ich hätte es anders gemacht.']] },
      { h: 'had moeten, had kunnen, had willen', p: '„Hätte … sollen/können“ ist im Niederländischen ganz einfach: **had** + Infinitiv + Modalverb-Infinitiv: [[Ik had het moeten zeggen.]] Im Nebensatz bleibt die Reihenfolge: [[dat ik het had moeten zeggen]].', ex: [['Ik had het moeten zeggen.', 'Ich hätte es sagen sollen.'], ['Je had het kunnen weten.', 'Du hättest es wissen können.'], ['Ik weet dat ik eerder had moeten bellen.', 'Ich weiß, dass ich früher hätte anrufen sollen.'], ['Ik had graag willen komen.', 'Ich wäre gern gekommen.']] },
      { h: 'Wünsche: Had ik maar …!', p: 'Der Seufzer-Wunsch mit **maar** und Verb vorne: [[Had ik maar meer tijd!]] · [[Was het maar weer zomer!]] · [[Kon ik maar vliegen!]] Oder mit [[Ik wou dat …]] (Ich wünschte, …).', ex: [['Had ik maar meer tijd!', 'Hätte ich doch mehr Zeit!'], ['Was het maar weer kerst!', 'Wäre doch wieder Weihnachten!'], ['Ik wou dat je hier was.', 'Ich wünschte, du wärst hier.']] },
      { h: 'Vorsichtig spekulieren', p: '[[Stel dat …]] = Angenommen, … · [[Zou het kunnen dat …?]] = Könnte es sein, dass …? · [[Misschien zou het beter zijn om …]] · [[In jouw plaats zou ik …]] = An deiner Stelle würde ich …', ex: [['Stel dat het morgen sneeuwt, wat doen we dan?', 'Angenommen, es schneit morgen, was machen wir dann?'], ['Zou het kunnen dat hij het vergeten is?', 'Könnte es sein, dass er es vergessen hat?'], ['In jouw plaats zou ik het gewoon vragen.', 'An deiner Stelle würde ich einfach fragen.']] }
    ],
    vocab: [
      ['als', 'wenn, falls'], ['zou', 'würde'], ['zouden', 'würden'], ['stel dat', 'angenommen, dass'],
      ['in jouw plaats', 'an deiner Stelle'], ['de kans', 'die Chance'], ['missen', 'verpassen, vermissen'], ['de spijt', 'die Reue'],
      ['spijt hebben van', 'bereuen'], ['de wens', 'der Wunsch'], ['wensen', 'wünschen'], ['ik wou dat', 'ich wünschte'],
      ['eerder', 'früher, eher'], ['anders', 'anders, sonst'], ['de loterij', 'die Lotterie'], ['winnen', 'gewinnen'],
      ['ontmoeten', 'kennenlernen, treffen'], ['geweten', 'gewusst'], ['gekund', 'gekonnt'], ['gemogen', 'gedurft (von mogen)'],
      ['de mogelijkheid', 'die Möglichkeit'], ['eventueel', 'gegebenenfalls, eventuell'], ['achteraf', 'im Nachhinein'], ['het toeval', 'der Zufall']
    ],
    pairs: [['zou', 'zouden'], ['had', 'hadden'], ['wens', 'wensen']],
    drills: [
      { t: 'mc', q: '„Wenn ich mehr Zeit hätte, würde ich malen.“', o: ['Als ik meer tijd had, zou ik schilderen.', 'Als ik meer tijd had, ik zou schilderen.', 'Als ik had meer tijd, zou ik schilderen.'], oNl: true, why: 'Nebensatz: Verb am Ende. Danach zählt der Nebensatz als Platz 1 → zou direkt.' },
      { t: 'mc', q: '„Ich hätte es sagen sollen.“', o: ['Ik had het moeten zeggen.', 'Ik had het zeggen gemoeten.', 'Ik zou het gezegd moeten.'], oNl: true, why: 'had + Infinitiv + Modalverb im Infinitiv.' },
      { t: 'mc', q: 'Was bedeutet [[Had ik maar meer tijd!]]?', o: ['Hätte ich doch mehr Zeit!', 'Ich hatte nur mehr Zeit.', 'Hatte ich mehr Zeit?'] },
      { t: 'mc', q: 'Was bedeutet [[Stel dat …]]?', o: ['Angenommen, dass …', 'Stell das hin …', 'Stellen wir fest, dass …'] },
      { t: 'mc', q: '„An deiner Stelle würde ich fragen.“', o: ['In jouw plaats zou ik het vragen.', 'Op jouw plek ik zou vragen.', 'Aan jouw stelle zou ik vragen.'], oNl: true },
      { t: 'listen', nl: 'Als ik dat had geweten, was ik eerder gekomen.', o: ['Als ik dat had geweten, was ik eerder gekomen.', 'Als ik dat wist, kwam ik eerder.', 'Ik had het geweten en ben eerder gekomen.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Als ik in Nederland woonde, ___ ik elke dag Nederlands spreken.', o: ['zou', 'zal', 'had'], de: 'Wenn ich in den Niederlanden wohnte, würde ich jeden Tag Niederländisch sprechen.' },
      { t: 'gap', nl: 'Je had het ___ weten.', o: ['kunnen', 'gekund', 'kan'], de: 'Du hättest es wissen können.' },
      { t: 'gap', nl: '___ het maar weer zomer!', o: ['Was', 'Is', 'Zou'], de: 'Wäre doch wieder Sommer!' },
      { t: 'gap', nl: 'Ik wou dat je hier ___.', o: ['was', 'bent', 'zijn'], de: 'Ich wünschte, du wärst hier.' },
      { t: 'gap', nl: 'Als we elkaar eerder ___ ontmoet, hadden we meer tijd gehad.', o: ['hadden', 'waren', 'zouden'], de: 'Wenn wir uns früher kennengelernt hätten, hätten wir mehr Zeit gehabt.' },
      { t: 'order', nl: 'Wat zou je doen als je de loterij won?', de: 'Was würdest du tun, wenn du im Lotto gewinnen würdest?' },
      { t: 'order', nl: 'Ik weet dat ik eerder had moeten bellen.', de: 'Ich weiß, dass ich früher hätte anrufen sollen.' },
      { t: 'order', nl: 'Zou het kunnen dat hij het vergeten is?', de: 'Könnte es sein, dass er es vergessen hat?' },
      { t: 'speak', nl: 'Als ik meer tijd had, zou ik elke dag schrijven.', de: 'Wenn ich mehr Zeit hätte, würde ich jeden Tag schreiben.' },
      { t: 'speak', nl: 'Had ik maar eerder Nederlands geleerd!', de: 'Hätte ich doch früher Niederländisch gelernt!' },
      { t: 'speak', nl: 'Achteraf had ik het anders gedaan.', de: 'Im Nachhinein hätte ich es anders gemacht.' }
    ],
    quest: {
      title: 'Wat als we elkaar nooit hadden ontmoet?', intro: 'Ein verträumter Abend mit Peik auf dem Sofa. Ihr spinnt „Was wäre, wenn …“-Gedanken. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Peik: Wat {{zou|zal|had}} je doen als je één jaar vrij had?',
        'Ik: Dan zou ik een roman schrijven en elke ochtend {{schilderen|geschilderd|schilder}}.',
        'Peik: En als we elkaar nooit hadden {{ontmoet|ontmoeten|ontmoette}}?',
        'Ik: Dan {{was|zou|ben}} mijn leven veel saaier geweest!',
        'Peik: Ik had je eigenlijk veel eerder moeten {{aanspreken|aangesproken|aanspreek}}.',
        'Ik: Ja! {{Had|Heb|Zou}} je dat maar gedaan.',
        'Peik: Stel {{dat|of|als}} ik toen niet naar dat feest was gegaan …',
        'Ik: Dan had het toeval ons wel ergens anders bij elkaar {{gebracht|gebrengd|brengen}}.'
      ],
      de: 'Peik: Was würdest du tun, wenn du ein Jahr frei hättest? – Ich: Dann würde ich einen Roman schreiben und jeden Morgen malen. – Peik: Und wenn wir uns nie kennengelernt hätten? – Ich: Dann wäre mein Leben viel langweiliger gewesen! – Peik: Ich hätte dich eigentlich viel früher ansprechen sollen. – Ich: Ja! Hättest du das doch getan. – Peik: Angenommen, ich wäre damals nicht zu dieser Party gegangen … – Ich: Dann hätte uns der Zufall schon woanders zusammengebracht.'
    },
    summary: [
      'Gegenwart: [[Als ik tijd had, zou ik schilderen.]]',
      'Vergangenheit: [[Als ik dat had geweten, was ik gekomen.]]',
      '„hätte … sollen“: [[Ik had het moeten zeggen.]] · [[Je had het kunnen weten.]]',
      'Seufzer: [[Had ik maar …!]] · [[Ik wou dat …]]',
      'Spekulieren: [[Stel dat …]] · [[Zou het kunnen dat …?]] · [[In jouw plaats zou ik …]]'
    ]
  },

  {
    id: 'b2-4', level: 'B2', planet: 'Hartspraak', title: 'Tiefe Gespräche: Gefühle, Bedürfnisse, Streit & Versöhnung',
    goal: 'Gefühle genau benennen, Bedürfnisse äußern, nachfragen, einen Streit klären und sich entschuldigen.',
    concepts: [
      { h: 'Gefühle benennen: Ik voel me …', p: 'Mit [[Ik voel me …]] (reflexiv wie im Deutschen) sagst du genau, wie es dir geht: [[gekwetst]] (verletzt), [[onzeker]] (unsicher), [[opgelucht]] (erleichtert), [[dankbaar]], [[overweldigd]] (überwältigt), [[buitengesloten]] (ausgeschlossen). Und: [[Ik voel me niet gezien.]] = Ich fühle mich nicht gesehen.', ex: [['Ik voel me een beetje gekwetst.', 'Ich fühle mich ein bisschen verletzt.'], ['Ik ben zo opgelucht.', 'Ich bin so erleichtert.'], ['Ik voel me niet gezien.', 'Ich fühle mich nicht gesehen.'], ['Ik ben je heel dankbaar.', 'Ich bin dir sehr dankbar.']] },
      { h: 'Ich-Botschaften & Bedürfnisse', p: 'Statt Vorwürfen: **Situation – Gefühl – Bedürfnis**. [[Als je te laat komt zonder te bellen, voel ik me onzeker, omdat ik behoefte heb aan duidelijkheid.]] Bedürfnis = [[de behoefte]]: [[Ik heb behoefte aan rust.]] Fragen: [[Wat heb jij nodig?]]', ex: [['Ik heb behoefte aan wat meer rust.', 'Ich brauche etwas mehr Ruhe.'], ['Als je niet belt, maak ik me zorgen.', 'Wenn du nicht anrufst, mache ich mir Sorgen.'], ['Wat heb jij nu nodig?', 'Was brauchst du jetzt?'], ['Het is belangrijk voor me dat we eerlijk zijn.', 'Es ist mir wichtig, dass wir ehrlich sind.']] },
      { h: 'Zuhören und nachfragen', p: 'Spiegeln zeigt, dass du verstanden hast: [[Als ik je goed begrijp, …]] · [[Bedoel je dat …?]] · [[Klopt het dat …?]] · [[Kun je daar iets meer over vertellen?]] · [[Ik hoor dat het je raakt.]]', ex: [['Als ik je goed begrijp, voel je je overvallen.', 'Wenn ich dich richtig verstehe, fühlst du dich überrumpelt.'], ['Bedoel je dat ik te weinig tijd heb?', 'Meinst du, dass ich zu wenig Zeit habe?'], ['Kun je daar iets meer over vertellen?', 'Kannst du mir etwas mehr darüber erzählen?']] },
      { h: 'Entschuldigen und versöhnen', p: '[[Het spijt me.]] (Es tut mir leid) · [[Dat was niet mijn bedoeling.]] · [[Ik had dat anders moeten zeggen.]] · [[Ik bied je mijn excuses aan.]] (formeller) · Annehmen: [[Het is goed.]] · [[Ik vergeef je.]] · [[Zand erover.]] (Schwamm drüber!)', ex: [['Het spijt me echt.', 'Es tut mir wirklich leid.'], ['Dat was niet mijn bedoeling.', 'Das war nicht meine Absicht.'], ['Ik had dat anders moeten zeggen.', 'Ich hätte das anders sagen sollen.'], ['Zand erover.', 'Schwamm drüber.']] },
      { h: 'Check-in unter Liebsten', p: 'In polyamoren Beziehungen ist der regelmäßige Check-in Gold wert: [[Zullen we even inchecken?]] · [[Hoe gaat het tussen ons?]] · [[Ik merk dat ik een beetje jaloers ben. Kunnen we erover praten?]] · [[Willen we onze afspraken aanpassen?]] · [[Ik ben blij dat je het met me deelt.]]', ex: [['Zullen we even inchecken?', 'Wollen wir kurz einchecken?'], ['Ik merk dat ik een beetje jaloers ben.', 'Ich merke, dass ich ein bisschen eifersüchtig bin.'], ['Willen we onze afspraken aanpassen?', 'Wollen wir unsere Absprachen anpassen?'], ['Ik ben blij dat je het met me deelt.', 'Ich bin froh, dass du es mit mir teilst.']] }
    ],
    vocab: [
      ['gekwetst', 'verletzt (seelisch)'], ['onzeker', 'unsicher'], ['opgelucht', 'erleichtert'], ['dankbaar', 'dankbar'],
      ['overweldigd', 'überwältigt'], ['buitengesloten', 'ausgeschlossen'], ['de behoefte', 'das Bedürfnis'], ['nodig hebben', 'brauchen'],
      ['de duidelijkheid', 'die Klarheit'], ['zich zorgen maken', 'sich Sorgen machen'], ['de bedoeling', 'die Absicht'], ['het misverstand', 'das Missverständnis'],
      ['de ruzie', 'der Streit'], ['ruzie maken', 'streiten'], ['het spijt me', 'es tut mir leid'], ['de excuses', 'die Entschuldigung'],
      ['vergeven', 'vergeben'], ['zand erover', 'Schwamm drüber'], ['inchecken', 'einchecken (Gespräch)'], ['delen', 'teilen'],
      ['aanpassen', 'anpassen'], ['raken', 'berühren, treffen'], ['eerlijk', 'ehrlich'], ['de grens', 'die Grenze']
    ],
    pairs: [['gekwetst', 'gekust'], ['ruzie', 'rust'], ['delen', 'dalen']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[gekwetst]]?', o: ['verletzt (seelisch)', 'gequetscht (Obst)', 'gekitzelt'] },
      { t: 'mc', q: 'Was bedeutet [[opgelucht]]?', o: ['erleichtert', 'aufgeregt', 'beleuchtet'] },
      { t: 'mc', q: '„Ich brauche mehr Ruhe.“', o: ['Ik heb behoefte aan meer rust.', 'Ik heb behoefte voor meer rust.', 'Ik bedoel meer rust.'], oNl: true, why: 'behoefte hebben **aan** iets.' },
      { t: 'mc', q: '„Das war nicht meine Absicht.“', o: ['Dat was niet mijn bedoeling.', 'Dat was niet mijn mening.', 'Dat was niet mijn behoefte.'], oNl: true },
      { t: 'mc', q: 'Was heißt [[Zand erover.]]?', o: ['Schwamm drüber.', 'Sand in die Augen.', 'Lass uns an den Strand gehen.'] },
      { t: 'listen', nl: 'Als ik je goed begrijp, voel je je buitengesloten.', o: ['Als ik je goed begrijp, voel je je buitengesloten.', 'Als ik je goed begrijp, ben je buiten geweest.', 'Ik begrijp dat je de deur hebt gesloten.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik voel ___ niet gezien.', o: ['me', 'mij zelf', 'je'], de: 'Ich fühle mich nicht gesehen.' },
      { t: 'gap', nl: 'Wat heb jij nu ___?', o: ['nodig', 'nood', 'behoefte'], de: 'Was brauchst du jetzt?' },
      { t: 'gap', nl: 'Als je niet belt, maak ik me ___.', o: ['zorgen', 'zorg', 'gezorgd'], de: 'Wenn du nicht anrufst, mache ich mir Sorgen.' },
      { t: 'gap', nl: 'Ik had dat anders ___ zeggen.', o: ['moeten', 'gemoeten', 'moet'], de: 'Ich hätte das anders sagen sollen.' },
      { t: 'gap', nl: 'Ik ben blij dat je het met me ___.', o: ['deelt', 'delen', 'gedeeld'], de: 'Ich bin froh, dass du es mit mir teilst.' },
      { t: 'order', nl: 'Kun je daar iets meer over vertellen?', de: 'Kannst du mir etwas mehr darüber erzählen?' },
      { t: 'order', nl: 'Ik merk dat ik een beetje jaloers ben.', de: 'Ich merke, dass ich ein bisschen eifersüchtig bin.' },
      { t: 'order', nl: 'Het is belangrijk voor me dat we eerlijk zijn.', de: 'Es ist mir wichtig, dass wir ehrlich sind.' },
      { t: 'speak', nl: 'Het spijt me echt.', de: 'Es tut mir wirklich leid.' },
      { t: 'speak', nl: 'Zullen we even inchecken?', de: 'Wollen wir kurz einchecken?' },
      { t: 'speak', nl: 'Ik heb behoefte aan duidelijkheid.', de: 'Ich brauche Klarheit.' }
    ],
    quest: {
      title: 'Een misverstand met Justus', intro: 'Justus hat ein Date mit seiner anderen Partnerin verschoben – auf euren gemeinsamen Abend. Ihr klärt es liebevoll. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Justus: Je bent zo stil vandaag. Is er iets {{gebeurd|gebeurt|gebeuren}}?',
        'Ik: Eerlijk gezegd voel ik me een beetje {{gekwetst|gekwetsd|kwetsen}}.',
        'Justus: Kun je daar iets meer {{over|van|aan}} vertellen?',
        'Ik: Je had onze avond verplaatst zonder het te {{vragen|vraagt|gevraagd}}. Ik heb behoefte {{aan|voor|op}} duidelijkheid.',
        'Justus: Als ik je goed {{begrijp|begrijpt|begrepen}}, ging het niet om de afspraak zelf, maar om de manier.',
        'Ik: Precies. Ik ben blij voor jou en haar, echt. Maar ik wil gewoon gevraagd {{worden|word|geworden}}.',
        'Justus: Het {{spijt|spijten|gespeten}} me. Dat was niet mijn bedoeling. Ik had het je eerst moeten vragen.',
        'Ik: Dank je. Ik voel me al veel {{beter|goed|best}}. Zand erover!'
      ],
      de: 'Justus: Du bist so still heute. Ist etwas passiert? – Ich: Ehrlich gesagt fühle ich mich ein bisschen verletzt. – Justus: Kannst du mir mehr darüber erzählen? – Ich: Du hattest unseren Abend verschoben, ohne zu fragen. Ich brauche Klarheit. – Justus: Wenn ich dich richtig verstehe, ging es nicht um die Verabredung selbst, sondern um die Art und Weise. – Ich: Genau. Ich freue mich für dich und sie, wirklich. Aber ich möchte einfach gefragt werden. – Justus: Es tut mir leid. Das war nicht meine Absicht. Ich hätte dich zuerst fragen sollen. – Ich: Danke. Ich fühle mich schon viel besser. Schwamm drüber!'
    },
    summary: [
      'Gefühle: [[Ik voel me gekwetst / onzeker / opgelucht.]]',
      'Bedürfnis: [[Ik heb behoefte aan …]] · [[Wat heb jij nodig?]]',
      'Spiegeln: [[Als ik je goed begrijp, …]] · [[Bedoel je dat …?]]',
      'Entschuldigen: [[Het spijt me.]] · [[Dat was niet mijn bedoeling.]] · [[Zand erover.]]',
      'Check-in: [[Zullen we even inchecken?]] · [[Willen we onze afspraken aanpassen?]]'
    ]
  },

  {
    id: 'b2-5', level: 'B2', planet: 'Galerie', title: 'Über Kunst & Bücher sprechen',
    goal: 'Bilder beschreiben, Wirkung benennen, nuanciert kritisieren – und dein eigenes Werk vorstellen.',
    concepts: [
      { h: 'Ein Bild beschreiben', p: 'Orte im Bild: [[op de voorgrond]], [[op de achtergrond]], [[in het midden]], [[linksboven]], [[rechtsonder]]. Material: [[het doek]] (Leinwand), [[de verf]], [[de kwast]] (Pinsel), [[olieverf]], [[aquarel]], [[acryl]]. Stil: [[abstract]], [[figuratief]].', ex: [['Op de voorgrond zie je een kat.', 'Im Vordergrund sieht man eine Katze.'], ['Linksboven is de lucht bijna paars.', 'Oben links ist der Himmel fast lila.'], ['Het is olieverf op doek.', 'Es ist Öl auf Leinwand.']] },
      { h: 'Wirkung: Wat me opvalt …', p: '[[Wat me opvalt, is …]] (Was mir auffällt, ist …) · [[Het werk roept … op]] (ruft … hervor, trennbar!) · [[Het straalt rust uit.]] (strahlt Ruhe aus) · [[Het raakt me.]] · [[De kleuren spatten van het doek.]]', ex: [['Wat me opvalt, is het licht.', 'Was mir auffällt, ist das Licht.'], ['Het schilderij roept een gevoel van heimwee op.', 'Das Bild ruft ein Gefühl von Heimweh hervor.'], ['Het straalt veel rust uit.', 'Es strahlt viel Ruhe aus.']] },
      { h: 'Nuanciert loben und kritisieren', p: 'Ganz niederländisch-direkt, aber fair: [[Ik vind het sterk dat …]] · [[Aan de ene kant … aan de andere kant …]] · [[Het overtuigt me niet helemaal.]] · [[Het had wat subtieler gemogen.]] (hätte etwas subtiler sein dürfen) · [[Het is niet mijn smaak, maar ik zie de kwaliteit.]]', ex: [['Ik vind het sterk dat je zo weinig kleuren gebruikt.', 'Ich finde es stark, dass du so wenige Farben verwendest.'], ['Het overtuigt me niet helemaal.', 'Es überzeugt mich nicht ganz.'], ['Het is niet mijn smaak, maar ik zie de kwaliteit.', 'Es ist nicht mein Geschmack, aber ich sehe die Qualität.']] },
      { h: 'Über ein Buch sprechen', p: '[[het personage]] (die Figur), [[de verhaallijn]] (Handlung), [[de schrijfstijl]], [[spannend]], [[meeslepend]] (mitreißend), [[voorspelbaar]] (vorhersehbar). Herrliches Idiom: [[Het boek leest als een trein.]] = Es liest sich wie im Flug (ein Pageturner).', ex: [['Het boek leest als een trein.', 'Das Buch liest sich wie im Flug.'], ['Het einde was een beetje voorspelbaar.', 'Das Ende war etwas vorhersehbar.'], ['De personages zijn heel geloofwaardig.', 'Die Figuren sind sehr glaubwürdig.']] },
      { h: 'Dein eigenes Werk vorstellen', p: '[[Mijn werk gaat over …]] · [[Ik werk vooral met …]] · [[Ik laat me inspireren door …]] (lasse mich inspirieren von) · [[In deze serie onderzoek ik …]] (In dieser Serie untersuche ich …) · [[Ik exposeer binnenkort in …]] (stelle bald aus in …)', ex: [['Mijn werk gaat over verlangen en vrijheid.', 'Meine Arbeit handelt von Sehnsucht und Freiheit.'], ['Ik laat me inspireren door dromen en dieren.', 'Ich lasse mich von Träumen und Tieren inspirieren.'], ['In deze serie onderzoek ik de grens tussen taal en beeld.', 'In dieser Serie untersuche ich die Grenze zwischen Sprache und Bild.']] }
    ],
    vocab: [
      ['de voorgrond', 'der Vordergrund'], ['de achtergrond', 'der Hintergrund'], ['het doek', 'die Leinwand'], ['de verf', 'die Farbe (zum Malen)'],
      ['de kwast', 'der Pinsel'], ['de inkt', 'die Tinte'], ['de tekening', 'die Zeichnung'], ['de olieverf', 'die Ölfarbe'], ['de aquarel', 'das Aquarell'], ['abstract', 'abstrakt'],
      ['opvallen', 'auffallen'], ['oproepen', 'hervorrufen'], ['uitstralen', 'ausstrahlen'], ['raken', 'berühren'],
      ['overtuigen', 'überzeugen'], ['de smaak', 'der Geschmack'], ['het personage', 'die Figur (Roman)'], ['de verhaallijn', 'die Handlung'],
      ['meeslepend', 'mitreißend'], ['voorspelbaar', 'vorhersehbar'], ['geloofwaardig', 'glaubwürdig'], ['exposeren', 'ausstellen'],
      ['de serie', 'die Serie'], ['onderzoeken', 'untersuchen, erforschen'], ['het verlangen', 'die Sehnsucht'], ['het beeld', 'das Bild'],
      ['de opening', 'die Vernissage, Eröffnung'], ['de recensie', 'die Rezension']
    ],
    pairs: [['de verf', 'het werk'], ['het doek', 'het boek'], ['kwast', 'kwaad']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[het doek]]?', o: ['die Leinwand', 'das Tuch zum Putzen', 'das Buch'], why: 'Ein doek ist auch ein Tuch – im Atelier aber die Leinwand.' },
      { t: 'mc', q: 'Was bedeutet [[Het boek leest als een trein.]]?', o: ['Es liest sich wie im Flug.', 'Man liest es am besten im Zug.', 'Das Buch ist sehr lang.'] },
      { t: 'mc', q: 'Was bedeutet [[voorspelbaar]]?', o: ['vorhersehbar', 'vorlesbar', 'verspielt'] },
      { t: 'mc', q: '„Im Hintergrund sieht man Berge.“', o: ['Op de achtergrond zie je bergen.', 'In de achtergrond zie je bergen.', 'Aan de achtergrond zie je bergen.'], oNl: true, why: '**op** de voorgrond / achtergrond.' },
      { t: 'mc', q: '„Das Bild ruft Heimweh hervor.“', o: ['Het schilderij roept heimwee op.', 'Het schilderij oproept heimwee.', 'Het schilderij roept op heimwee.'], oNl: true, why: 'oproepen ist trennbar: roept … op.' },
      { t: 'listen', nl: 'Wat me opvalt, is het licht.', o: ['Wat me opvalt, is het licht.', 'Wat me opvalt, is het lief.', 'Wat valt me op aan het licht?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Het schilderij straalt veel rust ___.', o: ['uit', 'op', 'aan'], de: 'Das Bild strahlt viel Ruhe aus.' },
      { t: 'gap', nl: 'Ik laat me ___ door dromen.', o: ['inspireren', 'geïnspireerd', 'inspireert'], de: 'Ich lasse mich von Träumen inspirieren.' },
      { t: 'gap', nl: 'Het is niet mijn ___, maar ik zie de kwaliteit.', o: ['smaak', 'smaken', 'gesmaakt'], de: 'Es ist nicht mein Geschmack, aber ich sehe die Qualität.' },
      { t: 'gap', nl: 'Mijn werk ___ over verlangen.', o: ['gaat', 'is', 'loopt'], de: 'Meine Arbeit handelt von Sehnsucht.' },
      { t: 'gap', nl: 'Het overtuigt me niet ___.', o: ['helemaal', 'geheel en al', 'heel'], de: 'Es überzeugt mich nicht ganz.' },
      { t: 'order', nl: 'Op de voorgrond zie je een kat.', de: 'Im Vordergrund sieht man eine Katze.' },
      { t: 'order', nl: 'De personages zijn heel geloofwaardig.', de: 'Die Figuren sind sehr glaubwürdig.' },
      { t: 'order', nl: 'Ik exposeer binnenkort in Amsterdam.', de: 'Ich stelle bald in Amsterdam aus.' },
      { t: 'speak', nl: 'Mijn werk gaat over verlangen en vrijheid.', de: 'Meine Arbeit handelt von Sehnsucht und Freiheit.' },
      { t: 'speak', nl: 'Ik vind het sterk dat je zo weinig kleuren gebruikt.', de: 'Ich finde es stark, dass du so wenige Farben verwendest.' },
      { t: 'speak', nl: 'Het boek leest als een trein.', de: 'Das Buch liest sich wie im Flug.' }
    ],
    quest: {
      title: 'Opening in de galerie', intro: 'Vernissage deiner neuen Serie in Amsterdam. Ein neugieriger Besucher spricht dich an. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Bezoeker: Bent u de kunstenares? Wat me {{opvalt|valt op|opgevallen}}, is dat licht in alle werken.',
        'Ik: Dank u! In deze serie {{onderzoek|onderzoekt|onderzocht}} ik de grens tussen droom en werkelijkheid.',
        'Bezoeker: Op de {{voorgrond|voorkant|voorhoofd}} zie ik steeds een kat. Is dat een zelfportret?',
        'Ik: Een beetje, ja. Ik laat me {{inspireren|inspireer|inspiratie}} door mijn eigen verhalen.',
        'Bezoeker: Het straalt veel rust {{uit|op|aan}}. Maar deze grote tekening vind ik spannender.',
        'Ik: Dat is inkt op papier. Ik heb er drie maanden {{aan|op|over}} gewerkt.',
        'Bezoeker: Schrijft u ook? Uw titels zijn zo {{poëtisch|poëzie|poëet}}.',
        'Ik: Ja, ik ben ook schrijfster. Mijn nieuwe gedichtenbundel leest als een {{trein|bus|boot}}, zeggen ze!'
      ],
      de: 'Besucher: Sind Sie die Künstlerin? Was mir auffällt, ist das Licht in allen Werken. – Ich: Danke! In dieser Serie untersuche ich die Grenze zwischen Traum und Wirklichkeit. – Besucher: Im Vordergrund sehe ich immer eine Katze. Ist das ein Selbstporträt? – Ich: Ein bisschen, ja. Ich lasse mich von meinen eigenen Geschichten inspirieren. – Besucher: Es strahlt viel Ruhe aus. Aber diese große Leinwand finde ich spannender. – Ich: Das ist Öl. Ich habe drei Monate daran gearbeitet. – Besucher: Schreiben Sie auch? Ihre Titel sind so poetisch. – Ich: Ja, ich bin auch Schriftstellerin. Mein neuer Gedichtband liest sich wie im Flug, sagt man!'
    },
    summary: [
      'Bild: [[op de voorgrond / achtergrond]], [[linksboven]], [[olieverf op doek]].',
      'Wirkung: [[Wat me opvalt, is …]] · [[Het roept … op.]] · [[Het straalt rust uit.]]',
      'Kritik: [[Het overtuigt me niet helemaal.]] · [[Aan de ene kant … aan de andere kant …]]',
      'Buch: [[personage]], [[verhaallijn]], [[Het leest als een trein.]]',
      'Eigenes Werk: [[Mijn werk gaat over …]] · [[Ik laat me inspireren door …]]'
    ]
  }
];

export const c1more = [
  {
    id: 'c1-3', level: 'C1', planet: 'Valse vrienden', title: 'Dolmetscher-Fallen: falsche Freunde Deutsch–Niederländisch',
    goal: 'Die gefährlichsten Doppelgänger kennen – und Konstruktionen, die man nie wörtlich übersetzen darf.',
    concepts: [
      { h: 'Die Klassiker', p: '[[doof]] = **taub** (dumm = [[dom]]) · [[raar]] = **seltsam** (rar = [[zeldzaam]]) · [[bellen]] = **anrufen** (Hund bellt = [[blaffen]]) · [[slim]] = **klug** (schlimm = [[erg]]) · [[bekwaam]] = **fähig** (bequem = [[comfortabel]] / [[makkelijk]])', ex: [['Mijn opa is een beetje doof.', 'Mein Opa ist ein bisschen schwerhörig.'], ['Wat een rare man!', 'Was für ein seltsamer Mann!'], ['Ik bel je straks.', 'Ich rufe dich gleich an.'], ['Ze is heel slim.', 'Sie ist sehr klug.']] },
      { h: 'Noch mehr Doppelgänger', p: '[[de zee]] = das **Meer**, aber [[het meer]] = der **See**! · [[durven]] = sich **trauen** (dürfen = [[mogen]]) · [[de winkel]] = der **Laden** (Winkel = [[de hoek]]) · [[de mist]] = der **Nebel** · [[de tuin]] = der **Garten** · [[straks]] = **gleich, nachher** · [[het monster]] = auch **die Probe**', ex: [['We zwemmen in het meer.', 'Wir schwimmen im See.'], ['Ik durf het niet te zeggen.', 'Ich traue mich nicht, es zu sagen.'], ['De winkel is op de hoek.', 'Der Laden ist an der Ecke.'], ['Er hangt veel mist.', 'Es ist sehr neblig.']] },
      { h: 'Konstruktionen, die man nie wörtlich nimmt', p: '[[Ik heb het koud.]] = Mir ist kalt · [[Ik ben jarig.]] = Ich habe Geburtstag · [[Ik heb zin in …]] = Ich habe Lust auf … · [[Het kan me niet schelen.]] = Ist mir egal · [[Hij is op.]] = Er ist erschöpft / aufgebraucht · [[Dat klopt.]] = Das stimmt', ex: [['Ik heb het koud.', 'Mir ist kalt.'], ['Morgen ben ik jarig.', 'Morgen habe ich Geburtstag.'], ['Ik heb zin in koffie.', 'Ich habe Lust auf Kaffee.'], ['Het kan me niet schelen.', 'Das ist mir egal.']] },
      { h: 'Artikel-Fallen', p: 'Das Geschlecht wandert oft: [[de auto]] (das Auto), [[de film]], [[de muziek]] – aber [[het bier]], [[het hotel]], [[het meisje]] (alle -je: het). [[het water]], aber [[de melk]]. Zweifel? Im Plural immer [[de]]: [[de meisjes]].', ex: [['De auto staat voor de deur.', 'Das Auto steht vor der Tür.'], ['Het meisje lacht.', 'Das Mädchen lacht.'], ['Het bier is koud.', 'Das Bier ist kalt.']] },
      { h: 'Dolmetsch-Technik', p: 'Gedolmetscht wird in der **Ich-Form**: Sagt die Person „Ik ben moe“, sagst du „Ich bin müde“ – nicht „Er sagt, er ist müde“. Nachfragen ist Profi-Arbeit: [[Mag ik even iets navragen?]] · [[De tolk vraagt om verduidelijking.]] · [[Kunt u kortere zinnen gebruiken?]] · [[Kunt u dat herhalen, alstublieft?]]', ex: [['Mag ik even iets navragen?', 'Darf ich kurz etwas nachfragen?'], ['De tolk vraagt om verduidelijking.', 'Die Dolmetscherin bittet um Klärung.'], ['Kunt u kortere zinnen gebruiken?', 'Können Sie kürzere Sätze verwenden?']] }
    ],
    vocab: [
      ['doof', 'taub, schwerhörig'], ['dom', 'dumm'], ['raar', 'seltsam'], ['zeldzaam', 'selten, rar'],
      ['bellen', 'anrufen; klingeln'], ['blaffen', 'bellen (Hund)'], ['slim', 'klug'], ['erg', 'schlimm; sehr'],
      ['bekwaam', 'fähig'], ['makkelijk', 'leicht, bequem'], ['het meer', 'der See'], ['de zee', 'das Meer'],
      ['durven', 'sich trauen'], ['mogen', 'dürfen'], ['de winkel', 'der Laden'], ['de hoek', 'die Ecke, der Winkel'],
      ['de mist', 'der Nebel'], ['de tuin', 'der Garten'], ['straks', 'gleich, nachher'], ['het monster', 'die Probe; das Monster'],
      ['zin hebben in', 'Lust haben auf'], ['jarig zijn', 'Geburtstag haben'], ['navragen', 'nachfragen'], ['de verduidelijking', 'die Klärung, Verdeutlichung']
    ],
    pairs: [['het meer', 'de zee'], ['slim', 'erg'], ['doof', 'dom']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[doof]]?', o: ['taub', 'dumm', 'langweilig'], why: 'Dumm heißt dom.' },
      { t: 'mc', q: 'Was bedeutet [[het meer]]?', o: ['der See', 'das Meer', 'mehr'], why: 'Das Meer = de zee.' },
      { t: 'mc', q: 'Was bedeutet [[raar]]?', o: ['seltsam', 'selten', 'roh'] },
      { t: 'mc', q: 'Was bedeutet [[slim]]?', o: ['klug', 'schlimm', 'schlank'] },
      { t: 'mc', q: 'Was bedeutet [[bekwaam]]?', o: ['fähig', 'bequem', 'bekannt'] },
      { t: 'mc', q: '„Ich traue mich nicht.“', o: ['Ik durf niet.', 'Ik mag niet.', 'Ik vertrouw me niet.'], oNl: true, why: 'durven = sich trauen; mogen = dürfen.' },
      { t: 'mc', q: '„Mir ist kalt.“', o: ['Ik heb het koud.', 'Mij is koud.', 'Ik ben koud.'], oNl: true, why: '„Ik ben koud“ heißt: Ich bin ein kalter Mensch.' },
      { t: 'mc', q: '„Das Auto“ auf Niederländisch:', o: ['de auto', 'het auto', 'den auto'], oNl: true },
      { t: 'listen', nl: 'Mag ik even iets navragen?', o: ['Mag ik even iets navragen?', 'Mag ik even iets vragen naar?', 'Mag ik nog even iets vragen?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik ___ je straks.', o: ['bel', 'blaf', 'roep'], de: 'Ich rufe dich gleich an.' },
      { t: 'gap', nl: 'Morgen ben ik ___.', o: ['jarig', 'verjaard', 'geboren'], de: 'Morgen habe ich Geburtstag.' },
      { t: 'gap', nl: 'Ik heb ___ in een kopje thee.', o: ['zin', 'lust', 'wens'], de: 'Ich habe Lust auf eine Tasse Tee.' },
      { t: 'gap', nl: 'De ___ is op de hoek.', o: ['winkel', 'hoek', 'tuin'], de: 'Der Laden ist an der Ecke.' },
      { t: 'order', nl: 'Het kan me niet schelen.', de: 'Das ist mir egal.' },
      { t: 'order', nl: 'Kunt u kortere zinnen gebruiken?', de: 'Können Sie kürzere Sätze verwenden?' },
      { t: 'speak', nl: 'De tolk vraagt om verduidelijking.', de: 'Die Dolmetscherin bittet um Klärung.' },
      { t: 'speak', nl: 'We zwemmen in het meer, niet in de zee.', de: 'Wir schwimmen im See, nicht im Meer.' }
    ],
    quest: {
      title: 'Die Übersetzung voller Fallen', intro: 'Du übersetzt eine deutsche Postkarte ins Niederländische (das Original steht unten). Wähle jeweils das Wort ohne Doppelgänger-Falle.',
      text: [
        'Lieve oma, ik heb het {{koud|kou|kil}}, maar het is hier mooi.',
        'Gisteren hebben we in het {{meer|zee|see}} gezwommen.',
        'Een {{rare|zeldzame|domme}} man in de {{winkel|hoek|laden}} heeft me {{gebeld|geblaft|geroepen}}.',
        'Ik {{durfde|mocht|vertrouwde}} niet te antwoorden.',
        'Hij was helemaal niet {{dom|doof|slim}}, alleen een beetje {{doof|dom|stom}}.',
        'Morgen ben ik {{jarig|geboren|verjaard}}! Liefs, je kleindochter'
      ],
      de: 'Liebe Oma, mir ist kalt, aber hier ist es schön. Gestern sind wir im See geschwommen. Ein seltsamer Mann im Laden hat mich angerufen. Ich habe mich nicht getraut zu antworten. Er war gar nicht dumm, nur etwas taub. Morgen habe ich Geburtstag! Alles Liebe, deine Enkelin'
    },
    summary: [
      '[[doof]] = taub · [[raar]] = seltsam · [[bellen]] = anrufen · [[slim]] = klug · [[bekwaam]] = fähig',
      '[[het meer]] = See, [[de zee]] = Meer · [[durven]] = sich trauen · [[de winkel]] = Laden',
      'Nie wörtlich: [[Ik heb het koud.]] · [[Ik ben jarig.]] · [[Ik heb zin in …]]',
      'Artikel wandern: [[de auto]], [[het meisje]], [[het bier]].',
      'Dolmetschen in Ich-Form; nachfragen: [[Mag ik even iets navragen?]]'
    ]
  },

  {
    id: 'c1-4', level: 'C1', planet: 'Tolkenkamer', title: 'Fachdolmetschen: Polizei, Gericht & Krankenhaus',
    goal: 'Deine Rolle erklären und den Fachwortschatz für Vernehmung, Gerichtssaal und Notaufnahme sicher beherrschen.',
    concepts: [
      { h: 'Deine Rolle erklären', p: 'Zu Beginn jedes Einsatzes: [[Ik ben de tolk.]] · [[Ik vertaal alles wat er gezegd wordt.]] · [[Ik ben neutraal en heb geheimhoudingsplicht.]] (Schweigepflicht) · [[Spreekt u alstublieft rechtstreeks tegen elkaar, niet tegen mij.]] Du bist [[beëdigd tolk]] (vereidigte Dolmetscherin) und tolkst [[consecutief]] (nacheinander) oder [[fluisterend]] (Flüsterdolmetschen).', ex: [['Goedemiddag, ik ben de tolk Duits.', 'Guten Tag, ich bin die Dolmetscherin für Deutsch.'], ['Ik vertaal alles wat er gezegd wordt.', 'Ich übersetze alles, was gesagt wird.'], ['Ik ben neutraal en heb geheimhoudingsplicht.', 'Ich bin neutral und unterliege der Schweigepflicht.'], ['Spreekt u alstublieft rechtstreeks tegen elkaar.', 'Sprechen Sie bitte direkt miteinander.']] },
      { h: 'Polizei: Vernehmung & Anzeige', p: '[[de verdachte]] (Verdächtige/r) · [[het verhoor]] (Vernehmung) · [[aangifte doen]] (Anzeige erstatten) · [[aanhouden]] (festnehmen) · [[het proces-verbaal]] (Protokoll) · [[de advocaat]]. Die Belehrung: [[U bent niet verplicht om te antwoorden.]] · [[U hebt recht op een advocaat.]]', ex: [['Ik wil aangifte doen van diefstal.', 'Ich möchte Anzeige wegen Diebstahls erstatten.'], ['U bent aangehouden.', 'Sie sind festgenommen.'], ['U bent niet verplicht om te antwoorden.', 'Sie sind nicht verpflichtet zu antworten.'], ['U hebt recht op een advocaat.', 'Sie haben das Recht auf einen Anwalt.'], ['Wilt u het proces-verbaal ondertekenen?', 'Möchten Sie das Protokoll unterschreiben?']] },
      { h: 'Gericht: der Gerichtssaal', p: '[[de rechtbank]] (Gericht) · [[de rechter]] (Richter/in) · [[de officier van justitie]] (Staatsanwalt/-anwältin) · [[de getuige]] (Zeuge) · [[de verklaring]] (Aussage) · [[de uitspraak]] (Urteilsverkündung) · [[de vrijspraak]] (Freispruch) · [[in hoger beroep gaan]] (Berufung einlegen) · [[schuldig]] / [[onschuldig]]', ex: [['De getuige legt een verklaring af.', 'Der Zeuge macht eine Aussage.'], ['De officier van justitie eist een boete.', 'Die Staatsanwältin fordert eine Geldstrafe.'], ['De rechter doet over twee weken uitspraak.', 'Die Richterin verkündet in zwei Wochen das Urteil.'], ['De verdachte gaat in hoger beroep.', 'Der Angeklagte legt Berufung ein.']] },
      { h: 'Krankenhaus: Notaufnahme & Behandlung', p: '[[de spoedeisende hulp]] (SEH, Notaufnahme) · [[de verpleegkundige]] (Pflegekraft) · [[bloed prikken]] (Blut abnehmen) · [[de uitslag]] (Befund) · [[de verdoving]] (Betäubung/Narkose) · [[toestemming geven]] (einwilligen). Typische Fragen: [[Waar doet het pijn?]] · [[Sinds wanneer hebt u last?]] · [[Bent u ergens allergisch voor?]] · [[Op een schaal van één tot tien, hoeveel pijn hebt u?]]', ex: [['Waar doet het pijn?', 'Wo tut es weh?'], ['Sinds wanneer hebt u last van uw buik?', 'Seit wann haben Sie Bauchbeschwerden?'], ['Bent u ergens allergisch voor?', 'Sind Sie gegen etwas allergisch?'], ['We gaan even bloed prikken.', 'Wir nehmen kurz Blut ab.'], ['De uitslag komt morgen.', 'Der Befund kommt morgen.']] },
      { h: 'Register wechseln, Fassung bewahren', p: 'Fachsprache bleibt Fachsprache – du vereinfachst nicht eigenmächtig, sondern fragst nach: [[Kunt u dat in eenvoudiger woorden uitleggen?]] Wenn es emotional wird: [[Ik heb even een moment nodig.]] Und nach schweren Einsätzen: [[nabespreking]] (Nachbesprechung) und [[intervisie]] (kollegiale Beratung) sind normal.', ex: [['Kunt u dat in eenvoudiger woorden uitleggen?', 'Können Sie das in einfacheren Worten erklären?'], ['Ik heb even een moment nodig.', 'Ich brauche kurz einen Moment.'], ['Na zo’n zitting is een nabespreking fijn.', 'Nach so einer Sitzung ist eine Nachbesprechung gut.']] }
    ],
    vocab: [
      ['de tolk', 'der/die Dolmetscher/in'], ['beëdigd', 'vereidigt'], ['de geheimhoudingsplicht', 'die Schweigepflicht'], ['rechtstreeks', 'direkt'],
      ['de verdachte', 'der/die Verdächtige, Beschuldigte'], ['het verhoor', 'die Vernehmung'], ['aangifte doen', 'Anzeige erstatten'], ['aanhouden', 'festnehmen'],
      ['het proces-verbaal', 'das Protokoll'], ['de advocaat', 'der Anwalt, die Anwältin'], ['verplicht', 'verpflichtet'], ['de rechtbank', 'das Gericht'],
      ['de rechter', 'der Richter, die Richterin'], ['de officier van justitie', 'der Staatsanwalt'], ['de getuige', 'der Zeuge'], ['de verklaring', 'die Aussage, Erklärung'],
      ['de uitspraak', 'die Urteilsverkündung; Aussprache'], ['de vrijspraak', 'der Freispruch'], ['het hoger beroep', 'die Berufung'], ['de spoedeisende hulp', 'die Notaufnahme'],
      ['de verpleegkundige', 'die Pflegekraft'], ['bloed prikken', 'Blut abnehmen'], ['de uitslag', 'der Befund, das Ergebnis'], ['de verdoving', 'die Betäubung'],
      ['de toestemming', 'die Einwilligung'], ['last hebben van', 'Beschwerden haben mit'], ['de zitting', 'die Sitzung, Verhandlung'], ['de nabespreking', 'die Nachbesprechung']
    ],
    pairs: [['de rechter', 'de rechtbank'], ['de uitslag', 'de uitspraak'], ['verdachte', 'verdoving']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[aangifte doen]]?', o: ['Anzeige erstatten', 'Steuererklärung machen', 'angeben, prahlen'] },
      { t: 'mc', q: 'Was bedeutet [[aanhouden]] bei der Polizei?', o: ['festnehmen', 'anhalten und weiterfahren lassen', 'aushalten'] },
      { t: 'mc', q: 'Wer ist [[de officier van justitie]]?', o: ['der Staatsanwalt / die Staatsanwältin', 'der Polizeioffizier', 'der Justizminister'] },
      { t: 'mc', q: 'Was bedeutet [[de uitslag]] im Krankenhaus?', o: ['der Befund', 'der Ausschlag (Haut)', 'die Entlassung'], why: 'Kann auch „Ausschlag“ heißen – im Labor ist es aber das Ergebnis.' },
      { t: 'mc', q: 'Was ist [[de spoedeisende hulp]]?', o: ['die Notaufnahme', 'die erste Hilfe zu Hause', 'der Rettungshubschrauber'] },
      { t: 'mc', q: 'Was bedeutet [[de geheimhoudingsplicht]]?', o: ['die Schweigepflicht', 'die Geheimpolizei', 'die Aufbewahrungspflicht'] },
      { t: 'listen', nl: 'U bent niet verplicht om te antwoorden.', o: ['U bent niet verplicht om te antwoorden.', 'U hoeft niet te wachten op het antwoord.', 'U bent verplicht om te antwoorden.'], q: 'Was hörst du?' },
      { t: 'listen', nl: 'Op een schaal van één tot tien, hoeveel pijn hebt u?', o: ['Op een schaal van één tot tien, hoeveel pijn hebt u?', 'Hoeveel tijd hebt u op een schaal van één tot tien?', 'Hebt u tien keer pijn gehad?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'U hebt recht ___ een advocaat.', o: ['op', 'aan', 'voor'], de: 'Sie haben das Recht auf einen Anwalt.' },
      { t: 'gap', nl: 'De getuige legt een ___ af.', o: ['verklaring', 'uitspraak', 'verhoor'], de: 'Der Zeuge macht eine Aussage.' },
      { t: 'gap', nl: 'De verdachte gaat in hoger ___.', o: ['beroep', 'beroepen', 'roep'], de: 'Der Angeklagte legt Berufung ein.' },
      { t: 'gap', nl: 'Sinds wanneer hebt u ___ van uw buik?', o: ['last', 'pijn aan', 'lastig'], de: 'Seit wann haben Sie Bauchbeschwerden?' },
      { t: 'gap', nl: 'Bent u ergens allergisch ___?', o: ['voor', 'tegen', 'op'], de: 'Sind Sie gegen etwas allergisch?' },
      { t: 'gap', nl: 'Ik vertaal alles wat er ___ wordt.', o: ['gezegd', 'zeggen', 'zegt'], de: 'Ich übersetze alles, was gesagt wird.' },
      { t: 'order', nl: 'Ik ben neutraal en heb geheimhoudingsplicht.', de: 'Ich bin neutral und unterliege der Schweigepflicht.' },
      { t: 'order', nl: 'De rechter doet over twee weken uitspraak.', de: 'Die Richterin verkündet in zwei Wochen das Urteil.' },
      { t: 'order', nl: 'Kunt u dat in eenvoudiger woorden uitleggen?', de: 'Können Sie das in einfacheren Worten erklären?' },
      { t: 'speak', nl: 'Goedemiddag, ik ben de tolk Duits.', de: 'Guten Tag, ich bin die Dolmetscherin für Deutsch.' },
      { t: 'speak', nl: 'Spreekt u alstublieft rechtstreeks tegen elkaar.', de: 'Sprechen Sie bitte direkt miteinander.' },
      { t: 'speak', nl: 'Waar doet het pijn?', de: 'Wo tut es weh?' }
    ],
    quest: {
      title: 'Nachtdienst op de spoedeisende hulp', intro: 'Ein deutscher Tourist mit Bauchschmerzen, eine niederländische Ärztin – und du dazwischen. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Ik: Goedenavond, ik ben de {{tolk|vertaling|tolken}} Duits. Ik vertaal alles wat er gezegd wordt.',
        'Arts: Fijn. Spreekt u gerust {{rechtstreeks|recht|richting}} tegen de patiënt, dan tolkt u in de ik-vorm.',
        'Arts: Waar {{doet|maakt|heeft}} het pijn, meneer?',
        'Ik (tolkt): Hier rechtsonder. Ik heb er sinds vanmiddag {{last|pijn|lastig}} van.',
        'Arts: Bent u ergens allergisch {{voor|tegen|op}}?',
        'Ik (tolkt): Alleen voor penicilline. Wat gaat u nu {{doen|gedaan|doet}}?',
        'Arts: We gaan eerst bloed {{prikken|steken|nemen}}. De uitslag komt binnen een uur.',
        'Arts: Misschien moeten we opereren. Daarvoor hebben we uw {{toestemming|toestand|stemming}} nodig.',
        'Ik: Mag ik even iets {{navragen|nagevraagd|vragen na}}? Bedoelt u een operatie onder volledige verdoving?'
      ],
      de: 'Ich: Guten Abend, ich bin die Dolmetscherin für Deutsch. Ich übersetze alles, was gesagt wird. – Ärztin: Gut. Sprechen Sie ruhig direkt mit dem Patienten, dann dolmetschen Sie in der Ich-Form. – Ärztin: Wo tut es weh? – Ich (dolmetscht): Hier rechts unten. Ich habe seit heute Nachmittag Beschwerden. – Ärztin: Sind Sie gegen etwas allergisch? – Ich (dolmetscht): Nur gegen Penicillin. Was machen Sie jetzt? – Ärztin: Wir nehmen zuerst Blut ab. Der Befund kommt innerhalb einer Stunde. – Ärztin: Vielleicht müssen wir operieren. Dafür brauchen wir Ihre Einwilligung. – Ich: Darf ich kurz nachfragen? Meinen Sie eine Operation unter Vollnarkose?'
    },
    summary: [
      'Rolle: [[Ik ben de tolk.]] · [[Ik vertaal alles.]] · [[geheimhoudingsplicht]] · Ich-Form.',
      'Polizei: [[aangifte doen]], [[aanhouden]], [[het verhoor]], [[U hebt recht op een advocaat.]]',
      'Gericht: [[de rechter]], [[de officier van justitie]], [[de getuige]], [[de uitspraak]], [[hoger beroep]].',
      'Krankenhaus: [[de spoedeisende hulp]], [[Waar doet het pijn?]], [[bloed prikken]], [[de uitslag]].',
      'Nachfragen statt raten: [[Kunt u dat in eenvoudiger woorden uitleggen?]]'
    ]
  },

  {
    id: 'c1-5', level: 'C1', planet: 'Pen & Penseel', title: 'Literarisch schreiben: Bildsprache, Stil & Gedichtformen',
    goal: 'Wie eine Schriftstellerin auf Niederländisch denken: Metaphern, Perspektive, Rhythmus – und der Alltag mit Verlag und Lektorat.',
    concepts: [
      { h: 'Bildsprache: Vergleich & Metapher', p: '[[de beeldspraak]] (Bildsprache), [[de vergelijking]] (Vergleich, mit [[als]] oder [[zo … als]]), [[de metafoor]]. Feste Vergleiche: [[zo stil als een muis]], [[zo oud als de weg naar Rome]] (uralt), [[zo trots als een pauw]].', ex: [['Ze was zo stil als een muis.', 'Sie war still wie eine Maus.'], ['Zijn stem was fluweel.', 'Seine Stimme war Samt.'], ['De stad sliep onder een deken van sneeuw.', 'Die Stadt schlief unter einer Decke aus Schnee.']] },
      { h: 'Erzählperspektive & Zeit', p: '[[de ik-verteller]] (Ich-Erzähler) · [[de alwetende verteller]] (allwissender Erzähler) · [[vanuit het perspectief van]] (aus der Sicht von) · Niederländische Romane erzählen oft im [[verleden tijd]] (Imperfekt) – das Präsens ([[tegenwoordige tijd]]) wirkt unmittelbarer.', ex: [['Het verhaal wordt verteld door een ik-verteller.', 'Die Geschichte wird von einer Ich-Erzählerin erzählt.'], ['Ik schrijf vanuit het perspectief van de kat.', 'Ich schreibe aus der Sicht der Katze.'], ['Ze opende de deur. Niemand.', 'Sie öffnete die Tür. Niemand.']] },
      { h: 'Stilmittel', p: '[[de herhaling]] (Wiederholung) · [[de alliteratie]] ([[stille straten]], [[wind en water]]) · [[het ritme]] · [[korte zinnen voor spanning]]. Die Werkstatt-Regel: [[Laten zien, niet vertellen.]] = Show, don’t tell.', ex: [['Laten zien, niet vertellen.', 'Zeigen, nicht erzählen.'], ['Wind en water, wolken en wachten.', 'Wind und Wasser, Wolken und Warten.'], ['Korte zinnen maken het spannend.', 'Kurze Sätze machen es spannend.']] },
      { h: 'Gedichtformen', p: '[[het gedicht]] · [[de dichter]] / [[de dichteres]] · [[de strofe]] (Strophe) · [[de versregel]] (Verszeile) · [[het rijm]] (Reim) · [[het sonnet]] · [[het haiku]] (5-7-5 Silben). Niederländische Haikus zählen die Silben genau wie im Japanischen.', ex: [['Een sonnet heeft veertien versregels.', 'Ein Sonett hat vierzehn Verszeilen.'], ['Dit gedicht heeft drie strofen.', 'Dieses Gedicht hat drei Strophen.'], ['Het rijm valt op het einde van de regel.', 'Der Reim fällt auf das Zeilenende.']] },
      { h: 'Der Schreib-Alltag', p: '[[het manuscript]] · [[de uitgeverij]] (Verlag) · [[de redacteur]] (Lektor/in) · [[de drukproef]] (Druckfahne) · [[herschrijven]] · [[de schrijversblokkade]] (Schreibblockade) · [[Ik zit vast in hoofdstuk drie.]] · [[Het boek verschijnt in het voorjaar.]]', ex: [['Mijn redacteur wil dat ik het einde herschrijf.', 'Meine Lektorin möchte, dass ich das Ende umschreibe.'], ['Ik zit vast in hoofdstuk drie.', 'Ich hänge in Kapitel drei fest.'], ['Het boek verschijnt in het voorjaar.', 'Das Buch erscheint im Frühjahr.']] }
    ],
    vocab: [
      ['de beeldspraak', 'die Bildsprache'], ['de vergelijking', 'der Vergleich'], ['de metafoor', 'die Metapher'], ['het fluweel', 'der Samt'],
      ['de verteller', 'der Erzähler'], ['alwetend', 'allwissend'], ['het perspectief', 'die Perspektive'], ['de herhaling', 'die Wiederholung'],
      ['het ritme', 'der Rhythmus'], ['de spanning', 'die Spannung'], ['de dichter', 'der Dichter'], ['de dichteres', 'die Dichterin'],
      ['de strofe', 'die Strophe'], ['de versregel', 'die Verszeile'], ['het rijm', 'der Reim'], ['het haiku', 'das Haiku'],
      ['het manuscript', 'das Manuskript'], ['de uitgeverij', 'der Verlag'], ['de redacteur', 'der Lektor, die Lektorin'], ['de drukproef', 'die Druckfahne'],
      ['herschrijven', 'umschreiben, überarbeiten'], ['de schrijversblokkade', 'die Schreibblockade'], ['het hoofdstuk', 'das Kapitel'], ['verschijnen', 'erscheinen']
    ],
    pairs: [['het rijm', 'het ritme'], ['dichter', 'dichtbij'], ['strofe', 'straf']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[zo oud als de weg naar Rome]]?', o: ['uralt', 'sehr weit weg', 'sehr katholisch'] },
      { t: 'mc', q: 'Was bedeutet [[Laten zien, niet vertellen.]]?', o: ['Show, don’t tell – zeigen, nicht erzählen.', 'Lass dich sehen, sag nichts.', 'Lies es vor, aber erzähl es nicht weiter.'] },
      { t: 'mc', q: 'Wer ist [[de redacteur]] bei einem Verlag?', o: ['der Lektor / die Lektorin', 'der Redner', 'der Drucker'] },
      { t: 'mc', q: 'Was ist [[de alwetende verteller]]?', o: ['der allwissende Erzähler', 'der Ich-Erzähler', 'der unzuverlässige Erzähler'] },
      { t: 'mc', q: 'Wie viele Silben hat ein Haiku?', o: ['5 – 7 – 5', '4 – 6 – 4', '7 – 7 – 7'] },
      { t: 'listen', nl: 'De stad sliep onder een deken van sneeuw.', o: ['De stad sliep onder een deken van sneeuw.', 'De stad liep onder een deken van sneeuw.', 'De straat sliep onder de sneeuw.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ze was zo stil ___ een muis.', o: ['als', 'dan', 'wie'], de: 'Sie war still wie eine Maus.' },
      { t: 'gap', nl: 'Ik schrijf vanuit het ___ van de kat.', o: ['perspectief', 'gezicht', 'uitzicht'], de: 'Ich schreibe aus der Sicht der Katze.' },
      { t: 'gap', nl: 'Een sonnet heeft veertien ___.', o: ['versregels', 'strofen', 'hoofdstukken'], de: 'Ein Sonett hat vierzehn Verszeilen.' },
      { t: 'gap', nl: 'Ik zit ___ in hoofdstuk drie.', o: ['vast', 'stil', 'vol'], de: 'Ich hänge in Kapitel drei fest.' },
      { t: 'gap', nl: 'Het boek ___ in het voorjaar.', o: ['verschijnt', 'verschijnen', 'verschenen'], de: 'Das Buch erscheint im Frühjahr.' },
      { t: 'order', nl: 'Mijn redacteur wil dat ik het einde herschrijf.', de: 'Meine Lektorin möchte, dass ich das Ende umschreibe.' },
      { t: 'order', nl: 'Korte zinnen maken het spannend.', de: 'Kurze Sätze machen es spannend.' },
      { t: 'order', nl: 'Het verhaal wordt verteld door een ik-verteller.', de: 'Die Geschichte wird von einer Ich-Erzählerin erzählt.' },
      { t: 'speak', nl: 'Zijn stem was fluweel.', de: 'Seine Stimme war Samt.' },
      { t: 'speak', nl: 'Wind en water, wolken en wachten.', de: 'Wind und Wasser, Wolken und Warten.' },
      { t: 'speak', nl: 'Ik werk aan het manuscript van mijn nieuwe roman.', de: 'Ich arbeite am Manuskript meines neuen Romans.' }
    ],
    quest: {
      title: 'Hoofdstuk één: De kat en de draak', intro: 'Du überarbeitest den Anfang deines Romans. Wähle in jeder Lücke das Wort, das sprachlich und stilistisch passt.',
      text: [
        'De nacht viel als een zwarte {{deken|dekens|dek}} over de stad.',
        'De kat zat zo stil {{als|dan|wie}} een schaduw op het dak.',
        'Ze wachtte. Ze luisterde. Ze {{wist|weet|geweten}} het: de draak kwam terug.',
        'Zijn adem was {{vuur|vuren|gevuurd}}, zijn ogen twee gloeiende kolen.',
        'Maar de kat was niet bang. Ze was {{zo oud als|zo oud dan|ouder als}} de weg naar Rome – en slimmer dan elke draak.',
        'Mijn redacteur schrijft in de kantlijn: „Mooi ritme! Laten {{zien|kijken|tonen}}, niet vertellen – dat lukt hier.“',
        'Ik antwoord: „Dank je! Hoofdstuk twee {{herschrijf|schrijf her|herschrijft}} ik morgen.“'
      ],
      de: 'Die Nacht fiel wie eine schwarze Decke über die Stadt. Die Katze saß so still wie ein Schatten auf dem Dach. Sie wartete. Sie lauschte. Sie wusste es: Der Drache kam zurück. Sein Atem war Feuer, seine Augen zwei glühende Kohlen. Aber die Katze hatte keine Angst. Sie war uralt – und klüger als jeder Drache. Meine Lektorin schreibt an den Rand: „Schöner Rhythmus! Zeigen, nicht erzählen – das gelingt hier.“ Ich antworte: „Danke! Kapitel zwei überarbeite ich morgen.“'
    },
    summary: [
      'Bildsprache: [[zo stil als een muis]], [[zo oud als de weg naar Rome]], Metaphern.',
      'Perspektive: [[de ik-verteller]], [[de alwetende verteller]], [[vanuit het perspectief van]].',
      'Stil: [[Laten zien, niet vertellen.]] · Alliteration, Rhythmus, kurze Sätze.',
      'Gedicht: [[de strofe]], [[de versregel]], [[het rijm]], [[het haiku]].',
      'Werkstatt: [[de uitgeverij]], [[de redacteur]], [[herschrijven]], [[Ik zit vast.]]'
    ]
  },

  {
    id: 'c1-6', level: 'C1', planet: 'Debat', title: 'Debattieren & präsentieren',
    goal: 'Überzeugend argumentieren, höflich unterbrechen, Einwände parieren und souverän vortragen.',
    concepts: [
      { h: 'Argumente aufbauen', p: '[[Mijn stelling is dat …]] (Meine These ist …) · [[Ten eerste … ten tweede … tot slot …]] · [[Dat blijkt uit …]] (Das zeigt sich an …) · [[Een goed voorbeeld daarvan is …]] · [[Kortom, …]]', ex: [['Mijn stelling is dat kunst iedereen raakt.', 'Meine These ist, dass Kunst alle berührt.'], ['Ten eerste is het goedkoper, ten tweede is het beter voor het klimaat.', 'Erstens ist es günstiger, zweitens ist es besser fürs Klima.'], ['Dat blijkt uit veel onderzoek.', 'Das zeigt sich in vielen Studien.']] },
      { h: 'Höflich unterbrechen – und sich nicht unterbrechen lassen', p: '[[Mag ik daar even op reageren?]] · [[Sorry dat ik je onderbreek, maar …]] · Wenn man dir ins Wort fällt: [[Laat me even uitpraten.]] (Lass mich bitte ausreden) · [[Ik was nog niet klaar.]]', ex: [['Mag ik daar even op reageren?', 'Darf ich kurz darauf reagieren?'], ['Sorry dat ik je onderbreek, maar dat klopt niet.', 'Entschuldige, dass ich dich unterbreche, aber das stimmt nicht.'], ['Laat me even uitpraten.', 'Lass mich bitte ausreden.']] },
      { h: 'Einwände parieren', p: '[[Dat is een terecht punt, maar …]] (berechtigter Punkt) · [[Daar ben ik het gedeeltelijk mee eens.]] · [[Je gooit nu alles op één hoop.]] (Du scherst alles über einen Kamm) · [[Dat is wel erg kort door de bocht.]] (Das ist sehr vereinfacht) · [[Daar zit iets in.]] (Da ist was dran)', ex: [['Dat is een terecht punt, maar het is niet het hele verhaal.', 'Das ist ein berechtigter Punkt, aber nicht die ganze Geschichte.'], ['Dat is wel erg kort door de bocht.', 'Das ist ziemlich vereinfacht.'], ['Daar zit iets in.', 'Da ist was dran.']] },
      { h: 'Präsentieren', p: 'Einstieg: [[Graag neem ik u mee in …]] (Gern nehme ich Sie mit in …) · Folien: [[Zoals u op deze dia ziet, …]] · Überleitung: [[Dan kom ik nu bij …]] · Schluss: [[Samenvattend kan ik zeggen dat …]] · [[Zijn er nog vragen?]]', ex: [['Graag neem ik u mee in mijn nieuwe project.', 'Gern nehme ich Sie mit in mein neues Projekt.'], ['Zoals u op deze dia ziet, groeit het aantal lezers.', 'Wie Sie auf dieser Folie sehen, wächst die Zahl der Leser.'], ['Samenvattend kan ik zeggen dat het werkt.', 'Zusammenfassend kann ich sagen, dass es funktioniert.']] },
      { h: 'Zeit gewinnen bei schweren Fragen', p: '[[Goede vraag.]] · [[Daar moet ik even over nadenken.]] · [[Daar kom ik zo op terug.]] (Darauf komme ich gleich zurück) · [[Als ik uw vraag goed begrijp, …]] · [[Dat weet ik niet zeker, maar ik zoek het voor u uit.]]', ex: [['Daar moet ik even over nadenken.', 'Darüber muss ich kurz nachdenken.'], ['Daar kom ik zo op terug.', 'Darauf komme ich gleich zurück.'], ['Dat weet ik niet zeker, maar ik zoek het voor u uit.', 'Das weiß ich nicht sicher, aber ich finde es für Sie heraus.']] }
    ],
    vocab: [
      ['de stelling', 'die These'], ['het argument', 'das Argument'], ['blijken uit', 'sich zeigen an'], ['kortom', 'kurz gesagt'],
      ['reageren op', 'reagieren auf'], ['onderbreken', 'unterbrechen'], ['uitpraten', 'ausreden'], ['terecht', 'berechtigt, zu Recht'],
      ['gedeeltelijk', 'teilweise'], ['de hoop', 'der Haufen; die Hoffnung'], ['kort door de bocht', 'zu stark vereinfacht'], ['het tegenargument', 'das Gegenargument'],
      ['de dia', 'die Folie'], ['de presentatie', 'die Präsentation'], ['samenvattend', 'zusammenfassend'], ['nadenken over', 'nachdenken über'],
      ['terugkomen op', 'zurückkommen auf'], ['uitzoeken', 'herausfinden'], ['overtuigend', 'überzeugend'], ['het publiek', 'das Publikum'],
      ['de subsidie', 'die Förderung, Subvention'], ['het onderzoek', 'die Forschung, Studie'], ['het standpunt', 'der Standpunkt'], ['benadrukken', 'betonen']
    ],
    pairs: [['de stelling', 'de stilte'], ['terecht', 'te recht'], ['de hoop', 'hopen']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[kort door de bocht]]?', o: ['zu stark vereinfacht', 'eine Abkürzung nehmen', 'kurz und bündig (positiv)'] },
      { t: 'mc', q: 'Was bedeutet [[alles op één hoop gooien]]?', o: ['alles über einen Kamm scheren', 'alles wegwerfen', 'all seine Hoffnung auf eins setzen'] },
      { t: 'mc', q: '„Lass mich bitte ausreden.“', o: ['Laat me even uitpraten.', 'Laat me even uitspreken af.', 'Laat me even praten uit.'], oNl: true },
      { t: 'mc', q: 'Was bedeutet [[Daar zit iets in.]]?', o: ['Da ist was dran.', 'Da steckt etwas fest.', 'Darin sitzt jemand.'] },
      { t: 'mc', q: 'Was bedeutet [[de dia]] bei einem Vortrag?', o: ['die Folie', 'das Diagramm', 'der Dialog'] },
      { t: 'listen', nl: 'Dat is een terecht punt, maar het is niet het hele verhaal.', o: ['Dat is een terecht punt, maar het is niet het hele verhaal.', 'Dat is een recht punt, maar het is een heel verhaal.', 'Dat is terecht, het hele verhaal klopt.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Mag ik daar even ___ reageren?', o: ['op', 'aan', 'over'], de: 'Darf ich kurz darauf reagieren?' },
      { t: 'gap', nl: 'Daar ben ik het ___ mee eens.', o: ['gedeeltelijk', 'deel', 'gedeeld'], de: 'Damit bin ich teilweise einverstanden.' },
      { t: 'gap', nl: 'Daar kom ik zo op ___.', o: ['terug', 'weer', 'om'], de: 'Darauf komme ich gleich zurück.' },
      { t: 'gap', nl: 'Graag neem ik u ___ in mijn project.', o: ['mee', 'met', 'aan'], de: 'Gern nehme ich Sie mit in mein Projekt.' },
      { t: 'gap', nl: 'Dat ___ uit veel onderzoek.', o: ['blijkt', 'blijft', 'blinkt'], de: 'Das zeigt sich in vielen Studien.' },
      { t: 'order', nl: 'Mijn stelling is dat kunst iedereen raakt.', de: 'Meine These ist, dass Kunst alle berührt.' },
      { t: 'order', nl: 'Sorry dat ik je onderbreek, maar dat klopt niet.', de: 'Entschuldige, dass ich dich unterbreche, aber das stimmt nicht.' },
      { t: 'order', nl: 'Samenvattend kan ik zeggen dat het werkt.', de: 'Zusammenfassend kann ich sagen, dass es funktioniert.' },
      { t: 'speak', nl: 'Daar moet ik even over nadenken.', de: 'Darüber muss ich kurz nachdenken.' },
      { t: 'speak', nl: 'Dat is wel erg kort door de bocht.', de: 'Das ist ziemlich vereinfacht.' },
      { t: 'speak', nl: 'Zijn er nog vragen?', de: 'Gibt es noch Fragen?' }
    ],
    quest: {
      title: 'Debat: Moet kunst gesubsidieerd worden?', intro: 'Beim Neujahrsempfang entspinnt sich eine Debatte. Der Onkel findet Kunstförderung überflüssig – du hältst dagegen. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Oom: Kunst is leuk, maar waarom moet de {{belastingbetaler|belasting|betaler}} dat betalen?',
        'Ik: Mag ik daar even {{op|aan|van}} reageren? Mijn stelling is dat kunst een samenleving sterker maakt.',
        'Oom: Ach, dat is wel erg kort door de {{bocht|bocht in|boog}}.',
        'Ik: Laat me even {{uitpraten|uitpraat|uitgepraat}}. Ten eerste trekt cultuur toeristen, ten {{tweede|twee|tweeds}} brengt het mensen samen.',
        'Oom: Dat is een {{terecht|terechte|rechts}} punt, maar niet alle kunst is goed.',
        'Ik: Daar ben ik het gedeeltelijk mee {{eens|een|eenmaal}}. Maar je gooit nu alles op één {{hoop|hopen|hoopje}}.',
        'Tante: Daar zit iets in! Kortom: zonder subsidie geen musea, geen theaters …',
        'Ik: Precies. Samenvattend kan ik zeggen: kunst is geen luxe, maar een {{noodzaak|nodig|noodzakelijk}}.'
      ],
      de: 'Onkel: Kunst ist nett, aber warum soll der Steuerzahler das bezahlen? – Ich: Darf ich kurz darauf reagieren? Meine These ist, dass Kunst eine Gesellschaft stärker macht. – Onkel: Ach, das ist ziemlich vereinfacht. – Ich: Lass mich bitte ausreden. Erstens zieht Kultur Touristen an, zweitens bringt sie Menschen zusammen. – Onkel: Das ist ein berechtigter Punkt, aber nicht alle Kunst ist gut. – Ich: Damit bin ich teilweise einverstanden. Aber du scherst jetzt alles über einen Kamm. – Tante: Da ist was dran! Kurz gesagt: ohne Förderung keine Museen, keine Theater … – Ich: Genau. Zusammenfassend kann ich sagen: Kunst ist kein Luxus, sondern eine Notwendigkeit.'
    },
    summary: [
      'Aufbau: [[Mijn stelling is dat …]] · [[Ten eerste … ten tweede … tot slot]] · [[Kortom]]',
      'Unterbrechen: [[Mag ik daar even op reageren?]] · [[Laat me even uitpraten.]]',
      'Einwände: [[Dat is een terecht punt, maar …]] · [[kort door de bocht]] · [[alles op één hoop gooien]]',
      'Vortrag: [[Graag neem ik u mee in …]] · [[Zoals u op deze dia ziet …]] · [[Samenvattend …]]',
      'Zeit gewinnen: [[Daar moet ik even over nadenken.]] · [[Daar kom ik zo op terug.]]'
    ]
  }
];

// Extra-Planeten: freiwillig, immer sofort offen
export const extraB1 = [
  {
    id: 'b1-6', level: 'B1', planet: 'Plantaardig', extra: true, title: 'Vegan im Alltag: Einkaufen, Restaurant & Weihnachtsessen',
    goal: 'Extra-Planet (freiwillig, sofort offen): Sagen, dass du vegan isst, Zutaten erfragen, Etiketten lesen und am Familientisch entspannt bleiben.',
    concepts: [
      { h: 'Ich bin vegan', p: '[[Ik ben veganist.]] oder [[Ik eet veganistisch.]] (umgangssprachlich auch [[vegan]]). Was das heißt: [[Ik eet geen dierlijke producten: geen vlees, vis, zuivel, eieren of honing.]] [[zuivel]] = Milchprodukte, [[plantaardig]] = pflanzlich.', ex: [['Ik ben veganist.', 'Ich bin Veganerin.'], ['Ik eet geen dierlijke producten.', 'Ich esse keine tierischen Produkte.'], ['Ik eet alles wat plantaardig is.', 'Ich esse alles, was pflanzlich ist.'], ['Ook geen zuivel en geen eieren.', 'Auch keine Milchprodukte und keine Eier.']] },
      { h: 'Im Restaurant nachfragen', p: '[[Is dit gerecht veganistisch?]] · [[Zit er melk, ei of boter in?]] · [[Kan de chef dit veganistisch maken?]] · [[Zonder kaas, alstublieft.]] · [[Hebben jullie een plantaardig alternatief?]] · [[Is de soep op basis van groentebouillon?]]', ex: [['Zit er boter in de saus?', 'Ist Butter in der Soße?'], ['Kan de chef dit veganistisch maken?', 'Kann der Koch das vegan zubereiten?'], ['Zonder kaas, alstublieft.', 'Ohne Käse, bitte.'], ['Hebben jullie havermelk voor de koffie?', 'Habt ihr Hafermilch für den Kaffee?']] },
      { h: 'Etiketten lesen', p: '[[de ingrediënten]] · [[bevat]] (enthält) · [[kan sporen bevatten van melk]] (kann Spuren von Milch enthalten) · Versteckte Tierprodukte: [[gelatine]], [[wei]] (Molke), [[lactose]], [[eiwit]] (auch: Eiklar!), [[karmijn]] (E120). Gut zu sehen: [[100% plantaardig]].', ex: [['Bevat: melk en ei.', 'Enthält: Milch und Ei.'], ['Kan sporen van melk bevatten.', 'Kann Spuren von Milch enthalten.'], ['Er zit gelatine in de snoepjes.', 'In den Süßigkeiten ist Gelatine.']] },
      { h: 'Im Supermarkt', p: '[[havermelk]], [[sojamelk]], [[tofu]], [[tempé]], [[peulvruchten]] (Hülsenfrüchte): [[linzen]], [[kikkererwten]] (Kichererbsen), [[bonen]]; [[noten]], [[volkoren]] (Vollkorn), [[groente en fruit]]. In jedem Supermarkt gibt es ein [[vleesvervanger]]-Regal (Fleischersatz).', ex: [['Waar vind ik de vleesvervangers?', 'Wo finde ich den Fleischersatz?'], ['Ik koop linzen, kikkererwten en tofu.', 'Ich kaufe Linsen, Kichererbsen und Tofu.'], ['Hebben jullie ook plantaardige yoghurt?', 'Habt ihr auch pflanzlichen Joghurt?']] },
      { h: 'Am Familientisch: gourmetten!', p: 'An Weihnachten wird in den Niederlanden oft [[gegourmet]] (Raclette-artig am Tisch braten). Entspannt bleiben: [[Maak je geen zorgen, ik neem zelf iets mee.]] · [[Ik eet graag de groenten en de aardappels.]] · [[Vind je het goed als ik een vegan toetje maak?]] · [[Het is lief dat je aan me denkt!]]', ex: [['Maak je geen zorgen, ik neem zelf iets mee.', 'Mach dir keine Sorgen, ich bringe selbst etwas mit.'], ['Bij het gourmetten neem ik groenten en tofu.', 'Beim Gourmetten nehme ich Gemüse und Tofu.'], ['Vind je het goed als ik een vegan toetje maak?', 'Ist es okay, wenn ich ein veganes Dessert mache?'], ['Het is lief dat je aan me denkt!', 'Es ist lieb, dass du an mich denkst!']] }
    ],
    vocab: [
      ['de veganist', 'der Veganer, die Veganerin'], ['veganistisch', 'vegan'], ['plantaardig', 'pflanzlich'], ['dierlijk', 'tierisch'],
      ['het vlees', 'das Fleisch'], ['de vis', 'der Fisch'], ['de zuivel', 'die Milchprodukte'], ['het ei', 'das Ei'],
      ['de honing', 'der Honig'], ['de boter', 'die Butter'], ['de kaas', 'der Käse'], ['het gerecht', 'das Gericht (Essen)'],
      ['de ingrediënten', 'die Zutaten'], ['bevatten', 'enthalten'], ['de sporen', 'die Spuren'], ['de wei', 'die Molke'],
      ['de havermelk', 'die Hafermilch'], ['de peulvruchten', 'die Hülsenfrüchte'], ['de linzen', 'die Linsen'], ['de kikkererwten', 'die Kichererbsen'],
      ['de bonen', 'die Bohnen'], ['de noten', 'die Nüsse'], ['de vleesvervanger', 'der Fleischersatz'], ['gourmetten', 'gourmetten (am Tisch braten)'],
      ['het toetje', 'der Nachtisch'], ['het alternatief', 'die Alternative']
    ],
    pairs: [['vlees', 'vis'], ['boter', 'beter'], ['kaas', 'kas']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[zuivel]]?', o: ['Milchprodukte', 'Zucker', 'Süßigkeiten'] },
      { t: 'mc', q: 'Was bedeutet [[plantaardig]]?', o: ['pflanzlich', 'planmäßig', 'angepflanzt'] },
      { t: 'mc', q: 'Was bedeutet [[peulvruchten]]?', o: ['Hülsenfrüchte', 'Pflaumen', 'Trockenobst'] },
      { t: 'mc', q: 'Was steht auf dem Etikett: [[Kan sporen van melk bevatten.]]?', o: ['Kann Spuren von Milch enthalten.', 'Enthält viel Milch.', 'Milch muss gekühlt werden.'] },
      { t: 'mc', q: '„Ist Butter in der Soße?“', o: ['Zit er boter in de saus?', 'Is er boter op de saus?', 'Zit de boter in saus?'], oNl: true, why: 'Er zit … in = es ist … drin.' },
      { t: 'mc', q: 'Was ist [[wei]] auf einer Zutatenliste?', o: ['Molke', 'Weizen', 'Wein'] },
      { t: 'listen', nl: 'Kan de chef dit veganistisch maken?', o: ['Kan de chef dit veganistisch maken?', 'Kan de chef dit even warm maken?', 'Kan ik de chef even spreken?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik eet geen ___ producten.', o: ['dierlijke', 'dierlijk', 'dieren'], de: 'Ich esse keine tierischen Produkte.' },
      { t: 'gap', nl: '___ kaas, alstublieft.', o: ['Zonder', 'Zondag', 'Behalve'], de: 'Ohne Käse, bitte.' },
      { t: 'gap', nl: 'Hebben jullie een plantaardig ___?', o: ['alternatief', 'alternatieve', 'anders'], de: 'Habt ihr eine pflanzliche Alternative?' },
      { t: 'gap', nl: 'Maak je geen ___, ik neem zelf iets mee.', o: ['zorgen', 'zorg', 'probleem'], de: 'Mach dir keine Sorgen, ich bringe selbst etwas mit.' },
      { t: 'gap', nl: 'Waar vind ik de ___?', o: ['vleesvervangers', 'vleesvervanging', 'vlees'], de: 'Wo finde ich den Fleischersatz?' },
      { t: 'order', nl: 'Ik koop linzen, kikkererwten en tofu.', de: 'Ich kaufe Linsen, Kichererbsen und Tofu.' },
      { t: 'order', nl: 'Bij het gourmetten neem ik groenten en tofu.', de: 'Beim Gourmetten nehme ich Gemüse und Tofu.' },
      { t: 'order', nl: 'Is de soep op basis van groentebouillon?', de: 'Ist die Suppe auf Gemüsebrühe-Basis?' },
      { t: 'speak', nl: 'Ik ben veganist.', de: 'Ich bin Veganerin.' },
      { t: 'speak', nl: 'Hebben jullie havermelk voor de koffie?', de: 'Habt ihr Hafermilch für den Kaffee?' },
      { t: 'speak', nl: 'Het is lief dat je aan me denkt!', de: 'Es ist lieb, dass du an mich denkst!' }
    ],
    quest: {
      title: 'Gourmetten met schoonmama', intro: 'Die Mutter deines Freundes plant das Weihnachts-Gourmetten und ruft dich vorher an. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Moeder: We gaan met kerst gourmetten! Wat eet jij eigenlijk {{niet|geen|nee}}?',
        'Ik: Ik ben veganist, dus ik eet geen {{dierlijke|dierlijk|dieren}} producten.',
        'Moeder: Dus ook geen kaas? En geen {{eieren|eis|eien}}?',
        'Ik: Nee, ook geen {{zuivel|zuivels|zuiver}} en geen eieren. Maar maak je geen zorgen!',
        'Moeder: Ik wil wel iets lekkers voor je hebben. Wat {{kan|kun|kunnen}} ik kopen?',
        'Ik: Tofu, champignons, paprika … In elke supermarkt zijn ook {{vleesvervangers|vleesvervanging|vlees}}.',
        'Moeder: Prima! En de kroketten? Zit er melk {{in|op|aan}}?',
        'Ik: Kijk even op het etiket – soms staat er „kan sporen {{bevatten|bevat|bevatte}}“. Dat is voor mij oké.',
        'Ik: Vind je het goed als ik een vegan {{toetje|toet|toetjes}} meeneem? Het is lief dat je aan me denkt!'
      ],
      de: 'Mutter: Wir gourmetten an Weihnachten! Was isst du eigentlich nicht? – Ich: Ich bin Veganerin, also esse ich keine tierischen Produkte. – Mutter: Also auch keinen Käse? Und keine Eier? – Ich: Nein, auch keine Milchprodukte und keine Eier. Aber mach dir keine Sorgen! – Mutter: Ich möchte schon etwas Leckeres für dich haben. Was kann ich kaufen? – Ich: Tofu, Champignons, Paprika … In jedem Supermarkt gibt es auch Fleischersatz. – Mutter: Prima! Und die Kroketten? Ist da Milch drin? – Ich: Schau kurz aufs Etikett – manchmal steht da „kann Spuren enthalten“. Das ist für mich okay. – Ich: Ist es okay, wenn ich ein veganes Dessert mitbringe? Es ist lieb, dass du an mich denkst!'
    },
    summary: [
      '[[Ik ben veganist.]] · [[Ik eet geen dierlijke producten.]]',
      'Restaurant: [[Zit er melk, ei of boter in?]] · [[Kan de chef dit veganistisch maken?]]',
      'Etikett: [[bevat]], [[kan sporen bevatten van]], [[wei]], [[gelatine]].',
      'Supermarkt: [[peulvruchten]], [[linzen]], [[kikkererwten]], [[havermelk]], [[vleesvervanger]].',
      'Familie: [[Maak je geen zorgen, ik neem zelf iets mee.]]'
    ]
  },
  {
    id: 'b1-7', level: 'B1', planet: 'Polyglot', extra: true, title: 'Sprachen & Dolmetschen: über dich und deinen Beruf',
    goal: 'Dich als mehrsprachige Dolmetscherin vorstellen, über Sprachen schwärmen und den Beruf erklären.',
    concepts: [
      { h: 'Deine Vorstellung', p: 'So stellst du dich vor: [[Ik spreek vijf talen vloeiend: Hebreeuws, Duits, Engels, Russisch en Oekraïens.]] · [[Daarnaast leer ik Nederlands en Sanskriet.]] Sprachnamen schreibt man **groß** und sie enden oft auf **-s** oder **-isch**: [[Duits, Engels, Russisch, Hebreeuws]].', ex: [['Ik spreek vijf talen vloeiend: Hebreeuws, Duits, Engels, Russisch en Oekraïens.', 'Ich spreche fünf Sprachen fließend: Hebräisch, Deutsch, Englisch, Russisch und Ukrainisch.'], ['Daarnaast leer ik Nederlands en Sanskriet.', 'Außerdem lerne ich Niederländisch und Sanskrit.'], ['Ik ben gefascineerd door talen en taalkunde.', 'Ich bin fasziniert von Sprachen und Linguistik.'], ['Ik ben gek op talen.', 'Ich bin verrückt nach Sprachen.']] },
      { h: 'studeren oder leren?', p: '**studeren** = an der Uni studieren · **leren** = lernen. [[Ik heb taalkunde nooit gestudeerd.]] · [[In plaats daarvan heb ik computational science gestudeerd.]] · [[Ik leer elke dag een beetje Nederlands.]] Fragt jemand nach: [[Dat is wetenschappelijk rekenen met computers.]]', ex: [['Ik heb taalkunde nooit gestudeerd.', 'Ich habe Linguistik nie studiert.'], ['In plaats daarvan heb ik computational science gestudeerd.', 'Stattdessen habe ich Computational Science studiert.'], ['Dat is wetenschappelijk rekenen met computers.', 'Das ist wissenschaftliches Rechnen mit Computern.'], ['Ik leer elke dag een beetje Nederlands.', 'Ich lerne jeden Tag ein bisschen Niederländisch.']] },
      { h: 'tolken oder vertalen?', p: 'Wie im Deutschen: **tolken** = mündlich dolmetschen, **vertalen** = schriftlich übersetzen. [[de tolk]] (Dolmetscherin) · [[de vertaler]] (Übersetzerin) · [[beëdigd tolk]] (vereidigt) · [[simultaan]] und [[consecutief tolken]] · [[fluistertolken]]. Sprachrichtung: [[de brontaal]] → [[de doeltaal]].', ex: [['Ik werk als tolk en vertaler.', 'Ich arbeite als Dolmetscherin und Übersetzerin.'], ['Ik ben beëdigd tolk.', 'Ich bin vereidigte Dolmetscherin.'], ['Bij de rechtbank tolk ik meestal consecutief.', 'Bei Gericht dolmetsche ich meistens konsekutiv.'], ['Mijn doeltaal is bijna altijd Duits.', 'Meine Zielsprache ist fast immer Deutsch.']] },
      { h: 'Am Einsatzort: deine Rolle', p: 'Was du zu Beginn sagst: [[Ik ben de tolk. Ik vertaal alles wat er gezegd wordt.]] · [[Ik tolk in de eerste persoon.]] · [[Ik ben onpartijdig en heb geheimhoudingsplicht.]] Deine Arbeit regelt [[de beroepscode]].', ex: [['Ik ben de tolk. Ik vertaal alles wat er gezegd wordt.', 'Ich bin die Dolmetscherin. Ich übersetze alles, was gesagt wird.'], ['Ik tolk in de eerste persoon.', 'Ich dolmetsche in der Ich-Form.'], ['Ik ben onpartijdig en heb geheimhoudingsplicht.', 'Ich bin unparteiisch und habe Schweigepflicht.']] },
      { h: 'Das Gespräch steuern', p: 'Höflich eingreifen: [[Mag ik even iets navragen?]] · [[Kunt u kortere zinnen gebruiken, alstublieft?]] · [[Dat woord ken ik niet – kunt u het uitleggen?]] · [[Ik maak even aantekeningen.]]', ex: [['Mag ik even iets navragen?', 'Darf ich kurz etwas nachfragen?'], ['Kunt u kortere zinnen gebruiken, alstublieft?', 'Können Sie bitte kürzere Sätze benutzen?'], ['Dat woord ken ik niet – kunt u het uitleggen?', 'Das Wort kenne ich nicht – können Sie es erklären?'], ['Ik maak even aantekeningen.', 'Ich mache mir kurz Notizen.']] }
    ],
    vocab: [
      ['de tolk', 'die Dolmetscherin, der Dolmetscher'], ['tolken', 'dolmetschen'], ['de vertaler', 'die Übersetzerin, der Übersetzer'], ['vertalen', 'übersetzen'],
      ['beëdigd', 'vereidigt'], ['simultaan', 'simultan'], ['consecutief', 'konsekutiv'], ['fluistertolken', 'flüsterdolmetschen'],
      ['de brontaal', 'die Ausgangssprache'], ['de doeltaal', 'die Zielsprache'], ['de moedertaal', 'die Muttersprache'], ['tweetalig', 'zweisprachig'],
      ['meertalig', 'mehrsprachig'], ['de taalkunde', 'die Linguistik'], ['de taalkundige', 'die Linguistin, der Linguist'], ['de woordenschat', 'der Wortschatz'],
      ['de uitspraak', 'die Aussprache'], ['de opdrachtgever', 'der Auftraggeber'], ['onpartijdig', 'unparteiisch'], ['de geheimhoudingsplicht', 'die Schweigepflicht'],
      ['de beroepscode', 'der Berufskodex'], ['het tolkgesprek', 'das gedolmetschte Gespräch'], ['aantekeningen maken', 'Notizen machen'], ['de tolkcabine', 'die Dolmetschkabine'],
      ['vloeiend', 'fließend'], ['Hebreeuws', 'Hebräisch'], ['Russisch', 'Russisch'], ['Oekraïens', 'Ukrainisch'],
      ['het Sanskriet', 'das Sanskrit'], ['navragen', 'nachfragen'], ['uitleggen', 'erklären'], ['in plaats daarvan', 'stattdessen']
    ],
    pairs: [['tolk', 'tol'], ['vertalen', 'vertellen'], ['taal', 'tal']],
    drills: [
      { t: 'mc', q: '„dolmetschen“ (mündlich)', o: ['tolken', 'vertalen', 'vertellen'], oNl: true, why: 'tolken = mündlich, vertalen = schriftlich, vertellen = erzählen.' },
      { t: 'mc', q: '„Ich habe Linguistik nie studiert.“', o: ['Ik heb taalkunde nooit gestudeerd.', 'Ik heb taalkunde nooit geleerd.', 'Ik heb nooit taalkunde studeren.'], oNl: true, why: 'Uni = studeren.' },
      { t: 'mc', q: 'Was bedeutet [[de doeltaal]]?', o: ['die Zielsprache', 'die Muttersprache', 'die Fremdsprache'] },
      { t: 'mc', q: 'Was bedeutet [[onpartijdig]]?', o: ['unparteiisch', 'unpünktlich', 'parteilos'] },
      { t: 'mc', q: '„Ich spreche fließend Ukrainisch.“', o: ['Ik spreek vloeiend Oekraïens.', 'Ik spreek vloeiend Ukrainisch.', 'Ik spreek vloeien Oekraïens.'], oNl: true },
      { t: 'mc', q: 'Was bedeutet [[In plaats daarvan …]]?', o: ['Stattdessen …', 'An diesem Platz …', 'Daraufhin …'] },
      { t: 'listen', nl: 'Ik ben de tolk. Ik vertaal alles wat er gezegd wordt.', o: ['Ik ben de tolk. Ik vertaal alles wat er gezegd wordt.', 'Ik ben de tolk. Ik vertel alles wat ik weet.', 'Ik ben een tolk. Ik vertaal alleen wat belangrijk is.'], q: 'Was hörst du?' },
      { t: 'listen', nl: 'Daarnaast leer ik Nederlands en Sanskriet.', o: ['Daarnaast leer ik Nederlands en Sanskriet.', 'Daarna leer ik Nederlands en Sanskriet.', 'Daarom leer ik Nederlands en Sanskriet.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik spreek vijf talen ___.', o: ['vloeiend', 'vloeien', 'vlug'], de: 'Ich spreche fünf Sprachen fließend.' },
      { t: 'gap', nl: 'Ik ben ___ door talen.', o: ['gefascineerd', 'fascinerend', 'fascineer'], de: 'Ich bin fasziniert von Sprachen.' },
      { t: 'gap', nl: 'Ik tolk in de eerste ___.', o: ['persoon', 'mens', 'plaats'], de: 'Ich dolmetsche in der Ich-Form.' },
      { t: 'gap', nl: 'Mag ik even iets ___?', o: ['navragen', 'nagevraagd', 'vraag na'], de: 'Darf ich kurz etwas nachfragen?' },
      { t: 'gap', nl: 'Ik heb ___ en ben onpartijdig.', o: ['geheimhoudingsplicht', 'geheimtaal', 'plichtsgevoel'], de: 'Ich habe Schweigepflicht und bin unparteiisch.' },
      { t: 'gap', nl: 'Bij de rechtbank tolk ik meestal ___.', o: ['consecutief', 'simultaan vertaald', 'schriftelijk'], de: 'Bei Gericht dolmetsche ich meistens konsekutiv.' },
      { t: 'order', nl: 'In plaats daarvan heb ik computational science gestudeerd.', de: 'Stattdessen habe ich Computational Science studiert.' },
      { t: 'order', nl: 'Kunt u kortere zinnen gebruiken, alstublieft?', de: 'Können Sie bitte kürzere Sätze benutzen?' },
      { t: 'order', nl: 'Ik werk als tolk en vertaler.', de: 'Ich arbeite als Dolmetscherin und Übersetzerin.' },
      { t: 'speak', nl: 'Ik spreek vijf talen vloeiend: Hebreeuws, Duits, Engels, Russisch en Oekraïens.', de: 'Ich spreche fünf Sprachen fließend: Hebräisch, Deutsch, Englisch, Russisch und Ukrainisch.' },
      { t: 'speak', nl: 'Ik ben gek op talen, maar ik heb geen taalkunde gestudeerd.', de: 'Ich bin verrückt nach Sprachen, aber ich habe keine Linguistik studiert.' }
    ],
    quest: {
      title: 'Wie viele Sprachen sprichst du?', intro: 'Peiks Cousin hat gehört, dass du Dolmetscherin bist, und ist neugierig. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Neef: Klopt het dat je {{tolk|tol|taal}} bent?',
        'Ik: Ja! Ik spreek vijf talen {{vloeiend|vloeien|vlug}}: Hebreeuws, Duits, Engels, Russisch en Oekraïens.',
        'Neef: Wauw. Heb je dan taalkunde {{gestudeerd|geleerd|gestudeerde}}?',
        'Ik: Nee, nooit. In plaats {{daarvan|daarom|daarna}} heb ik computational science gedaan.',
        'Neef: En wat is het verschil tussen tolken en {{vertalen|vertellen|verhalen}}?',
        'Ik: Tolken is mondeling, vertalen is {{schriftelijk|schrijven|geschreven}}.',
        'Neef: Wat vind je het moeilijkst bij de rechtbank?',
        'Ik: Altijd onpartijdig blijven. En ik heb natuurlijk {{geheimhoudingsplicht|geheimtaal|plichten}}, dus meer vertel ik niet!',
        'Neef: Haha. En nu nog Nederlands {{erbij|erop|eraan}}!',
        'Ik: Precies – en Sanskriet, voor de lol.'
      ],
      de: 'Cousin: Stimmt es, dass du Dolmetscherin bist? – Ich: Ja! Ich spreche fünf Sprachen fließend: Hebräisch, Deutsch, Englisch, Russisch und Ukrainisch. – Cousin: Wow. Hast du dann Linguistik studiert? – Ich: Nein, nie. Stattdessen habe ich Computational Science gemacht. – Cousin: Und was ist der Unterschied zwischen Dolmetschen und Übersetzen? – Ich: Dolmetschen ist mündlich, Übersetzen ist schriftlich. – Cousin: Was findest du bei Gericht am schwierigsten? – Ich: Immer unparteiisch bleiben. Und ich habe natürlich Schweigepflicht, also mehr erzähle ich nicht! – Cousin: Haha. Und jetzt noch Niederländisch dazu! – Ich: Genau – und Sanskrit, zum Spaß.'
    },
    summary: [
      'Vorstellung: [[Ik spreek vijf talen vloeiend …]] · [[Daarnaast leer ik Nederlands en Sanskriet.]]',
      '[[studeren]] = Uni, [[leren]] = lernen: [[Ik heb computational science gestudeerd.]]',
      '[[tolken]] = mündlich, [[vertalen]] = schriftlich · [[brontaal]] → [[doeltaal]]',
      'Rolle: [[Ik tolk in de eerste persoon.]] · [[onpartijdig]] · [[geheimhoudingsplicht]]',
      'Steuern: [[Mag ik even iets navragen?]] · [[Kunt u kortere zinnen gebruiken?]]'
    ]
  }
];

export const extraB2 = [
  {
    id: 'b2-6', level: 'B2', planet: 'Dierenrijk', extra: true, title: 'Tierschutz, Lebensmittel & eine vegane Zukunft',
    goal: 'Extra-Planet (freiwillig, sofort offen): Freundlich, klar und mit Fakten überzeugen – für die Tiere, das Klima und eine Zukunft, in der alle pflanzlich essen können.',
    concepts: [
      { h: 'Für die Tiere', p: '[[het dierenwelzijn]] (Tierwohl) · [[de bio-industrie]] / [[de intensieve veehouderij]] (Massentierhaltung) · [[het slachthuis]] · [[lijden]] (leiden). Der Kern: [[Dieren kunnen pijn, angst en vreugde voelen.]] · [[Ze willen leven, net als wij.]]', ex: [['Dieren kunnen pijn, angst en vreugde voelen.', 'Tiere können Schmerz, Angst und Freude empfinden.'], ['In de bio-industrie lijden miljarden dieren.', 'In der Massentierhaltung leiden Milliarden Tiere.'], ['Ze willen leven, net als wij.', 'Sie wollen leben, genau wie wir.']] },
      { h: 'Für das Klima und die Erde', p: '[[de uitstoot van broeikasgassen]] (Treibhausgas-Ausstoß) · [[de ontbossing]] (Abholzung) · [[het waterverbruik]] · [[het landgebruik]]. Mit Vergleich: [[Voor een kilo rundvlees is veel meer land en water nodig dan voor een kilo bonen.]]', ex: [['De veehouderij veroorzaakt veel uitstoot.', 'Die Tierhaltung verursacht viel Ausstoß.'], ['Voor een kilo rundvlees is veel meer water nodig dan voor een kilo bonen.', 'Für ein Kilo Rindfleisch braucht man viel mehr Wasser als für ein Kilo Bohnen.'], ['Plantaardig eten spaart bossen.', 'Pflanzliche Ernährung schont Wälder.']] },
      { h: 'Lebensmittel bewusst', p: '[[de voedselverspilling]] (Lebensmittelverschwendung) · [[lokaal]] · [[seizoensgebonden]] (saisonal) · [[biologisch]] (bio) · [[THT]] = [[tenminste houdbaar tot]] (mindestens haltbar bis) – danach oft noch gut! · Ernährung: [[eiwitten]] (Proteine), [[ijzer]] (Eisen), [[vitamine B12 aanvullen]] (supplementieren).', ex: [['Na de THT-datum is het vaak nog goed.', 'Nach dem MHD ist es oft noch gut.'], ['Ik koop zoveel mogelijk lokaal en seizoensgebonden.', 'Ich kaufe so viel wie möglich lokal und saisonal.'], ['Vitamine B12 vul ik aan.', 'Vitamin B12 supplementiere ich.']] },
      { h: 'Einwände freundlich beantworten', p: '[[Maar waar haal je je eiwitten vandaan?]] → [[Uit peulvruchten, tofu en noten.]] · [[Is dat niet duur?]] → [[Bonen en linzen zijn juist goedkoop.]] · [[Dat moet iedereen zelf weten.]] → [[Dat klopt, maar voor de dieren is het geen keuze.]] · [[Een beetje vlees kan toch geen kwaad?]] → [[Elke stap telt – minder is al beter.]]', ex: [['Maar waar haal je je eiwitten vandaan?', 'Aber woher bekommst du deine Proteine?'], ['Uit peulvruchten, tofu en noten.', 'Aus Hülsenfrüchten, Tofu und Nüssen.'], ['Dat klopt, maar voor de dieren is het geen keuze.', 'Das stimmt, aber für die Tiere ist es keine Wahl.'], ['Elke stap telt.', 'Jeder Schritt zählt.']] },
      { h: 'Die Zukunft für alle', p: 'Hoffnungsvoll statt belehrend: [[Ik denk dat plantaardig eten de toekomst is – voor iedereen.]] · [[Over twintig jaar vinden we de bio-industrie ondenkbaar.]] · [[Ik wil niemand iets opleggen, maar ik deel graag wat ik weet.]] (aufzwingen) · [[Zullen we samen eens vegan koken?]]', ex: [['Ik denk dat plantaardig eten de toekomst is – voor iedereen.', 'Ich glaube, dass pflanzliche Ernährung die Zukunft ist – für alle.'], ['Ik wil niemand iets opleggen.', 'Ich will niemandem etwas aufzwingen.'], ['Zullen we samen eens vegan koken?', 'Wollen wir mal zusammen vegan kochen?']] }
    ],
    vocab: [
      ['het dierenwelzijn', 'das Tierwohl'], ['de dierenbescherming', 'der Tierschutz'], ['de bio-industrie', 'die Massentierhaltung'], ['de veehouderij', 'die Viehhaltung'],
      ['het slachthuis', 'der Schlachthof'], ['lijden', 'leiden'], ['de vreugde', 'die Freude'], ['de uitstoot', 'der Ausstoß'],
      ['het broeikasgas', 'das Treibhausgas'], ['de ontbossing', 'die Abholzung'], ['het verbruik', 'der Verbrauch'], ['veroorzaken', 'verursachen'],
      ['de voedselverspilling', 'die Lebensmittelverschwendung'], ['seizoensgebonden', 'saisonal'], ['biologisch', 'bio, ökologisch'], ['houdbaar', 'haltbar'],
      ['het eiwit', 'das Protein, Eiweiß'], ['het ijzer', 'das Eisen'], ['aanvullen', 'ergänzen, supplementieren'], ['de voeding', 'die Ernährung'],
      ['het rundvlees', 'das Rindfleisch'], ['opleggen', 'aufzwingen, auferlegen'], ['ondenkbaar', 'undenkbar'], ['de toekomst', 'die Zukunft']
    ],
    pairs: [['lijden', 'leiden'], ['uitstoot', 'uitstel'], ['eiwit', 'ei']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[de bio-industrie]]?', o: ['die Massentierhaltung', 'die Bio-Lebensmittel-Branche', 'die Biotechnologie'], why: 'Achtung, falscher Freund: bio-industrie ist das Gegenteil von bio!' },
      { t: 'mc', q: 'Was bedeutet [[lijden]]?', o: ['leiden', 'leiten', 'lieben'], why: 'leiten = leiden! Leiden = lijden.' },
      { t: 'mc', q: 'Was bedeutet [[de voedselverspilling]]?', o: ['die Lebensmittelverschwendung', 'die Nahrungsergänzung', 'die Fütterung'] },
      { t: 'mc', q: 'Was bedeutet [[THT – tenminste houdbaar tot]]?', o: ['mindestens haltbar bis', 'zu verbrauchen bis (danach giftig)', 'tiefgekühlt halten'] },
      { t: 'mc', q: '„Jeder Schritt zählt.“', o: ['Elke stap telt.', 'Elke stap tellen.', 'Iedere stap rekent.'], oNl: true },
      { t: 'listen', nl: 'Dat klopt, maar voor de dieren is het geen keuze.', o: ['Dat klopt, maar voor de dieren is het geen keuze.', 'Dat klopt, de dieren hebben geen keuken.', 'Dat klopt niet, de dieren kiezen zelf.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Dieren kunnen pijn en angst ___.', o: ['voelen', 'voelt', 'gevoeld'], de: 'Tiere können Schmerz und Angst empfinden.' },
      { t: 'gap', nl: 'Waar haal je je eiwitten ___?', o: ['vandaan', 'van', 'vanaf'], de: 'Woher bekommst du deine Proteine?' },
      { t: 'gap', nl: 'Bonen en linzen zijn ___ goedkoop.', o: ['juist', 'precies', 'recht'], de: 'Bohnen und Linsen sind gerade günstig.' },
      { t: 'gap', nl: 'De veehouderij ___ veel uitstoot.', o: ['veroorzaakt', 'veroorzaken', 'oorzaak'], de: 'Die Tierhaltung verursacht viel Ausstoß.' },
      { t: 'gap', nl: 'Ik wil niemand iets ___.', o: ['opleggen', 'oplegt', 'opgelegd'], de: 'Ich will niemandem etwas aufzwingen.' },
      { t: 'gap', nl: 'Vitamine B12 vul ik ___.', o: ['aan', 'op', 'in'], de: 'Vitamin B12 supplementiere ich.' },
      { t: 'order', nl: 'Ik denk dat plantaardig eten de toekomst is.', de: 'Ich glaube, dass pflanzliche Ernährung die Zukunft ist.' },
      { t: 'order', nl: 'Na de THT-datum is het vaak nog goed.', de: 'Nach dem MHD ist es oft noch gut.' },
      { t: 'order', nl: 'Zullen we samen eens vegan koken?', de: 'Wollen wir mal zusammen vegan kochen?' },
      { t: 'speak', nl: 'Ze willen leven, net als wij.', de: 'Sie wollen leben, genau wie wir.' },
      { t: 'speak', nl: 'Elke stap telt – minder is al beter.', de: 'Jeder Schritt zählt – weniger ist schon besser.' },
      { t: 'speak', nl: 'Over twintig jaar vinden we de bio-industrie ondenkbaar.', de: 'In zwanzig Jahren finden wir Massentierhaltung undenkbar.' }
    ],
    quest: {
      title: 'De oom en de biefstuk', intro: 'Der Onkel schneidet sein Steak und fragt halb neckend, halb neugierig nach. Du bleibst freundlich und überzeugend. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Oom: Maar waar haal je dan je eiwitten {{vandaan|van|vanaf}}?',
        'Ik: Uit peulvruchten, tofu en noten. Vitamine B12 vul ik {{aan|op|in}}.',
        'Oom: Is dat niet hartstikke {{duur|dure|duurder}}?',
        'Ik: Nee hoor, bonen en linzen zijn {{juist|precies|recht}} goedkoop.',
        'Oom: Nou ja, dat moet iedereen toch zelf {{weten|weet|geweten}}?',
        'Ik: Dat klopt, maar voor de dieren is het geen {{keuze|kiezen|gekozen}}. Ze kunnen pijn en angst voelen.',
        'Oom: En het klimaat? Eén biefstukje maakt toch niks uit.',
        'Ik: De veehouderij {{veroorzaakt|veroorzaken|oorzaak}} veel uitstoot. Maar ik wil niemand iets opleggen – elke stap {{telt|tellen|geteld}}.',
        'Oom: Hm. Daar zit iets in. Misschien kook je een keer voor ons?',
        'Ik: Graag! Ik denk dat plantaardig eten de {{toekomst|toekomen|komst}} is – voor iedereen.'
      ],
      de: 'Onkel: Aber woher bekommst du dann deine Proteine? – Ich: Aus Hülsenfrüchten, Tofu und Nüssen. Vitamin B12 supplementiere ich. – Onkel: Ist das nicht wahnsinnig teuer? – Ich: Nein, Bohnen und Linsen sind gerade günstig. – Onkel: Na ja, das muss doch jeder selbst wissen? – Ich: Das stimmt, aber für die Tiere ist es keine Wahl. Sie können Schmerz und Angst empfinden. – Onkel: Und das Klima? Ein Steak macht doch nichts aus. – Ich: Die Tierhaltung verursacht viel Ausstoß. Aber ich will niemandem etwas aufzwingen – jeder Schritt zählt. – Onkel: Hm. Da ist was dran. Vielleicht kochst du mal für uns? – Ich: Gern! Ich glaube, dass pflanzliche Ernährung die Zukunft ist – für alle.'
    },
    summary: [
      'Tiere: [[het dierenwelzijn]], [[de bio-industrie]] (= Massentierhaltung!), [[lijden]] = leiden.',
      'Klima: [[uitstoot]], [[ontbossing]], [[Voor een kilo rundvlees is veel meer water nodig …]]',
      'Bewusst: [[voedselverspilling]], [[seizoensgebonden]], [[THT]], [[B12 aanvullen]].',
      'Einwände: [[Uit peulvruchten, tofu en noten.]] · [[Voor de dieren is het geen keuze.]]',
      'Zukunft: [[Plantaardig eten is de toekomst – voor iedereen.]] · [[Elke stap telt.]]'
    ]
  },

  {
    id: 'b2-7', level: 'B2', planet: 'Zen', extra: true, title: 'Zen-Buddhismus: Meditation, Achtsamkeit & Mitgefühl',
    goal: 'Extra-Planet (freiwillig, sofort offen): Über deine Zen-Praxis sprechen, eine Meditation anleiten und die Grundgedanken erklären.',
    concepts: [
      { h: 'Grundbegriffe', p: '[[het zenboeddhisme]] · [[de meditatie]] / [[mediteren]] · [[zazen]] = [[de zitmeditatie]] · [[de adem]] / [[de ademhaling]] · [[de aandacht]] (Aufmerksamkeit) · [[het hier en nu]] · [[de zenmeester]] · [[het klooster]] · [[de sangha]] (Gemeinschaft) · [[de koan]] (Rätselfrage).', ex: [['Ik mediteer elke ochtend twintig minuten.', 'Ich meditiere jeden Morgen zwanzig Minuten.'], ['Zazen betekent zitmeditatie.', 'Zazen bedeutet Sitzmeditation.'], ['Eén keer per week mediteer ik met mijn sangha.', 'Einmal pro Woche meditiere ich mit meiner Sangha.']] },
      { h: 'Eine Meditation anleiten (Imperativ)', p: 'Der ruhige Imperativ: [[Ga rechtop zitten.]] · [[Sluit je ogen half.]] · [[Let op je adem.]] · [[Tel je ademhalingen van één tot tien.]] · [[Laat gedachten komen en gaan.]] · [[Keer steeds terug naar je adem.]]', ex: [['Ga rechtop zitten.', 'Setz dich aufrecht hin.'], ['Let op je adem.', 'Achte auf deinen Atem.'], ['Laat gedachten komen en gaan.', 'Lass Gedanken kommen und gehen.'], ['Keer steeds terug naar je adem.', 'Kehr immer wieder zu deinem Atem zurück.']] },
      { h: 'Grundgedanken', p: '[[Alles is vergankelijk.]] (vergänglich) · [[loslaten]] (loslassen) · [[het mededogen]] (Mitgefühl) · [[geen kwaad doen]] (nicht schaden) – ein schöner Bogen zum Veganismus: [[mededogen met alle levende wezens]]. · [[de leegte]] (Leerheit) · [[de verlichting]] (Erleuchtung).', ex: [['Alles is vergankelijk.', 'Alles ist vergänglich.'], ['Ik probeer los te laten.', 'Ich versuche loszulassen.'], ['Mededogen met alle levende wezens is voor mij heel belangrijk.', 'Mitgefühl mit allen Lebewesen ist mir sehr wichtig.']] },
      { h: 'Im Gespräch erklären', p: 'Auf die Frage [[Ben je boeddhist?]]: [[Zen is voor mij geen geloof, maar een manier van leven.]] · [[Het helpt me om rustig te blijven.]] · [[Ook bij het tolken helpt het me om in het moment te blijven.]] · [[Je hoeft niets te geloven – je gaat gewoon zitten.]]', ex: [['Zen is voor mij geen geloof, maar een manier van leven.', 'Zen ist für mich kein Glaube, sondern eine Lebensweise.'], ['Het helpt me om rustig te blijven.', 'Es hilft mir, ruhig zu bleiben.'], ['Je hoeft niets te geloven – je gaat gewoon zitten.', 'Du musst nichts glauben – du setzt dich einfach hin.']] },
      { h: 'Ein Haiku', p: 'Zen und Haiku gehören zusammen. Zähl die Silben mit: 5 – 7 – 5.', ex: [['Stille ochtendlucht –', 'Stille Morgenluft –'], ['de kat ziet de sneeuw vallen.', 'die Katze sieht den Schnee fallen.'], ['Ik adem en ben.', 'Ich atme und bin.']] }
    ],
    vocab: [
      ['het zenboeddhisme', 'der Zen-Buddhismus'], ['de boeddhist', 'der Buddhist, die Buddhistin'], ['mediteren', 'meditieren'], ['de zitmeditatie', 'die Sitzmeditation'],
      ['de adem', 'der Atem'], ['de ademhaling', 'die Atmung, der Atemzug'], ['de aandacht', 'die Aufmerksamkeit'], ['aandachtig', 'achtsam, aufmerksam'],
      ['het klooster', 'das Kloster'], ['de zenmeester', 'der Zen-Meister'], ['rechtop', 'aufrecht'], ['het kussen', 'das Kissen'],
      ['vergankelijk', 'vergänglich'], ['loslaten', 'loslassen'], ['het mededogen', 'das Mitgefühl'], ['het levende wezen', 'das Lebewesen'],
      ['de leegte', 'die Leere, Leerheit'], ['de verlichting', 'die Erleuchtung'], ['het geloof', 'der Glaube'], ['de stilte', 'die Stille'],
      ['de gedachte', 'der Gedanke'], ['terugkeren', 'zurückkehren'], ['het moment', 'der Moment'], ['de rust', 'die Ruhe']
    ],
    pairs: [['de adem', 'de adel'], ['het kussen', 'kussen'], ['stilte', 'stil']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[het mededogen]]?', o: ['das Mitgefühl', 'das Mitmachen', 'die Meditation'] },
      { t: 'mc', q: 'Was bedeutet [[vergankelijk]]?', o: ['vergänglich', 'vergangen', 'verlockend'] },
      { t: 'mc', q: 'Was bedeutet [[de aandacht]]?', o: ['die Aufmerksamkeit', 'die Andacht (Gottesdienst)', 'der Gedanke'] },
      { t: 'mc', q: 'Was bedeutet [[het kussen]] im Zendo?', o: ['das Sitzkissen', 'das Küssen', 'die Kissenschlacht'], why: 'kussen = küssen, het kussen = das Kissen.' },
      { t: 'mc', q: '„Achte auf deinen Atem.“', o: ['Let op je adem.', 'Let aan je adem.', 'Pas je adem op.'], oNl: true, why: 'letten op = achten auf.' },
      { t: 'listen', nl: 'Laat gedachten komen en gaan.', o: ['Laat gedachten komen en gaan.', 'Laat de gedachte maar gaan.', 'Laten we samen gaan.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ga ___ zitten.', o: ['rechtop', 'recht', 'rechts'], de: 'Setz dich aufrecht hin.' },
      { t: 'gap', nl: 'Ik probeer los te ___.', o: ['laten', 'laat', 'gelaten'], de: 'Ich versuche loszulassen.' },
      { t: 'gap', nl: 'Zen is voor mij geen geloof, ___ een manier van leven.', o: ['maar', 'dan', 'of'], de: 'Zen ist für mich kein Glaube, sondern eine Lebensweise.' },
      { t: 'gap', nl: 'Het helpt me ___ rustig te blijven.', o: ['om', 'voor', 'te'], de: 'Es hilft mir, ruhig zu bleiben.' },
      { t: 'gap', nl: 'Keer steeds ___ naar je adem.', o: ['terug', 'weer', 'om'], de: 'Kehr immer wieder zu deinem Atem zurück.' },
      { t: 'order', nl: 'Ik mediteer elke ochtend twintig minuten.', de: 'Ich meditiere jeden Morgen zwanzig Minuten.' },
      { t: 'order', nl: 'Alles is vergankelijk.', de: 'Alles ist vergänglich.' },
      { t: 'order', nl: 'Tel je ademhalingen van één tot tien.', de: 'Zähle deine Atemzüge von eins bis zehn.' },
      { t: 'speak', nl: 'Stille ochtendlucht – de kat ziet de sneeuw vallen. Ik adem en ben.', de: 'Stille Morgenluft – die Katze sieht den Schnee fallen. Ich atme und bin.' },
      { t: 'speak', nl: 'Mededogen met alle levende wezens is voor mij heel belangrijk.', de: 'Mitgefühl mit allen Lebewesen ist mir sehr wichtig.' },
      { t: 'speak', nl: 'Je hoeft niets te geloven – je gaat gewoon zitten.', de: 'Du musst nichts glauben – du setzt dich einfach hin.' }
    ],
    quest: {
      title: 'Ochtendmeditatie met schoonpapa', intro: 'Der Vater deines Freundes sieht dich morgens auf dem Kissen sitzen und wird neugierig. Am Ende meditiert er mit. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Vader: Goedemorgen! Wat {{doe|doet|doen}} je daar op dat kussen?',
        'Ik: Ik mediteer. Dat doe ik elke ochtend twintig {{minuten|minuut|minuutjes}}.',
        'Vader: Ben je dan {{boeddhist|boeddhisme|boeddha}}?',
        'Ik: Ik beoefen zen. Maar het is voor mij geen geloof, {{maar|dan|of}} een manier van leven.',
        'Vader: En wat doe je dan precies? Aan niks denken?',
        'Ik: Nee, ik let {{op|aan|naar}} mijn adem. Gedachten mogen komen en {{gaan|gaat|gegaan}}.',
        'Vader: Mag ik het ook eens {{proberen|probeer|geprobeerd}}?',
        'Ik: Natuurlijk! Ga rechtop {{zitten|zit|gezeten}}. Sluit je ogen half en tel je ademhalingen.',
        'Vader (na vijf minuten): Wat een rust. Dank je, dat had ik nodig.'
      ],
      de: 'Vater: Guten Morgen! Was machst du da auf dem Kissen? – Ich: Ich meditiere. Das mache ich jeden Morgen zwanzig Minuten. – Vater: Bist du dann Buddhistin? – Ich: Ich praktiziere Zen. Aber es ist für mich kein Glaube, sondern eine Lebensweise. – Vater: Und was machst du dann genau? An nichts denken? – Ich: Nein, ich achte auf meinen Atem. Gedanken dürfen kommen und gehen. – Vater: Darf ich es auch mal versuchen? – Ich: Natürlich! Setz dich aufrecht hin. Schließ die Augen halb und zähle deine Atemzüge. – Vater (nach fünf Minuten): Was für eine Ruhe. Danke, das habe ich gebraucht.'
    },
    summary: [
      'Begriffe: [[zazen]] = [[zitmeditatie]], [[de adem]], [[de aandacht]], [[de sangha]].',
      'Anleiten: [[Ga rechtop zitten.]] · [[Let op je adem.]] · [[Laat gedachten komen en gaan.]]',
      'Gedanken: [[Alles is vergankelijk.]] · [[loslaten]] · [[mededogen met alle levende wezens]]',
      'Erklären: [[Zen is voor mij geen geloof, maar een manier van leven.]]',
      'Haiku: [[Stille ochtendlucht – de kat ziet de sneeuw vallen. Ik adem en ben.]]'
    ]
  }
];

export const morePoints = {
  B2: ['„Was wäre, wenn“: [[Als ik tijd had, zou ik …]] · [[Ik had het moeten zeggen.]]', 'Tiefe Gespräche: [[Ik heb behoefte aan …]] · [[Het spijt me.]]', 'Kunst & Bücher: [[Wat me opvalt, is …]] · [[Het leest als een trein.]]', 'Extra: Tierschutz & vegane Zukunft, Zen.'],
  C1: ['Falsche Freunde: [[doof]], [[raar]], [[slim]], [[het meer]].', 'Fachdolmetschen: Polizei, Gericht, Krankenhaus.', 'Literarisch schreiben: Bildsprache, Perspektive, Gedichtformen.', 'Debattieren: [[kort door de bocht]], [[Laat me even uitpraten.]]']
};
