// Level A1 – Der Familien-Nebel: Grundgrammatik für den Alltag.

export default [
  {
    id: 'a1-1', level: 'A1', planet: 'Familia', title: 'Ich, du, wir: zijn, hebben & Familie',
    goal: 'Über dich und die Familie sprechen – mit den zwei wichtigsten Verben.',
    concepts: [
      { h: 'Die Pronomen', p: '[[ik]] ich · [[jij / je]] du · [[u]] Sie · [[hij]] er · [[zij / ze]] sie · [[het]] es · [[wij / we]] wir · [[jullie]] ihr · [[zij / ze]] sie (Mehrzahl). Die kurzen Formen **je, ze, we** sind im Alltag Standard – die langen nur zur Betonung.', ex: [['Ik ben Kater.', 'Ich bin Kater.'], ['We gaan naar huis.', 'Wir gehen nach Hause.'], ['Jullie zijn aardig.', 'Ihr seid nett.']] },
      { h: 'zijn – sein', p: '[[ik ben]] · [[jij bent]] · [[u bent]] · [[hij is]] · [[wij zijn]] · [[jullie zijn]] · [[zij zijn]].', ex: [['Ik ben moe.', 'Ich bin müde.'], ['Hij is aardig.', 'Er ist nett.'], ['Wij zijn samen.', 'Wir sind zusammen.']] },
      { h: 'hebben – haben', p: '[[ik heb]] · [[jij hebt]] · [[u heeft]] · [[hij heeft]] · [[wij hebben]] · [[jullie hebben]] · [[zij hebben]].', ex: [['Ik heb een broer.', 'Ich habe einen Bruder.'], ['Zij heeft twee kinderen.', 'Sie hat zwei Kinder.']] },
      { h: 'Das Muster aller regelmäßigen Verben', p: '**ik** = Stamm · **jij/hij** = Stamm + **t** · **Mehrzahl** = Infinitiv. Den Stamm findest du mit der Silben-Regel: [[wonen]] → [[ik woon]] (geschlossen → oo!), [[zitten]] → [[ik zit]], [[leven]] → [[ik leef]] (v wird zu f).', ex: [['ik woon, hij woont, wij wonen', 'wohnen'], ['ik werk, jij werkt, zij werken', 'arbeiten'], ['ik maak, hij maakt', 'machen']] },
      { h: 'Die jij-Falle', p: 'Steht **jij/je** NACH dem Verb (Frage, Inversion), fällt das **-t** weg: [[Jij woont]] → [[Woon jij in Utrecht?]] Gilt nur für jij, nicht für hij!', ex: [['Heb jij een broer?', 'Hast du einen Bruder?'], ['Ben je moe?', 'Bist du müde?'], ['Werkt hij?', 'Arbeitet er?']] },
      { h: 'Besitz: mijn, jouw, zijn …', p: '[[mijn]] mein · [[jouw / je]] dein · [[uw]] Ihr · [[zijn]] sein · [[haar]] ihr · [[ons / onze]] unser · [[jullie]] euer · [[hun]] ihr (Mz.). **ons** vor het-Wörtern, **onze** vor de-Wörtern und Mehrzahl.', ex: [['ons huis', 'unser Haus'], ['onze familie', 'unsere Familie'], ['zijn ouders', 'seine Eltern']] }
    ],
    vocab: [
      ['de ouders', 'die Eltern'], ['de moeder', 'die Mutter'], ['de vader', 'der Vater'], ['de broer', 'der Bruder'], ['de zus', 'die Schwester'],
      ['de opa', 'der Opa'], ['de oma', 'die Oma'], ['de oom', 'der Onkel'], ['de tante', 'die Tante'], ['het kind', 'das Kind'],
      ['de neef', 'der Neffe / Cousin'], ['de nicht', 'die Nichte / Cousine'], ['wonen', 'wohnen'], ['werken', 'arbeiten'], ['heten', 'heißen'],
      ['getrouwd', 'verheiratet'], ['samen', 'zusammen'], ['aardig', 'nett'], ['moe', 'müde'], ['allemaal', 'alle zusammen']
    ],
    pairs: [['broer', 'bruur'], ['zus', 'zuus'], ['oom', 'om'], ['neef', 'nef']],
    drills: [
      { t: 'gap', nl: 'Ik ___ moe.', o: ['ben', 'bent', 'is'], de: 'Ich bin müde.' },
      { t: 'gap', nl: 'Jij ___ heel aardig.', o: ['bent', 'ben', 'is'], de: 'Du bist sehr nett.' },
      { t: 'gap', nl: '___ jij een broer?', o: ['Heb', 'Hebt', 'Heeft'], de: 'Hast du einen Bruder?', why: 'jij nach dem Verb → kein -t.' },
      { t: 'gap', nl: 'Hij ___ twee zussen.', o: ['heeft', 'hebt', 'heb'], de: 'Er hat zwei Schwestern.' },
      { t: 'gap', nl: 'Wij ___ in Berlijn.', o: ['wonen', 'woon', 'woont'], de: 'Wir wohnen in Berlin.' },
      { t: 'gap', nl: 'Mijn vriend ___ in Utrecht.', o: ['woont', 'wonen', 'woon'], de: 'Mein Freund wohnt in Utrecht.' },
      { t: 'gap', nl: 'Waar ___ jij?', o: ['werk', 'werkt', 'werken'], de: 'Wo arbeitest du?', why: 'Inversion mit jij → ohne t.' },
      { t: 'gap', nl: '___ huis is groot.', o: ['Ons', 'Onze', 'Onzer'], de: 'Unser Haus ist groß.', why: 'het huis → ons.' },
      { t: 'gap', nl: '___ ouders zijn aardig.', o: ['Onze', 'Ons', 'Onzer'], de: 'Unsere Eltern sind nett.', why: 'Mehrzahl → onze.' },
      { t: 'gap', nl: 'Zijn ouders ___ getrouwd.', o: ['zijn', 'is', 'bent'], de: 'Seine Eltern sind verheiratet.' },
      { t: 'mc', q: 'ik + [[wonen]] = ?', o: ['ik woon', 'ik won', 'ik wonen'], oNl: true, why: 'Stamm in geschlossener Silbe: langes o braucht oo.' },
      { t: 'mc', q: 'ik + [[leven]] = ?', o: ['ik leef', 'ik leev', 'ik lev'], oNl: true, why: 'v am Ende wird f, und ee für das lange e.' },
      { t: 'mc', q: 'Die Schwester deiner Mutter ist deine …', o: ['tante', 'nicht', 'oma'], oNl: true },
      { t: 'mc', q: 'Der Sohn deines Bruders ist dein …', o: ['neef', 'oom', 'opa'], oNl: true, why: 'neef = Neffe UND Cousin.' },
      { t: 'order', nl: 'Mijn vriend heeft een zus.', de: 'Mein Freund hat eine Schwester.' },
      { t: 'order', nl: 'Woon jij in Amsterdam?', de: 'Wohnst du in Amsterdam?' },
      { t: 'order', nl: 'Zijn ouders zijn heel aardig.', de: 'Seine Eltern sind sehr nett.' },
      { t: 'speak', nl: 'Hoeveel broers en zussen heb je?', de: 'Wie viele Geschwister hast du?' },
      { t: 'speak', nl: 'Jullie familie is heel aardig.', de: 'Eure Familie ist sehr nett.' }
    ],
    quest: {
      title: 'Die Familie im Logbuch', intro: 'Du schreibst ins Logbuch, wen du kennenlernen wirst.',
      text: [
        'Mijn vriend {{heeft|hebt|heb}} een grote familie.',
        'Zijn ouders {{wonen|woont|woon}} in Utrecht. Zijn moeder {{heet|heten|hiet}} Anke en zijn vader heet Pieter.',
        'Hij heeft twee {{zussen|zusen|zuusen}} en een {{broer|bruur|broeder}}.',
        'De broer {{is|bent|zijn}} getrouwd en {{heeft|hebben|heb}} drie kinderen.',
        '{{Hun|Hen|Hem}} kinderen zijn nog klein.',
        'Met kerst {{zijn|is|ben}} we {{allemaal|alle|allemal}} samen. Dat is {{gezellig|gesellig|gezelig}}!'
      ],
      de: 'Mein Freund hat eine große Familie. Seine Eltern wohnen in Utrecht. Seine Mutter heißt Anke und sein Vater heißt Pieter. Er hat zwei Schwestern und einen Bruder. Der Bruder ist verheiratet und hat drei Kinder. Ihre Kinder sind noch klein. An Weihnachten sind wir alle zusammen. Das ist gemütlich!'
    },
    summary: [
      'Pronomen: [[ik, jij/je, u, hij, zij/ze, wij/we, jullie, zij/ze]].',
      '**zijn**: [[ben – bent – is – zijn]]; **hebben**: [[heb – hebt – heeft – hebben]].',
      'Muster: ik = Stamm, jij/hij = Stamm + t, Mehrzahl = Infinitiv. [[ik woon]], [[hij woont]], [[wij wonen]].',
      'jij nach dem Verb → ohne -t: [[Woon jij …?]]',
      '[[ons]] vor het-Wörtern, [[onze]] vor de-Wörtern und Mehrzahl.',
      'Familie: [[ouders, broer, zus, oom, tante, neef, nicht]].'
    ]
  },

  {
    id: 'a1-2', level: 'A1', planet: 'Kerstdiner', title: 'Zahlen, Uhrzeit & das Weihnachtsessen',
    goal: 'Zählen, Zeiten verstehen und am Tisch alles richtig sagen.',
    concepts: [
      { h: '0 bis 19', p: '[[nul, een, twee, drie, vier, vijf, zes, zeven, acht, negen, tien, elf, twaalf]] · [[dertien, veertien, vijftien, zestien, zeventien, achttien, negentien]]. Achtung: **veertien** (nicht vier-) und **dertien**.', ex: [['drie', '3'], ['zeven', '7'], ['veertien', '14']] },
      { h: 'Zehner – wie im Deutschen gedreht', p: '[[twintig, dertig, veertig, vijftig, zestig, zeventig, tachtig, negentig, honderd, duizend]]. Wie im Deutschen: Einer zuerst! [[eenentwintig]] = ein-und-zwanzig. Trema: [[tweeëntwintig]]. Achtung: **tachtig** = 80.', ex: [['eenentwintig', '21'], ['vijfendertig', '35'], ['tachtig', '80'], ['negenennegentig', '99']] },
      { h: 'Uhrzeit: „halb“ wie im Deutschen', p: '[[Hoe laat is het?]] – [[Het is drie uur.]] **half vier** = 3:30 (genau wie „halb vier“!). [[kwart over drie]] = 3:15, [[kwart voor vier]] = 3:45. Zwischen :20 und :40 zählt man um „half“ herum: [[tien voor half vier]] = 3:20, [[vijf over half vier]] = 3:35.', ex: [['Het is half acht.', '7:30'], ['kwart over zes', '6:15'], ['tien voor half negen', '8:20']] },
      { h: 'Am Tisch', p: '[[Eet smakelijk!]] (Guten Appetit) · [[Proost!]] · [[Het is heerlijk!]] / [[Lekker!]] · [[Mag ik nog wat …?]] (Darf ich noch etwas …?) · [[Nee, dank je, ik zit vol.]] (Nein danke, ich bin satt).', ex: [['Eet smakelijk!', 'Guten Appetit!'], ['Mag ik de kaas?', 'Darf ich den Käse?'], ['Ik zit vol.', 'Ich bin satt.']] },
      { h: 'Niederländische Weihnacht', p: 'Am **eerste** und **tweede kerstdag** (25./26.12.) wird oft [[gegourmet]]: Jeder brät am Tisch kleine Fleischstücke in Mini-Pfännchen. Dazu [[kerststol]] (Stollen), und zu Silvester [[oliebollen]] (Schmalzkringel). Zum Frühstück: [[hagelslag]] – Schokostreusel aufs Butterbrot!', ex: [['gourmetten', 'am Tisch brutzeln'], ['de kerststol', 'der Weihnachtsstollen'], ['de oliebollen', 'Silvester-Krapfen'], ['de hagelslag', 'Schokostreusel']] }
    ],
    vocab: [
      ['een', 'eins'], ['twee', 'zwei'], ['drie', 'drei'], ['vijf', 'fünf'], ['acht', 'acht'], ['tien', 'zehn'], ['twaalf', 'zwölf'],
      ['twintig', 'zwanzig'], ['veertig', 'vierzig'], ['tachtig', 'achtzig'], ['honderd', 'hundert'], ['het uur', 'die Stunde / Uhr'],
      ['half', 'halb'], ['het kwart', 'das Viertel'], ['lekker', 'lecker'], ['heerlijk', 'köstlich, herrlich'], ['eet smakelijk', 'guten Appetit'],
      ['proost', 'prost'], ['ik heb honger', 'ich habe Hunger'], ['ik heb dorst', 'ich habe Durst'], ['het brood', 'das Brot'], ['de kaas', 'der Käse'],
      ['de aardappel', 'die Kartoffel'], ['het vlees', 'das Fleisch'], ['de vis', 'der Fisch'], ['de groente', 'das Gemüse'], ['de taart', 'die Torte'],
      ['het toetje', 'der Nachtisch'], ['de koffie', 'der Kaffee'], ['het ontbijt', 'das Frühstück']
    ],
    pairs: [['veertien', 'veertig'], ['dertien', 'dertig'], ['zeven', 'zestig'], ['acht', 'tachtig'], ['twee', 'thee']],
    drills: [
      { t: 'mc', nl: 'veertien', q: 'Welche Zahl ist [[veertien]]?', o: ['14', '40', '4'] },
      { t: 'mc', nl: 'tachtig', q: 'Welche Zahl ist [[tachtig]]?', o: ['80', '18', '8'] },
      { t: 'mc', nl: 'zevenentwintig', q: 'Welche Zahl ist [[zevenentwintig]]?', o: ['27', '72', '17'], why: 'Wie im Deutschen: sieben-und-zwanzig.' },
      { t: 'mc', nl: 'vijfenveertig', q: 'Welche Zahl ist [[vijfenveertig]]?', o: ['45', '54', '15'] },
      { t: 'listen', nl: 'drieëndertig', o: ['33', '23', '13'], q: 'Welche Zahl hörst du?' },
      { t: 'listen', nl: 'achttien', o: ['18', '80', '8'], q: 'Welche Zahl hörst du?' },
      { t: 'mc', nl: 'half vier', q: '[[half vier]] ist …', o: ['3:30', '4:30', '4:00'], why: 'Wie im Deutschen: halb vier = 3:30.' },
      { t: 'mc', nl: 'kwart voor acht', q: '[[kwart voor acht]] ist …', o: ['7:45', '8:15', '7:15'] },
      { t: 'mc', nl: 'tien voor half drie', q: '[[tien voor half drie]] ist …', o: ['2:20', '2:50', '1:50'], why: 'zehn vor halb drei = 2:20.' },
      { t: 'mc', nl: 'vijf over half tien', q: '[[vijf over half tien]] ist …', o: ['9:35', '10:35', '9:05'] },
      { t: 'mc', q: 'Vor dem Essen sagt man …', o: ['Eet smakelijk!', 'Proost!', 'Gefeliciteerd!'], oNl: true },
      { t: 'mc', q: 'Du bist satt und lehnst höflich ab:', o: ['Nee, dank je, ik zit vol.', 'Nee, ik ben vol.', 'Nee, ik heb honger.'], oNl: true, why: '„Ik ben vol“ klingt komisch – man sagt „ik zit vol“.' },
      { t: 'mc', q: '[[hagelslag]] ist …', o: ['Schokostreusel fürs Brot', 'eine Hagel-Suppe', 'ein Kartenspiel'] },
      { t: 'gap', nl: 'Ik heb ___. Mag ik wat water?', o: ['dorst', 'honger', 'vol'], de: 'Ich habe Durst. Darf ich etwas Wasser?' },
      { t: 'gap', nl: 'Het eten is ___!', o: ['heerlijk', 'heerlijke', 'heer'], de: 'Das Essen ist köstlich!' },
      { t: 'gap', nl: 'Mag ik nog wat ___? Hij is zo lekker.', o: ['kaas', 'kees', 'kaasen'], de: 'Darf ich noch etwas Käse? Er ist so lecker.' },
      { t: 'order', nl: 'Mag ik nog wat kaas?', de: 'Darf ich noch etwas Käse?' },
      { t: 'order', nl: 'Hoe laat is het?', de: 'Wie spät ist es?' },
      { t: 'order', nl: 'Het is half acht.', de: 'Es ist halb acht.' },
      { t: 'speak', nl: 'Eet smakelijk!', de: 'Guten Appetit!' },
      { t: 'speak', nl: 'Het is heerlijk, dank je wel!', de: 'Es ist köstlich, danke schön!' }
    ],
    quest: {
      title: 'Das Weihnachtsessen', intro: 'Erster Weihnachtsfeiertag, die ganze Familie am Tisch.',
      text: [
        'Om half {{zeven|zeuven|zeeven}} gaan we aan tafel. Vanavond gaan we {{gourmetten|gurmetten|gourmeten}}!',
        'Moeder zegt: „{{Eet smakelijk|Proost|Gefeliciteerd}}!“',
        'Er is vlees, vis, {{groente|grunte|groete}} en brood met {{kaas|kees|kaase}}.',
        'Vader heft zijn glas: „{{Proost|Prost|Proosd}}!“',
        'Het eten is echt {{heerlijk|herrlijk|heerlik}}. Ik eet {{twaalf|twalf|twaalv}} stukjes vlees.',
        'Om tien uur is er nog {{taart|tart|taard}} en koffie.',
        'Ik zeg: „Nee, dank je, ik zit {{vol|voll|full}}!“'
      ],
      de: 'Um halb sieben setzen wir uns an den Tisch. Heute Abend „gourmetten“ wir! Die Mutter sagt: „Guten Appetit!“ Es gibt Fleisch, Fisch, Gemüse und Brot mit Käse. Der Vater hebt sein Glas: „Prost!“ Das Essen ist wirklich köstlich. Ich esse zwölf Stückchen Fleisch. Um zehn gibt es noch Torte und Kaffee. Ich sage: „Nein danke, ich bin satt!“'
    },
    summary: [
      'Zahlen wie im Deutschen gedreht: [[eenentwintig]] = 21. Fallen: [[veertien]] 14, [[tachtig]] 80.',
      '[[half vier]] = 3:30 (wie „halb vier“). [[kwart over]] / [[kwart voor]].',
      ':20–:40 um „half“ herum: [[tien voor half vier]] = 3:20.',
      'Am Tisch: [[Eet smakelijk!]], [[Proost!]], [[Lekker!]], [[Mag ik nog wat …?]]',
      'Satt: [[Ik zit vol]] – nicht „ik ben vol“.',
      'Weihnachten: [[gourmetten]], [[kerststol]], [[oliebollen]], [[hagelslag]].'
    ]
  },

  {
    id: 'a1-3', level: 'A1', planet: 'Syntaxia', title: 'Satzbau: Verb auf Platz 2, Fragen, niet/geen',
    goal: 'Sätze bauen wie im Deutschen – mit ein paar niederländischen Besonderheiten.',
    concepts: [
      { h: 'Verb auf Platz 2 – wie im Deutschen', p: 'Das konjugierte Verb steht an **Position 2**. Steht etwas anderes vorne (Zeit, Ort), tauscht das Subjekt nach hinten – genau wie im Deutschen.', ex: [['Ik ga morgen naar Utrecht.', 'Ich fahre morgen nach Utrecht.'], ['Morgen ga ik naar Utrecht.', 'Morgen fahre ich nach Utrecht.'], ['In Nederland eten we veel kaas.', 'In den Niederlanden essen wir viel Käse.']] },
      { h: 'Infinitiv ans Ende', p: 'Mit Modalverben ([[willen]], [[kunnen]], [[gaan]]) wandert der Infinitiv ans Satzende.', ex: [['Ik wil koffie drinken.', 'Ich will Kaffee trinken.'], ['Kun je dat herhalen?', 'Kannst du das wiederholen?'], ['We gaan morgen fietsen.', 'Wir fahren morgen Rad.']] },
      { h: 'Ja/Nein-Fragen', p: 'Verb an Position 1. Denk an die jij-Falle!', ex: [['Woon je in Berlijn?', 'Wohnst du in Berlin?'], ['Heeft u een vraag?', 'Haben Sie eine Frage?'], ['Wil je thee?', 'Möchtest du Tee?']] },
      { h: 'W-Fragen', p: '[[wat]] was · [[wie]] wer (!) · [[waar]] wo · [[waar … naartoe]] wohin · [[wanneer]] wann · [[hoe]] wie · [[waarom]] warum · [[hoeveel]] wie viel · [[welke / welk]] welche. Achtung: **wie** heißt „wer“!', ex: [['Wie is dat?', 'Wer ist das?'], ['Hoe heet je?', 'Wie heißt du?'], ['Waar woon je?', 'Wo wohnst du?']] },
      { h: 'niet und geen', p: 'Genau wie „nicht“ und „kein“: **geen** verneint ein Nomen ohne bestimmten Artikel, **niet** alles andere. **niet** steht am Ende oder vor Adjektiv / Ortsangabe.', ex: [['Ik heb geen tijd.', 'Ich habe keine Zeit.'], ['Ik begrijp het niet.', 'Ich verstehe es nicht.'], ['Het is niet duur.', 'Es ist nicht teuer.'], ['Ik drink geen koffie.', 'Ich trinke keinen Kaffee.']] }
    ],
    vocab: [
      ['wat', 'was'], ['wie', 'wer'], ['waar', 'wo'], ['wanneer', 'wann'], ['hoe', 'wie'], ['waarom', 'warum'], ['hoeveel', 'wie viel'],
      ['welke', 'welche/r'], ['niet', 'nicht'], ['geen', 'kein'], ['gaan', 'gehen / fahren'], ['komen', 'kommen'], ['willen', 'wollen'],
      ['kunnen', 'können'], ['drinken', 'trinken'], ['begrijpen', 'verstehen'], ['de tijd', 'die Zeit'], ['nu', 'jetzt'], ['ook', 'auch'],
      ['heel', 'sehr'], ['maar', 'aber'], ['want', 'denn'], ['fietsen', 'Rad fahren']
    ],
    pairs: [['wie', 'wij'], ['waar', 'war'], ['hoe', 'hoi'], ['geen', 'gaan']],
    drills: [
      { t: 'mc', q: '„Wer ist das?“', o: ['Wie is dat?', 'Wat is dat?', 'Hoe is dat?'], oNl: true, why: 'wie = wer!' },
      { t: 'mc', q: '„Wie heißt du?“', o: ['Hoe heet je?', 'Wie heet je?', 'Wat heet je?'], oNl: true, why: 'hoe = wie (Art und Weise).' },
      { t: 'mc', q: '„Wann kommst du?“', o: ['Wanneer kom je?', 'Wanner kom je?', 'Waar kom je?'], oNl: true },
      { t: 'mc', q: 'Welcher Satz ist richtig?', o: ['Morgen ga ik naar Amsterdam.', 'Morgen ik ga naar Amsterdam.', 'Morgen ga naar Amsterdam ik.'], oNl: true, why: 'Verb auf Platz 2.' },
      { t: 'mc', q: 'Welcher Satz ist richtig?', o: ['Ik wil koffie drinken.', 'Ik wil drinken koffie.', 'Ik drinken wil koffie.'], oNl: true },
      { t: 'gap', nl: 'Ik heb ___ tijd.', o: ['geen', 'niet', 'nee'], de: 'Ich habe keine Zeit.' },
      { t: 'gap', nl: 'Ik begrijp het ___.', o: ['niet', 'geen', 'nee'], de: 'Ich verstehe es nicht.' },
      { t: 'gap', nl: 'Het is ___ duur.', o: ['niet', 'geen', 'nee'], de: 'Es ist nicht teuer.' },
      { t: 'gap', nl: 'Wij hebben ___ auto.', o: ['geen', 'niet', 'gene'], de: 'Wir haben kein Auto.' },
      { t: 'gap', nl: '___ woon je? – In Berlijn.', o: ['Waar', 'Wie', 'Wanneer'], de: 'Wo wohnst du? – In Berlin.' },
      { t: 'gap', nl: '___ ga je naar huis? – Morgen.', o: ['Wanneer', 'Waar', 'Waarom'], de: 'Wann fährst du nach Hause? – Morgen.' },
      { t: 'gap', nl: '___ leer je Nederlands? – Voor de familie!', o: ['Waarom', 'Hoeveel', 'Wie'], de: 'Warum lernst du Niederländisch? – Für die Familie!' },
      { t: 'order', nl: 'Morgen ga ik naar Amsterdam.', de: 'Morgen fahre ich nach Amsterdam.' },
      { t: 'order', nl: 'Waar woon je?', de: 'Wo wohnst du?' },
      { t: 'order', nl: 'Ik wil graag koffie drinken.', de: 'Ich möchte gern Kaffee trinken.' },
      { t: 'order', nl: 'Wij hebben geen kinderen.', de: 'Wir haben keine Kinder.' },
      { t: 'order', nl: 'Kun je dat herhalen?', de: 'Kannst du das wiederholen?' },
      { t: 'speak', nl: 'Ik begrijp het niet.', de: 'Ich verstehe es nicht.' },
      { t: 'speak', nl: 'Waarom leer je Nederlands?', de: 'Warum lernst du Niederländisch?' }
    ],
    quest: {
      title: 'Fragen am Tisch', intro: 'Die Tante stellt viele Fragen. Wähle das richtige Fragewort oder die richtige Verneinung.',
      text: [
        'Tante: {{Waar|Wie|Wat}} kom je vandaan? – Uit Duitsland, uit Berlijn.',
        'Tante: En {{hoe|wie|wat}} lang ben je al in Nederland? – Twee dagen.',
        'Tante: {{Spreek|Spreekt|Spreken}} je al Nederlands? – Een beetje, maar ik begrijp nog {{niet|geen|nee}} alles.',
        'Tante: {{Wat|Wie|Waar}} doe je voor werk? – Ik ben schrijfster.',
        'Tante: Heb je ook kinderen? – Nee, ik heb {{geen|niet|nee}} kinderen.',
        'Tante: {{Wanneer|Waarom|Wie}} ga je terug? – Na de feestdagen.',
        'Tante: {{Wil|Wilt|Willen}} je nog koffie? – Graag!'
      ],
      de: 'Tante: Woher kommst du? – Aus Deutschland, aus Berlin. Tante: Und wie lange bist du schon in den Niederlanden? – Zwei Tage. Tante: Sprichst du schon Niederländisch? – Ein bisschen, aber ich verstehe noch nicht alles. Tante: Was machst du beruflich? – Ich bin Schriftstellerin. Tante: Hast du auch Kinder? – Nein, ich habe keine Kinder. Tante: Wann fährst du zurück? – Nach den Feiertagen. Tante: Möchtest du noch Kaffee? – Gern!'
    },
    summary: [
      'Verb auf **Platz 2**: [[Morgen ga ik naar Utrecht.]]',
      'Infinitiv ans **Ende**: [[Ik wil koffie drinken.]]',
      'Ja/Nein-Frage: Verb zuerst – [[Woon je hier?]]',
      'Fallen: [[wie]] = wer, [[hoe]] = wie, [[waar]] = wo.',
      '[[geen]] = kein (vor Nomen), [[niet]] = nicht (Rest).'
    ]
  },

  {
    id: 'a1-4', level: 'A1', planet: 'Lidwoord', title: 'de oder het? Adjektive & Vergleiche',
    goal: 'Die zwei Artikel, die Adjektiv-Endung -e und Vergleiche.',
    concepts: [
      { h: 'Zwei Artikel: de und het', p: '**de** für männliche und weibliche Wörter (ca. ⅔ aller Nomen), **het** für sächliche. Sicher ist: **Mehrzahl = immer de**, **Verkleinerung = immer het**, Verb als Nomen = het ([[het eten]]). Unbestimmt: immer [[een]] („ən“).', ex: [['de man, de vrouw', 'der Mann, die Frau'], ['het huis, het kind', 'das Haus, das Kind'], ['de huizen', 'die Häuser (Mz. = de)'], ['het meisje', 'das Mädchen']] },
      { h: 'Adjektive: meistens mit -e', p: 'Vor einem Nomen bekommt das Adjektiv **-e** – mit Silben-Regel: [[groot]] → [[grote]], [[wit]] → [[witte]]. **Ausnahme**: het-Wort mit **een** (oder ohne Artikel) → **kein -e**. Nach dem Verb nie -e.', ex: [['de mooie boom', 'der schöne Baum'], ['het mooie huis', 'das schöne Haus'], ['een mooi huis', 'ein schönes Haus (Ausnahme!)'], ['Het huis is mooi.', 'Das Haus ist schön.']] },
      { h: 'dieser / jener', p: 'Für de-Wörter: [[deze]] (dieser) und [[die]] (jener). Für het-Wörter: [[dit]] und [[dat]].', ex: [['deze kerstboom', 'dieser Weihnachtsbaum'], ['dit cadeau', 'dieses Geschenk'], ['Dat is lekker!', 'Das ist lecker!']] },
      { h: 'Vergleichen', p: '**-er** und **-st**, wie im Deutschen: [[groot – groter – grootst]]. Unregelmäßig: [[goed – beter – best]], [[veel – meer – meest]], [[graag – liever – liefst]]. „als“ beim Vergleich = **dan**.', ex: [['Utrecht is kleiner dan Amsterdam.', 'Utrecht ist kleiner als Amsterdam.'], ['Ik drink liever thee.', 'Ich trinke lieber Tee.'], ['Dit is de beste taart!', 'Das ist die beste Torte!']] }
    ],
    vocab: [
      ['het huis', 'das Haus'], ['de boom', 'der Baum'], ['het meisje', 'das Mädchen'], ['de kamer', 'das Zimmer'], ['de woonkamer', 'das Wohnzimmer'],
      ['het eten', 'das Essen'], ['groot', 'groß'], ['klein', 'klein'], ['mooi', 'schön'], ['warm', 'warm'], ['koud', 'kalt'], ['duur', 'teuer'],
      ['goedkoop', 'billig'], ['wit', 'weiß'], ['rood', 'rot'], ['groen', 'grün'], ['deze', 'diese/r (de)'], ['dit', 'dieses (het)'],
      ['beter', 'besser'], ['liever', 'lieber'], ['meer', 'mehr'], ['dan', 'als (beim Vergleich)']
    ],
    pairs: [['rood', 'rot'], ['groot', 'grote'], ['wit', 'witte'], ['dit', 'dat']],
    drills: [
      { t: 'mc', q: 'Welcher Artikel? ___ huis', o: ['het', 'de'] },
      { t: 'mc', q: 'Welcher Artikel? ___ boom', o: ['de', 'het'] },
      { t: 'mc', q: 'Welcher Artikel? ___ meisje', o: ['het', 'de'], why: 'Verkleinerung → immer het.' },
      { t: 'mc', q: 'Welcher Artikel? ___ cadeautjes', o: ['de', 'het'], why: 'Mehrzahl → immer de.' },
      { t: 'mc', q: 'Welcher Artikel? ___ eten', o: ['het', 'de'], why: 'Infinitiv als Nomen → het.' },
      { t: 'gap', nl: 'Wat een ___ huis!', o: ['mooi', 'mooie', 'mooien'], de: 'Was für ein schönes Haus!', why: 'het-Wort + een → kein -e.' },
      { t: 'gap', nl: 'Het ___ huis staat in Utrecht.', o: ['mooie', 'mooi', 'moois'], de: 'Das schöne Haus steht in Utrecht.' },
      { t: 'gap', nl: 'De boom is ___.', o: ['groot', 'grote', 'groote'], de: 'Der Baum ist groß.', why: 'Nach dem Verb: kein -e.' },
      { t: 'gap', nl: 'Een ___ kerstboom.', o: ['grote', 'groot', 'groote'], de: 'Ein großer Weihnachtsbaum.', why: 'de-Wort → -e; gro-te ist offen → ein o.' },
      { t: 'gap', nl: 'Ik wil de ___ wijn.', o: ['witte', 'wite', 'wit'], de: 'Ich möchte den Weißwein.', why: 'wit → wit-te (kurzes i schützen).' },
      { t: 'gap', nl: '___ kerstboom is prachtig.', o: ['Deze', 'Dit', 'Dat'], de: 'Dieser Weihnachtsbaum ist prächtig.' },
      { t: 'gap', nl: '___ cadeau is voor jou.', o: ['Dit', 'Deze', 'Die'], de: 'Dieses Geschenk ist für dich.' },
      { t: 'gap', nl: 'Ik drink ___ thee dan koffie.', o: ['liever', 'graager', 'meer graag'], de: 'Ich trinke lieber Tee als Kaffee.' },
      { t: 'gap', nl: 'Amsterdam is groter ___ Utrecht.', o: ['dan', 'als', 'wie'], de: 'Amsterdam ist größer als Utrecht.' },
      { t: 'mc', q: '„besser“ heißt …', o: ['beter', 'goeder', 'besser'], oNl: true },
      { t: 'order', nl: 'Wat een mooie kerstboom!', de: 'Was für ein schöner Weihnachtsbaum!' },
      { t: 'order', nl: 'Dit is de beste taart.', de: 'Das ist die beste Torte.' },
      { t: 'speak', nl: 'Wat een mooi huis!', de: 'Was für ein schönes Haus!' },
      { t: 'speak', nl: 'Dit is heel lekker.', de: 'Das ist sehr lecker.' }
    ],
    quest: {
      title: 'Im Wohnzimmer', intro: 'Du siehst dich im Wohnzimmer der Familie um.',
      text: [
        'De woonkamer is {{groot|grote|groote}} en warm.',
        'In de hoek staat een {{grote|groot|groote}} kerstboom met {{rode|roode|rood}} ballen.',
        'Onder de boom liggen veel {{cadeautjes|cadeautje|cadeaus\'je}}.',
        '{{Het|De|Een}} kleine meisje speelt met de kat.',
        'Ik zeg: „Wat een {{mooi|mooie|moois}} huis! {{Deze|Dit|Dat}} kerstboom is prachtig.“',
        'De oma zegt: „Ja, hij is {{mooier|mooiër|meer mooi}} dan vorig jaar!“'
      ],
      de: 'Das Wohnzimmer ist groß und warm. In der Ecke steht ein großer Weihnachtsbaum mit roten Kugeln. Unter dem Baum liegen viele Geschenkchen. Das kleine Mädchen spielt mit der Katze. Ich sage: „Was für ein schönes Haus! Dieser Weihnachtsbaum ist prächtig.“ Die Oma sagt: „Ja, er ist schöner als letztes Jahr!“'
    },
    summary: [
      '[[de]] (m/w, ⅔ der Wörter) und [[het]] (sächlich). Mehrzahl immer [[de]], Verkleinerung immer [[het]].',
      'Adjektiv vor Nomen + **-e**: [[de mooie boom]], [[het mooie huis]].',
      'Ausnahme: [[een]] + het-Wort → ohne -e: [[een mooi huis]].',
      'Nach dem Verb ohne -e: [[Het huis is mooi.]]',
      '[[deze/die]] für de-Wörter, [[dit/dat]] für het-Wörter.',
      'Vergleich: [[groter dan]], [[beter]], [[liever]], [[meer]].'
    ]
  }
];

export const overview = {
  title: 'Sternkarte A1 · Der Familien-Nebel',
  points: [
    'zijn/hebben und das Verb-Muster (ik = Stamm, jij/hij + t, Mz. = Infinitiv).',
    'jij-Falle: [[Woon jij …?]] ohne t.',
    'Zahlen gedreht wie im Deutschen, [[half vier]] = 3:30.',
    'Verb auf Platz 2, Infinitiv ans Ende; [[wie]] = wer, [[hoe]] = wie.',
    '[[geen]] = kein, [[niet]] = nicht.',
    'de/het, Adjektiv -e (außer [[een]] + het-Wort), Vergleich mit [[dan]].'
  ]
};
