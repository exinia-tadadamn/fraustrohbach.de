// Level A1.0 – Der Lese-Nebel: Leseregeln und Aussprache von Null an.
// Markup: [[...]] = niederländischer Text (abspielbar, antippbar für die Lese-Lupe).
// Übungen: mc (Auswahl), gap (Lücke), order (Satz bauen), listen (hören & wählen), speak (nachsprechen).
// Bei Auswahl-Übungen ist die erste Option (a: 0) die richtige, die App mischt.

export default [
  {
    id: 'a0-1', level: 'A1.0', planet: 'Klinker I', title: 'Kurz oder lang? Die Silben-Regel',
    goal: 'Das wichtigste Gesetz des Niederländischen: Ob ein Vokal lang oder kurz ist, verrät die Silbe.',
    concepts: [
      { h: 'Was heißt „offen“ und „geschlossen“?', p: 'Es geht um die **Silbe**, nicht um den Mund. Eine Silbe ist **offen**, wenn sie mit einem **Vokal endet** – sie ist hinten „offen“, kein Konsonant macht sie zu: **ma**-ken, **le**-zen, **zo**. Eine Silbe ist **geschlossen**, wenn ein **Konsonant** sie hinten „zumacht“: **kat**, **man**, **bed**. Vokal in offener Silbe = „offener Vokal“ = **lang**. Vokal in geschlossener Silbe = **kurz**.', ex: [['ma-ken', '„ma“ endet auf a → offen → langes a'], ['man', 'endet auf n → geschlossen → kurzes a'], ['zo', 'so – endet auf o → offen → langes o']] },
      { h: 'Das Grundgesetz', p: 'Zerlege jedes Wort in Silben. Endet die Silbe auf einem Vokal (**offene Silbe**), ist der Vokal **lang**. Folgt in derselben Silbe ein Konsonant (**geschlossene Silbe**), ist er **kurz**.', ex: [['ma-ken', 'machen – „ma“ ist offen → langes a'], ['man', 'Mann – geschlossen → kurzes a'], ['le-zen', 'lesen – „le“ offen → langes e']] },
      { h: 'Doppelt geschrieben = lang', p: 'In einer **geschlossenen** Silbe braucht ein langer Vokal zwei Buchstaben. Sobald die Silbe aber **offen** wird, fällt der zweite Buchstabe weg – der Vokal bleibt trotzdem lang!', ex: [['maan', 'Mond'], ['ma-nen', 'Monde – offen, also nur ein a'], ['boom', 'Baum'], ['bo-men', 'Bäume'], ['muur', 'Wand/Mauer']] },
      { h: 'Kurz bleibt kurz: Konsonant verdoppeln', p: 'Soll ein kurzer Vokal kurz bleiben, wenn eine Endung dazukommt, wird der Konsonant **verdoppelt**. So bleibt die Silbe geschlossen. Gesprochen wird trotzdem nur **ein** Konsonant.', ex: [['kat', 'Katze'], ['kat-ten', 'Katzen'], ['bed', 'Bett'], ['bed-den', 'Betten'], ['man-nen', 'Männer']] },
      { h: 'Die fünf Vokal-Paare', p: '**a / aa**: [[man]] – [[maan]] · **e / ee**: [[bed]] – [[been]] · **i / ie**: [[pit]] – [[piet]] · **o / oo**: [[zon]] – [[zoon]] · **u / uu**: [[bus]] – [[buur]]. Achtung beim kurzen **u**: Es ist kein deutsches u, sondern ein entspannter Laut zwischen ö und ü, etwa wie in „Hütte“.', ex: [['de zon', 'die Sonne'], ['de zoon', 'der Sohn'], ['de bus', 'der Bus'], ['de buur', 'der Nachbar']] },
      { h: 'Betonung und Murmel-e', p: 'Betont wird fast immer die **erste Silbe**. Ein unbetontes **e** wird zum Murmellaut (Schwa) wie in „bitt**e**“. Das **n** in der Endung **-en** wird im Alltag meist verschluckt.', ex: [['maken', '„MAA-kə“'], ['eten', '„EE-tə“'], ['praten', '„PRAA-tə“']] }
    ],
    vocab: [
      ['de man', 'der Mann'], ['de maan', 'der Mond'], ['maken', 'machen'], ['de kat', 'die Katze'], ['de katten', 'die Katzen'],
      ['het bed', 'das Bett'], ['het been', 'das Bein'], ['de boom', 'der Baum'], ['de bomen', 'die Bäume'], ['de bus', 'der Bus'],
      ['de muur', 'die Wand'], ['het water', 'das Wasser'], ['de appel', 'der Apfel'], ['lezen', 'lesen'], ['praten', 'reden'],
      ['de naam', 'der Name'], ['de tafel', 'der Tisch'], ['de zon', 'die Sonne'], ['de zoon', 'der Sohn'], ['eten', 'essen']
    ],
    pairs: [['man', 'maan'], ['pot', 'poot'], ['zon', 'zoon'], ['bed', 'beet'], ['tak', 'taak'], ['vel', 'veel'], ['bommen', 'bomen'], ['mannen', 'manen'], ['zonnen', 'zonen'], ['kat', 'kaart']],
    drills: [
      { t: 'mc', nl: 'maken', q: 'Wie klingt das a in [[maken]]? (Silben: ma-ken)', o: ['lang – wie in „Bahn“', 'kurz – wie in „Mann“'], why: '„ma“ endet auf dem Vokal → offene Silbe → lang.' },
      { t: 'mc', nl: 'katten', q: 'Wie klingt das a in [[katten]]? (Silben: kat-ten)', o: ['kurz – wie in „Mann“', 'lang – wie in „Bahn“'], why: '„kat“ endet auf t → geschlossen → kurz. Das doppelte t schützt das kurze a.' },
      { t: 'mc', nl: 'bomen', q: 'Wie klingt das o in [[bomen]]?', o: ['lang – wie in „Boot“', 'kurz – wie in „Gott“'], why: 'bo-men: „bo“ ist offen → lang. Deshalb reicht ein o.' },
      { t: 'mc', nl: 'bommen', q: 'Wie klingt das o in [[bommen]] (Bomben)?', o: ['kurz – wie in „Gott“', 'lang – wie in „Boot“'], why: 'bom-men: geschlossen → kurz.' },
      { t: 'mc', nl: 'water', q: 'Wie klingt das a in [[water]]?', o: ['lang', 'kurz'], why: 'wa-ter: „wa“ ist offen → langes a. Genau wie „Wasser“ – nur länger: „WAA-tər“.' },
      { t: 'mc', nl: 'appel', q: 'Wie klingt das a in [[appel]]?', o: ['kurz', 'lang'], why: 'ap-pel: geschlossen → kurz.' },
      { t: 'mc', nl: 'tafel', q: 'Wie klingt das a in [[tafel]]?', o: ['lang', 'kurz'], why: 'ta-fel: offen → lang. Das e in „-fel“ ist ein Murmel-e.' },
      { t: 'mc', nl: 'lezen', q: 'Wie klingt das ZWEITE e in [[lezen]]?', o: ['Murmel-e wie in „bitte“', 'langes e wie in „See“', 'kurzes ä wie in „Bett“'], why: 'Unbetonte Endung -en → Murmel-e, und das n ist fast stumm: „LEE-zə“.' },
      { t: 'mc', q: 'Mehrzahl von [[boom]] (Baum)?', o: ['bomen', 'boomen', 'bommen'], oNl: true, why: 'bo-men: offene Silbe, also reicht ein o. „bommen“ wären Bomben!' },
      { t: 'mc', q: 'Mehrzahl von [[kat]]?', o: ['katten', 'katen', 'kaaten'], oNl: true, why: 'Kurzes a muss kurz bleiben → t verdoppeln: kat-ten.' },
      { t: 'mc', q: 'Mehrzahl von [[maan]] (Mond)?', o: ['manen', 'maanen', 'mannen'], oNl: true, why: 'ma-nen: offen → ein a reicht. „mannen“ sind Männer.' },
      { t: 'mc', q: 'Mehrzahl von [[man]] (Mann)?', o: ['mannen', 'manen', 'maanen'], oNl: true, why: 'Kurzes a → n verdoppeln: man-nen.' },
      { t: 'mc', q: 'Welches Wort hat ein LANGES o?', o: ['zoon', 'zon', 'pot'], oNl: true, why: 'oo in geschlossener Silbe = lang. zon und pot sind geschlossen mit einem o → kurz.' },
      { t: 'mc', q: 'Welches Wort hat ein KURZES e?', o: ['bed', 'been', 'lezen'], oNl: true, why: 'bed: geschlossen, ein e → kurz („Bett“).' },
      { t: 'mc', q: 'Wo liegt die Betonung in [[praten]]?', o: ['PRA-ten', 'pra-TEN'], why: 'Fast immer auf der ersten Silbe.' },
      { t: 'order', nl: 'De kat zit op het bed.', de: 'Die Katze sitzt auf dem Bett.' },
      { t: 'order', nl: 'De man eet een appel.', de: 'Der Mann isst einen Apfel.' },
      { t: 'speak', nl: 'De bomen en de maan.', de: 'Die Bäume und der Mond.' },
      { t: 'speak', nl: 'maken, lezen, praten', de: 'machen, lesen, reden' }
    ],
    quest: {
      title: 'Funkspruch vom Mond', intro: 'Ein Kater-Kollege sendet einen Funkspruch. Wähle in jeder Lücke die richtige Schreibung – die Silben-Regel hilft dir.',
      text: [
        'Mijn {{naam|nam|naame}} is Kater. Ik woon op de {{maan|man|mahn}}.',
        'Op de maan staan geen {{bomen|boomen|bommen}}, maar er is wel {{water|watter|waater}}.',
        'Ik heb twee {{katten|katen|kaatten}} en een {{tafel|taffel|taafel}}.',
        'Op de tafel ligt een {{appel|apel|aapel}}. Wij {{eten|etten|eeten}} de appel samen.',
        "'s Avonds {{lezen|lessen|leezen}} wij een boek in {{bed|beed|bedt}}."
      ],
      de: 'Mein Name ist Kater. Ich wohne auf dem Mond. Auf dem Mond stehen keine Bäume, aber es gibt Wasser. Ich habe zwei Katzen und einen Tisch. Auf dem Tisch liegt ein Apfel. Wir essen den Apfel zusammen. Abends lesen wir ein Buch im Bett.'
    },
    summary: [
      'Offene Silbe (endet auf Vokal) → Vokal **lang**: [[ma-ken]], [[bo-men]].',
      'Geschlossene Silbe (endet auf Konsonant) → Vokal **kurz**: [[kat]], [[bed]].',
      'Doppelvokal nur in geschlossener Silbe: [[maan]] → [[manen]], [[boom]] → [[bomen]].',
      'Kurzer Vokal bleibt kurz durch Doppelkonsonant: [[kat]] → [[katten]].',
      'Unbetontes e = Murmel-e, -n am Ende fast stumm: [[maken]] „MAA-kə“.',
      'Betonung fast immer auf der ersten Silbe.'
    ]
  },

  {
    id: 'a0-2', level: 'A1.0', planet: 'Klinker II', title: 'Doppellaute: ui, ij, ou, eu, oe, ie',
    goal: 'Die Buchstabenpaare, die Deutsche am häufigsten falsch lesen.',
    concepts: [
      { h: 'oe = u, ie = i', p: '**oe** ist nie ö, sondern ein deutsches **u** wie in „gut“. **ie** ist ein deutsches **i** wie in „Liebe“, aber kurz gesprochen (vor r etwas länger).', ex: [['het boek', 'das Buch'], ['goed', 'gut'], ['de koe', 'die Kuh'], ['niet', 'nicht'], ['vier', 'vier']] },
      { h: 'eu = langes ö', p: '**eu** klingt wie das ö in „schön“ – nicht wie deutsches „eu“!', ex: [['leuk', 'nett, toll'], ['de neus', 'die Nase'], ['de deur', 'die Tür']] },
      { h: 'ui = der neue Laut „öü“', p: '**ui** gibt es im Deutschen nicht. Runde die Lippen wie für „ö“ und gleite Richtung „ü“. Nicht wie „pfui“ und nicht wie „eu“. Übe langsam: ö…ü → [[huis]].', ex: [['het huis', 'das Haus'], ['uit', 'aus'], ['buiten', 'draußen'], ['de muis', 'die Maus']] },
      { h: 'ij und ei = derselbe Laut', p: '**ij** und **ei** klingen gleich: ein „äi“, etwas offener als deutsches „ei“. Welche Schreibung ein Wort hat, muss man lernen. Handschriftlich sieht ij fast wie ein y aus.', ex: [['mijn', 'mein'], ['zijn', 'sein'], ['klein', 'klein'], ['de trein', 'der Zug'], ['de wijn', 'der Wein']] },
      { h: 'ou und au = „au“', p: '**ou** und **au** klingen beide wie „au“ in „Haus“. Oft folgt ein w: **ouw**, **auw**.', ex: [['koud', 'kalt'], ['oud', 'alt'], ['de vrouw', 'die Frau'], ['blauw', 'blau']] },
      { h: 'Dreierpacks', p: '**ieuw** = „iu“, **eeuw** = „e-u“, **ooi** = „oi“, **aai** = „aai“, **oei** = „ui“ (u + i).', ex: [['nieuw', 'neu'], ['de sneeuw', 'der Schnee'], ['mooi', 'schön'], ['saai', 'langweilig'], ['moeilijk', 'schwierig']] }
    ],
    vocab: [
      ['het huis', 'das Haus'], ['uit', 'aus'], ['buiten', 'draußen'], ['de trein', 'der Zug'], ['mijn', 'mein'], ['klein', 'klein'],
      ['de wijn', 'der Wein'], ['het ei', 'das Ei'], ['koud', 'kalt'], ['de vrouw', 'die Frau'], ['blauw', 'blau'], ['oud', 'alt'],
      ['leuk', 'nett, toll'], ['de neus', 'die Nase'], ['de deur', 'die Tür'], ['het boek', 'das Buch'], ['goed', 'gut'],
      ['niet', 'nicht'], ['nieuw', 'neu'], ['de sneeuw', 'der Schnee'], ['mooi', 'schön'], ['moeilijk', 'schwierig'], ['zoet', 'süß'], ['zout', 'salzig / Salz']
    ],
    pairs: [['huis', 'hoes'], ['buik', 'boek'], ['leuk', 'look'], ['deur', 'duur'], ['zout', 'zoet'], ['vuur', 'vier'], ['muis', 'mus'], ['mijn', 'meen'], ['koud', 'kood']],
    drills: [
      { t: 'mc', nl: 'boek', q: 'Wie klingt oe in [[boek]]?', o: ['wie u in „gut“', 'wie ö in „schön“', 'wie ü in „Tür“'], why: 'oe ist IMMER ein u.' },
      { t: 'mc', nl: 'huis', q: 'Welcher Laut steckt in [[huis]]?', o: ['„öü“ – runde Lippen, ö gleitet zu ü', 'wie „ui“ in „pfui“', 'wie „eu“ in „heute“'], why: 'ui ist der typische niederländische Laut, den es im Deutschen nicht gibt.' },
      { t: 'mc', q: 'Klingen [[ij]] und [[ei]] unterschiedlich?', o: ['Nein, beide „äi“', 'Ja: ij = „i“, ei = „äi“', 'Ja: ij = „ü“'], why: 'Gleicher Laut, unterschiedliche Schreibung.' },
      { t: 'mc', nl: 'leuk', q: 'Wie klingt eu in [[leuk]]?', o: ['langes ö wie „schön“', 'wie deutsches „eu“', 'wie „e-u“ getrennt'], why: 'eu = ö.' },
      { t: 'mc', nl: 'koud', q: 'Wie klingt [[koud]]?', o: ['„kaut“', '„kood“', '„kuud“'], why: 'ou = au, d am Ende = t.' },
      { t: 'mc', q: 'Welches Wort bedeutet „süß“?', o: ['zoet', 'zout', 'zuut'], oNl: true, why: 'zoet = „zut“ (süß), zout = „zaut“ (salzig).' },
      { t: 'mc', q: 'Wie schreibt man „Haus“?', o: ['huis', 'hijs', 'haus'], oNl: true },
      { t: 'mc', q: 'Wie schreibt man „Wein“?', o: ['wijn', 'wein', 'wien'], oNl: true, why: 'ij oder ei muss man lernen. Wein = wijn.' },
      { t: 'mc', q: 'Wie schreibt man „Zug“ (Bahn)?', o: ['trein', 'trijn', 'treen'], oNl: true, why: 'Hier ist es ei: de trein.' },
      { t: 'mc', nl: 'nieuw', q: '[[nieuw]] klingt wie …', o: ['„ni-u“', '„nief“', '„noi“'], why: 'ieuw = i + u.' },
      { t: 'mc', nl: 'mooi', q: '[[mooi]] klingt wie …', o: ['„moi“ (langes o + i)', '„mui“', '„mö-i“'], why: 'ooi = langes o + i.' },
      { t: 'mc', nl: 'moeilijk', q: 'Wie spricht man die Endung von [[moeilijk]]?', o: ['„-lək“ mit Murmel-e', '„-leik“', '„-lick“'], why: '-lijk ist immer unbetont: „MUI-lək“.' },
      { t: 'gap', nl: 'Het is ___ buiten.', o: ['koud', 'kood', 'kaud'], de: 'Es ist kalt draußen.' },
      { t: 'gap', nl: 'Het boek is ___.', o: ['nieuw', 'nief', 'neuw'], de: 'Das Buch ist neu.' },
      { t: 'order', nl: 'Het huis is oud.', de: 'Das Haus ist alt.' },
      { t: 'order', nl: 'Mijn vriend drinkt wijn.', de: 'Mein Freund trinkt Wein.' },
      { t: 'order', nl: 'De deur is blauw.', de: 'Die Tür ist blau.' },
      { t: 'speak', nl: 'Het huis is mooi.', de: 'Das Haus ist schön.' },
      { t: 'speak', nl: 'Het is koud buiten.', de: 'Es ist kalt draußen.' }
    ],
    quest: {
      title: 'Ein kalter Wintertag', intro: 'Ein Bericht aus dem Haus der Familie. Wähle die richtigen Doppellaute.',
      text: [
        'Het is {{koud|kood|kaud}} {{buiten|boeten|beuten}}. De {{sneeuw|sneew|snoeuw}} is wit.',
        'Mijn vriend zit in het {{huis|hoes|hijs}} met een {{boek|buik|beuk}}.',
        'Hij drinkt een glas {{wijn|wien|wein}}. Ik drink thee, die is {{zoet|zout|zuut}}.',
        'De {{deur|duur|door}} gaat open. Zijn moeder zegt: „Wat {{mooi|mooj|mui}}!“',
        'Nederlands is niet {{moeilijk|muilijk|moeilik}}: het is {{leuk|look|luik}}!'
      ],
      de: 'Es ist kalt draußen. Der Schnee ist weiß. Mein Freund sitzt im Haus mit einem Buch. Er trinkt ein Glas Wein. Ich trinke Tee, der ist süß. Die Tür geht auf. Seine Mutter sagt: „Wie schön!“ Niederländisch ist nicht schwierig: es macht Spaß!'
    },
    summary: [
      '**oe** = u („gut“): [[boek]], [[goed]]. **ie** = i, kurz: [[niet]].',
      '**eu** = langes ö: [[leuk]], [[deur]].',
      '**ui** = „öü“, runde Lippen: [[huis]], [[uit]].',
      '**ij** = **ei** = „äi“: [[mijn]], [[klein]] – Schreibung lernen.',
      '**ou** = **au** = „au“: [[koud]], [[blauw]].',
      '**ieuw** „iu“, **eeuw** „e-u“, **ooi** „oi“, **oei** „ui“: [[nieuw]], [[mooi]].'
    ]
  },

  {
    id: 'a0-3', level: 'A1.0', planet: 'Medeklinker', title: 'Konsonanten: g, ch, sch, v, w, z & Co.',
    goal: 'Die Konsonanten, die anders klingen als im Deutschen – und die Endungen -ig, -lijk, -tje.',
    concepts: [
      { h: 'g und ch: das raue „ch“', p: '**g** und **ch** klingen gleich: ein rauer Laut hinten im Rachen wie „ch“ in „Ba**ch**“ – auch nach e und i, nie wie „ich“. Ein hartes deutsches g gibt es nicht (im Süden ist es weicher).', ex: [['goed', 'gut – „chut“'], ['gezellig', 'gemütlich'], ['acht', 'acht'], ['graag', 'gern']] },
      { h: 'sch = s + ch', p: '**sch** ist **nicht** „sch“! Es ist ein s, dem das raue ch folgt: [[school]] = „s-chool“. Am Wortende wird **-isch** zu „-ies“.', ex: [['de school', 'die Schule'], ['Scheveningen', 'Badeort bei Den Haag'], ['praktisch', '„PRAK-ties“']] },
      { h: 'v, w, z', p: '**v** ist ein weiches f. **w** spricht man mit lockeren Lippen (zwischen deutschem und englischem w). **z** ist ein stimmhaftes s wie in „**S**onne“ – nie „ts“! Ein **s** ist immer scharf.', ex: [['de vader', 'der Vater'], ['het water', 'das Wasser'], ['de zee', 'das Meer'], ['zeven', 'sieben']] },
      { h: 'j, -sje, -tje', p: '**j** ist ein deutsches j. **sj** klingt wie „sch“. **-tje** und **-dje** klingen wie ein weiches „tsch“.', ex: [['ja', 'ja'], ['het meisje', 'das Mädchen – „MÄI-schə“'], ['het broodje', 'das Brötchen – „BROO-tjə“']] },
      { h: '-ig und -lijk: Murmel-Endungen', p: 'Die Endungen **-ig** und **-lijk** sind unbetont und bekommen ein Murmel-e: **-ig** = „əch“, **-lijk** = „lək“.', ex: [['gezellig', '„chə-ZEL-əch“'], ['eigenlijk', '„ÄI-chə-lək“'], ['vrolijk', 'fröhlich']] },
      { h: 'Auslautverhärtung – wie im Deutschen', p: 'Ein **d** am Wortende klingt wie **t**, ein **b** wie **p**. Genau wie bei „Hund“.', ex: [['de hond', 'der Hund – „hont“'], ['goed', '„chut“'], ['het web', 'das Netz']] }
    ],
    vocab: [
      ['goed', 'gut'], ['gezellig', 'gemütlich, gesellig'], ['acht', 'acht'], ['graag', 'gern'], ['de school', 'die Schule'],
      ['het meisje', 'das Mädchen'], ['het broodje', 'das Brötchen'], ['de vader', 'der Vater'], ['de moeder', 'die Mutter'],
      ['de zee', 'das Meer'], ['zeven', 'sieben'], ['ja', 'ja'], ['nee', 'nein'], ['de hond', 'der Hund'], ['eigenlijk', 'eigentlich'],
      ['groot', 'groß'], ['zeggen', 'sagen'], ['vandaag', 'heute'], ['morgen', 'morgen'], ['Nederland', 'die Niederlande'], ['vrolijk', 'fröhlich']
    ],
    pairs: [['goed', 'hoed'], ['graag', 'kraag'], ['wel', 'vel'], ['zee', 'thee'], ['zon', 'son'], ['acht', 'echt'], ['gaan', 'kaan']],
    drills: [
      { t: 'mc', nl: 'goed', q: 'Wie spricht man das g in [[goed]]?', o: ['rau wie „ch“ in „Bach“', 'wie deutsches g in „gut“', 'wie j'], why: 'g = raues ch. goed klingt wie „chut“.' },
      { t: 'mc', nl: 'school', q: '[[school]] beginnt mit …', o: ['s + raues ch („s-chool“)', '„sch“ wie in „Schule“', '„sk“ wie englisch'], why: 'sch = s + ch.' },
      { t: 'mc', nl: 'praktisch', q: 'Wie endet [[praktisch]]?', o: ['„-ties“', '„-tisch“', '„-tich“'], why: '-isch am Wortende = „ies“.' },
      { t: 'mc', nl: 'hond', q: 'Mit welchem Laut endet [[hond]]?', o: ['t', 'd', 'nd mit weichem d'], why: 'Auslautverhärtung: d → t.' },
      { t: 'mc', nl: 'eigenlijk', q: 'Wie spricht man [[eigenlijk]]?', o: ['„ÄI-chə-lək“', '„EI-gen-leik“', '„ei-CHEN-lick“'], why: 'g = ch, -lijk = „lək“, Betonung vorn.' },
      { t: 'mc', nl: 'zee', q: 'Womit beginnt [[zee]]?', o: ['stimmhaftes s wie in „Sonne“', '„ts“ wie deutsches z', '„sch“'], why: 'z = weiches s.' },
      { t: 'mc', nl: 'meisje', q: 'Wie klingt -sje in [[meisje]]?', o: ['„sch“', '„s-j“ getrennt', '„sk“'], why: 'sj = sch: „MÄI-schə“.' },
      { t: 'mc', nl: 'gezellig', q: 'Wo liegt die Betonung in [[gezellig]]?', o: ['ge-ZEL-lig', 'GE-zel-lig', 'ge-zel-LIG'], why: 'Die Vorsilbe ge- ist nie betont.' },
      { t: 'mc', nl: 'vader', q: 'Womit beginnt [[vader]]?', o: ['weicher f-Laut', 'deutsches w', 'stark summendes v wie engl. „very“'], why: 'v ≈ weiches f.' },
      { t: 'mc', q: 'Welches Wort hat KEIN raues ch?', o: ['zee', 'graag', 'acht'], oNl: true, why: 'zee = „see“ mit weichem s.' },
      { t: 'gap', nl: 'Ik drink ___ koffie.', o: ['graag', 'gern', 'grag'], de: 'Ich trinke gern Kaffee.', why: 'graag = gern, beide g sind raue ch-Laute.' },
      { t: 'gap', nl: 'Het is ___ gezellig!', o: ['heel', 'hiel', 'hel'], de: 'Es ist sehr gemütlich!', why: 'heel = sehr.' },
      { t: 'order', nl: 'Vandaag is het gezellig.', de: 'Heute ist es gemütlich.' },
      { t: 'order', nl: 'Mijn vader zegt ja.', de: 'Mein Vater sagt ja.' },
      { t: 'speak', nl: 'Goedemorgen! Het is gezellig.', de: 'Guten Morgen! Es ist gemütlich.' },
      { t: 'speak', nl: 'Scheveningen', de: 'Scheveningen (der berühmte Zungenbrecher)' }
    ],
    quest: {
      title: 'Gezellig im Raumhafen', intro: 'Ein Morgen in der Kantine. Achte auf g, sch, z und die Endungen.',
      text: [
        '{{Goedemorgen|Gudemorgen|Goedemorchen}}! {{Vandaag|Fandaag|Vandach}} is het {{gezellig|gesellig|gezelich}}.',
        'Het {{meisje|meiske|meisie}} eet een {{broodje|brootje|brodje}}.',
        'De {{hond|hont|hondt}} is heel {{groot|grot|grood}}.',
        'Mijn {{vader|fader|vaader}} zegt: „Dat is {{eigenlijk|eigentlijk|eiglijk}} heel {{praktisch|praktiesch|praktis}}.“',
        'Morgen gaan we naar de {{zee|see|tzee}}. Ik ga {{graag|grag|kraag}} mee!'
      ],
      de: 'Guten Morgen! Heute ist es gemütlich. Das Mädchen isst ein Brötchen. Der Hund ist sehr groß. Mein Vater sagt: „Das ist eigentlich sehr praktisch.“ Morgen fahren wir ans Meer. Ich komme gern mit!'
    },
    summary: [
      '**g** = **ch** = raues „ch“ wie in „Bach“: [[goed]], [[acht]].',
      '**sch** = s + ch: [[school]]. **-isch** am Ende = „ies“: [[praktisch]].',
      '**v** ≈ weiches f, **z** = weiches s, **w** mit lockeren Lippen: [[vader]], [[zee]].',
      '**sj** = sch, **-tje** = weiches „tsch“: [[meisje]], [[broodje]].',
      '**-ig** = „əch“, **-lijk** = „lək“: [[gezellig]], [[eigenlijk]].',
      'd/b am Ende = t/p: [[hond]] „hont“.'
    ]
  },

  {
    id: 'a0-4', level: 'A1.0', planet: 'Spelling-Station', title: 'Mehrzahl, Verkleinerung & Betonung',
    goal: 'Wie Wörter sich beim Wachsen und Schrumpfen verändern – und wo die Betonung sitzt.',
    concepts: [
      { h: 'Mehrzahl: -en oder -s', p: 'Die meisten Wörter bekommen **-en** (mit Silben-Regel!). Wörter auf **-el, -er, -en, -je** bekommen **-s**. Wörter auf Vokal bekommen **\'s**.', ex: [['het boek – de boeken', 'Buch – Bücher'], ['de tafel – de tafels', 'Tisch – Tische'], ['de auto – de auto\'s', 'Auto – Autos'], ['het kind – de kinderen', 'Kind – Kinder (Ausnahme!)']] },
      { h: 'f → v und s → z', p: 'Am Wortende steht oft **f** oder **s**. In der Mehrzahl wird daraus **v** oder **z** – man hört es weicher.', ex: [['de brief – de brieven', 'Brief – Briefe'], ['het huis – de huizen', 'Haus – Häuser'], ['de reis – de reizen', 'Reise – Reisen']] },
      { h: 'Verkleinerung: -je, -tje, -pje, -etje', p: 'Niederländer verkleinern ständig – oft nur, um es nett klingen zu lassen. Verkleinerte Wörter sind **immer het**.', ex: [['het huisje', 'Häuschen'], ['het biertje', 'Bierchen'], ['het boompje', 'Bäumchen'], ['het mannetje', 'Männchen'], ['een kopje koffie', 'ein Tässchen Kaffee']] },
      { h: 'Unbetonte Vorsilben', p: '**be-, ge-, ver-, ont-, her-** sind nie betont – die Betonung rutscht auf die nächste Silbe.', ex: [['beginnen', 'be-GIN-nen'], ['vertellen', 'ver-TEL-len'], ['het geschenk', 'ge-SCHENK']] },
      { h: 'Fremdwörter: Betonung hinten', p: 'Viele Wörter aus dem Französischen sind hinten betont. **-tie** klingt „tsie“, **-tion** klingt „sjon“, **eau** = langes o.', ex: [['het cadeau', 'Geschenk – „ka-DOO“'], ['het station', 'Bahnhof – „sta-SJON“'], ['de informatie', '„in-for-MAA-tsie“'], ['de familie', '„fa-MIE-lie“']] }
    ],
    vocab: [
      ['de boeken', 'die Bücher'], ['de tafels', 'die Tische'], ["de auto's", 'die Autos'], ['de kinderen', 'die Kinder'],
      ['de brieven', 'die Briefe'], ['de huizen', 'die Häuser'], ['het huisje', 'das Häuschen'], ['het biertje', 'das Bierchen'],
      ['een kopje koffie', 'eine Tasse Kaffee'], ['het cadeau', 'das Geschenk'], ['het station', 'der Bahnhof'],
      ['de informatie', 'die Information'], ['de familie', 'die Familie'], ['beginnen', 'anfangen'], ['vertellen', 'erzählen'],
      ['de thee', 'der Tee'], ['het feest', 'das Fest'], ['de kerstboom', 'der Weihnachtsbaum'], ['de stad', 'die Stadt'], ['de steden', 'die Städte']
    ],
    pairs: [['huis', 'huizen'], ['brief', 'brieven'], ['kopje', 'koppie'], ['boompje', 'bomen']],
    drills: [
      { t: 'mc', q: 'Mehrzahl von [[het boek]]?', o: ['de boeken', 'de boeks', 'de boekken'], oNl: true },
      { t: 'mc', q: 'Mehrzahl von [[de tafel]]?', o: ['de tafels', 'de tafelen', 'de taffels'], oNl: true, why: 'Endung -el → -s.' },
      { t: 'mc', q: 'Mehrzahl von [[de auto]]?', o: ["de auto's", 'de autos', 'de autoën'], oNl: true, why: 'Auf langen Vokal endend: \'s, damit das o lang bleibt.' },
      { t: 'mc', q: 'Mehrzahl von [[het huis]]?', o: ['de huizen', 'de huisen', 'de huises'], oNl: true, why: 's → z in der Mehrzahl.' },
      { t: 'mc', q: 'Mehrzahl von [[de brief]]?', o: ['de brieven', 'de briefen', 'de briefs'], oNl: true, why: 'f → v.' },
      { t: 'mc', q: 'Mehrzahl von [[het kind]]?', o: ['de kinderen', 'de kinden', 'de kinds'], oNl: true, why: 'Ausnahme wie im Deutschen „Kinder“ – plus -en.' },
      { t: 'mc', q: 'Mehrzahl von [[de stad]]?', o: ['de steden', 'de stadden', 'de staden'], oNl: true, why: 'Unregelmäßig: ste-den (offen → langes e).' },
      { t: 'mc', q: 'Verkleinerung von [[de boom]]?', o: ['het boompje', 'het boomje', 'het bommetje'], oNl: true, why: 'Nach m: -pje.' },
      { t: 'mc', q: 'Verkleinerung von [[de man]]?', o: ['het mannetje', 'het mantje', 'het manje'], oNl: true, why: 'Kurzer Vokal + einzelner Konsonant: Konsonant verdoppeln + -etje.' },
      { t: 'mc', q: 'Welcher Artikel? ___ huisje', o: ['het', 'de'], why: 'Alle Verkleinerungen sind het.' },
      { t: 'mc', nl: 'vertellen', q: 'Wo liegt die Betonung in [[vertellen]]?', o: ['ver-TEL-len', 'VER-tel-len', 'ver-tel-LEN'], why: 'ver- ist nie betont.' },
      { t: 'mc', nl: 'cadeau', q: 'Wie spricht man [[cadeau]]?', o: ['„ka-DOO“', '„KA-de-au“', '„ka-de-AU“'], why: 'Französisch: eau = o, hinten betont.' },
      { t: 'mc', nl: 'informatie', q: 'Wie klingt das Ende von [[informatie]]?', o: ['„-MAA-tsie“', '„-MA-tie“', '„-ma-SJON“'], why: '-tie nach Vokal = „tsie“.' },
      { t: 'mc', nl: 'station', q: 'Wie klingt [[station]]?', o: ['„sta-SJON“', '„STA-tsi-on“', '„sta-TJON“'], why: '-tion = „sjon“.' },
      { t: 'order', nl: 'Ik heb een cadeau voor de familie.', de: 'Ich habe ein Geschenk für die Familie.' },
      { t: 'order', nl: 'Wil je een kopje koffie?', de: 'Möchtest du eine Tasse Kaffee?' },
      { t: 'speak', nl: 'Een kopje koffie, alstublieft.', de: 'Eine Tasse Kaffee, bitte.' },
      { t: 'speak', nl: 'Ik heb een cadeautje voor jullie.', de: 'Ich habe ein kleines Geschenk für euch.' }
    ],
    quest: {
      title: 'Ankunft am Bahnhof', intro: 'Du kommst mit Geschenken an. Wähle die richtigen Formen.',
      text: [
        'Ik sta op het {{station|stasion|statie}} van Utrecht.',
        'In mijn tas zitten drie {{cadeaus|cadeauen|cadeaun}} voor de {{familie|famielie|famillie}}.',
        'In de trein drink ik een {{kopje|kopie|koppie}} koffie en ik lees twee {{brieven|briefen|briefs}}.',
        'Buiten zie ik kleine {{huizen|huisen|huises}} en veel {{boompjes|boomjes|bommetjes}}.',
        'Mijn vriend komt met de auto. Er staan veel {{auto\'s|autos|autoën}} voor het station.',
        'Hij gaat iets {{vertellen|fertellen|vertelen}}: „Vanavond is er een groot {{feest|fiest|fest}}!“'
      ],
      de: 'Ich stehe am Bahnhof von Utrecht. In meiner Tasche sind drei Geschenke für die Familie. Im Zug trinke ich eine Tasse Kaffee und lese zwei Briefe. Draußen sehe ich kleine Häuser und viele Bäumchen. Mein Freund kommt mit dem Auto. Vor dem Bahnhof stehen viele Autos. Er will etwas erzählen: „Heute Abend gibt es ein großes Fest!“'
    },
    summary: [
      'Mehrzahl meist **-en** (Silben-Regel beachten!): [[boek]] → [[boeken]], [[boom]] → [[bomen]].',
      '**-s** nach -el/-er/-en/-je: [[tafels]]; **\'s** nach Vokal: [[auto\'s]].',
      '**f → v**, **s → z**: [[brieven]], [[huizen]].',
      'Verkleinerung **-je/-tje/-pje/-etje**, immer **het**: [[het huisje]], [[het boompje]].',
      '**be-, ge-, ver-, ont-** unbetont: [[vertellen]].',
      'Französische Wörter hinten betont: [[cadeau]] „ka-DOO“, **-tie** „tsie“, **-tion** „sjon“.'
    ]
  },

  {
    id: 'a0-5', level: 'A1.0', planet: 'Hallo-Halo', title: 'Erste Worte: Begrüßen & Vorstellen',
    goal: 'Die ersten 60 Sekunden bei der Familie deines Freundes – sicher und höflich.',
    concepts: [
      { h: 'Grüßen nach Tageszeit', p: '[[Goedemorgen]] (bis 12 Uhr), [[goedemiddag]] (bis 18 Uhr), [[goedenavond]] (abends). Locker: [[hallo]], [[hoi]], [[dag]]. Das „n“ in goedenavond wird oft verschluckt: „chu-jə-NAA-vont“.', ex: [['Goedemorgen!', 'Guten Morgen!'], ['Goedenavond!', 'Guten Abend!'], ['Hoi!', 'Hi!']] },
      { h: 'Sich vorstellen', p: 'Hand geben, Namen sagen und [[Aangenaam]] („angenehm“). Ganz höflich: [[Aangenaam kennis te maken]].', ex: [['Ik heet Kater.', 'Ich heiße Kater.'], ['Mijn naam is Kater.', 'Mein Name ist Kater.'], ['Ik ben de vriendin van Daan.', 'Ich bin die Freundin von Daan.']] },
      { h: 'u oder jij?', p: 'Den Eltern deines Freundes sagst du zuerst **u** (Sie). Meist kommt schnell [[Zeg maar jij]] („Sag ruhig du“). Danach: **jij/je**. Niederländer duzen viel schneller als Deutsche.', ex: [['Hoe gaat het met u?', 'Wie geht es Ihnen?'], ['Hoe gaat het met je?', 'Wie geht es dir?'], ['Zeg maar jij!', 'Sag ruhig du!']] },
      { h: 'Danke & Bitte', p: '[[Dank je wel]] / [[dank u wel]] = danke schön. [[Alsjeblieft]] / [[alstublieft]] = bitte (beim Geben und Bitten). [[Graag gedaan]] = gern geschehen.', ex: [['Dank u wel!', 'Vielen Dank! (Sie)'], ['Alsjeblieft.', 'Bitte schön. (du)'], ['Graag gedaan.', 'Gern geschehen.']] },
      { h: 'Kultur: drei Küsse', p: 'Familie und Freunde begrüßen sich mit **drei Wangenküssen** (rechts – links – rechts), [[drie zoenen]]. Beim ersten Treffen ist Hand geben völlig in Ordnung – lass sie den ersten Schritt machen.', ex: [['drie zoenen', 'drei Küsse'], ['Welkom!', 'Willkommen!']] },
      { h: 'Verabschieden', p: '[[Tot ziens]] (auf Wiedersehen), [[Tot morgen]] (bis morgen), [[Doei!]] (tschüss, sehr locker).', ex: [['Tot ziens!', 'Auf Wiedersehen!'], ['Doei!', 'Tschüss!'], ['Tot straks!', 'Bis gleich!']] }
    ],
    vocab: [
      ['hallo', 'hallo'], ['hoi', 'hi'], ['goedemorgen', 'guten Morgen'], ['goedemiddag', 'guten Tag (Nachmittag)'], ['goedenavond', 'guten Abend'],
      ['ik heet', 'ich heiße'], ['aangenaam', 'angenehm, freut mich'], ['hoe gaat het?', 'wie geht es?'], ['dank je wel', 'danke schön (du)'],
      ['dank u wel', 'danke schön (Sie)'], ['alsjeblieft', 'bitte (du)'], ['alstublieft', 'bitte (Sie)'], ['graag gedaan', 'gern geschehen'],
      ['sorry', 'Entschuldigung'], ['tot ziens', 'auf Wiedersehen'], ['doei', 'tschüss'], ['welkom', 'willkommen'],
      ['ik kom uit Duitsland', 'ich komme aus Deutschland'], ['een beetje', 'ein bisschen'], ['de vriend', 'der Freund'], ['de vriendin', 'die Freundin']
    ],
    pairs: [['hoi', 'hooi'], ['dag', 'dak'], ['tot', 'toet'], ['ziens', 'zijns']],
    drills: [
      { t: 'mc', q: 'Es ist 9 Uhr morgens. Du sagst …', o: ['Goedemorgen!', 'Goedenavond!', 'Goedenacht!'], oNl: true },
      { t: 'mc', q: 'Du kommst um 19 Uhr bei den Eltern an. Du sagst …', o: ['Goedenavond!', 'Goedemorgen!', 'Goedemiddag!'], oNl: true },
      { t: 'mc', q: 'Erste Begegnung mit der Mutter deines Freundes:', o: ['Hoe gaat het met u?', 'Hoe gaat het met jou?', 'Hoi, alles goed?'], oNl: true, why: 'Zuerst u – bis sie „Zeg maar jij“ sagt.' },
      { t: 'mc', q: '[[Aangenaam]] bedeutet …', o: ['Angenehm / Freut mich', 'Auf Wiedersehen', 'Guten Appetit'] },
      { t: 'mc', q: '[[Doei!]] ist …', o: ['ein lockeres Tschüss', 'Danke', 'Bitte'] },
      { t: 'mc', q: 'Danke an die Oma (höflich):', o: ['Dank u wel!', 'Dank je wel!', 'Doei!'], oNl: true },
      { t: 'mc', q: 'Du reichst deinem Freund ein Glas: „Bitte schön“', o: ['Alsjeblieft.', 'Alstublieft.', 'Pardon.'], oNl: true, why: 'Zu jij: alsjeblieft. Zu u: alstublieft.' },
      { t: 'mc', q: 'Jemand bedankt sich bei dir. Du antwortest …', o: ['Graag gedaan.', 'Graag gegeten.', 'Aangenaam.'], oNl: true },
      { t: 'mc', q: '[[Zeg maar jij]] heißt …', o: ['Sag ruhig du', 'Sag mal, du da', 'Sag es mir'] },
      { t: 'gap', nl: 'Ik ___ Kater.', o: ['heet', 'heten', 'heb'], de: 'Ich heiße Kater.' },
      { t: 'gap', nl: 'Ik kom ___ Duitsland.', o: ['uit', 'van', 'aus'], de: 'Ich komme aus Deutschland.' },
      { t: 'gap', nl: 'Ik spreek een ___ Nederlands.', o: ['beetje', 'bitje', 'klein'], de: 'Ich spreche ein bisschen Niederländisch.' },
      { t: 'gap', nl: 'Hoe ___ het met u?', o: ['gaat', 'gaan', 'geht'], de: 'Wie geht es Ihnen?' },
      { t: 'order', nl: 'Ik kom uit Duitsland.', de: 'Ich komme aus Deutschland.' },
      { t: 'order', nl: 'Ik spreek een beetje Nederlands.', de: 'Ich spreche ein bisschen Niederländisch.' },
      { t: 'order', nl: 'Hoe gaat het met u?', de: 'Wie geht es Ihnen?' },
      { t: 'order', nl: 'Aangenaam kennis te maken.', de: 'Freut mich, Sie kennenzulernen.' },
      { t: 'speak', nl: 'Aangenaam kennis te maken.', de: 'Freut mich, Sie kennenzulernen.' },
      { t: 'speak', nl: 'Ik spreek een beetje Nederlands.', de: 'Ich spreche ein bisschen Niederländisch.' },
      { t: 'speak', nl: 'Goedenavond! Ik ben Kater.', de: 'Guten Abend! Ich bin Kater.' }
    ],
    quest: {
      title: 'Die Tür geht auf', intro: 'Du stehst vor der Haustür der Familie. Die Mutter öffnet.',
      text: [
        'Moeder: {{Goedenavond|Goedenacht|Goedemorgen}}! Welkom!',
        'Jij: Goedenavond! {{Aangenaam|Aangenomen|Angenaam}}, ik ben Kater.',
        'Moeder: Aangenaam. Hoe {{gaat|gaan|ga}} het met je?',
        'Jij: Goed, {{dank|denk|danke}} u wel. En met {{u|jij|hem}}?',
        'Moeder: Prima! Je spreekt Nederlands!',
        'Jij: Een {{beetje|bietje|bitje}}. Ik {{kom|kommen|kam}} uit Duitsland.',
        'Moeder: Zeg maar {{jij|u|zij}}, hoor! Kom binnen, het is koud.',
        'Jij: {{Dank je wel|Graag gedaan|Tot ziens}}!'
      ],
      de: 'Mutter: Guten Abend! Willkommen! – Du: Guten Abend! Freut mich, ich bin Kater. – Mutter: Freut mich. Wie geht es dir? – Du: Gut, vielen Dank. Und Ihnen? – Mutter: Prima! Du sprichst Niederländisch! – Du: Ein bisschen. Ich komme aus Deutschland. – Mutter: Sag ruhig du! Komm rein, es ist kalt. – Du: Danke schön!'
    },
    summary: [
      '[[Goedemorgen]] / [[goedemiddag]] / [[goedenavond]] – locker [[hoi]].',
      'Vorstellen: Hand geben + [[Aangenaam]] + [[Ik heet …]].',
      'Eltern zuerst mit **u** ansprechen, bis [[Zeg maar jij]] kommt.',
      '[[Dank je wel]] / [[dank u wel]] – [[alsjeblieft]] / [[alstublieft]] – [[graag gedaan]].',
      'Familie: drei Wangenküsse (rechts – links – rechts).',
      'Rettungssatz: [[Ik spreek een beetje Nederlands]].'
    ]
  }
];

export const overview = {
  title: 'Sternkarte A1.0 · Der Lese-Nebel',
  points: [
    'Silbe offen → Vokal lang ([[ma-ken]]); geschlossen → kurz ([[kat]]).',
    'Doppelvokal nur in geschlossener Silbe ([[maan]] → [[manen]]); kurz schützen durch Doppelkonsonant ([[katten]]).',
    'oe = u, ie = i, eu = ö, ui = öü, ij = ei = äi, ou = au.',
    'g/ch = raues ch, sch = s + ch, z = weiches s, v ≈ f, -ig = „əch“, -lijk = „lək“.',
    'Mehrzahl -en/-s/\'s, f→v, s→z; Verkleinerung -je ist immer het.',
    'Begrüßung, u/jij, danke/bitte – die ersten 60 Sekunden sitzen.'
  ]
};
