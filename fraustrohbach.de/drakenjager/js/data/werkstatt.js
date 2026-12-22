// Grammatik-Werkstatt: die Lücken fürs freie Sprechen. Immer offen, ohne Drachen.
const W = (o) => ({ level: 'GW', extra: true, ...o });

export const werkstatt = [
  W({
    id: 'gw-1', planet: 'Bezig', title: 'Gerade dabei: aan het … & zitten/staan/liggen te',
    goal: 'Sagen, was du gerade tust – die Verlaufsform, die Niederländer ständig benutzen.',
    concepts: [
      { h: 'zijn + aan het + Infinitiv', p: 'Was gerade passiert: [[Ik ben aan het koken.]] = Ich koche gerade. Die Frage dazu hörst du oft: [[Wat ben je aan het doen?]] Das Objekt kommt **vor** „aan het“: [[Ik ben een boek aan het lezen.]]', ex: [['Ik ben aan het koken.', 'Ich koche gerade.'], ['Wat ben je aan het doen?', 'Was machst du gerade?'], ['Ik ben een boek aan het lezen.', 'Ich lese gerade ein Buch.'], ['Het is aan het regenen.', 'Es regnet gerade.']] },
      { h: 'zitten / staan / liggen / lopen + te', p: 'Noch lebendiger: Die Körperhaltung kommt mit: [[Ik zit te lezen.]] (ich sitze und lese) · [[Hij staat te wachten.]] · [[Ze ligt te slapen.]] · [[We lopen te praten.]] (wir gehen und reden)', ex: [['Ik zit te lezen.', 'Ich sitze und lese.'], ['Hij staat al een uur te wachten.', 'Er wartet schon seit einer Stunde.'], ['De kat ligt te slapen.', 'Die Katze schläft gerade.'], ['We lopen te praten.', 'Wir gehen und unterhalten uns.']] },
      { h: 'Im Perfekt: ohne te!', p: 'Im Perfekt verschwindet **te**, und zitten/staan/liggen stehen im Infinitiv: [[Ik heb de hele avond zitten schrijven.]] (Ich habe den ganzen Abend geschrieben.) Genau wie [[Ik heb moeten werken.]]', ex: [['Ik heb de hele avond zitten schrijven.', 'Ich habe den ganzen Abend (sitzend) geschrieben.'], ['We hebben lang staan wachten.', 'Wir haben lange gewartet.'], ['Ik was aan het schilderen toen je belde.', 'Ich war gerade am Malen, als du angerufen hast.']] },
      { h: 'Wann benutzen?', p: 'Das normale Präsens reicht oft ([[Ik kook]]). Die Verlaufsform betont: **genau jetzt, mittendrin**. Am Telefon und im Chat ist sie Standard: [[Ik ben net aan het eten, ik bel je zo terug.]]', ex: [['Ik ben net aan het eten, ik bel je zo terug.', 'Ich esse gerade, ich rufe dich gleich zurück.'], ['Stoor ik? – Nee hoor, ik zat te lezen.', 'Störe ich? – Nein, ich saß nur und las.']] }
    ],
    vocab: [
      ['aan het … zijn', 'gerade dabei sein zu …'], ['bezig zijn met', 'beschäftigt sein mit'], ['zitten', 'sitzen'], ['staan', 'stehen'],
      ['liggen', 'liegen'], ['lopen', 'gehen, laufen'], ['wachten', 'warten'], ['regenen', 'regnen'],
      ['net', 'gerade, eben'], ['terugbellen', 'zurückrufen'], ['storen', 'stören'], ['de hele avond', 'den ganzen Abend'],
      ['koken', 'kochen'], ['slapen', 'schlafen'], ['praten', 'reden'], ['toen', 'als (Vergangenheit)']
    ],
    pairs: [['zitten', 'zetten'], ['liggen', 'leggen'], ['staan', 'stand']],
    drills: [
      { t: 'mc', q: '„Ich koche gerade.“', o: ['Ik ben aan het koken.', 'Ik ben koken aan het.', 'Ik kook aan het.'], oNl: true },
      { t: 'mc', q: '„Ich lese gerade ein Buch.“', o: ['Ik ben een boek aan het lezen.', 'Ik ben aan het een boek lezen.', 'Ik ben aan het lezen een boek.'], oNl: true, why: 'Das Objekt steht vor „aan het“.' },
      { t: 'mc', q: 'Was bedeutet [[Ze ligt te slapen.]]?', o: ['Sie schläft gerade (im Liegen).', 'Sie legt sich schlafen.', 'Sie hat zu lange geschlafen.'] },
      { t: 'mc', q: '„Ich habe den ganzen Abend geschrieben (gesessen).“', o: ['Ik heb de hele avond zitten schrijven.', 'Ik heb de hele avond gezeten te schrijven.', 'Ik heb de hele avond zitten te schrijven.'], oNl: true, why: 'Im Perfekt: Infinitiv zitten, ohne te.' },
      { t: 'listen', nl: 'Wat ben je aan het doen?', o: ['Wat ben je aan het doen?', 'Wat heb je gedaan?', 'Wat ga je doen?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Het is ___ het regenen.', o: ['aan', 'op', 'in'], de: 'Es regnet gerade.' },
      { t: 'gap', nl: 'Ik ___ te lezen.', o: ['zit', 'ben', 'heb'], de: 'Ich sitze und lese.' },
      { t: 'gap', nl: 'Hij staat al een uur te ___.', o: ['wachten', 'gewacht', 'wacht'], de: 'Er wartet schon seit einer Stunde.' },
      { t: 'gap', nl: 'Ik was aan het schilderen ___ je belde.', o: ['toen', 'als', 'wanneer'], de: 'Ich war gerade am Malen, als du angerufen hast.' },
      { t: 'gap', nl: 'We hebben lang staan ___.', o: ['wachten', 'te wachten', 'gewacht'], de: 'Wir haben lange gewartet.' },
      { t: 'order', nl: 'Ik ben net aan het eten.', de: 'Ich esse gerade.' },
      { t: 'order', nl: 'De kat ligt op de bank te slapen.', de: 'Die Katze schläft gerade auf dem Sofa.' },
      { t: 'order', nl: 'Ik ben een nieuw gedicht aan het schrijven.', de: 'Ich schreibe gerade ein neues Gedicht.' },
      { t: 'speak', nl: 'Ik ben net aan het eten, ik bel je zo terug.', de: 'Ich esse gerade, ich rufe dich gleich zurück.' },
      { t: 'speak', nl: 'We lopen te praten.', de: 'Wir gehen und unterhalten uns.' }
    ],
    quest: {
      title: 'Telefoontje van Ringo', intro: 'Ringo ruft an, während das Haus voller Familie ist. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Ringo: Hoi! Stoor ik? Wat ben je aan het {{doen|gedaan|doet}}?',
        'Ik: Nee hoor. Ik {{zit|ben|lig}} in de keuken te praten met de familie.',
        'Ik: Peik is een notenbrood aan het {{bakken|gebakken|bakt}}. Alles vegan!',
        'Ringo: Haha. En de kat?',
        'Ik: Die {{ligt|zit|staat}} op de bank te slapen, zoals altijd.',
        'Ringo: Ik heb de hele dag zitten {{schrijven|te schrijven|geschreven}}. Mijn hoofd is vol.',
        'Ik: Het is hier ook {{aan|op|in}} het sneeuwen! Ik bel je straks terug, oké?'
      ],
      de: 'Ringo: Hi! Störe ich? Was machst du gerade? – Ich: Nein. Ich sitze in der Küche und rede mit der Familie. Peik backt gerade ein Nussbrot. Alles vegan! – Ringo: Haha. Und die Katze? – Ich: Die schläft gerade auf dem Sofa, wie immer. – Ringo: Ich habe den ganzen Tag geschrieben. Mein Kopf ist voll. – Ich: Hier schneit es gerade auch! Ich rufe dich nachher zurück, okay?'
    },
    summary: [
      'Gerade jetzt: [[Ik ben aan het koken.]] · [[Wat ben je aan het doen?]]',
      'Objekt davor: [[Ik ben een boek aan het lezen.]]',
      'Mit Haltung: [[Ik zit te lezen.]] · [[Hij staat te wachten.]] · [[Ze ligt te slapen.]]',
      'Perfekt ohne te: [[Ik heb zitten schrijven.]]'
    ]
  }),

  W({
    id: 'gw-2', planet: 'Voornaamwoord', title: 'Pronomen: mich, dich, ihn – und sich',
    goal: 'Objektpronomen und reflexive Verben sicher benutzen – und die deutschen Reflexiv-Fallen kennen.',
    concepts: [
      { h: 'Objektpronomen', p: 'ik → [[me / mij]] · jij → [[je / jou]] · u → [[u]] · hij → [[hem]] · zij → [[haar]] · het → [[het]] · wij → [[ons]] · jullie → [[jullie]] · zij → [[ze]] (gesprochen), [[hen]] / [[hun]] (geschrieben). Die betonte Form ([[mij, jou]]) nimmst du für Nachdruck oder nach Präpositionen.', ex: [['Ik zie hem morgen.', 'Ich sehe ihn morgen.'], ['Kun je me helpen?', 'Kannst du mir helfen?'], ['Ik heb haar een boek gegeven.', 'Ich habe ihr ein Buch gegeben.'], ['Dit cadeau is voor jou.', 'Dieses Geschenk ist für dich.'], ['Ik bel ze straks.', 'Ich rufe sie nachher an.']] },
      { h: 'Kein Dativ!', p: 'Gute Nachricht: Niederländisch unterscheidet nicht zwischen „mich“ und „mir“, „ihn“ und „ihm“. [[me]] ist beides, [[hem]] ist beides: [[Hij helpt me.]] (Er hilft mir) · [[Hij ziet me.]] (Er sieht mich).', ex: [['Hij helpt me.', 'Er hilft mir.'], ['Hij ziet me.', 'Er sieht mich.'], ['Geef hem de sleutel.', 'Gib ihm den Schlüssel.']] },
      { h: 'Reflexive Verben: me, je, zich, ons', p: '[[ik voel me]] · [[jij voelt je]] · [[u voelt zich]] · [[hij/zij voelt zich]] · [[wij voelen ons]] · [[jullie voelen je]] · [[zij voelen zich]]. Häufig: [[zich vergissen]] (sich irren), [[zich herinneren]] (sich erinnern), [[zich haasten]] (sich beeilen), [[zich vervelen]] (sich langweilen), [[zich schamen]] (sich schämen).', ex: [['Ik voel me goed.', 'Ich fühle mich gut.'], ['Je vergist je.', 'Du irrst dich.'], ['Herinner je je dat nog?', 'Erinnerst du dich noch daran?'], ['We moeten ons haasten.', 'Wir müssen uns beeilen.']] },
      { h: 'Deutsche Reflexiv-Fallen', p: 'Viele deutsche „sich“-Verben sind im Niederländischen **nicht** reflexiv: sich freuen = [[blij zijn]] (auf etwas: [[zich verheugen op]]) · sich setzen = [[gaan zitten]] · sich treffen = [[afspreken]] / [[elkaar zien]] · sich entscheiden = [[beslissen]] · sich bedanken = [[bedanken]] · sich verlieben = [[verliefd worden]].', ex: [['Ik ben blij dat je er bent.', 'Ich freue mich, dass du da bist.'], ['Ga lekker zitten.', 'Setz dich gemütlich hin.'], ['We spreken morgen af.', 'Wir treffen uns morgen.'], ['Ik heb besloten.', 'Ich habe mich entschieden.']] }
    ],
    vocab: [
      ['me / mij', 'mich, mir'], ['je / jou', 'dich, dir'], ['hem', 'ihn, ihm'], ['haar', 'sie, ihr'],
      ['ons', 'uns'], ['ze / hen / hun', 'sie, ihnen'], ['zich', 'sich'], ['zich voelen', 'sich fühlen'],
      ['zich vergissen', 'sich irren'], ['zich herinneren', 'sich erinnern'], ['zich haasten', 'sich beeilen'], ['zich vervelen', 'sich langweilen'],
      ['zich schamen', 'sich schämen'], ['zich verheugen op', 'sich freuen auf'], ['afspreken', 'sich verabreden, treffen'], ['beslissen', 'sich entscheiden'],
      ['gaan zitten', 'sich setzen'], ['verliefd worden', 'sich verlieben'], ['de sleutel', 'der Schlüssel'], ['elkaar', 'einander, sich (gegenseitig)']
    ],
    pairs: [['hem', 'hen'], ['haar', 'hier'], ['zich', 'zicht']],
    drills: [
      { t: 'mc', q: '„Ich sehe ihn morgen.“', o: ['Ik zie hem morgen.', 'Ik zie hij morgen.', 'Ik zie zijn morgen.'], oNl: true },
      { t: 'mc', q: '„Er hilft mir.“', o: ['Hij helpt me.', 'Hij helpt mijn.', 'Hij helpt ik.'], oNl: true, why: 'me = mich und mir.' },
      { t: 'mc', q: '„Ich freue mich, dass du da bist.“', o: ['Ik ben blij dat je er bent.', 'Ik freu me dat je er bent.', 'Ik verheug me dat je er bent.'], oNl: true, why: 'sich freuen = blij zijn.' },
      { t: 'mc', q: '„Setz dich!“', o: ['Ga zitten!', 'Zet je!', 'Zit je!'], oNl: true },
      { t: 'mc', q: '„Wir treffen uns morgen.“', o: ['We spreken morgen af.', 'We treffen ons morgen.', 'We ontmoeten ons morgen.'], oNl: true },
      { t: 'listen', nl: 'Herinner je je dat nog?', o: ['Herinner je je dat nog?', 'Herinner je dat nog?', 'Heb je dat nog?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik voel ___ goed.', o: ['me', 'mij zelf', 'zich'], de: 'Ich fühle mich gut.' },
      { t: 'gap', nl: 'Hij voelt ___ niet lekker.', o: ['zich', 'hem', 'hij'], de: 'Er fühlt sich nicht gut.' },
      { t: 'gap', nl: 'We moeten ___ haasten.', o: ['ons', 'onze', 'zich'], de: 'Wir müssen uns beeilen.' },
      { t: 'gap', nl: 'Dit cadeau is voor ___.', o: ['jou', 'jij', 'jouw'], de: 'Dieses Geschenk ist für dich.' },
      { t: 'gap', nl: 'Ik heb ___ een boek gegeven.', o: ['haar', 'zij', 'ze is'], de: 'Ich habe ihr ein Buch gegeben.' },
      { t: 'gap', nl: 'Ik verheug ___ op kerst.', o: ['me', 'mij op', 'ik'], de: 'Ich freue mich auf Weihnachten.' },
      { t: 'order', nl: 'Kun je me even helpen?', de: 'Kannst du mir kurz helfen?' },
      { t: 'order', nl: 'Je vergist je.', de: 'Du irrst dich.' },
      { t: 'speak', nl: 'Ik verheug me op morgen.', de: 'Ich freue mich auf morgen.' },
      { t: 'speak', nl: 'Ik ben blij dat ik jullie zie.', de: 'Ich freue mich, euch zu sehen.' }
    ],
    quest: {
      title: 'Wie geht es dir?', intro: 'Justus schreibt dir am Abend eine Nachricht. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Justus: Hoe voel je {{je|jij|jou}} vandaag?',
        'Ik: Goed! Ik ben zo {{blij|verheugd|gefreut}} dat ik hier ben.',
        'Justus: Heb je Peiks moeder al gezien? Vind je {{haar|zij|ze is}} aardig?',
        'Ik: Ja, heel lief. Ze heeft {{me|mijn|ik}} een sjaal gegeven.',
        'Justus: En de oom? Verveelt hij {{zich|hem|hij}} niet met al die Duitse woorden?',
        'Ik: Haha, nee. Ik verheug {{me|mij op|ik}} al op ons weekend samen.',
        'Justus: Ik ook. Ik bel {{je|jij|jouw}} morgen!'
      ],
      de: 'Justus: Wie fühlst du dich heute? – Ich: Gut! Ich freue mich so, dass ich hier bin. – Justus: Hast du Peiks Mutter schon gesehen? Findest du sie nett? – Ich: Ja, sehr lieb. Sie hat mir einen Schal geschenkt. – Justus: Und der Onkel? Langweilt er sich nicht mit all den deutschen Wörtern? – Ich: Haha, nein. Ich freue mich schon auf unser gemeinsames Wochenende. – Justus: Ich auch. Ich rufe dich morgen an!'
    },
    summary: [
      'Objekt: [[me, je, u, hem, haar, het, ons, jullie, ze]] – kein Unterschied mich/mir.',
      'Betont / nach Präposition: [[mij]], [[jou]]: [[voor jou]].',
      'Reflexiv: [[ik voel me]], [[hij voelt zich]], [[wij voelen ons]].',
      'Nicht reflexiv: [[blij zijn]], [[gaan zitten]], [[afspreken]], [[beslissen]].'
    ]
  }),

  W({
    id: 'gw-3', planet: 'Verwijzing', title: '„Er“ für Dinge: hij, het, die & dat',
    goal: 'Auf Dinge zurückverweisen wie Muttersprachler – de-Wörter sind „hij“!',
    concepts: [
      { h: 'de-Wörter → hij', p: 'Im Deutschen sagst du „sie“ für die Jacke und „er“ für den Tisch. Im Niederländischen sind **alle de-Wörter** [[hij]] (Objekt: [[hem]]): [[Waar is de sleutel? – Hij ligt op tafel.]] · [[Mooie jas! Waar heb je hem gekocht?]]', ex: [['Waar is de sleutel? – Hij ligt op tafel.', 'Wo ist der Schlüssel? – Er liegt auf dem Tisch.'], ['Mooie jas! Waar heb je hem gekocht?', 'Schöne Jacke! Wo hast du sie gekauft?'], ['De soep is lekker. Hij is nog warm.', 'Die Suppe ist lecker. Sie ist noch warm.']] },
      { h: 'het-Wörter → het', p: 'het-Wörter bleiben [[het]]: [[Het boek? Ik heb het gelezen.]] · [[Het huis is groot. Het heeft vier kamers.]] Der Besitz: [[zijn]] für beide: [[het huis en zijn tuin]].', ex: [['Het boek? Ik heb het gelezen.', 'Das Buch? Ich habe es gelesen.'], ['Het huis is groot. Het heeft vier kamers.', 'Das Haus ist groß. Es hat vier Zimmer.']] },
      { h: 'die und dat zum Zeigen', p: 'Gesprochen sehr häufig: [[die]] für de-Wörter, [[dat]] für het-Wörter – am Satzanfang: [[Die film? Die is echt goed.]] · [[Dat schilderij? Dat is van mij.]] Für Personen genauso: [[Ken je Ringo? Die is heel grappig.]]', ex: [['Die film? Die is echt goed.', 'Der Film? Der ist echt gut.'], ['Dat schilderij? Dat is van mij.', 'Das Bild? Das ist von mir.'], ['Ken je Ringo? Die is heel grappig.', 'Kennst du Ringo? Der ist sehr lustig.']] },
      { h: 'Mehrzahl → ze / die', p: 'Für Dinge in der Mehrzahl: [[ze]] oder [[die]]: [[De koekjes? Ze zijn op.]] (Die Kekse? Die sind alle.) · [[Waar zijn mijn handschoenen? – Die liggen in de gang.]]', ex: [['De koekjes? Ze zijn op.', 'Die Kekse? Die sind alle.'], ['Waar zijn mijn handschoenen? – Die liggen in de gang.', 'Wo sind meine Handschuhe? – Die liegen im Flur.']] }
    ],
    vocab: [
      ['de sleutel', 'der Schlüssel'], ['de jas', 'die Jacke'], ['de soep', 'die Suppe'], ['de tafel', 'der Tisch'],
      ['het boek', 'das Buch'], ['het huis', 'das Haus'], ['de kamer', 'das Zimmer'], ['de film', 'der Film'],
      ['het schilderij', 'das Gemälde'], ['de koekjes', 'die Kekse'], ['op zijn', 'alle sein, aufgebraucht'], ['de handschoenen', 'die Handschuhe'],
      ['de gang', 'der Flur'], ['grappig', 'lustig'], ['kopen', 'kaufen'], ['van mij', 'meins, von mir']
    ],
    pairs: [['hij', 'hem'], ['die', 'dat'], ['het', 'heet']],
    drills: [
      { t: 'mc', q: '„Wo ist die Tasse? – Sie steht auf dem Tisch.“ (de kop)', o: ['Waar is de kop? – Hij staat op tafel.', 'Waar is de kop? – Zij staat op tafel.', 'Waar is de kop? – Het staat op tafel.'], oNl: true, why: 'de-Wort → hij, egal ob im Deutschen „sie“.' },
      { t: 'mc', q: '„Schöne Jacke! Wo hast du sie gekauft?“', o: ['Mooie jas! Waar heb je hem gekocht?', 'Mooie jas! Waar heb je haar gekocht?', 'Mooie jas! Waar heb je het gekocht?'], oNl: true },
      { t: 'mc', q: '„Das Buch? Ich habe es gelesen.“', o: ['Het boek? Ik heb het gelezen.', 'Het boek? Ik heb hem gelezen.', 'Het boek? Ik heb die gelezen.'], oNl: true },
      { t: 'mc', q: '„Der Film? Der ist echt gut.“', o: ['Die film? Die is echt goed.', 'Die film? Dat is echt goed.', 'De film? Het is echt goed.'], oNl: true },
      { t: 'listen', nl: 'Waar is de sleutel? Hij ligt op tafel.', o: ['Waar is de sleutel? Hij ligt op tafel.', 'Waar is de sleutel? Het ligt op tafel.', 'Waar is de sleutel? Zij ligt op tafel.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'De soep is lekker. ___ is nog warm.', o: ['Hij', 'Zij', 'Het'], de: 'Die Suppe ist lecker. Sie ist noch warm.' },
      { t: 'gap', nl: 'Het huis is groot. ___ heeft vier kamers.', o: ['Het', 'Hij', 'Die'], de: 'Das Haus ist groß. Es hat vier Zimmer.' },
      { t: 'gap', nl: 'Dat schilderij? ___ is van mij.', o: ['Dat', 'Die', 'Hij'], de: 'Das Bild? Das ist von mir.' },
      { t: 'gap', nl: 'De koekjes? ___ zijn op.', o: ['Ze', 'Het', 'Hij'], de: 'Die Kekse? Die sind alle.' },
      { t: 'gap', nl: 'Ken je Ringo? ___ is heel grappig.', o: ['Die', 'Dat', 'Het'], de: 'Kennst du Ringo? Der ist sehr lustig.' },
      { t: 'order', nl: 'Mooie jas! Waar heb je hem gekocht?', de: 'Schöne Jacke! Wo hast du sie gekauft?' },
      { t: 'order', nl: 'Die liggen in de gang.', de: 'Die liegen im Flur.' },
      { t: 'speak', nl: 'Waar is de sleutel? Hij ligt op tafel.', de: 'Wo ist der Schlüssel? Er liegt auf dem Tisch.' },
      { t: 'speak', nl: 'Die film? Die is echt goed.', de: 'Der Film? Der ist echt gut.' }
    ],
    quest: {
      title: 'Wo ist das alles?', intro: 'Aufbruch zum Spaziergang – und niemand findet etwas. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Moeder: Waar is mijn sjaal? – Ik: {{Hij|Zij|Het}} hangt aan de kapstok.',
        'Vader: En de autosleutel? – Ik: Die {{ligt|zit|staat}} op de tafel.',
        'Peik: Heb je mijn muts gezien? – Ik: Ja, ik heb {{hem|haar|het}} in je tas gestopt.',
        'Zus: Het boek dat ik je gaf, heb je {{het|hem|die}} al gelezen?',
        'Ik: Ja! {{Dat|Die|Hij}} is echt prachtig.',
        'Oom: Waar zijn de koekjes? – Ik: {{Die|Dat|Het}} zijn helaas op!'
      ],
      de: 'Mutter: Wo ist mein Schal? – Ich: Er hängt an der Garderobe. – Vater: Und der Autoschlüssel? – Ich: Der liegt auf dem Tisch. – Peik: Hast du meine Mütze gesehen? – Ich: Ja, ich habe sie in deine Tasche gesteckt. – Schwester: Das Buch, das ich dir gegeben habe, hast du es schon gelesen? – Ich: Ja! Das ist wirklich wunderschön. – Onkel: Wo sind die Kekse? – Ich: Die sind leider alle!'
    },
    summary: [
      'de-Wörter → [[hij / hem]]: [[Hij ligt op tafel.]]',
      'het-Wörter → [[het]]: [[Ik heb het gelezen.]]',
      'Zeigen: [[die]] (de), [[dat]] (het): [[Die is goed.]]',
      'Mehrzahl: [[ze]] / [[die]]: [[Ze zijn op.]]'
    ]
  }),

  W({
    id: 'gw-4', planet: 'Voorzetsel', title: 'Verben mit festen Präpositionen',
    goal: 'Die wichtigsten Verb-Präposition-Paare – und wie man mit „er/waar“ danach fragt.',
    concepts: [
      { h: 'Anders als im Deutschen', p: 'Viele Paare weichen ab: warten **auf** = [[wachten op]] (gleich) – aber denken **an** = [[denken aan]], lieben = [[houden van]], Angst haben **vor** = [[bang zijn voor]], stolz **auf** = [[trots op]], böse **auf** = [[boos op]], lachen **über** = [[lachen om]].', ex: [['Ik wacht op de bus.', 'Ich warte auf den Bus.'], ['Ik denk aan je.', 'Ich denke an dich.'], ['Ik ben bang voor spinnen.', 'Ich habe Angst vor Spinnen.'], ['We lachen om zijn grap.', 'Wir lachen über seinen Witz.']] },
      { h: 'Gefühle & Interessen', p: '[[houden van]] (lieben, mögen) · [[genieten van]] (genießen) · [[dromen van]] (träumen von) · [[geïnteresseerd zijn in]] · [[zin hebben in]] (Lust haben auf) · [[verliefd zijn op]] · [[trots zijn op]] · [[jaloers zijn op]] (eifersüchtig auf)', ex: [['Ik geniet van de stilte.', 'Ich genieße die Stille.'], ['Ik droom van een eigen atelier.', 'Ich träume von einem eigenen Atelier.'], ['Ik ben trots op je.', 'Ich bin stolz auf dich.']] },
      { h: 'Handeln & Sprechen', p: '[[praten over]] (reden über) · [[kijken naar]] (anschauen) · [[luisteren naar]] (zuhören) · [[zorgen voor]] (sorgen für) · [[helpen met]] · [[beginnen met]] / [[stoppen met]] · [[vragen om]] (bitten um) vs. [[vragen naar]] (fragen nach) · [[geloven in]]', ex: [['We kijken naar een film.', 'Wir schauen einen Film.'], ['Luister naar me!', 'Hör mir zu!'], ['Ik zorg voor de kat.', 'Ich kümmere mich um die Katze.'], ['Hij vraagt om hulp.', 'Er bittet um Hilfe.'], ['Ze vraagt naar je boek.', 'Sie fragt nach deinem Buch.']] },
      { h: 'Nachfragen mit waar… und er…', p: 'Bei Dingen wird die Präposition zu **waar-/er-/daar-**: [[Waar wacht je op?]] (Worauf wartest du?) · [[Ik wacht erop.]] · [[Waar denk je aan?]] · [[Daar ben ik bang voor.]] Bei Personen bleibt sie: [[Op wie wacht je?]]', ex: [['Waar wacht je op?', 'Worauf wartest du?'], ['Waar denk je aan?', 'Woran denkst du?'], ['Daar ben ik niet bang voor.', 'Davor habe ich keine Angst.'], ['Op wie wacht je?', 'Auf wen wartest du?']] }
    ],
    vocab: [
      ['wachten op', 'warten auf'], ['denken aan', 'denken an'], ['houden van', 'lieben, mögen'], ['bang zijn voor', 'Angst haben vor'],
      ['lachen om', 'lachen über'], ['genieten van', 'genießen'], ['dromen van', 'träumen von'], ['geïnteresseerd in', 'interessiert an'],
      ['trots op', 'stolz auf'], ['boos op', 'böse auf'], ['praten over', 'reden über'], ['kijken naar', 'anschauen'],
      ['luisteren naar', 'zuhören'], ['zorgen voor', 'sorgen für, sich kümmern um'], ['vragen om', 'bitten um'], ['vragen naar', 'fragen nach'],
      ['geloven in', 'glauben an'], ['stoppen met', 'aufhören mit'], ['de grap', 'der Witz'], ['de spin', 'die Spinne']
    ],
    pairs: [['vragen om', 'vragen naar'], ['denken aan', 'denken over'], ['op', 'om']],
    drills: [
      { t: 'mc', q: '„Ich genieße die Stille.“', o: ['Ik geniet van de stilte.', 'Ik geniet de stilte.', 'Ik geniet op de stilte.'], oNl: true },
      { t: 'mc', q: '„Wir lachen über seinen Witz.“', o: ['We lachen om zijn grap.', 'We lachen over zijn grap.', 'We lachen op zijn grap.'], oNl: true },
      { t: 'mc', q: '„Er bittet um Hilfe.“', o: ['Hij vraagt om hulp.', 'Hij vraagt naar hulp.', 'Hij bidt om hulp.'], oNl: true, why: 'vragen om = bitten um; vragen naar = fragen nach.' },
      { t: 'mc', q: '„Worauf wartest du?“', o: ['Waar wacht je op?', 'Op wat wacht je?', 'Wat wacht je op?'], oNl: true },
      { t: 'mc', q: '„Hör mir zu!“', o: ['Luister naar me!', 'Luister me!', 'Hoor me toe!'], oNl: true },
      { t: 'listen', nl: 'Ik droom van een eigen atelier.', o: ['Ik droom van een eigen atelier.', 'Ik droom over een eigen atelier.', 'Ik denk aan een eigen atelier.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik ben bang ___ spinnen.', o: ['voor', 'van', 'op'], de: 'Ich habe Angst vor Spinnen.' },
      { t: 'gap', nl: 'Ik ben trots ___ je.', o: ['op', 'aan', 'van'], de: 'Ich bin stolz auf dich.' },
      { t: 'gap', nl: 'We kijken ___ een film.', o: ['naar', 'op', 'aan'], de: 'Wir schauen einen Film.' },
      { t: 'gap', nl: 'Ik zorg ___ de kat.', o: ['voor', 'om', 'over'], de: 'Ich kümmere mich um die Katze.' },
      { t: 'gap', nl: 'Ze is geïnteresseerd ___ kunst.', o: ['in', 'aan', 'voor'], de: 'Sie interessiert sich für Kunst.' },
      { t: 'gap', nl: 'Daar ben ik niet bang ___.', o: ['voor', 'van', 'om'], de: 'Davor habe ich keine Angst.' },
      { t: 'order', nl: 'Waar denk je aan?', de: 'Woran denkst du?' },
      { t: 'order', nl: 'We praten over het nieuwe boek.', de: 'Wir reden über das neue Buch.' },
      { t: 'speak', nl: 'Ik geniet van elke dag met jullie.', de: 'Ich genieße jeden Tag mit euch.' },
      { t: 'speak', nl: 'Ik geloof in een vegan toekomst.', de: 'Ich glaube an eine vegane Zukunft.' }
    ],
    quest: {
      title: 'Abend am Kamin', intro: 'Alle sitzen am Kamin und reden über Träume. Wähle in jeder Lücke die richtige Präposition.',
      text: [
        'Vader: Waar droom jij {{van|over|op}}?',
        'Ik: Ik droom {{van|aan|in}} een eigen atelier aan zee.',
        'Moeder: Wat mooi. Ik ben zo trots {{op|aan|van}} mijn zoon en op jou.',
        'Oom: Ik ben altijd bang {{voor|van|om}} de winter. Zo donker!',
        'Ik: Ik geniet er juist {{van|om|op}}: kaarsen, thee, stilte.',
        'Peik: Waar denk je {{aan|op|over}}, schat?',
        'Ik: Ik denk {{aan|om|van}} volgend jaar. Dan wil ik een gedicht in het Nederlands voordragen.'
      ],
      de: 'Vater: Wovon träumst du? – Ich: Ich träume von einem eigenen Atelier am Meer. – Mutter: Wie schön. Ich bin so stolz auf meinen Sohn und auf dich. – Onkel: Ich habe immer Angst vor dem Winter. So dunkel! – Ich: Ich genieße ihn gerade: Kerzen, Tee, Stille. – Peik: Woran denkst du, Schatz? – Ich: Ich denke an nächstes Jahr. Dann will ich ein Gedicht auf Niederländisch vortragen.'
    },
    summary: [
      'Gleich: [[wachten op]], [[trots op]], [[praten over]].',
      'Anders: [[houden van]], [[bang voor]], [[lachen om]], [[genieten van]], [[kijken naar]].',
      '[[vragen om]] = bitten um · [[vragen naar]] = fragen nach.',
      'Bei Dingen: [[Waar wacht je op?]] · [[Ik wacht erop.]] · [[Daar ben ik bang voor.]]'
    ]
  }),

  W({
    id: 'gw-5', planet: 'Middenveld', title: 'Satzmitte: Zeit – Art – Ort & wo „niet“ steht',
    goal: 'Längere Sätze sicher ordnen und „niet“ an die richtige Stelle setzen.',
    concepts: [
      { h: 'Zeit – Art – Ort (wann – wie – wo)', p: 'In der Satzmitte gilt meist: **Zeit**, dann **Art und Weise**, dann **Ort**: [[Ik ga morgen met de trein naar Utrecht.]] Die Zeit darf auch nach vorne – dann Inversion: [[Morgen ga ik met de trein naar Utrecht.]]', ex: [['Ik ga morgen met de trein naar Utrecht.', 'Ich fahre morgen mit dem Zug nach Utrecht.'], ['Morgen ga ik met de trein naar Utrecht.', 'Morgen fahre ich mit dem Zug nach Utrecht.'], ['We hebben gisteren heerlijk in het park gewandeld.', 'Wir sind gestern herrlich im Park spazieren gegangen.']] },
      { h: 'niet: ans Ende …', p: 'Verneint **niet** den ganzen Satz, steht es nach dem Objekt mit Artikel und nach Zeitangaben – oft ganz am Ende: [[Ik zie de man niet.]] · [[Ik kom morgen niet.]] · [[Ik begrijp het niet.]]', ex: [['Ik zie de man niet.', 'Ich sehe den Mann nicht.'], ['Ik kom morgen niet.', 'Ich komme morgen nicht.'], ['Ik begrijp het niet.', 'Ich verstehe es nicht.']] },
      { h: '… aber vor diesen Teilen', p: '**niet** steht **vor**: Adjektiv ([[Het is niet duur.]]), Präpositionalgruppe / Ort ([[Ik ga niet naar huis.]]), Partizip und Infinitiv am Ende ([[Ik heb het niet gedaan.]] · [[Ik kan niet komen.]]) und trennbaren Vorsilben ([[Ik bel je niet op.]]).', ex: [['Het is niet duur.', 'Es ist nicht teuer.'], ['Ik ga niet naar huis.', 'Ich gehe nicht nach Hause.'], ['Ik heb het niet gedaan.', 'Ich habe es nicht getan.'], ['Ik kan vanavond niet komen.', 'Ich kann heute Abend nicht kommen.']] },
      { h: 'Teilverneinung', p: 'Willst du nur **einen** Teil verneinen, steht **niet** direkt davor – oft mit **maar** als Gegensatz: [[Niet ik, maar Peik heeft gekookt.]] · [[Ik ga niet morgen, maar overmorgen.]]', ex: [['Niet ik, maar Peik heeft gekookt.', 'Nicht ich, sondern Peik hat gekocht.'], ['Ik ga niet morgen, maar overmorgen.', 'Ich fahre nicht morgen, sondern übermorgen.']] }
    ],
    vocab: [
      ['de trein', 'der Zug'], ['morgen', 'morgen'], ['overmorgen', 'übermorgen'], ['gisteren', 'gestern'],
      ['wandelen', 'spazieren gehen'], ['het park', 'der Park'], ['duur', 'teuer'], ['goedkoop', 'günstig'],
      ['naar huis', 'nach Hause'], ['vanavond', 'heute Abend'], ['opbellen', 'anrufen'], ['maar', 'aber; sondern'],
      ['meestal', 'meistens'], ['nooit', 'nie'], ['altijd', 'immer'], ['vaak', 'oft']
    ],
    pairs: [['niet', 'niets'], ['morgen', 'overmorgen'], ['nooit', 'nu']],
    drills: [
      { t: 'mc', q: '„Ich fahre morgen mit dem Zug nach Utrecht.“', o: ['Ik ga morgen met de trein naar Utrecht.', 'Ik ga met de trein naar Utrecht morgen.', 'Ik ga naar Utrecht morgen met de trein.'], oNl: true, why: 'Zeit – Art – Ort.' },
      { t: 'mc', q: '„Ich sehe den Mann nicht.“', o: ['Ik zie de man niet.', 'Ik zie niet de man.', 'Ik niet zie de man.'], oNl: true },
      { t: 'mc', q: '„Ich habe es nicht getan.“', o: ['Ik heb het niet gedaan.', 'Ik heb het gedaan niet.', 'Ik heb niet het gedaan.'], oNl: true },
      { t: 'mc', q: '„Es ist nicht teuer.“', o: ['Het is niet duur.', 'Het is duur niet.', 'Het niet is duur.'], oNl: true },
      { t: 'mc', q: '„Nicht ich, sondern Peik hat gekocht.“', o: ['Niet ik, maar Peik heeft gekookt.', 'Niet ik, maar Peik heeft gekocht.', 'Ik niet, dan Peik heeft gekookt.'], oNl: true, why: 'koken → gekookt; gekocht kommt von kopen.' },
      { t: 'listen', nl: 'Ik kan vanavond niet komen.', o: ['Ik kan vanavond niet komen.', 'Ik kan vanavond komen.', 'Ik kom vanavond niet.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik kom morgen ___.', o: ['niet', 'geen', 'nee'], de: 'Ich komme morgen nicht.' },
      { t: 'gap', nl: 'Ik ga ___ naar huis.', o: ['niet', 'geen', 'nooit niet'], de: 'Ich gehe nicht nach Hause.' },
      { t: 'gap', nl: 'Ik bel je niet ___.', o: ['op', 'aan', 'af'], de: 'Ich rufe dich nicht an.' },
      { t: 'gap', nl: 'Ik ga niet morgen, ___ overmorgen.', o: ['maar', 'dan', 'of'], de: 'Ich fahre nicht morgen, sondern übermorgen.' },
      { t: 'order', nl: 'Morgen ga ik met de trein naar Utrecht.', de: 'Morgen fahre ich mit dem Zug nach Utrecht.' },
      { t: 'order', nl: 'We hebben gisteren heerlijk in het park gewandeld.', de: 'Wir sind gestern herrlich im Park spazieren gegangen.' },
      { t: 'order', nl: 'Ik heb het boek nog niet gelezen.', de: 'Ich habe das Buch noch nicht gelesen.' },
      { t: 'speak', nl: 'Ik begrijp het niet helemaal.', de: 'Ich verstehe es nicht ganz.' },
      { t: 'speak', nl: 'Het is niet erg.', de: 'Das ist nicht schlimm.' }
    ],
    quest: {
      title: 'Planänderung', intro: 'Ihr plant den zweiten Weihnachtstag. Wähle in jeder Lücke das passende Wort an der richtigen Stelle.',
      text: [
        'Vader: Gaan we morgen naar oma? – Ik: Nee, we gaan {{niet|geen|nee}} morgen, maar overmorgen.',
        'Moeder: Waarom? – Peik: Ik kan morgen {{niet|geen|nooit niet}} rijden, de auto is kapot.',
        'Ik: We gaan dus overmorgen {{met de trein naar Gouda|naar Gouda met de trein|met naar Gouda de trein}}.',
        'Vader: Is dat {{niet|geen|nee}} duur?',
        'Ik: Nee, het is helemaal niet {{duur|duurder|dure}}. En oma vindt het niet erg.',
        'Peik: Ik heb haar nog {{niet|geen|nooit}} gebeld. Dat doe ik zo.'
      ],
      de: 'Vater: Fahren wir morgen zu Oma? – Ich: Nein, wir fahren nicht morgen, sondern übermorgen. – Mutter: Warum? – Peik: Ich kann morgen nicht fahren, das Auto ist kaputt. – Ich: Wir fahren also übermorgen mit dem Zug nach Gouda. – Vater: Ist das nicht teuer? – Ich: Nein, es ist überhaupt nicht teuer. Und Oma macht es nichts aus. – Peik: Ich habe sie noch nicht angerufen. Das mache ich gleich.'
    },
    summary: [
      'Satzmitte: **Zeit – Art – Ort**: [[morgen met de trein naar Utrecht]].',
      '[[niet]] am Ende: [[Ik zie de man niet.]] · [[Ik kom morgen niet.]]',
      '[[niet]] davor: Adjektiv, Ort, Partizip/Infinitiv: [[niet duur]], [[niet naar huis]], [[niet gedaan]].',
      'Teilverneinung: [[niet morgen, maar overmorgen]].'
    ]
  }),

  W({
    id: 'gw-6', planet: 'Voegwoord', title: 'Bindewörter & Plusquamperfekt',
    goal: 'Sätze verbinden wie im Erzählen: obwohl, während, sodass, bevor, nachdem, bis, sobald – und „hatte gemacht“.',
    concepts: [
      { h: 'Die wichtigsten Bindewörter', p: 'Alle schicken das Verb **ans Ende**: [[hoewel]] (obwohl) · [[terwijl]] (während) · [[zodat]] (sodass) · [[voordat]] (bevor) · [[nadat]] (nachdem) · [[totdat]] (bis) · [[zodra]] (sobald) · [[sinds]] (seit) · [[tenzij]] (es sei denn) · [[alsof]] (als ob)', ex: [['Hoewel het koud is, gaan we wandelen.', 'Obwohl es kalt ist, gehen wir spazieren.'], ['Ik kook terwijl jij de tafel dekt.', 'Ich koche, während du den Tisch deckst.'], ['Bel me zodra je er bent.', 'Ruf mich an, sobald du da bist.'], ['Ik wacht totdat je klaar bent.', 'Ich warte, bis du fertig bist.']] },
      { h: 'Vorne → Inversion', p: 'Steht der Nebensatz vorne, folgt sofort das Verb des Hauptsatzes: [[Voordat we eten, steken we de kaarsen aan.]] · [[Zodra ik thuis ben, bel ik je.]]', ex: [['Voordat we eten, steken we de kaarsen aan.', 'Bevor wir essen, zünden wir die Kerzen an.'], ['Zodra ik thuis ben, bel ik je.', 'Sobald ich zu Hause bin, rufe ich dich an.']] },
      { h: 'Plusquamperfekt: had / was + Partizip', p: 'Was **noch früher** passiert ist: [[Ik had al gegeten.]] (Ich hatte schon gegessen) · [[Hij was al vertrokken.]] (Er war schon abgefahren). Wie im Deutschen: **zijn** bei Bewegung zum Ziel und Zustandsänderung.', ex: [['Ik had al gegeten.', 'Ich hatte schon gegessen.'], ['Toen we aankwamen, was hij al vertrokken.', 'Als wir ankamen, war er schon abgefahren.'], ['Ik had het nog nooit gezien.', 'Ich hatte es noch nie gesehen.']] },
      { h: 'nadat + Plusquamperfekt', p: 'Die typische Erzähl-Kombi: [[Nadat we hadden gegeten, gingen we wandelen.]] Im Nebensatz geht auch [[gegeten hadden]] – beide Reihenfolgen sind richtig.', ex: [['Nadat we hadden gegeten, gingen we wandelen.', 'Nachdem wir gegessen hatten, gingen wir spazieren.'], ['Nadat ik het boek had gelezen, begreep ik alles.', 'Nachdem ich das Buch gelesen hatte, verstand ich alles.']] },
      { h: 'alsof & tenzij', p: '[[Hij doet alsof hij niets weet.]] (Er tut so, als ob er nichts wüsste.) · [[We gaan morgen naar zee, tenzij het regent.]] (… es sei denn, es regnet.)', ex: [['Hij doet alsof hij niets weet.', 'Er tut so, als ob er nichts wüsste.'], ['We gaan naar zee, tenzij het regent.', 'Wir fahren ans Meer, es sei denn, es regnet.']] }
    ],
    vocab: [
      ['hoewel', 'obwohl'], ['terwijl', 'während'], ['zodat', 'sodass'], ['voordat', 'bevor'],
      ['nadat', 'nachdem'], ['totdat', 'bis'], ['zodra', 'sobald'], ['sinds', 'seit'],
      ['tenzij', 'es sei denn'], ['alsof', 'als ob'], ['vertrekken', 'abfahren, aufbrechen'], ['aankomen', 'ankommen'],
      ['de kaars', 'die Kerze'], ['aansteken', 'anzünden'], ['klaar', 'fertig'], ['nog nooit', 'noch nie']
    ],
    pairs: [['voordat', 'nadat'], ['zodat', 'zodra'], ['terwijl', 'totdat']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[terwijl]]?', o: ['während', 'weil', 'bis'] },
      { t: 'mc', q: 'Was bedeutet [[zodra]]?', o: ['sobald', 'sodass', 'sowieso'] },
      { t: 'mc', q: 'Was bedeutet [[tenzij]]?', o: ['es sei denn', 'zehnmal', 'bis zu'] },
      { t: 'mc', q: '„Obwohl es kalt ist, gehen wir spazieren.“', o: ['Hoewel het koud is, gaan we wandelen.', 'Hoewel het is koud, we gaan wandelen.', 'Hoewel het koud is, we gaan wandelen.'], oNl: true, why: 'Verb ans Ende, dann Inversion.' },
      { t: 'mc', q: '„Ich hatte schon gegessen.“', o: ['Ik had al gegeten.', 'Ik was al gegeten.', 'Ik heb al gegeten gehad.'], oNl: true },
      { t: 'listen', nl: 'Bel me zodra je er bent.', o: ['Bel me zodra je er bent.', 'Bel me zodat je er bent.', 'Bel me als je er was.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik wacht ___ je klaar bent.', o: ['totdat', 'nadat', 'zodat'], de: 'Ich warte, bis du fertig bist.' },
      { t: 'gap', nl: '___ we eten, steken we de kaarsen aan.', o: ['Voordat', 'Nadat', 'Terwijl'], de: 'Bevor wir essen, zünden wir die Kerzen an.' },
      { t: 'gap', nl: 'Toen we aankwamen, ___ hij al vertrokken.', o: ['was', 'had', 'is'], de: 'Als wir ankamen, war er schon abgefahren.' },
      { t: 'gap', nl: 'Nadat we hadden ___, gingen we wandelen.', o: ['gegeten', 'eten', 'aten'], de: 'Nachdem wir gegessen hatten, gingen wir spazieren.' },
      { t: 'gap', nl: 'Hij doet ___ hij niets weet.', o: ['alsof', 'als', 'of'], de: 'Er tut so, als ob er nichts wüsste.' },
      { t: 'gap', nl: 'Ik praat langzaam, ___ iedereen me begrijpt.', o: ['zodat', 'zodra', 'tenzij'], de: 'Ich spreche langsam, sodass mich alle verstehen.' },
      { t: 'order', nl: 'Zodra ik thuis ben, bel ik je.', de: 'Sobald ich zu Hause bin, rufe ich dich an.' },
      { t: 'order', nl: 'Ik kook terwijl jij de tafel dekt.', de: 'Ich koche, während du den Tisch deckst.' },
      { t: 'speak', nl: 'Ik had het nog nooit gezien.', de: 'Ich hatte es noch nie gesehen.' },
      { t: 'speak', nl: 'We gaan naar zee, tenzij het regent.', de: 'Wir fahren ans Meer, es sei denn, es regnet.' }
    ],
    quest: {
      title: 'Wie wir uns kennengelernt haben', intro: 'Die Tante will die Geschichte hören, wie du Peik kennengelernt hast. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Ik: {{Voordat|Nadat|Terwijl}} ik Peik ontmoette, had ik nog nooit een Nederlander gekend.',
        'Ik: Ik stond op een podium in Berlijn, {{terwijl|totdat|tenzij}} hij in het publiek zat.',
        'Ik: Nadat ik mijn gedicht had {{voorgedragen|voordragen|droeg voor}}, kwam hij naar me toe.',
        'Ik: Hij deed {{alsof|als|of}} hij alles had begrepen – maar hij sprak nauwelijks Duits!',
        'Ik: {{Hoewel|Zodra|Zodat}} we elkaar bijna niet verstonden, hebben we uren gepraat.',
        'Ik: Toen ik thuiskwam, {{had|was|heeft}} hij me al een bericht gestuurd.',
        'Tante: Wat romantisch! Ik blijf luisteren {{totdat|nadat|sinds}} je alles hebt verteld.'
      ],
      de: 'Ich: Bevor ich Peik traf, hatte ich noch nie einen Niederländer gekannt. Ich stand in Berlin auf einer Bühne, während er im Publikum saß. Nachdem ich mein Gedicht vorgetragen hatte, kam er zu mir. Er tat so, als ob er alles verstanden hätte – aber er sprach kaum Deutsch! Obwohl wir uns fast nicht verstanden, haben wir stundenlang geredet. Als ich nach Hause kam, hatte er mir schon eine Nachricht geschickt. – Tante: Wie romantisch! Ich höre zu, bis du alles erzählt hast.'
    },
    summary: [
      'Verb ans Ende: [[hoewel, terwijl, zodat, voordat, nadat, totdat, zodra, sinds, tenzij, alsof]].',
      'Nebensatz vorne → Inversion: [[Zodra ik thuis ben, bel ik je.]]',
      'Plusquamperfekt: [[Ik had al gegeten.]] · [[Hij was al vertrokken.]]',
      'Erzähl-Kombi: [[Nadat we hadden gegeten, gingen we wandelen.]]'
    ]
  }),

  W({
    id: 'gw-7', planet: 'Gebiedende wijs', title: 'Imperativ, höfliche Bitten & „hoeven“',
    goal: 'Auffordern, bitten, erlauben – und den wichtigen Unterschied zwischen „moeten“ und „hoeven“.',
    concepts: [
      { h: 'Der Imperativ = Stamm', p: 'Einfach der Stamm, für alle gleich: [[Kom!]] · [[Kijk!]] · [[Ga zitten.]] · [[Wacht even.]] Ausnahme **zijn**: [[Wees voorzichtig!]] (Sei vorsichtig!) · [[Wees maar niet bang.]]', ex: [['Kom binnen!', 'Komm rein!'], ['Wacht even.', 'Warte kurz.'], ['Wees voorzichtig!', 'Sei vorsichtig!'], ['Doe de deur dicht, alsjeblieft.', 'Mach bitte die Tür zu.']] },
      { h: 'Weich machen mit maar, even, eens', p: 'Nackte Imperative klingen streng. Niederländer polstern: [[Kom maar binnen.]] (Komm ruhig rein) · [[Kijk eens!]] (Schau mal!) · [[Wacht even.]] · [[Pak maar.]] (Nimm ruhig.) · [[Zeg het maar.]] (Sag ruhig / Was darf es sein?)', ex: [['Kom maar binnen.', 'Komm ruhig rein.'], ['Kijk eens wat ik heb!', 'Schau mal, was ich habe!'], ['Zeg het maar.', 'Sag ruhig. / Was darf es sein?'], ['Neem gerust nog een stukje.', 'Nimm ruhig noch ein Stück.']] },
      { h: 'Höfliche Bitten', p: 'Mit **u**: [[Komt u binnen.]] · Fragen sind höflicher: [[Kun je even helpen?]] · [[Wil je het zout aangeven?]] · [[Zou je dat willen doen?]] · Sehr höflich: [[Zou u zo vriendelijk willen zijn om …?]]', ex: [['Kun je het raam even opendoen?', 'Kannst du kurz das Fenster öffnen?'], ['Wil je me het zout aangeven?', 'Reichst du mir das Salz?'], ['Zou je dat voor me willen doen?', 'Würdest du das für mich tun?']] },
      { h: 'moeten vs. hoeven', p: 'Die große Falle: **niet moeten** heißt oft „nicht dürfen / sollen“! „Nicht müssen“ heißt [[niet hoeven]] (+ te): [[Je hoeft niet te komen.]] = Du musst nicht kommen. · [[Je moet niet komen.]] = Du sollst nicht kommen! · Kurz: [[Dat hoeft niet.]] = Nicht nötig.', ex: [['Je hoeft niet te komen.', 'Du musst nicht kommen.'], ['Je moet dat niet doen.', 'Das solltest du nicht tun.'], ['Dat hoeft niet, dank je.', 'Das ist nicht nötig, danke.'], ['Hoef ik niets mee te nemen?', 'Muss ich nichts mitbringen?']] }
    ],
    vocab: [
      ['kom binnen', 'komm herein'], ['wacht even', 'warte kurz'], ['wees', 'sei (Imperativ von zijn)'], ['voorzichtig', 'vorsichtig'],
      ['dichtdoen', 'zumachen'], ['opendoen', 'aufmachen'], ['maar', 'ruhig (weichmachend)'], ['eens', 'mal'],
      ['even', 'kurz, mal'], ['gerust', 'ruhig, ohne Bedenken'], ['pakken', 'nehmen, greifen'], ['aangeven', 'reichen'],
      ['het zout', 'das Salz'], ['het raam', 'das Fenster'], ['hoeven', 'müssen (verneint: nicht müssen)'], ['niet hoeven', 'nicht müssen']
    ],
    pairs: [['moeten', 'hoeven'], ['wees', 'was'], ['eens', 'eenmaal']],
    drills: [
      { t: 'mc', q: '„Du musst nicht kommen.“', o: ['Je hoeft niet te komen.', 'Je moet niet komen.', 'Je hoeft niet komen te.'], oNl: true, why: '„Je moet niet komen“ = Du sollst nicht kommen!' },
      { t: 'mc', q: 'Was bedeutet [[Je moet dat niet doen.]]?', o: ['Das solltest du nicht tun.', 'Das musst du nicht tun.', 'Das kannst du nicht tun.'] },
      { t: 'mc', q: '„Sei vorsichtig!“', o: ['Wees voorzichtig!', 'Ben voorzichtig!', 'Zijn voorzichtig!'], oNl: true },
      { t: 'mc', q: 'Was bedeutet [[Dat hoeft niet.]]?', o: ['Das ist nicht nötig.', 'Das geht nicht.', 'Das darf nicht sein.'] },
      { t: 'mc', q: 'Was klingt am freundlichsten?', o: ['Kom maar binnen.', 'Kom binnen!', 'Je moet binnenkomen.'], oNl: true },
      { t: 'listen', nl: 'Kijk eens wat ik heb!', o: ['Kijk eens wat ik heb!', 'Kijk, wat ik had!', 'Kijk even waar ik ben!'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Je ___ niet te komen.', o: ['hoeft', 'moet', 'mag'], de: 'Du musst nicht kommen.' },
      { t: 'gap', nl: '___ voorzichtig, het is glad!', o: ['Wees', 'Ben', 'Bent'], de: 'Sei vorsichtig, es ist glatt!' },
      { t: 'gap', nl: 'Neem ___ nog een stukje.', o: ['gerust', 'gerustig', 'geruststellend'], de: 'Nimm ruhig noch ein Stück.' },
      { t: 'gap', nl: 'Kun je het raam even ___?', o: ['opendoen', 'opengedaan', 'doet open'], de: 'Kannst du kurz das Fenster öffnen?' },
      { t: 'gap', nl: 'Hoef ik niets mee te ___?', o: ['nemen', 'genomen', 'neemt'], de: 'Muss ich nichts mitbringen?' },
      { t: 'order', nl: 'Zou je dat voor me willen doen?', de: 'Würdest du das für mich tun?' },
      { t: 'order', nl: 'Doe de deur dicht, alsjeblieft.', de: 'Mach bitte die Tür zu.' },
      { t: 'speak', nl: 'Dat hoeft niet, dank je.', de: 'Das ist nicht nötig, danke.' },
      { t: 'speak', nl: 'Wacht even, ik kom eraan.', de: 'Warte kurz, ich komme.' }
    ],
    quest: {
      title: 'Kochen mit Schwiegermama', intro: 'Ihr kocht zusammen ein veganes Weihnachtsessen. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Moeder: Kom {{maar|eens|even niet}} binnen in de keuken!',
        'Ik: Zal ik helpen? – Moeder: Nee hoor, dat {{hoeft|moet|mag}} niet. Ga lekker zitten.',
        'Ik: {{Kijk|Kijkt|Gekeken}} eens, ik heb een vegan taart meegenomen!',
        'Moeder: Wat lief! Kun je de oven even {{aanzetten|aangezet|zet aan}}?',
        'Moeder: {{Wees|Ben|Zijn}} voorzichtig, de pan is heet.',
        'Ik: Moet ik de jus zonder boter maken? – Moeder: Ja, je {{mag|hoeft|wilt}} er geen boter in doen, anders is hij niet vegan.',
        'Moeder: En je hoeft morgen niets mee te {{nemen|genomen|neemt}}. Alles is er al!'
      ],
      de: 'Mutter: Komm ruhig rein in die Küche! – Ich: Soll ich helfen? – Mutter: Nein, das ist nicht nötig. Setz dich gemütlich hin. – Ich: Schau mal, ich habe einen veganen Kuchen mitgebracht! – Mutter: Wie lieb! Kannst du kurz den Ofen anmachen? – Mutter: Sei vorsichtig, die Pfanne ist heiß. – Ich: Soll ich die Soße ohne Butter machen? – Mutter: Ja, du darfst keine Butter hineintun, sonst ist sie nicht vegan. – Mutter: Und du musst morgen nichts mitbringen. Es ist schon alles da!'
    },
    summary: [
      'Imperativ = Stamm: [[Kom!]] [[Wacht even.]] – zijn: [[Wees voorzichtig!]]',
      'Weicher: [[Kom maar binnen.]] · [[Kijk eens!]] · [[Neem gerust …]]',
      'Höflich: [[Kun je even …?]] · [[Zou je … willen …?]]',
      '[[niet hoeven]] = nicht müssen: [[Je hoeft niet te komen.]] · [[niet moeten]] = nicht sollen!'
    ]
  })
];

export const overviewGW = {
  title: 'Grammatik-Werkstatt',
  points: [
    'Gerade dabei: [[Ik ben aan het koken.]] · [[Ik zit te lezen.]]',
    'Pronomen: [[me, hem, haar, ons, ze]] · reflexiv [[ik voel me]] – aber [[blij zijn]] = sich freuen.',
    'de-Wörter → [[hij]]: [[Waar is de sleutel? Hij ligt op tafel.]]',
    'Feste Präpositionen: [[houden van]], [[bang voor]], [[wachten op]] · [[Waar wacht je op?]]',
    'Satzmitte: Zeit – Art – Ort; [[niet]] am Ende oder vor Adjektiv/Ort/Partizip.',
    'Bindewörter mit Verb am Ende; Plusquamperfekt [[Ik had al gegeten.]]',
    'Imperativ mit [[maar/eens/even]]; [[niet hoeven]] = nicht müssen.'
  ]
};
