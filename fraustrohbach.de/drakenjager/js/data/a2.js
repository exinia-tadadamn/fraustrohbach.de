// Level A2 – Der Feiertags-Nebel: Vergangenheit, Pläne und Smalltalk.

export default [
  {
    id: 'a2-1', level: 'A2', planet: 'Kofschip', title: 'Vergangenheit: Perfekt mit ’t kofschip',
    goal: 'Erzählen, was passiert ist – mit einer einzigen Merkregel für -t oder -d.',
    concepts: [
      { h: 'Perfekt = hebben/zijn + ge-…', p: 'Wie im Deutschen: Hilfsverb auf Platz 2, Partizip ans **Ende**.', ex: [['Ik heb gewerkt.', 'Ich habe gearbeitet.'], ['Wij hebben veel gegeten.', 'Wir haben viel gegessen.'], ['Hij is naar huis gegaan.', 'Er ist nach Hause gegangen.']] },
      { h: 'Die Merkregel ’t kofschip', p: 'Regelmäßige Verben: **ge- + Stamm + t oder d**. Endet der Stamm auf einen Buchstaben aus [[’t kofschip]] (**t, k, f, s, ch, p**), kommt **-t**, sonst **-d**. Bei Verben auf -ven/-zen gilt der Buchstabe des **Infinitivs**: [[leven]] → [[geleefd]], [[reizen]] → [[gereisd]].', ex: [['werken → gewerkt', 'k ist in kofschip → t'], ['wonen → gewoond', 'n nicht → d'], ['fietsen → gefietst', 's → t'], ['spelen → gespeeld', 'l → d']] },
      { h: 'Kein ge- bei be-, ver-, ge-, her-, ont-', p: 'Hat das Verb schon eine unbetonte Vorsilbe, entfällt **ge-** – wie im Deutschen („bezahlt“).', ex: [['betalen → betaald', 'bezahlt'], ['vertellen → verteld', 'erzählt'], ['beginnen → begonnen', 'begonnen']] },
      { h: 'Starke Verben – auswendig lernen', p: 'Viele ähneln dem Deutschen: [[eten – gegeten]], [[drinken – gedronken]], [[zien – gezien]], [[lezen – gelezen]], [[schrijven – geschreven]], [[krijgen – gekregen]], [[kopen – gekocht]], [[doen – gedaan]], [[zeggen – gezegd]], [[brengen – gebracht]], [[denken – gedacht]].', ex: [['Ik heb een boek gelezen.', 'Ich habe ein Buch gelesen.'], ['Wat heb je gekregen?', 'Was hast du bekommen?']] },
      { h: 'hebben oder zijn?', p: '**zijn** bei Bewegung **zu einem Ziel** und Zustandsänderung: [[gaan, komen, blijven, worden, zijn, vertrekken, beginnen]]. Ohne Ziel nimmt man **hebben**: [[Ik heb gefietst]] – aber [[Ik ben naar Utrecht gefietst]].', ex: [['Ik ben in Utrecht geweest.', 'Ich bin in Utrecht gewesen.'], ['Zij is thuis gebleven.', 'Sie ist zu Hause geblieben.'], ['We zijn om acht uur begonnen.', 'Wir haben um acht angefangen.']] }
    ],
    vocab: [
      ['gisteren', 'gestern'], ['vorige week', 'letzte Woche'], ['al', 'schon'], ['nog niet', 'noch nicht'], ['gewerkt', 'gearbeitet'],
      ['gewoond', 'gewohnt'], ['gespeeld', 'gespielt'], ['gekookt', 'gekocht (Essen)'], ['gefietst', 'Rad gefahren'], ['gereisd', 'gereist'],
      ['gegeten', 'gegessen'], ['gedronken', 'getrunken'], ['gezien', 'gesehen'], ['gelezen', 'gelesen'], ['gegaan', 'gegangen'],
      ['gekomen', 'gekommen'], ['geweest', 'gewesen'], ['gebleven', 'geblieben'], ['gekregen', 'bekommen'], ['gekocht', 'gekauft'],
      ['gedaan', 'getan'], ['gezegd', 'gesagt'], ['betaald', 'bezahlt'], ['verteld', 'erzählt']
    ],
    pairs: [['gekookt', 'gekocht'], ['gewerkt', 'gewoond'], ['gezien', 'gezegd']],
    drills: [
      { t: 'mc', q: 'Partizip von [[werken]]?', o: ['gewerkt', 'gewerkd', 'gewerken'], oNl: true, why: 'k ist in ’t kofschip → -t.' },
      { t: 'mc', q: 'Partizip von [[wonen]]?', o: ['gewoond', 'gewoont', 'gewond'], oNl: true, why: 'n nicht in kofschip → -d; oo bleibt in geschlossener Silbe.' },
      { t: 'mc', q: 'Partizip von [[spelen]]?', o: ['gespeeld', 'gespeelt', 'gespeld'], oNl: true },
      { t: 'mc', q: 'Partizip von [[koken]] (kochen)?', o: ['gekookt', 'gekookd', 'gekocht'], oNl: true, why: 'gekocht kommt von kopen (kaufen)!' },
      { t: 'mc', q: 'Partizip von [[reizen]]?', o: ['gereisd', 'gereist', 'gereizd'], oNl: true, why: 'Infinitiv hat z (nicht in kofschip) → -d, aber geschrieben mit s.' },
      { t: 'mc', q: 'Partizip von [[betalen]]?', o: ['betaald', 'gebetaald', 'betaalt'], oNl: true, why: 'Vorsilbe be- → kein ge-.' },
      { t: 'mc', q: 'Partizip von [[kopen]] (kaufen)?', o: ['gekocht', 'gekoopt', 'gekoken'], oNl: true },
      { t: 'mc', q: 'Partizip von [[eten]]?', o: ['gegeten', 'geëet', 'gegeet'], oNl: true },
      { t: 'mc', q: 'Partizip von [[doen]] (tun)?', o: ['gedaan', 'gedoet', 'gedonen'], oNl: true },
      { t: 'gap', nl: 'Ik ___ gisteren naar Amsterdam gegaan.', o: ['ben', 'heb', 'is'], de: 'Ich bin gestern nach Amsterdam gefahren.' },
      { t: 'gap', nl: 'Wij ___ veel gegeten.', o: ['hebben', 'zijn', 'heeft'], de: 'Wir haben viel gegessen.' },
      { t: 'gap', nl: 'Zij is thuis ___.', o: ['gebleven', 'geblijfd', 'gebleefd'], de: 'Sie ist zu Hause geblieben.' },
      { t: 'gap', nl: 'Heb je de film al ___?', o: ['gezien', 'gezehen', 'gezient'], de: 'Hast du den Film schon gesehen?' },
      { t: 'gap', nl: 'Wat heb je voor kerst ___?', o: ['gekregen', 'gekrijgd', 'gekrijgen'], de: 'Was hast du zu Weihnachten bekommen?' },
      { t: 'order', nl: 'Ik heb gisteren veel gegeten.', de: 'Ich habe gestern viel gegessen.' },
      { t: 'order', nl: 'Wij zijn naar Utrecht gefietst.', de: 'Wir sind nach Utrecht geradelt.' },
      { t: 'order', nl: 'Heb je goed geslapen?', de: 'Hast du gut geschlafen?' },
      { t: 'speak', nl: 'Ik heb heerlijk geslapen.', de: 'Ich habe herrlich geschlafen.' },
      { t: 'speak', nl: 'Wat hebben jullie gisteren gedaan?', de: 'Was habt ihr gestern gemacht?' }
    ],
    quest: {
      title: 'Gestern in Amsterdam', intro: 'Beim Frühstück erzählst du von deinem Ausflug.',
      text: [
        'Gisteren {{zijn|hebben|is}} we met de trein naar Amsterdam {{gegaan|gegaant|gegaand}}.',
        'We hebben door de stad {{gewandeld|gewandelt|gewandeln}} en veel foto’s {{gemaakt|gemaakd|gemakt}}.',
        'In een café hebben we warme chocolademelk {{gedronken|gedrinkt|gedronkt}}.',
        'Ik heb een cadeautje voor je moeder {{gekocht|gekoopt|gekookt}}.',
        'Mijn vriend heeft alles {{betaald|gebetaald|betaalt}}. Lief, hè?',
        'Om negen uur {{zijn|hebben|is}} we weer thuis {{gekomen|gekomt|gekommen}}.'
      ],
      de: 'Gestern sind wir mit dem Zug nach Amsterdam gefahren. Wir sind durch die Stadt spaziert und haben viele Fotos gemacht. In einem Café haben wir heiße Schokolade getrunken. Ich habe ein Geschenk für deine Mutter gekauft. Mein Freund hat alles bezahlt. Lieb, oder? Um neun sind wir wieder nach Hause gekommen.'
    },
    summary: [
      'Perfekt: [[hebben/zijn]] auf Platz 2, Partizip ans Ende.',
      '[[’t kofschip]]: Stamm auf t, k, f, s, ch, p → **-t** ([[gewerkt]]), sonst **-d** ([[gewoond]]).',
      'Bei -ven/-zen zählt der Infinitiv: [[geleefd]], [[gereisd]].',
      'be-/ver-/ge-/her-/ont- → kein ge-: [[betaald]], [[verteld]].',
      'Starke Verben lernen: [[gegeten, gedronken, gezien, gekocht, gedaan]].',
      '**zijn** bei Ziel/Zustandsänderung: [[Ik ben gegaan / gekomen / gebleven / geweest]].'
    ]
  },

  {
    id: 'a2-2', level: 'A2', planet: 'Scheidingsring', title: 'Trennbare Verben, Modalverben & „er“',
    goal: 'Hilfe anbieten, Pläne machen, „es gibt“ sagen.',
    concepts: [
      { h: 'Trennbare Verben – wie im Deutschen', p: 'Die betonte Vorsilbe springt im Hauptsatz ans **Ende**: [[opbellen]] → [[Ik bel je morgen op.]] Im Perfekt steht **ge** in der Mitte: [[opgebeld]]. Mit Modalverb bleibt es zusammen: [[Ik wil je opbellen.]]', ex: [['afwassen – Ik was af.', 'abwaschen – Ich wasche ab.'], ['meenemen – Ik neem het mee.', 'mitnehmen'], ['uitpakken – We pakken de cadeaus uit.', 'auspacken'], ['opruimen – Ik ruim op.', 'aufräumen']] },
      { h: 'Modalverben', p: '[[kunnen]] können (ik kan, jij kunt/kan) · [[moeten]] müssen (ik moet) · [[mogen]] dürfen (ik mag) · [[willen]] wollen (ik wil, jij wilt) · [[zullen]] werden/sollen (ik zal). Achtung: **mogen** = dürfen, nicht mögen!', ex: [['Mag ik even helpen?', 'Darf ich kurz helfen?'], ['Ik moet nu gaan.', 'Ich muss jetzt gehen.'], ['Kun je dat herhalen?', 'Kannst du das wiederholen?']] },
      { h: 'Zal ik …? – Soll ich …?', p: 'Der perfekte Gast-Satz! [[Zal ik helpen?]] = Soll ich helfen? [[Zullen we …?]] = Sollen wir …? (Vorschlag).', ex: [['Zal ik afwassen?', 'Soll ich abwaschen?'], ['Zal ik de tafel dekken?', 'Soll ich den Tisch decken?'], ['Zullen we wandelen?', 'Sollen wir spazieren gehen?']] },
      { h: 'er is / er zijn = es gibt', p: '[[Er is]] (Einzahl) / [[er zijn]] (Mehrzahl) = es gibt. Mit Zahlen ersetzt **er** das Nomen: [[Hoeveel kinderen heb je? – Ik heb er twee.]]', ex: [['Er is nog koffie.', 'Es gibt noch Kaffee.'], ['Er zijn veel mensen.', 'Es sind viele Leute da.'], ['Ik heb er drie.', 'Ich habe drei (davon).']] },
      { h: 'Zukunft mit gaan', p: 'Im Alltag drückt man Zukunft meist mit [[gaan]] + Infinitiv aus – oder einfach mit Präsens + Zeitangabe.', ex: [['Morgen gaan we schaatsen.', 'Morgen gehen wir Schlittschuh laufen.'], ['Ik ga je missen.', 'Ich werde dich vermissen.']] }
    ],
    vocab: [
      ['opbellen', 'anrufen'], ['afwassen', 'abwaschen'], ['meenemen', 'mitnehmen'], ['uitpakken', 'auspacken'], ['opruimen', 'aufräumen'],
      ['uitnodigen', 'einladen'], ['aankomen', 'ankommen'], ['opstaan', 'aufstehen'], ['helpen', 'helfen'], ['de tafel dekken', 'den Tisch decken'],
      ['kunnen', 'können'], ['moeten', 'müssen'], ['mogen', 'dürfen'], ['willen', 'wollen'], ['zullen', 'werden / sollen'], ['er is', 'es gibt (Ez.)'],
      ['er zijn', 'es gibt (Mz.)'], ['wandelen', 'spazieren gehen'], ['schaatsen', 'Schlittschuh laufen'], ['tweede kerstdag', 'zweiter Weihnachtstag']
    ],
    pairs: [['mag', 'mach'], ['wil', 'wel'], ['zal', 'zaal']],
    drills: [
      { t: 'gap', nl: 'Ik bel je morgen ___.', o: ['op', 'af', 'mee'], de: 'Ich rufe dich morgen an.' },
      { t: 'gap', nl: '___ ik afwassen?', o: ['Zal', 'Wil', 'Mag'], de: 'Soll ich abwaschen?', why: 'Zal ik …? = Soll ich …?' },
      { t: 'gap', nl: '___ ik even helpen?', o: ['Mag', 'Moet', 'Mogen'], de: 'Darf ich kurz helfen?' },
      { t: 'gap', nl: 'Ik ___ nu helaas gaan.', o: ['moet', 'mag', 'zal'], de: 'Ich muss jetzt leider gehen.' },
      { t: 'gap', nl: '___ nog koffie?', o: ['Is er', 'Zijn er', 'Er is'], de: 'Gibt es noch Kaffee?' },
      { t: 'gap', nl: '___ veel mensen op het feest.', o: ['Er zijn', 'Er is', 'Het zijn'], de: 'Es sind viele Leute auf dem Fest.' },
      { t: 'gap', nl: 'Hoeveel cadeaus heb je? – Ik heb ___ vijf.', o: ['er', 'het', 'die'], de: 'Wie viele Geschenke hast du? – Ich habe fünf.' },
      { t: 'gap', nl: 'We pakken de cadeaus ___.', o: ['uit', 'op', 'af'], de: 'Wir packen die Geschenke aus.' },
      { t: 'gap', nl: 'Ik heb mijn moeder ___.', o: ['opgebeld', 'geopbeld', 'opbelld'], de: 'Ich habe meine Mutter angerufen.' },
      { t: 'mc', q: '[[mogen]] bedeutet …', o: ['dürfen', 'mögen', 'müssen'] },
      { t: 'mc', q: '„Sollen wir spazieren gehen?“', o: ['Zullen we wandelen?', 'Moeten we wandelen?', 'Willen we wandelen?'], oNl: true },
      { t: 'mc', q: 'Wo betont man [[opbellen]]?', o: ['OP-bel-len', 'op-BEL-len'], why: 'Trennbare Vorsilben sind betont.' },
      { t: 'order', nl: 'Zal ik de tafel dekken?', de: 'Soll ich den Tisch decken?' },
      { t: 'order', nl: 'Morgen gaan we schaatsen.', de: 'Morgen gehen wir Schlittschuh laufen.' },
      { t: 'order', nl: 'Ik wil je ouders uitnodigen.', de: 'Ich möchte deine Eltern einladen.' },
      { t: 'order', nl: 'Er is nog taart in de keuken.', de: 'Es gibt noch Torte in der Küche.' },
      { t: 'speak', nl: 'Zal ik helpen met afwassen?', de: 'Soll ich beim Abwaschen helfen?' },
      { t: 'speak', nl: 'Mag ik nog een stukje taart?', de: 'Darf ich noch ein Stück Torte?' }
    ],
    quest: {
      title: 'Pläne für den zweiten Weihnachtstag', intro: 'Die Familie plant den 26. Dezember.',
      text: [
        'Vader: Wat {{gaan|gaat|ga}} we morgen doen?',
        'Zus: {{Zullen|Zal|Moeten}} we gaan wandelen in het bos?',
        'Moeder: Goed idee. Ik {{moet|moeten|mogen}} eerst nog de keuken {{opruimen|ruimen op|opgeruimd}}.',
        'Jij: {{Zal|Zul|Zullen}} ik helpen? Ik kan {{afwassen|wassen af|afgewassen}}.',
        'Moeder: Wat lief! {{Er is|Er zijn|Het is}} ook nog taart van gisteren.',
        'Vader: En ’s avonds {{nodigen|nodig|uitnodigen}} we oma en opa {{uit|op|af}}.',
        'Jij: Leuk! Ik {{neem|nemen|meeneem}} een spelletje {{mee|af|uit}}.'
      ],
      de: 'Vater: Was machen wir morgen? – Schwester: Sollen wir im Wald spazieren gehen? – Mutter: Gute Idee. Ich muss zuerst noch die Küche aufräumen. – Du: Darf ich helfen? Ich kann abwaschen. – Mutter: Wie lieb! Es gibt auch noch Torte von gestern. – Vater: Und abends laden wir Oma und Opa ein. – Du: Schön! Ich bringe ein Spiel mit.'
    },
    summary: [
      'Trennbar: Vorsilbe ans Ende – [[Ik bel je op.]] Perfekt: [[opgebeld]].',
      'Mit Modalverb zusammen: [[Ik wil je opbellen.]]',
      '[[mogen]] = dürfen! [[moeten]] = müssen, [[kunnen]] = können.',
      'Gast-Joker: [[Zal ik helpen?]] / [[Zullen we …?]]',
      '[[er is / er zijn]] = es gibt; [[Ik heb er twee.]]',
      'Zukunft: [[gaan]] + Infinitiv.'
    ]
  },

  {
    id: 'a2-3', level: 'A2', planet: 'Gezelligheid', title: 'Smalltalk, Komplimente & Wünsche',
    goal: 'Den ganzen Abend mithalten: verstehen, nachfragen, loben, wünschen.',
    concepts: [
      { h: 'Wenn du nichts verstehst', p: 'Diese Sätze retten jedes Gespräch: [[Sorry, wat zei je?]] · [[Kun je dat herhalen?]] · [[Kun je wat langzamer praten?]] · [[Wat betekent …?]] · [[Hoe zeg je … in het Nederlands?]] · [[Ik begrijp het niet helemaal.]]', ex: [['Wat betekent „gezellig“?', 'Was bedeutet „gezellig“?'], ['Langzamer, alsjeblieft.', 'Langsamer, bitte.']] },
      { h: 'Komplimente', p: 'Niederländer loben das Essen und das Haus gern: [[Wat lekker!]] · [[Wat een mooi huis!]] · [[Het is hier heel gezellig.]] · [[Jullie zijn echt heel gastvrij.]] (gastfreundlich).', ex: [['Wat heb je dit lekker gemaakt!', 'Das hast du lecker gemacht!'], ['Wat een gezellige avond!', 'Was für ein gemütlicher Abend!']] },
      { h: 'Wünsche zu den Feiertagen', p: '[[Prettige kerstdagen!]] / [[Fijne feestdagen!]] · [[Gelukkig nieuwjaar!]] (ab 1.1.) · [[Een goede jaarwisseling!]] (vor Silvester). Geburtstag: [[Gefeliciteerd!]] – und zwar **jedem**: [[Gefeliciteerd met je moeder!]]', ex: [['Fijne kerst!', 'Frohe Weihnachten!'], ['Gelukkig nieuwjaar!', 'Frohes neues Jahr!']] },
      { h: 'Fragen stellen', p: 'Interesse zeigen: [[Wat doe je voor werk?]] · [[Hoe lang woon je hier al?]] · [[Heb je zin in …?]] (Hast du Lust auf …?) · [[Wat zijn jullie tradities met kerst?]]', ex: [['Heb je zin in een wandeling?', 'Hast du Lust auf einen Spaziergang?'], ['Hoe lang woon je hier al?', 'Wie lange wohnst du schon hier?']] },
      { h: 'Die kleinen Weichmacher', p: 'Niederländer sind direkt – Wörtchen machen es freundlich: [[even]] (mal kurz), [[hoor]] (bestätigend), [[maar]] (ruhig), [[toch]] (doch/oder?). [[Kom maar binnen!]] = Komm ruhig rein!', ex: [['Mag ik even?', 'Darf ich mal kurz?'], ['Dat is goed, hoor!', 'Das ist schon gut!'], ['Pak maar!', 'Nimm ruhig!']] },
      { h: 'Abschied', p: '[[Bedankt voor de gezellige avond!]] · [[Het was heel leuk om jullie te leren kennen.]] · [[Tot de volgende keer!]]', ex: [['Bedankt voor alles!', 'Danke für alles!'], ['Tot de volgende keer!', 'Bis zum nächsten Mal!']] }
    ],
    vocab: [
      ['herhalen', 'wiederholen'], ['langzamer', 'langsamer'], ['betekenen', 'bedeuten'], ['begrijpen', 'verstehen'], ['gastvrij', 'gastfreundlich'],
      ['prettige kerstdagen', 'frohe Weihnachtstage'], ['fijne feestdagen', 'schöne Feiertage'], ['gelukkig nieuwjaar', 'frohes neues Jahr'],
      ['gefeliciteerd', 'herzlichen Glückwunsch'], ['de traditie', 'die Tradition'], ['zin hebben in', 'Lust haben auf'], ['bedankt', 'danke'],
      ['de avond', 'der Abend'], ['leren kennen', 'kennenlernen'], ['even', 'mal kurz'], ['hoor', '(bestätigendes Füllwort)'],
      ['het werk', 'die Arbeit'], ['de volgende keer', 'das nächste Mal'], ['het idee', 'die Idee'], ['natuurlijk', 'natürlich']
    ],
    pairs: [['zin', 'zien'], ['even', 'ever'], ['keer', 'kerk']],
    drills: [
      { t: 'mc', q: 'Du hast den Satz nicht verstanden:', o: ['Sorry, wat zei je?', 'Sorry, wat zeg je mij?', 'Sorry, wie zei je?'], oNl: true },
      { t: 'mc', q: '„Kannst du langsamer sprechen?“', o: ['Kun je wat langzamer praten?', 'Kun je wat langer praten?', 'Kun je wat lager praten?'], oNl: true },
      { t: 'mc', q: 'Was sagt man am 24. Dezember?', o: ['Prettige kerstdagen!', 'Gelukkig nieuwjaar!', 'Gefeliciteerd!'], oNl: true },
      { t: 'mc', q: 'Am 1. Januar sagt man …', o: ['Gelukkig nieuwjaar!', 'Prettige kerstdagen!', 'Proost op kerst!'], oNl: true },
      { t: 'mc', q: 'Die Schwester hat Geburtstag. Was sagst du zur Mutter?', o: ['Gefeliciteerd met je dochter!', 'Fijne verjaardag!', 'Niets – sie hat ja nicht Geburtstag.'], oNl: true, why: 'In NL gratuliert man der ganzen Familie!' },
      { t: 'mc', q: '[[Heb je zin in thee?]] bedeutet …', o: ['Hast du Lust auf Tee?', 'Ist der Tee sinnvoll?', 'Hast du Tee gesehen?'] },
      { t: 'mc', q: '[[Kom maar binnen!]] klingt …', o: ['freundlich: „Komm ruhig rein!“', 'unfreundlich: „Komm aber rein!“', 'fragend: „Kommst du rein?“'] },
      { t: 'mc', q: '„gastfreundlich“ heißt …', o: ['gastvrij', 'gastvriendelijk', 'gastfrij'], oNl: true },
      { t: 'gap', nl: 'Wat ___ „gezellig“?', o: ['betekent', 'bedoelt', 'betekenen'], de: 'Was bedeutet „gezellig“?' },
      { t: 'gap', nl: 'Hoe ___ je „Weihnachten“ in het Nederlands?', o: ['zeg', 'zegt', 'zeggen'], de: 'Wie sagt man „Weihnachten“ auf Niederländisch?', why: 'jij nach dem Verb → ohne t.' },
      { t: 'gap', nl: 'Bedankt voor de ___ avond!', o: ['gezellige', 'gezellig', 'gezelliger'], de: 'Danke für den gemütlichen Abend!' },
      { t: 'gap', nl: 'Het was leuk om jullie te leren ___.', o: ['kennen', 'kenen', 'weten'], de: 'Es war schön, euch kennenzulernen.' },
      { t: 'order', nl: 'Kun je dat herhalen?', de: 'Kannst du das wiederholen?' },
      { t: 'order', nl: 'Wat een gezellige avond!', de: 'Was für ein gemütlicher Abend!' },
      { t: 'order', nl: 'Hoe lang woon je hier al?', de: 'Wie lange wohnst du schon hier?' },
      { t: 'order', nl: 'Bedankt voor alles, het was heel leuk.', de: 'Danke für alles, es war sehr schön.' },
      { t: 'speak', nl: 'Prettige kerstdagen en een gelukkig nieuwjaar!', de: 'Frohe Weihnachten und ein glückliches neues Jahr!' },
      { t: 'speak', nl: 'Het was heel leuk om jullie te leren kennen.', de: 'Es war sehr schön, euch kennenzulernen.' },
      { t: 'speak', nl: 'Wat betekent dat?', de: 'Was bedeutet das?' }
    ],
    quest: {
      title: 'Heiligabend bei der Familie', intro: 'Ein langer Abend mit Opa, Tante und Cousins. Bleib im Gespräch!',
      text: [
        'Opa: Zo, jij bent dus de vriendin uit Duitsland! Hoe {{bevalt|bevalen|bevallt}} Nederland?',
        'Jij: Heel goed! Het is hier echt {{gezellig|gezellige|gezelliger}}.',
        'Opa: Ha! En wat {{doe|doet|doen}} je voor werk?',
        'Jij: Sorry, kunt u dat {{herhalen|herhaal|herhaald}}? Wat {{langzamer|langer|langzaam}}, alstublieft.',
        'Opa: Natuurlijk! Wat voor werk doe je?',
        'Jij: Ik schrijf boeken. En u, {{hoe|wie|wat}} lang woont u al in Utrecht?',
        'Opa: Al vijftig jaar, {{hoor|hier|hoe}}!',
        'Tante: Wil je nog een stukje kerststol? – Jij: Ja, {{graag|graad|gern}}! Wat {{lekker|lekkere|lekkers}}!',
        'Jij (om middernacht): Iedereen {{prettige|prettig|prettiger}} kerstdagen!'
      ],
      de: 'Opa: So, du bist also die Freundin aus Deutschland! Wie gefallen dir die Niederlande? – Du: Sehr gut! Es ist hier wirklich gemütlich. – Opa: Ha! Und was machst du beruflich? – Du: Entschuldigung, können Sie das wiederholen? Etwas langsamer, bitte. – Opa: Natürlich! Was für eine Arbeit machst du? – Du: Ich schreibe Bücher. Und Sie, wie lange wohnen Sie schon in Utrecht? – Opa: Schon fünfzig Jahre! – Tante: Möchtest du noch ein Stück Stollen? – Du: Ja, gern! Wie lecker! – Du (um Mitternacht): Allen frohe Weihnachten!'
    },
    summary: [
      'Retter: [[Kun je dat herhalen?]] · [[Wat langzamer, alsjeblieft.]] · [[Wat betekent …?]]',
      'Loben: [[Wat lekker!]] · [[Wat een mooi huis!]] · [[Het is hier heel gezellig.]]',
      'Wünsche: [[Prettige kerstdagen!]] · [[Fijne feestdagen!]] · [[Gelukkig nieuwjaar!]]',
      'Geburtstag: [[Gefeliciteerd]] an alle, auch an die Familie.',
      'Weichmacher: [[even]], [[maar]], [[hoor]], [[toch]].',
      'Abschied: [[Bedankt voor de gezellige avond!]]'
    ]
  },
  {
    id: 'a2-4', level: 'A2', planet: 'Atelier', title: 'Mein Beruf: Künstlerin, Schriftstellerin, Dolmetscherin',
    goal: 'Am Familientisch erzählen, was du machst – und die neugierigen Fragen beantworten.',
    concepts: [
      { h: 'Den Beruf nennen – ohne Artikel', p: 'Wie im Deutschen steht beim Beruf **kein Artikel**: [[Ik ben kunstenares.]] Mit [[Ik werk als …]] sagst du, als was du arbeitest. Gefragt wirst du meist so: [[Wat doe je voor werk?]] oder [[Wat voor werk doe je?]]', ex: [['Wat doe je voor werk?', 'Was machst du beruflich?'], ['Ik ben kunstenares en schrijfster.', 'Ich bin Künstlerin und Schriftstellerin.'], ['Daarnaast werk ik als tolk.', 'Außerdem arbeite ich als Dolmetscherin.']] },
      { h: 'Weibliche Berufe: -es, -ster, -e', p: 'Viele Berufe haben eine weibliche Form: [[kunstenaar → kunstenares]], [[schrijver → schrijfster]], [[vertaler → vertaalster]], [[leraar → lerares]]. Manche sind für alle gleich: [[tolk]] (Dolmetscher/in), [[arts]] (Ärztin), [[docent]]. Heute sagen viele Frauen auch einfach [[schrijver]] oder [[kunstenaar]] – beides ist richtig.', ex: [['de kunstenaar – de kunstenares', 'der Künstler – die Künstlerin'], ['de schrijver – de schrijfster', 'der Schriftsteller – die Schriftstellerin'], ['de tolk', 'der Dolmetscher / die Dolmetscherin']] },
      { h: 'Über deine Arbeit erzählen', p: 'Mit Verben im Präsens: [[Ik schrijf gedichten en blogposts.]] · [[Ik teken met inkt.]] · [[Ik tolk Duits–Nederlands.]] · [[Ik vertaal boeken.]] Was du gerade machst: [[Ik ben bezig met een nieuw boek.]] = Ich arbeite gerade an einem neuen Buch.', ex: [['Ik schrijf gedichten en blogposts.', 'Ich schreibe Gedichte und Blogposts.'], ['Ik heb twee boeken in eigen beheer uitgegeven.', 'Ich habe zwei Bücher im Selbstverlag veröffentlicht.'], ['Ik werk thuis in mijn atelier.', 'Ich arbeite zu Hause in meinem Atelier.'], ['Ik ben bezig met een nieuw boek.', 'Ich arbeite gerade an einem neuen Buch.']] },
      { h: 'Sagen, was du daran liebst: om … te', p: 'Nach [[Ik vind het mooi / leuk / spannend]] folgt [[om … te]] + Infinitiv am Ende – wie „zu“ im Deutschen: [[Ik vind het mooi om met taal te werken.]] Frei arbeiten heißt in den Niederlanden übrigens [[zzp’er]] sein (zelfstandige zonder personeel = Selbstständige ohne Angestellte).', ex: [['Ik vind het mooi om met taal te werken.', 'Ich finde es schön, mit Sprache zu arbeiten.'], ['Ik vind het spannend om te tolken.', 'Ich finde es spannend zu dolmetschen.'], ['Ik ben zzp’er.', 'Ich bin selbstständig.']] },
      { h: 'Dialog am Familientisch', p: 'So ungefähr läuft das Gespräch mit der Familie deines Freundes. Tippe ▶ und sprich deine Antworten laut mit.', ex: [['Moeder: Wat doe je eigenlijk voor werk?', 'Mutter: Was machst du eigentlich beruflich?'], ['Ik: Ik ben schrijfster en kunstenares, en ik werk als tolk.', 'Ich: Ich bin Schriftstellerin und Künstlerin, und ich arbeite als Dolmetscherin.'], ['Vader: Wat bijzonder! Waar gaat je boek over?', 'Vater: Wie besonders! Worum geht es in deinem Buch?'], ['Ik: Het gaat over een draak en een kat.', 'Ich: Es geht um einen Drachen und eine Katze.'], ['Tante: Kun je daarvan leven?', 'Tante: Kannst du davon leben?'], ['Ik: Het is soms spannend, maar het lukt.', 'Ich: Es ist manchmal aufregend, aber es klappt.'], ['Oom: Hoeveel talen spreek je?', 'Onkel: Wie viele Sprachen sprichst du?'], ['Ik: Duits, Engels en een beetje Nederlands – nog!', 'Ich: Deutsch, Englisch und ein bisschen Niederländisch – noch!']] }
    ],
    vocab: [
      ['de kunstenares', 'die Künstlerin'], ['de kunstenaar', 'der Künstler'], ['de schrijfster', 'die Schriftstellerin'], ['de schrijver', 'der Schriftsteller'],
      ['de tolk', 'der Dolmetscher, die Dolmetscherin'], ['de vertaler', 'der Übersetzer'], ['tolken', 'dolmetschen'], ['vertalen', 'übersetzen'],
      ['schilderen', 'malen'], ['het schilderij', 'das Gemälde'], ['de tentoonstelling', 'die Ausstellung'], ['het atelier', 'das Atelier'],
      ['de roman', 'der Roman'], ['het gedicht', 'das Gedicht'], ['het verhaal', 'die Geschichte'], ['de taal', 'die Sprache'],
      ['het congres', 'der Kongress'], ['de opdracht', 'der Auftrag'], ['de zzp’er', 'der/die Selbstständige'], ['bezig zijn met', 'gerade arbeiten an, beschäftigt sein mit'],
      ['daarnaast', 'außerdem, daneben'], ['eigenlijk', 'eigentlich'], ['bijzonder', 'besonders, außergewöhnlich'], ['het lukt', 'es klappt']
    ],
    pairs: [['de schrijver', 'de schrijfster'], ['tolken', 'vertalen'], ['het schilderij', 'schilderen']],
    drills: [
      { t: 'mc', q: 'Wie fragt man „Was machst du beruflich?“', o: ['Wat doe je voor werk?', 'Wat werk je voor doe?', 'Wat ben je voor werk?'], oNl: true },
      { t: 'mc', q: 'Weibliche Form von [[schrijver]]?', o: ['schrijfster', 'schrijveres', 'schrijverin'], oNl: true, why: '-ster wie bei vertaalster; v → f vor der Endung.' },
      { t: 'mc', q: 'Weibliche Form von [[kunstenaar]]?', o: ['kunstenares', 'kunstenaarster', 'kunstenarin'], oNl: true, why: 'Auf -aar endende Berufe bekommen oft -es: leraar → lerares.' },
      { t: 'mc', q: 'Was heißt [[de tolk]]?', o: ['Dolmetscher/in', 'Übersetzer/in (schriftlich)', 'Lehrer/in'], why: 'tolken = mündlich, vertalen = schriftlich.' },
      { t: 'mc', q: '„Ich bin Künstlerin.“ – welcher Satz ist richtig?', o: ['Ik ben kunstenares.', 'Ik ben een de kunstenares.', 'Ik heb kunstenares.'], oNl: true, why: 'Beim Beruf kein Artikel – genau wie im Deutschen.' },
      { t: 'mc', q: 'Was bedeutet [[Ik ben bezig met een nieuw boek.]]?', o: ['Ich arbeite gerade an einem neuen Buch.', 'Ich habe ein neues Buch gekauft.', 'Ich bin mit dem Buch fertig.'] },
      { t: 'listen', nl: 'Ik werk als tolk.', o: ['Ik werk als tolk.', 'Ik werk als tante.', 'Ik werk met taal.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik werk ___ tolk Duits–Nederlands.', o: ['als', 'van', 'met'], de: 'Ich arbeite als Dolmetscherin Deutsch–Niederländisch.' },
      { t: 'gap', nl: 'Ik vind het mooi om met taal te ___.', o: ['werken', 'werkt', 'gewerkt'], de: 'Ich finde es schön, mit Sprache zu arbeiten.' },
      { t: 'gap', nl: 'Waar ___ je boek over?', o: ['gaat', 'gaan', 'is'], de: 'Worum geht es in deinem Buch?' },
      { t: 'gap', nl: 'Mijn schilderijen ___ nu in een galerie in Berlijn.', o: ['hangen', 'hangt', 'liggen'], de: 'Meine Bilder hängen gerade in einer Galerie in Berlin.' },
      { t: 'gap', nl: 'Ik ___ romans en korte verhalen.', o: ['schrijf', 'schrijft', 'schrijven'], de: 'Ich schreibe Romane und Kurzgeschichten.' },
      { t: 'order', nl: 'Daarnaast werk ik als tolk.', de: 'Außerdem arbeite ich als Dolmetscherin.' },
      { t: 'order', nl: 'Ik ben bezig met een nieuw boek.', de: 'Ich arbeite gerade an einem neuen Buch.' },
      { t: 'order', nl: 'Wanneer is je volgende tentoonstelling?', de: 'Wann ist deine nächste Ausstellung?' },
      { t: 'speak', nl: 'Ik ben kunstenares en schrijfster.', de: 'Ich bin Künstlerin und Schriftstellerin.' },
      { t: 'speak', nl: 'Ik vind het mooi om met taal te werken.', de: 'Ich finde es schön, mit Sprache zu arbeiten.' },
      { t: 'speak', nl: 'Mag ik je een verhaal sturen?', de: 'Darf ich dir eine Geschichte schicken?' }
    ],
    quest: {
      title: 'Kerstdiner: Wat doe jij eigenlijk?', intro: 'Beim Weihnachtsessen will die ganze Familie wissen, was du beruflich machst. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Moeder: Wat {{doe|doet|doen}} je eigenlijk voor werk?',
        'Ik: Ik {{ben|heb|is}} schrijfster en kunstenares. Daarnaast werk ik {{als|van|voor}} tolk.',
        'Vader: Wat bijzonder! Waar {{gaat|gaan|ga}} je nieuwe boek over?',
        'Ik: Het gaat over een kat die op een draak {{jaagt|jagen|gejaagd}}. Ik ben er nu mee {{bezig|bezet|beslist}}.',
        'Tante: En tolken? Is dat niet {{moeilijk|moeilijke|moeite}}?',
        'Ik: Soms wel, maar ik vind het mooi om met taal te {{werken|werkt|gewerkt}}.',
        'Oom: Mogen we ook een keer een {{schilderij|schilderen|schilder}} van je zien?',
        'Ik: Natuurlijk! Ik {{stuur|stuurt|sturen}} jullie foto’s van mijn atelier.'
      ],
      de: 'Mutter: Was machst du eigentlich beruflich? – Ich: Ich bin Schriftstellerin und Künstlerin. Außerdem arbeite ich als Dolmetscherin. – Vater: Wie besonders! Worum geht es in deinem neuen Buch? – Ich: Es geht um eine Katze, die einen Drachen jagt. Ich arbeite gerade daran. – Tante: Und Dolmetschen? Ist das nicht schwer? – Ich: Manchmal schon, aber ich finde es schön, mit Sprache zu arbeiten. – Onkel: Dürfen wir auch mal ein Bild von dir sehen? – Ich: Natürlich! Ich schicke euch Fotos von meinem Atelier.'
    },
    summary: [
      'Beruf ohne Artikel: [[Ik ben kunstenares.]] · [[Ik werk als tolk.]]',
      'Frage: [[Wat doe je voor werk?]]',
      'Weiblich: [[kunstenares]], [[schrijfster]], [[vertaalster]] – [[tolk]] gilt für alle.',
      '[[tolken]] = mündlich dolmetschen, [[vertalen]] = schriftlich übersetzen.',
      'Gerade dabei: [[Ik ben bezig met een nieuw boek.]]',
      'Begeisterung: [[Ik vind het mooi om met taal te werken.]]'
    ]
  }
];

export const overview = {
  title: 'Sternkarte A2 · Der Feiertags-Nebel',
  points: [
    'Perfekt mit [[’t kofschip]]: -t nach t, k, f, s, ch, p – sonst -d.',
    '**zijn** bei Ziel/Zustandsänderung, sonst **hebben**.',
    'Trennbare Verben: Vorsilbe ans Ende, [[opgebeld]].',
    'Modalverben, [[mogen]] = dürfen; Gast-Joker [[Zal ik helpen?]]',
    '[[er is / er zijn]] = es gibt.',
    'Smalltalk-Retter, Komplimente, Feiertagswünsche, Weichmacher.',
    'Über deinen Beruf erzählen: [[Ik ben kunstenares en schrijfster en ik werk als tolk.]]'
  ]
};
