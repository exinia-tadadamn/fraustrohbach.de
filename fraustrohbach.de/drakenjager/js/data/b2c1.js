// Level B2 und C1 – erst nach dem B1-Drachen freigeschaltet.

export const b2 = [
  {
    id: 'b2-1', level: 'B2', planet: 'Passivum', title: 'Passiv & formelle Sprache',
    goal: 'Vorgänge beschreiben, Nachrichten verstehen, formell schreiben.',
    concepts: [
      { h: 'Passiv mit worden', p: '**worden** + Partizip = Vorgang (wird gemacht). Der Handelnde kommt mit **door** (von/durch).', ex: [['Het huis wordt verkocht.', 'Das Haus wird verkauft.'], ['De taart wordt door oma gebakken.', 'Die Torte wird von Oma gebacken.']] },
      { h: 'Passiv-Perfekt: zijn statt „worden“', p: 'Achtung, Falle! Im Perfekt fällt **worden** weg: [[Het huis is verkocht.]] = Das Haus **ist verkauft worden**. Nie „is verkocht geworden“.', ex: [['De brief is geschreven.', 'Der Brief ist geschrieben worden.'], ['Het werd gedaan.', 'Es wurde getan.']] },
      { h: 'Unpersönliches Passiv mit er', p: '[[Er wordt gedanst.]] = Es wird getanzt. [[Er wordt veel gelachen.]] = Man lacht viel.', ex: [['Er wordt hier niet gerookt.', 'Hier wird nicht geraucht.'], ['Er werd lang gepraat.', 'Es wurde lange geredet.']] },
      { h: 'Formell schreiben', p: 'Anrede: [[Geachte heer / mevrouw …]] · Schluss: [[Met vriendelijke groet]] · Höflich: [[Zou u zo vriendelijk willen zijn …]] · [[In de bijlage vindt u …]] (Im Anhang finden Sie …).', ex: [['Geachte mevrouw De Vries,', 'Sehr geehrte Frau De Vries,'], ['Met vriendelijke groet,', 'Mit freundlichen Grüßen,']] }
    ],
    vocab: [
      ['worden', 'werden'], ['door', 'von / durch'], ['verkocht', 'verkauft'], ['gebouwd', 'gebaut'], ['gevonden', 'gefunden'],
      ['het nieuws', 'die Nachrichten'], ['de krant', 'die Zeitung'], ['de regering', 'die Regierung'], ['besluiten', 'beschließen'],
      ['geachte', 'sehr geehrte/r'], ['met vriendelijke groet', 'mit freundlichen Grüßen'], ['de bijlage', 'der Anhang'], ['het onderzoek', 'die Untersuchung'], ['volgens', 'laut, gemäß']
    ],
    pairs: [['wordt', 'woord'], ['door', 'deur']],
    drills: [
      { t: 'gap', nl: 'Het huis ___ volgend jaar verkocht.', o: ['wordt', 'is', 'werd'], de: 'Das Haus wird nächstes Jahr verkauft.' },
      { t: 'gap', nl: 'De brug ___ in 1932 gebouwd.', o: ['werd', 'wordt', 'worden'], de: 'Die Brücke wurde 1932 gebaut.' },
      { t: 'mc', q: '„Das Haus ist verkauft worden.“', o: ['Het huis is verkocht.', 'Het huis is verkocht geworden.', 'Het huis wordt verkocht geworden.'], oNl: true, why: 'Im Passiv-Perfekt entfällt „geworden“.' },
      { t: 'gap', nl: 'De taart is ___ oma gebakken.', o: ['door', 'van', 'bij'], de: 'Die Torte ist von Oma gebacken worden.' },
      { t: 'gap', nl: '___ wordt veel gelachen op het feest.', o: ['Er', 'Het', 'Men'], de: 'Auf dem Fest wird viel gelacht.' },
      { t: 'mc', q: 'Formelle Anrede im Brief:', o: ['Geachte heer Jansen,', 'Hoi meneer Jansen,', 'Beste heer Jansen!!'], oNl: true },
      { t: 'mc', q: 'Formeller Briefschluss:', o: ['Met vriendelijke groet,', 'Doei,', 'Met vriendelijk groeten,'], oNl: true },
      { t: 'order', nl: 'Het boek is door mijn vriend geschreven.', de: 'Das Buch ist von meinem Freund geschrieben worden.' },
      { t: 'order', nl: 'Er wordt hier niet gerookt.', de: 'Hier wird nicht geraucht.' },
      { t: 'speak', nl: 'Volgens het nieuws wordt het morgen koud.', de: 'Laut Nachrichten wird es morgen kalt.' }
    ],
    quest: {
      title: 'Eine Zeitungsmeldung', intro: 'Lies die Lokalnachricht und wähle die richtigen Passivformen.',
      text: [
        'De oude molen in het dorp {{wordt|is|werd}} volgend jaar gerestaureerd.',
        'Dat {{werd|wordt|worden}} gisteren door de gemeente bekendgemaakt.',
        'De molen {{is|wordt|worden}} in 1850 {{gebouwd|gebouwt|bouwd}} en is een monument.',
        'Volgens de burgemeester {{wordt|worden|werden}} het werk {{door|van|bij}} lokale bedrijven gedaan.',
        'Tijdens de restauratie {{wordt|zijn|worden}} er elke zaterdag een rondleiding gegeven.'
      ],
      de: 'Die alte Mühle im Dorf wird nächstes Jahr restauriert. Das wurde gestern von der Gemeinde bekanntgegeben. Die Mühle wurde 1850 gebaut und ist ein Denkmal. Laut Bürgermeister wird die Arbeit von lokalen Firmen erledigt. Während der Restaurierung wird jeden Samstag eine Führung angeboten.'
    },
    summary: [
      'Passiv: [[worden]] + Partizip, Handelnder mit [[door]].',
      'Perfekt-Passiv ohne „geworden“: [[Het is verkocht.]]',
      'Unpersönlich: [[Er wordt gedanst.]]',
      'Formell: [[Geachte …]] – [[Met vriendelijke groet]].'
    ]
  },
  {
    id: 'b2-2', level: 'B2', planet: 'Erwoord', title: 'er, daar, waar: Pronominaladverbien',
    goal: 'Das kleine Wort „er“ in all seinen Rollen meistern.',
    concepts: [
      { h: 'daarover, ermee, waaraan – wie „darüber, damit, woran“', p: 'Statt Präposition + „het/dat/wat“ verbindet man **er/daar/hier/waar** mit der Präposition: [[erover]] (darüber), [[daarmee]] (damit), [[waaraan]] (woran), [[hiervoor]] (hierfür). **met** wird zu **mee**, **tot** zu **toe**.', ex: [['Ik denk erover na.', 'Ich denke darüber nach.'], ['Waar denk je aan?', 'Woran denkst du?'], ['Daar ben ik blij mee.', 'Darüber freue ich mich.']] },
      { h: 'Die Aufspaltung', p: 'Im Satz wird das Paar gern **getrennt**: [[Daar heb ik niet aan gedacht.]] (Daran habe ich nicht gedacht.) Die Präposition wandert vor die Verben am Ende.', ex: [['Waar heb je het over?', 'Wovon redest du?'], ['Ik heb er geen zin in.', 'Ich habe keine Lust darauf.']] },
      { h: 'Die vier Rollen von er', p: '1) Ort (dort): [[Ik woon er al jaren.]] 2) Mit Zahlen: [[Ik heb er drie.]] 3) Unpersönlich / es gibt: [[Er is niemand thuis.]] 4) Mit Präposition: [[Ik praat er niet over.]]', ex: [['Er staat een man voor de deur.', 'Vor der Tür steht ein Mann.'], ['Ben je er klaar voor?', 'Bist du bereit dafür?']] }
    ],
    vocab: [
      ['erover', 'darüber'], ['ermee', 'damit'], ['eraan', 'daran'], ['ervoor', 'dafür'], ['daarom', 'darum, deshalb'], ['waarover', 'worüber'],
      ['waarmee', 'womit'], ['waaraan', 'woran'], ['nadenken', 'nachdenken'], ['zin hebben in', 'Lust haben auf'], ['klaar', 'fertig, bereit'], ['niemand', 'niemand']
    ],
    pairs: [['daar', 'door'], ['waar', 'weer']],
    drills: [
      { t: 'gap', nl: 'Waar denk je ___?', o: ['aan', 'over', 'mee'], de: 'Woran denkst du?' },
      { t: 'gap', nl: 'Daar heb ik niet ___ gedacht.', o: ['aan', 'om', 'op'], de: 'Daran habe ich nicht gedacht.' },
      { t: 'gap', nl: 'Ik ben er heel blij ___.', o: ['mee', 'met', 'over'], de: 'Ich freue mich sehr darüber.', why: 'met → mee in Verbindung mit er.' },
      { t: 'gap', nl: 'Ik heb ___ geen zin in.', o: ['er', 'het', 'daarvan'], de: 'Ich habe keine Lust darauf.' },
      { t: 'mc', q: '„Wovon redest du?“', o: ['Waar heb je het over?', 'Wat praat je van?', 'Waarvan heb je het?'], oNl: true },
      { t: 'mc', q: 'Welche Rolle hat er in [[Ik heb er twee.]]?', o: ['mit Zahl (davon)', 'Ort (dort)', 'Passiv'] },
      { t: 'order', nl: 'Daar heb ik niet aan gedacht.', de: 'Daran habe ich nicht gedacht.' },
      { t: 'order', nl: 'Ik denk er nog over na.', de: 'Ich denke noch darüber nach.' },
      { t: 'speak', nl: 'Waar heb je het over?', de: 'Wovon redest du?' }
    ],
    quest: {
      title: 'Ein Gespräch über die Zukunft', intro: 'Dein Freund fragt, ob ihr zusammenziehen wollt.',
      text: [
        'Vriend: Heb je {{erover|ervan|eraan}} nagedacht?',
        'Jij: Ja, ik denk er elke dag {{aan|op|mee}}. Maar ik heb {{er|het|dat}} nog geen antwoord op.',
        'Vriend: {{Waar|Wat|Wie}} ben je bang voor?',
        'Jij: Voor de taal! Maar daar ben ik nu {{mee|met|bij}} bezig.',
        'Vriend: Daar ben ik heel blij {{mee|met|om}}. Je bent er al zo goed {{in|op|aan}}!'
      ],
      de: 'Freund: Hast du darüber nachgedacht? – Du: Ja, ich denke jeden Tag daran. Aber ich habe noch keine Antwort darauf. – Freund: Wovor hast du Angst? – Du: Vor der Sprache! Aber damit bin ich jetzt beschäftigt. – Freund: Darüber freue ich mich sehr. Du sprichst sie schon so gut!'
    },
    summary: [
      '[[er/daar/waar/hier]] + Präposition statt „het/wat“: [[erover]], [[daarmee]], [[waaraan]].',
      '**met → mee**, **tot → toe**.',
      'Oft getrennt: [[Daar heb ik niet aan gedacht.]]',
      'Rollen von **er**: Ort, Zahl, „es gibt“, Präposition.'
    ]
  }
];

export const c1 = [
  {
    id: 'c1-1', level: 'C1', planet: 'Spreekwoord', title: 'Sprichwörter, Ironie & Register',
    goal: 'Feine Töne hören: Ironie, Untertreibung, Register und Sprichwörter.',
    concepts: [
      { h: 'Understatement', p: 'Niederländer loben gern untertrieben: [[Niet slecht!]] heißt oft „richtig gut!“. [[Het valt mee.]] = Es ist weniger schlimm als gedacht. [[Het valt tegen.]] = Es ist enttäuschend.', ex: [['Dat is niet verkeerd!', 'Das ist (richtig) gut!'], ['Het examen viel mee.', 'Die Prüfung war leichter als gedacht.']] },
      { h: 'Sprichwörter', p: '[[Doe maar gewoon, dan doe je al gek genoeg.]] (Benimm dich normal, das ist schon verrückt genug) · [[Wie het kleine niet eert, is het grote niet weerd.]] (Wer den Pfennig nicht ehrt …) · [[Oost west, thuis best.]] (Daheim ist es am schönsten) · [[Zoals de waard is, vertrouwt hij zijn gasten.]] (Wie der Wirt, so trau’ er seinen Gästen).', ex: [['Oost west, thuis best.', 'Trautes Heim, Glück allein.'], ['Beter laat dan nooit.', 'Besser spät als nie.']] },
      { h: 'Register', p: 'Formell: [[u]], [[gaarne]], [[derhalve]], [[ten behoeve van]]. Umgangssprachlich: [[effe]] (= even), [[ff]] in Chats, [[ik ga d’r vandoor]], [[lekker bezig!]] (gut gemacht, auch ironisch).', ex: [['Ik kom er effe aan.', 'Ich komme gleich.'], ['Lekker bezig!', 'Gut gemacht! / (ironisch) Na toll!']] },
      { h: 'Belgisch-Niederländisch (Flämisch)', p: 'In Flandern: [[gij]] (du/ihr), [[goesting]] (Lust), [[amai!]] (Wow!), [[allez]] (los / na ja), [[een pintje]] (ein Bier), weicheres g.', ex: [['Amai, dat is lekker!', 'Wow, ist das lecker!']] }
    ],
    vocab: [
      ['het valt mee', 'es ist halb so schlimm'], ['het valt tegen', 'es ist enttäuschend'], ['niet verkeerd', 'gar nicht schlecht'], ['het spreekwoord', 'das Sprichwort'],
      ['gaarne', 'gern (formell)'], ['derhalve', 'daher (formell)'], ['effe', 'mal kurz (umgangssprachl.)'], ['lekker bezig', 'gut gemacht (oft ironisch)'],
      ['de ironie', 'die Ironie'], ['bescheiden', 'bescheiden'], ['de nuance', 'die Nuance'], ['nuchter', 'nüchtern, bodenständig']
    ],
    pairs: [['mee', 'meer'], ['gaarne', 'graag']],
    drills: [
      { t: 'mc', q: 'Nach der Prüfung: [[Het viel mee!]] heißt …', o: ['Es war leichter als befürchtet.', 'Ich bin durchgefallen.', 'Es war genau wie erwartet.'] },
      { t: 'mc', q: '[[Niet slecht!]] über dein Essen bedeutet meistens …', o: ['ein echtes Lob', 'eine Kritik', 'Gleichgültigkeit'] },
      { t: 'mc', q: '[[Oost west, thuis best.]] bedeutet …', o: ['Zu Hause ist es am schönsten.', 'Im Osten ist es besser.', 'Reisen bildet.'] },
      { t: 'mc', q: 'Welches Wort ist formell?', o: ['derhalve', 'effe', 'ff'], oNl: true },
      { t: 'mc', q: '[[Doe maar gewoon …]] beschreibt …', o: ['die niederländische Bodenständigkeit', 'einen Kochbefehl', 'eine Einladung zum Tanzen'] },
      { t: 'gap', nl: 'De film viel ___: hij was saai.', o: ['tegen', 'mee', 'uit'], de: 'Der Film war enttäuschend: er war langweilig.' },
      { t: 'gap', nl: 'Beter laat dan ___.', o: ['nooit', 'niet', 'nimmer'], de: 'Besser spät als nie.' },
      { t: 'order', nl: 'Doe maar gewoon, dan doe je al gek genoeg.', de: 'Benimm dich normal, das ist schon verrückt genug.' },
      { t: 'speak', nl: 'Oost west, thuis best.', de: 'Daheim ist es am schönsten.' }
    ],
    quest: {
      title: 'Zwischen den Zeilen', intro: 'Ein Chat der Cousine. Was meint sie wirklich?',
      text: [
        'Hé! Het kerstdiner {{viel|vielen|vallen}} echt mee, hè? Ik was bang dat oom Kees weer over politiek zou beginnen.',
        'Jouw tiramisu was trouwens niet {{verkeerd|verkeerde|verkeer}}! Iedereen wilde een tweede stuk.',
        'Ik kom morgen effe langs om de schalen terug te {{brengen|breng|gebracht}}.',
        'En Kees? Die ging om tien uur al naar huis. Lekker {{bezig|bezigd|bezag}}, Kees…',
        'Nou ja, beter laat dan {{nooit|niet|nooi}}: hij heeft wel de afwas gedaan!'
      ],
      de: 'Hey! Das Weihnachtsessen war echt halb so schlimm, oder? Ich hatte Angst, dass Onkel Kees wieder über Politik anfängt. Dein Tiramisu war übrigens richtig gut! Alle wollten ein zweites Stück. Ich komme morgen kurz vorbei, um die Schüsseln zurückzubringen. Und Kees? Der ging schon um zehn nach Hause. Na toll, Kees … Na ja, besser spät als nie: Er hat immerhin abgewaschen!'
    },
    summary: [
      'Understatement: [[niet slecht]] = gut; [[het valt mee / tegen]].',
      'Sprichwörter: [[Oost west, thuis best.]] [[Doe maar gewoon …]]',
      'Register: formell [[gaarne, derhalve]] – locker [[effe, lekker bezig]].',
      'Flämisch: [[gij]], [[amai]], [[goesting]].'
    ]
  },
  {
    id: 'c1-2', level: 'C1', planet: 'Krantenkop', title: 'Lesen wie Muttersprachler: Sachtexte',
    goal: 'Komplexe Sätze, Nominalstil und Verbindungswörter in Sachtexten.',
    concepts: [
      { h: 'Verbindungswörter für Argumente', p: '[[bovendien]] (außerdem) · [[echter]] (jedoch) · [[daarentegen]] (dagegen) · [[immers]] (schließlich, ja) · [[desondanks]] (trotzdem) · [[kortom]] (kurzum) · [[enerzijds … anderzijds]] (einerseits … andererseits).', ex: [['Het is duur; bovendien is het ver.', 'Es ist teuer; außerdem ist es weit.'], ['Hij was moe. Desondanks ging hij door.', 'Er war müde. Trotzdem machte er weiter.']] },
      { h: 'Lange Verbgruppen', p: 'In Nebensätzen stapeln sich Verben – Niederländisch ordnet sie meist **von vorn nach hinten**: [[dat hij het had moeten zeggen]] (dass er es hätte sagen müssen).', ex: [['omdat ze het niet heeft kunnen vinden', 'weil sie es nicht hat finden können']] },
      { h: 'Nominalstil', p: 'Zeitungen lieben Nomen auf **-ing** (immer de): [[de verwarming]], [[de verandering]], [[de ontwikkeling]], [[de beslissing]].', ex: [['De ontwikkeling van de stad', 'die Entwicklung der Stadt']] }
    ],
    vocab: [
      ['bovendien', 'außerdem'], ['echter', 'jedoch'], ['daarentegen', 'dagegen'], ['immers', 'schließlich, ja'], ['desondanks', 'trotzdem'],
      ['kortom', 'kurzum'], ['enerzijds', 'einerseits'], ['anderzijds', 'andererseits'], ['de ontwikkeling', 'die Entwicklung'],
      ['de beslissing', 'die Entscheidung'], ['de klimaatverandering', 'der Klimawandel'], ['de zeespiegel', 'der Meeresspiegel'], ['de dijk', 'der Deich']
    ],
    pairs: [['dijk', 'dek'], ['echter', 'echt']],
    drills: [
      { t: 'gap', nl: 'Het plan is duur. ___ kost het veel tijd.', o: ['Bovendien', 'Echter', 'Kortom'], de: 'Der Plan ist teuer. Außerdem kostet er viel Zeit.' },
      { t: 'gap', nl: 'Hij was ziek. ___ kwam hij naar het feest.', o: ['Desondanks', 'Bovendien', 'Immers'], de: 'Er war krank. Trotzdem kam er zum Fest.' },
      { t: 'gap', nl: '___: we moeten nu beslissen.', o: ['Kortom', 'Echter', 'Daarentegen'], de: 'Kurzum: wir müssen jetzt entscheiden.' },
      { t: 'mc', q: '„dass er es hätte sagen müssen“', o: ['dat hij het had moeten zeggen', 'dat hij het zeggen moeten had', 'dat hij had het moeten zeggen'], oNl: true },
      { t: 'mc', q: 'Artikel von [[ontwikkeling]]?', o: ['de', 'het'], why: 'Alle Wörter auf -ing sind de.' },
      { t: 'order', nl: 'Enerzijds is het duur, anderzijds is het goed.', de: 'Einerseits ist es teuer, andererseits ist es gut.' },
      { t: 'speak', nl: 'Nederland ligt immers voor een groot deel onder de zeespiegel.', de: 'Die Niederlande liegen ja zu einem großen Teil unter dem Meeresspiegel.' }
    ],
    quest: {
      title: 'Leitartikel: Leben hinter dem Deich', intro: 'Ein Sachtext über die Niederlande und das Wasser.',
      text: [
        'Ongeveer een kwart van Nederland ligt onder de zeespiegel. Het land is {{immers|echter|kortom}} grotendeels op de zee veroverd.',
        'Na de watersnoodramp van 1953 {{werd|wordt|worden}} besloten tot de Deltawerken.',
        '{{Bovendien|Desondanks|Daarentegen}} worden de dijken voortdurend verhoogd.',
        'De klimaatverandering zorgt {{echter|bovendien|immers}} voor nieuwe uitdagingen.',
        'Experts denken dat er meer ruimte voor water {{had moeten komen|komen had moeten|had komen moeten}}.',
        '{{Kortom|Enerzijds|Echter}}: leven met water blijft een Nederlandse kunst.'
      ],
      de: 'Etwa ein Viertel der Niederlande liegt unter dem Meeresspiegel. Das Land wurde ja größtenteils dem Meer abgerungen. Nach der Flutkatastrophe von 1953 wurden die Deltawerke beschlossen. Außerdem werden die Deiche ständig erhöht. Der Klimawandel sorgt jedoch für neue Herausforderungen. Experten meinen, dass es mehr Raum für Wasser hätte geben müssen. Kurzum: Mit dem Wasser zu leben bleibt eine niederländische Kunst.'
    },
    summary: [
      'Argumente verbinden: [[bovendien, echter, daarentegen, immers, desondanks, kortom]].',
      'Verbgruppen von vorn nach hinten: [[dat hij het had moeten zeggen]].',
      '-ing-Wörter sind immer [[de]]: [[de ontwikkeling]].'
    ]
  }
];

export const overviewB2 = {
  title: 'Sternkarte B2 · Der Formal-Nebel',
  points: ['Passiv mit [[worden]], Perfekt ohne „geworden“.', 'Formelle Briefe: [[Geachte …]], [[Met vriendelijke groet]].', '[[er/daar/waar]] + Präposition, oft getrennt.']
};
export const overviewC1 = {
  title: 'Sternkarte C1 · Der Meister-Nebel',
  points: ['Understatement und Sprichwörter verstehen.', 'Register von [[derhalve]] bis [[effe]].', 'Sachtexte: Verbindungswörter und lange Verbgruppen.']
};
