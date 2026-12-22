// Level B1 – Der Erzähl-Nebel: Nebensätze, Erzählen, Meinung.

export default [
  {
    id: 'b1-1', level: 'B1', planet: 'Bijzin', title: 'Nebensätze: das Verb ans Ende',
    goal: 'Begründen, erklären, Bedingungen nennen – mit der deutschen Logik und einem Unterschied.',
    concepts: [
      { h: 'Hauptsatz + Hauptsatz', p: 'Nach [[en]] (und), [[maar]] (aber), [[want]] (denn), [[of]] (oder) bleibt die normale Wortstellung. Nach [[dus]] (also) darf das Verb direkt folgen.', ex: [['Ik blijf thuis, want ik ben moe.', 'Ich bleibe zu Hause, denn ich bin müde.'], ['Het regent, dus we blijven binnen.', 'Es regnet, also bleiben wir drin.'], ['Het regent, dus blijven we binnen.', '(auch möglich)']] },
      { h: 'Nebensatz: Verb ans Ende – wie im Deutschen', p: 'Nach [[dat]] (dass), [[omdat]] (weil), [[als]] (wenn/falls), [[wanneer]] (wenn/wann), [[toen]] (als – Vergangenheit), [[terwijl]] (während), [[hoewel]] (obwohl), [[voordat]] (bevor), [[nadat]] (nachdem), [[of]] (ob) steht das Verb am **Ende**.', ex: [['Ik leer Nederlands omdat mijn vriend Nederlander is.', 'Ich lerne Niederländisch, weil mein Freund Niederländer ist.'], ['Ik weet niet of hij komt.', 'Ich weiß nicht, ob er kommt.'], ['Toen ik klein was, …', 'Als ich klein war, …']] },
      { h: 'Der Unterschied: die Verbgruppe', p: 'Bei mehreren Verben am Ende dreht Niederländisch gern die Reihenfolge: **Modalverb vor Infinitiv**. Deutsch „…, weil ich nicht kommen **kann**“ → [[omdat ik niet kan komen]]. Beim Perfekt geht beides: [[dat ik het heb gezien]] / [[dat ik het gezien heb]].', ex: [['omdat ik morgen moet werken', 'weil ich morgen arbeiten muss'], ['dat je zo goed kunt koken', 'dass du so gut kochen kannst']] },
      { h: 'Nebensatz zuerst → Inversion', p: 'Steht der Nebensatz vorne, zählt er als Position 1 – das Verb des Hauptsatzes folgt direkt: [[Als het mooi weer is, gaan we fietsen.]]', ex: [['Als je tijd hebt, kom je dan langs?', 'Wenn du Zeit hast, kommst du dann vorbei?'], ['Omdat het koud is, drinken we thee.', 'Weil es kalt ist, trinken wir Tee.']] },
      { h: 'Relativsätze: die und dat', p: '**die** für de-Wörter und Mehrzahl, **dat** für het-Wörter. Mit Präposition: [[waar … mee/over/aan]].', ex: [['de man die daar staat', 'der Mann, der da steht'], ['het boek dat ik lees', 'das Buch, das ich lese'], ['de stad waar ik woon', 'die Stadt, in der ich wohne']] }
    ],
    vocab: [
      ['omdat', 'weil'], ['dat', 'dass'], ['als', 'wenn, falls'], ['wanneer', 'wenn (zeitlich)'], ['toen', 'als (Vergangenheit)'],
      ['terwijl', 'während'], ['hoewel', 'obwohl'], ['voordat', 'bevor'], ['nadat', 'nachdem'], ['of', 'ob / oder'], ['want', 'denn'],
      ['dus', 'also'], ['zodat', 'sodass'], ['de Nederlander', 'der Niederländer'], ['het weer', 'das Wetter'], ['regenen', 'regnen'],
      ['langskomen', 'vorbeikommen'], ['thuis', 'zu Hause'], ['binnen', 'drinnen'], ['blijven', 'bleiben']
    ],
    pairs: [['toen', 'toon'], ['dus', 'duus'], ['want', 'wand']],
    drills: [
      { t: 'mc', q: 'Welcher Satz ist richtig?', o: ['Ik leer Nederlands omdat ik het mooi vind.', 'Ik leer Nederlands omdat ik vind het mooi.', 'Ik leer Nederlands omdat vind ik het mooi.'], oNl: true, why: 'omdat → Verb ans Ende.' },
      { t: 'mc', q: 'Welcher Satz ist richtig?', o: ['Ik ben moe, want ik heb slecht geslapen.', 'Ik ben moe, want ik slecht geslapen heb.', 'Ik ben moe, want heb ik slecht geslapen.'], oNl: true, why: 'want → normale Hauptsatz-Stellung.' },
      { t: 'mc', q: '„…, weil ich nicht kommen kann.“', o: ['omdat ik niet kan komen', 'omdat ik kan niet komen', 'omdat kan ik niet komen'], oNl: true, why: 'Verbgruppe am Ende, Modalverb vor Infinitiv ist der Normalfall.' },
      { t: 'mc', q: '„Als ich klein war …“ (einmalig, Vergangenheit)', o: ['Toen ik klein was …', 'Als ik klein was …', 'Wanneer ik klein was …'], oNl: true, why: 'Vergangenheit, einmaliger Zeitraum → toen.' },
      { t: 'gap', nl: 'Ik weet niet ___ hij morgen komt.', o: ['of', 'als', 'dat'], de: 'Ich weiß nicht, ob er morgen kommt.' },
      { t: 'gap', nl: '___ het mooi weer is, gaan we fietsen.', o: ['Als', 'Toen', 'Of'], de: 'Wenn schönes Wetter ist, fahren wir Rad.' },
      { t: 'gap', nl: 'Ik vind het leuk ___ je er bent.', o: ['dat', 'die', 'of'], de: 'Ich finde es schön, dass du da bist.' },
      { t: 'gap', nl: 'We blijven binnen, ___ het regent.', o: ['omdat', 'dus', 'maar'], de: 'Wir bleiben drin, weil es regnet.' },
      { t: 'gap', nl: '___ het koud is, gaan we toch wandelen.', o: ['Hoewel', 'Omdat', 'Dus'], de: 'Obwohl es kalt ist, gehen wir trotzdem spazieren.' },
      { t: 'gap', nl: 'De man ___ daar staat, is mijn oom.', o: ['die', 'dat', 'wie'], de: 'Der Mann, der da steht, ist mein Onkel.' },
      { t: 'gap', nl: 'Het cadeau ___ ik heb gekregen, is prachtig.', o: ['dat', 'die', 'wat'], de: 'Das Geschenk, das ich bekommen habe, ist wunderschön.' },
      { t: 'gap', nl: 'Ik bel je ___ ik in Berlijn ben.', o: ['wanneer', 'toen', 'of'], de: 'Ich rufe dich an, wenn ich in Berlin bin.' },
      { t: 'order', nl: 'Ik leer Nederlands omdat mijn vriend Nederlander is.', de: 'Ich lerne Niederländisch, weil mein Freund Niederländer ist.' },
      { t: 'order', nl: 'Als het mooi weer is, gaan we fietsen.', de: 'Wenn schönes Wetter ist, fahren wir Rad.' },
      { t: 'order', nl: 'Ik weet niet of ik morgen kan komen.', de: 'Ich weiß nicht, ob ich morgen kommen kann.' },
      { t: 'order', nl: 'Toen ik in Utrecht was, heb ik veel geleerd.', de: 'Als ich in Utrecht war, habe ich viel gelernt.' },
      { t: 'speak', nl: 'Ik leer Nederlands omdat ik jullie beter wil begrijpen.', de: 'Ich lerne Niederländisch, weil ich euch besser verstehen will.' },
      { t: 'speak', nl: 'Ik vind het fijn dat ik hier mag zijn.', de: 'Ich finde es schön, dass ich hier sein darf.' }
    ],
    quest: {
      title: 'Warum ich Niederländisch lerne', intro: 'Der Opa fragt nach. Du erklärst – mit Nebensätzen.',
      text: [
        'Ik leer Nederlands {{omdat|want|dus}} mijn vriend uit Utrecht komt.',
        'Ik wil graag {{dat|of|als}} zijn familie mij goed begrijpt.',
        '{{Toen|Als|Wanneer}} ik hem drie jaar geleden ontmoette, sprak ik geen woord Nederlands.',
        'Nu oefen ik elke dag, ook {{als|toen|of}} ik moe ben.',
        'Het is soms moeilijk, {{maar|omdat|dat}} het is ook heel leuk.',
        'Ik weet niet {{of|dat|als}} ik alles goed zeg, maar ik probeer het!',
        'De woorden {{die|dat|wat}} ik het leukst vind, zijn „gezellig“ en „lekker“.',
        '{{Hoewel|Omdat|Dus}} ik nog fouten maak, durf ik te praten.'
      ],
      de: 'Ich lerne Niederländisch, weil mein Freund aus Utrecht kommt. Ich möchte gern, dass seine Familie mich gut versteht. Als ich ihn vor drei Jahren kennenlernte, sprach ich kein Wort Niederländisch. Jetzt übe ich jeden Tag, auch wenn ich müde bin. Es ist manchmal schwierig, aber es macht auch viel Spaß. Ich weiß nicht, ob ich alles richtig sage, aber ich versuche es! Die Wörter, die ich am schönsten finde, sind „gezellig“ und „lekker“. Obwohl ich noch Fehler mache, traue ich mich zu sprechen.'
    },
    summary: [
      '[[en, maar, want, of, dus]] → normale Wortstellung.',
      '[[dat, omdat, als, toen, terwijl, hoewel, of]] → Verb ans **Ende**.',
      'Verbgruppe: Modal vor Infinitiv – [[omdat ik niet kan komen]].',
      'Nebensatz vorne → Hauptsatz-Verb sofort: [[Als …, gaan we …]]',
      '[[toen]] = als (einmalig, Vergangenheit); [[als]] = wenn/falls; [[of]] = ob.',
      'Relativ: [[die]] (de-Wort, Mz.), [[dat]] (het-Wort), [[waar]] + Präposition.'
    ]
  },

  {
    id: 'b1-2', level: 'B1', planet: 'Verleden', title: 'Imperfekt, „zou“ & höfliche Wünsche',
    goal: 'Geschichten erzählen und Wünsche weich formulieren.',
    concepts: [
      { h: 'Imperfekt der regelmäßigen Verben', p: 'Wieder ’t kofschip! Stamm + **-te/-ten** (nach t, k, f, s, ch, p) oder **-de/-den** (sonst).', ex: [['werken → ik werkte, wij werkten', 'arbeitete'], ['wonen → ik woonde, wij woonden', 'wohnte'], ['fietsen → ik fietste', 'radelte'], ['spelen → ik speelde', 'spielte']] },
      { h: 'Starke Verben im Imperfekt', p: '[[zijn – was / waren]] · [[hebben – had / hadden]] · [[gaan – ging]] · [[komen – kwam]] · [[eten – at]] · [[drinken – dronk]] · [[zien – zag]] · [[lezen – las]] · [[krijgen – kreeg]] · [[kunnen – kon]] · [[moeten – moest]] · [[willen – wilde]] · [[zeggen – zei]] · [[doen – deed]]. Mehrzahl: meist **+en** ([[gingen, kwamen]]).', ex: [['Het was koud en we gingen schaatsen.', 'Es war kalt und wir gingen eislaufen.'], ['Hij zei niets.', 'Er sagte nichts.']] },
      { h: 'Wann Imperfekt, wann Perfekt?', p: 'Für **Geschichten** und Hintergrund: Imperfekt. Für **einzelne abgeschlossene Ereignisse** im Gespräch: Perfekt. Wie im Deutschen, aber Niederländer nutzen das Imperfekt etwas häufiger.', ex: [['Vroeger woonden we op het platteland.', 'Früher wohnten wir auf dem Land.'], ['Gisteren heb ik oliebollen gegeten.', 'Gestern habe ich Oliebollen gegessen.']] },
      { h: 'zou / zouden = würde', p: '[[Ik zou graag …]] = Ich würde gern … · [[Zou je … willen?]] = Würdest du … wollen? (sehr höflich) · Bedingung: [[Als ik tijd had, zou ik vaker komen.]]', ex: [['Ik zou graag nog wat thee willen.', 'Ich hätte gern noch etwas Tee.'], ['Zou je het zout willen aangeven?', 'Würdest du mir das Salz reichen?'], ['Dat zou leuk zijn!', 'Das wäre schön!']] },
      { h: 'Vermutungen', p: '[[Het zal wel …]] = Es wird wohl … · [[Misschien]] = vielleicht · [[Waarschijnlijk]] = wahrscheinlich · [[Het lijkt me …]] = Es scheint mir …', ex: [['Hij zal wel moe zijn.', 'Er wird wohl müde sein.'], ['Misschien sneeuwt het morgen.', 'Vielleicht schneit es morgen.']] }
    ],
    vocab: [
      ['vroeger', 'früher'], ['was', 'war'], ['waren', 'waren'], ['had', 'hatte'], ['ging', 'ging'], ['kwam', 'kam'], ['at', 'aß'],
      ['dronk', 'trank'], ['zag', 'sah'], ['kreeg', 'bekam'], ['zei', 'sagte'], ['deed', 'tat'], ['kon', 'konnte'], ['moest', 'musste'],
      ['werkte', 'arbeitete'], ['woonde', 'wohnte'], ['zou', 'würde'], ['misschien', 'vielleicht'], ['waarschijnlijk', 'wahrscheinlich'],
      ['de winter', 'der Winter'], ['het ijs', 'das Eis'], ['bevroren', 'zugefroren']
    ],
    pairs: [['zag', 'zak'], ['at', 'aat'], ['kon', 'koon'], ['zei', 'zee']],
    drills: [
      { t: 'mc', q: 'Imperfekt: ik + [[werken]]', o: ['werkte', 'werkde', 'werkete'], oNl: true },
      { t: 'mc', q: 'Imperfekt: wij + [[wonen]]', o: ['woonden', 'woonten', 'wonden'], oNl: true, why: 'n → -den; oo bleibt in geschlossener Silbe.' },
      { t: 'mc', q: 'Imperfekt: hij + [[fietsen]]', o: ['fietste', 'fietsde', 'fiets'], oNl: true },
      { t: 'mc', q: 'Imperfekt von [[zijn]] (ik)?', o: ['was', 'ben geweest', 'wees'], oNl: true },
      { t: 'mc', q: 'Imperfekt von [[gaan]] (wij)?', o: ['gingen', 'gaanden', 'gingden'], oNl: true },
      { t: 'mc', q: 'Imperfekt von [[zeggen]] (hij)?', o: ['zei', 'zegde', 'zag'], oNl: true, why: 'zag kommt von zien (sehen)!' },
      { t: 'mc', q: '„Ich hätte gern noch Tee.“ (sehr höflich)', o: ['Ik zou graag nog thee willen.', 'Ik wil nog thee.', 'Ik heb nog thee.'], oNl: true },
      { t: 'gap', nl: 'Vroeger ___ we in Groningen.', o: ['woonden', 'woonde', 'wonen'], de: 'Früher wohnten wir in Groningen.' },
      { t: 'gap', nl: 'Het ___ heel koud die winter.', o: ['was', 'waren', 'is geweest'], de: 'Es war sehr kalt in jenem Winter.' },
      { t: 'gap', nl: 'Als ik tijd had, ___ ik vaker komen.', o: ['zou', 'zal', 'wil'], de: 'Wenn ich Zeit hätte, würde ich öfter kommen.' },
      { t: 'gap', nl: '___ je het zout willen aangeven?', o: ['Zou', 'Zal', 'Wil'], de: 'Würdest du mir das Salz reichen?' },
      { t: 'gap', nl: 'Hij ___ wel moe zijn na de reis.', o: ['zal', 'zou', 'is'], de: 'Er wird wohl müde sein nach der Reise.' },
      { t: 'gap', nl: 'Opa ___ elke dag naar zijn werk.', o: ['fietste', 'fietsde', 'fietsen'], de: 'Opa radelte jeden Tag zur Arbeit.' },
      { t: 'order', nl: 'Ik zou graag nog wat thee willen.', de: 'Ich hätte gern noch etwas Tee.' },
      { t: 'order', nl: 'Vroeger gingen we elke winter schaatsen.', de: 'Früher gingen wir jeden Winter eislaufen.' },
      { t: 'order', nl: 'Dat zou heel leuk zijn!', de: 'Das wäre sehr schön!' },
      { t: 'speak', nl: 'Zou je dat nog een keer willen zeggen?', de: 'Würdest du das noch einmal sagen?' },
      { t: 'speak', nl: 'Vroeger was alles anders.', de: 'Früher war alles anders.' }
    ],
    quest: {
      title: 'Opas Geschichte vom Winter 1963', intro: 'Opa erzählt von der legendären Elfstedentocht, dem 200-km-Eisrennen durch Friesland.',
      text: [
        'In de winter van 1963 {{was|waren|is}} het ontzettend koud.',
        'Alle kanalen {{waren|was|zijn}} bevroren en iedereen {{ging|gaat|gingen}} schaatsen.',
        'Ik {{woonde|woonden|woont}} toen in Friesland, bij mijn ouders.',
        'Op 18 januari {{reden|reed|rijden}} tienduizend mensen de Elfstedentocht: tweehonderd kilometer over het ijs!',
        'Ik {{keek|kijkte|keken}} met mijn vader langs de kant. We {{dronken|drinkten|dronk}} warme chocolademelk.',
        'Het {{waaide|waaien|waaite}} hard en het sneeuwde. Maar weinig mensen {{kwamen|kwam|komen}} aan de finish.',
        'Als het nu weer zo koud werd, {{zou|zal|zouden}} ik meteen mijn schaatsen pakken!'
      ],
      de: 'Im Winter 1963 war es unglaublich kalt. Alle Kanäle waren zugefroren und alle gingen eislaufen. Ich wohnte damals in Friesland bei meinen Eltern. Am 18. Januar fuhren zehntausend Menschen die Elfstedentocht: zweihundert Kilometer über das Eis! Ich schaute mit meinem Vater am Rand zu. Wir tranken heiße Schokolade. Es wehte stark und schneite. Aber nur wenige Menschen kamen ins Ziel. Wenn es jetzt wieder so kalt würde, würde ich sofort meine Schlittschuhe nehmen!'
    },
    summary: [
      'Imperfekt regelmäßig: [[’t kofschip]] → **-te(n)** oder **-de(n)**: [[werkte]], [[woonde]].',
      'Stark: [[was/waren, had, ging, kwam, at, dronk, zag, zei, deed, kon, moest]].',
      'Geschichten im Imperfekt, einzelne Ereignisse im Perfekt.',
      '[[zou]] = würde: [[Ik zou graag …]], [[Zou je … willen?]]',
      'Bedingung: [[Als ik tijd had, zou ik …]]',
      'Vermuten: [[Het zal wel …]], [[misschien]], [[waarschijnlijk]].'
    ]
  },

  {
    id: 'b1-3', level: 'B1', planet: 'Mening', title: 'Meinung, Diskussion & Redewendungen',
    goal: 'Mitreden: Meinung sagen, zustimmen, widersprechen – mit typischen Sprüchen.',
    concepts: [
      { h: 'Meinung sagen', p: '[[Ik vind dat …]] (Ich finde, dass …) · [[Volgens mij …]] (Meiner Meinung nach …) · [[Ik denk het wel / niet.]] (Ich glaube schon / nicht) · [[Wat vind jij ervan?]] (Was hältst du davon?)', ex: [['Ik vind dat je gelijk hebt.', 'Ich finde, du hast recht.'], ['Volgens mij is dat niet waar.', 'Meiner Meinung nach stimmt das nicht.']] },
      { h: 'Zustimmen & widersprechen', p: '[[Dat klopt.]] (Das stimmt) · [[Precies!]] · [[Ik ben het met je eens.]] (Ich bin deiner Meinung) · [[Ik ben het er niet mee eens.]] · [[Ja, maar …]] · [[Dat ligt eraan.]] (Kommt drauf an).', ex: [['Daar heb je gelijk in.', 'Da hast du recht.'], ['Dat ligt eraan.', 'Das kommt drauf an.']] },
      { h: 'Partikeln – das Salz der Sprache', p: '[[nou]] (na ja / also) · [[toch]] (doch / oder?) · [[wel]] (schon, durchaus) · [[gewoon]] (einfach) · [[eigenlijk]] (eigentlich) · [[hoor]] (Bestätigung) · [[hè]] (ne?).', ex: [['Nou, dat weet ik niet.', 'Na ja, das weiß ich nicht.'], ['Het is toch gezellig?', 'Es ist doch gemütlich, oder?'], ['Gewoon doen!', 'Einfach machen!']] },
      { h: 'Redewendungen', p: '[[Nu komt de aap uit de mouw.]] (Jetzt kommt die Wahrheit ans Licht) · [[Met de deur in huis vallen]] (mit der Tür ins Haus fallen) · [[Een kat in de zak kopen]] (die Katze im Sack kaufen) · [[Ik zit met mijn handen in het haar.]] (Ich weiß nicht weiter) · [[Dat is niet mijn pakkie-an.]] (Nicht mein Bier).', ex: [['Daar gaat hij weer!', 'Jetzt geht das wieder los!'], ['Appeltje-eitje!', 'Kinderleicht!']] },
      { h: 'Typisch niederländisch: Direktheit', p: 'Niederländer sagen offen, was sie denken – das ist nicht unhöflich gemeint. Du darfst genauso direkt zurückfragen. Weicher wird es mit [[eigenlijk]], [[misschien]] und [[een beetje]].', ex: [['Eerlijk gezegd vind ik het een beetje duur.', 'Ehrlich gesagt finde ich es etwas teuer.']] }
    ],
    vocab: [
      ['vinden', 'finden, meinen'], ['volgens mij', 'meiner Meinung nach'], ['het klopt', 'es stimmt'], ['precies', 'genau'],
      ['het eens zijn', 'einverstanden sein'], ['gelijk hebben', 'recht haben'], ['eerlijk gezegd', 'ehrlich gesagt'], ['dat ligt eraan', 'kommt drauf an'],
      ['nou', 'na ja, also'], ['toch', 'doch, oder?'], ['gewoon', 'einfach, normal'], ['de mening', 'die Meinung'], ['het voordeel', 'der Vorteil'],
      ['het nadeel', 'der Nachteil'], ['appeltje-eitje', 'kinderleicht'], ['de discussie', 'die Diskussion'], ['eens', 'einmal / einig'], ['waar', 'wahr / wo']
    ],
    pairs: [['klopt', 'klop'], ['nou', 'nu'], ['eens', 'ijs']],
    drills: [
      { t: 'mc', q: '„Ich bin deiner Meinung.“', o: ['Ik ben het met je eens.', 'Ik heb je mening.', 'Ik ben je mening.'], oNl: true },
      { t: 'mc', q: '„Das stimmt.“', o: ['Dat klopt.', 'Dat stemt.', 'Dat stimmt.'], oNl: true },
      { t: 'mc', q: '„Kommt drauf an.“', o: ['Dat ligt eraan.', 'Dat komt erop.', 'Dat hangt eraan.'], oNl: true },
      { t: 'mc', q: '[[Appeltje-eitje!]] bedeutet …', o: ['Kinderleicht!', 'Guten Appetit!', 'Frohe Ostern!'] },
      { t: 'mc', q: '[[Nu komt de aap uit de mouw.]] bedeutet …', o: ['Jetzt kommt die Wahrheit ans Licht.', 'Jetzt wird es lustig.', 'Jetzt ist es kalt.'] },
      { t: 'mc', q: '[[Ik zit met mijn handen in het haar.]] bedeutet …', o: ['Ich weiß nicht mehr weiter.', 'Ich mache mir die Haare.', 'Ich bin entspannt.'] },
      { t: 'mc', q: 'Wie widersprichst du freundlich?', o: ['Ja, maar volgens mij is het anders.', 'Nee, dat is dom.', 'Jij hebt nooit gelijk.'], oNl: true },
      { t: 'gap', nl: 'Wat ___ jij ervan?', o: ['vind', 'vindt', 'denkt'], de: 'Was hältst du davon?', why: 'jij nach dem Verb → ohne t.' },
      { t: 'gap', nl: '___ mij is dat niet waar.', o: ['Volgens', 'Naar', 'Bij'], de: 'Meiner Meinung nach ist das nicht wahr.' },
      { t: 'gap', nl: 'Daar heb je ___ in.', o: ['gelijk', 'recht', 'waar'], de: 'Da hast du recht.' },
      { t: 'gap', nl: '___ gezegd vind ik het te koud.', o: ['Eerlijk', 'Echt', 'Eens'], de: 'Ehrlich gesagt finde ich es zu kalt.' },
      { t: 'gap', nl: 'Het is ___ gezellig, hè?', o: ['toch', 'doch', 'noch'], de: 'Es ist doch gemütlich, oder?' },
      { t: 'gap', nl: 'Ik ben het er niet mee ___.', o: ['eens', 'een', 'eenst'], de: 'Ich bin damit nicht einverstanden.' },
      { t: 'order', nl: 'Ik ben het helemaal met je eens.', de: 'Ich bin völlig deiner Meinung.' },
      { t: 'order', nl: 'Volgens mij heb je gelijk.', de: 'Meiner Meinung nach hast du recht.' },
      { t: 'order', nl: 'Wat vind jij ervan?', de: 'Was hältst du davon?' },
      { t: 'speak', nl: 'Nou, dat ligt eraan.', de: 'Na ja, das kommt drauf an.' },
      { t: 'speak', nl: 'Eerlijk gezegd vind ik Nederlands heel mooi.', de: 'Ehrlich gesagt finde ich Niederländisch sehr schön.' }
    ],
    quest: {
      title: 'Diskussion am Küchentisch', intro: 'Ist Silvesterfeuerwerk eine gute Idee? Die Familie diskutiert – du mischst mit.',
      text: [
        'Broer: Ik {{vind|vindt|denk het}} vuurwerk geweldig. Het hoort bij oud en nieuw!',
        'Moeder: Nou, ik ben het er niet mee {{eens|een|eenst}}. Het is gevaarlijk.',
        'Broer: Ja, {{maar|want|omdat}} het is toch traditie?',
        'Vader: Dat {{klopt|klop|stemt}}, maar de dieren worden er bang van.',
        'Moeder: Wat {{vind|vindt|vinden}} jij ervan, Kater?',
        'Jij: {{Volgens|Naar|Volgend}} mij heeft iedereen een beetje {{gelijk|recht|gelijke}}.',
        'Jij: Eerlijk {{gezegd|gezeggen|gesagt}} kijk ik liever naar het vuurwerk van de stad.',
        'Vader: {{Precies|Precieze|Prezies}}! Dan is het veilig én mooi.',
        'Broer: Oké, oké… nu komt de aap uit de {{mouw|mauw|mou}}: jullie willen gewoon oliebollen eten!'
      ],
      de: 'Bruder: Ich finde Feuerwerk großartig. Es gehört zu Silvester! – Mutter: Na ja, ich bin damit nicht einverstanden. Es ist gefährlich. – Bruder: Ja, aber es ist doch Tradition? – Vater: Das stimmt, aber die Tiere bekommen Angst davon. – Mutter: Was hältst du davon, Kater? – Du: Meiner Meinung nach hat jeder ein bisschen recht. Ehrlich gesagt schaue ich lieber das Feuerwerk der Stadt an. – Vater: Genau! Dann ist es sicher und schön. – Bruder: Okay, okay … jetzt kommt die Wahrheit raus: Ihr wollt einfach Oliebollen essen!'
    },
    summary: [
      'Meinung: [[Ik vind dat …]], [[Volgens mij …]], [[Wat vind jij ervan?]]',
      'Zustimmen: [[Dat klopt.]] [[Precies!]] [[Ik ben het met je eens.]]',
      'Widersprechen: [[Ja, maar …]], [[Ik ben het er niet mee eens.]], [[Dat ligt eraan.]]',
      'Partikeln: [[nou, toch, wel, gewoon, eigenlijk, hoor, hè]].',
      'Sprüche: [[appeltje-eitje]], [[de aap uit de mouw]], [[een kat in de zak kopen]].',
      'Direktheit ist normal – weich machen mit [[eigenlijk]], [[een beetje]].'
    ]
  },
  {
    id: 'b1-4', level: 'B1', planet: 'Compersie', extra: true, title: 'Liebe in Mehrzahl: über Polyamorie sprechen',
    goal: 'Extra-Planet (freiwillig, nicht nötig für den Drachen): Ruhig und selbstbewusst erzählen, wer deine Liebsten sind – Fragen beantworten, Vorurteilen begegnen und Grenzen setzen.',
    concepts: [
      { h: 'Erzählen, wer zu dir gehört', p: 'Mit [[Ik ben getrouwd met Peik en daarnaast heb ik nog twee partners: Justus en Ringo.]] ist alles gesagt. Schöne Wörter: [[mijn geliefden]] (meine Liebsten), [[mijn man]], [[mijn vriend]], [[mijn partner]]. Das Adjektiv heißt [[polyamoureus]], das Nomen [[de polyamorie]]. Über einen Mann sagst du [[hij]], über alle drei [[ze]] oder [[zij]].', ex: [['Ik ben polyamoureus.', 'Ich bin polyamor.'], ['Peik is mijn man.', 'Peik ist mein Mann.'], ['Justus en Ringo zijn mijn partners.', 'Justus und Ringo sind meine Partner.'], ['Ik heb drie geliefden: Peik, Justus en Ringo.', 'Ich habe drei Lieblingsmenschen: Peik, Justus und Ringo.'], ['Ik hou van alle drie.', 'Ich liebe alle drei.']] },
      { h: 'Eine Orientierung, keine Wahl – mit Nebensatz', p: 'Hier hilft dir die B1-Grammatik: nach [[dat]], [[omdat]] und [[als]] wandert das Verb **ans Ende**. [[Ik weet al heel lang dat ik zo ben.]] · [[Het is geen keuze, omdat het bij mij hoort.]] Der Vergleich, den alle verstehen: [[net als homoseksualiteit]] – genau wie Homosexualität. Orientierung heißt [[de geaardheid]].', ex: [['Voor mij is polyamorie een seksuele geaardheid.', 'Für mich ist Polyamorie eine sexuelle Orientierung.'], ['Ik heb er niet voor gekozen, net als homoseksuele mensen.', 'Ich habe es mir nicht ausgesucht, genau wie homosexuelle Menschen.'], ['Het is niet iets wat je kunt genezen.', 'Es ist nichts, was man heilen kann.'], ['Ik weet al heel lang dat ik zo ben.', 'Ich weiß schon sehr lange, dass ich so bin.']] },
      { h: 'Freude statt Eifersucht: compersie', p: 'Für das Gefühl, sich mitzufreuen, gibt es ein eigenes Wort: [[de compersie]]. Mit [[als]] (wenn) und Verb am Ende: [[Ik word blij als mijn partners plezier hebben met hun andere partners.]] Die Basis nennst du so: [[eerlijkheid]], [[vertrouwen]], [[goede afspraken]], [[wederzijdse toestemming]].', ex: [['Ik word blij als mijn partners plezier hebben met hun andere partners.', 'Ich freue mich, wenn meine Partner Spaß mit ihren anderen Partnern haben.'], ['Dat heet compersie.', 'Das nennt man Compersion.'], ['Alles gebeurt met wederzijdse toestemming.', 'Alles geschieht im gegenseitigen Einverständnis.'], ['We zijn open en eerlijk tegen elkaar.', 'Wir sind offen und ehrlich zueinander.']] },
      { h: 'Deine Haltung: nichts verhindern, nichts suchen', p: 'So erklärst du, wie du selbst damit umgehst: [[Ik houd geen verbindingen tegen die vanzelf ontstaan.]] – aber [[Zelf ben ik nooit op zoek naar nieuwe partners.]] Neu: [[tegenhouden]] (verhindern, trennbar: [[ik houd … tegen]]), [[vanzelf]] (von selbst, organisch), [[ontstaan]] (entstehen), [[op zoek zijn naar]] (auf der Suche sein nach).', ex: [['Ik houd geen verbindingen tegen die vanzelf ontstaan.', 'Ich verhindere keine Verbindungen, die organisch entstehen.'], ['Zelf ben ik nooit op zoek naar nieuwe partners.', 'Selbst bin ich nie auf der Suche nach neuen Partnern.'], ['Als het gebeurt, dan gebeurt het.', 'Wenn es passiert, dann passiert es.'], ['Ik ben heel gelukkig met Peik, Justus en Ringo.', 'Ich bin sehr glücklich mit Peik, Justus und Ringo.']] },
      { h: 'Neugierige Fragen und Skepsis', p: 'Typische Fragen: [[Hoe werkt dat dan?]] · [[Ben je dan nooit jaloers?]] · [[Is dat niet gewoon een fase?]] Antworte freundlich und klar: [[Soms wel, maar dan praten we erover.]] · [[Ik begrijp dat het nieuw voor je is.]] · [[Ik vraag alleen om respect.]]', ex: [['Hoe werkt dat dan?', 'Wie funktioniert das denn?'], ['Met veel eerlijkheid, vertrouwen en goede afspraken.', 'Mit viel Ehrlichkeit, Vertrauen und guten Absprachen.'], ['Ben je dan nooit jaloers?', 'Bist du dann nie eifersüchtig?'], ['Soms wel, maar dan praten we erover.', 'Manchmal schon, aber dann reden wir darüber.'], ['Is dat niet gewoon een fase?', 'Ist das nicht einfach eine Phase?'], ['Nee, ik weet al heel lang dat ik zo ben.', 'Nein, ich weiß schon sehr lange, dass ich so bin.'], ['Ik begrijp dat het nieuw voor je is.', 'Ich verstehe, dass es neu für dich ist.']] },
      { h: 'Grenzen setzen – höflich', p: 'Du musst nicht alles erklären. Freundliche Stopp-Sätze: [[Daar praat ik liever niet over.]] · [[Dat is privé, als je het niet erg vindt.]] · [[Misschien een andere keer.]] · [[Laten we het over iets anders hebben.]]', ex: [['Daar praat ik liever niet over.', 'Darüber rede ich lieber nicht.'], ['Dat is privé, als je het niet erg vindt.', 'Das ist privat, wenn es dir nichts ausmacht.'], ['Laten we het over iets anders hebben.', 'Lass uns über etwas anderes reden.']] }
    ],
    vocab: [
      ['polyamoureus', 'polyamor'], ['de polyamorie', 'die Polyamorie'], ['getrouwd', 'verheiratet'], ['de partner', 'der Partner, die Partnerin'],
      ['de geliefde', 'der/die Geliebte, Liebste'], ['de relatie', 'die Beziehung'], ['de geaardheid', 'die Orientierung, Veranlagung'], ['homoseksueel', 'homosexuell'],
      ['de keuze', 'die Wahl, Entscheidung'], ['kiezen', 'wählen, sich entscheiden'], ['genezen', 'heilen'], ['accepteren', 'akzeptieren'],
      ['jaloers', 'eifersüchtig'], ['de jaloezie', 'die Eifersucht'], ['de compersie', 'die Compersion (Mitfreude)'], ['het vertrouwen', 'das Vertrauen'],
      ['de eerlijkheid', 'die Ehrlichkeit'], ['de afspraak', 'die Absprache, Verabredung'], ['de toestemming', 'die Zustimmung, Einwilligung'], ['wederzijds', 'gegenseitig'],
      ['het vooroordeel', 'das Vorurteil'], ['het respect', 'der Respekt'], ['privé', 'privat'], ['de fase', 'die Phase'],
      ['de verbinding', 'die Verbindung'], ['tegenhouden', 'verhindern, aufhalten'], ['vanzelf', 'von selbst, organisch'], ['ontstaan', 'entstehen'],
      ['op zoek zijn naar', 'auf der Suche sein nach'], ['mijn man', 'mein Mann']
    ],
    pairs: [['jaloers', 'jaloezie'], ['kiezen', 'keuze'], ['geliefde', 'geliefden']],
    drills: [
      { t: 'mc', q: 'Was bedeutet [[de geaardheid]]?', o: ['die Orientierung, Veranlagung', 'die Erde', 'die Ehrlichkeit'] },
      { t: 'mc', q: 'Was bedeutet [[de compersie]]?', o: ['die Mitfreude über das Glück des Partners', 'die Eifersucht', 'der Kompromiss'] },
      { t: 'mc', q: 'Was bedeutet [[jaloers]]?', o: ['eifersüchtig', 'neugierig', 'verliebt'] },
      { t: 'mc', q: '„Ich habe es mir nicht ausgesucht.“', o: ['Ik heb er niet voor gekozen.', 'Ik heb het niet gezocht.', 'Ik ben niet gekiest.'], oNl: true, why: 'ervoor kiezen = sich dafür entscheiden; Partizip von kiezen ist gekozen.' },
      { t: 'mc', q: 'Welcher Satz hat die richtige Wortstellung?', o: ['Ik weet dat ik zo ben.', 'Ik weet dat ik ben zo.', 'Ik weet dat ben ik zo.'], oNl: true, why: 'Nach dat steht das Verb am Ende.' },
      { t: 'mc', q: 'Höflich ein Thema beenden:', o: ['Daar praat ik liever niet over.', 'Dat gaat je niets aan!', 'Hou je mond.'], oNl: true, why: 'Die anderen beiden sind sehr unhöflich.' },
      { t: 'listen', nl: 'Ben je dan nooit jaloers?', o: ['Ben je dan nooit jaloers?', 'Ben je dan nooit alleen?', 'Ben je dan niet getrouwd?'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik ben getrouwd met Peik en daarnaast ___ ik nog twee partners.', o: ['heb', 'ben', 'hebt'], de: 'Ich bin mit Peik verheiratet und habe außerdem noch zwei Partner.' },
      { t: 'gap', nl: 'Justus en Ringo ___ mijn partners.', o: ['zijn', 'is', 'ben'], de: 'Justus und Ringo sind meine Partner.' },
      { t: 'gap', nl: 'Zelf ben ik nooit op ___ naar nieuwe partners.', o: ['zoek', 'zoeken', 'gezocht'], de: 'Selbst bin ich nie auf der Suche nach neuen Partnern.' },
      { t: 'mc', q: '„Ich verhindere keine Verbindungen, die organisch entstehen.“', o: ['Ik houd geen verbindingen tegen die vanzelf ontstaan.', 'Ik houd geen verbindingen die vanzelf tegen ontstaan.', 'Ik zoek geen verbindingen die vanzelf ontstaan.'], oNl: true, why: 'tegenhouden ist trennbar: houd … tegen. Im Nebensatz mit die steht ontstaan am Ende.' },
      { t: 'gap', nl: 'Ik weet al heel lang dat ik zo ___.', o: ['ben', 'is', 'zijn'], de: 'Ich weiß schon sehr lange, dass ich so bin.' },
      { t: 'gap', nl: 'Ik word blij als mijn partners plezier ___.', o: ['hebben', 'heeft', 'hebt'], de: 'Ich freue mich, wenn meine Partner Spaß haben.' },
      { t: 'gap', nl: 'Het is geen keuze, ___ het bij mij hoort.', o: ['omdat', 'want of', 'dus'], de: 'Es ist keine Wahl, weil es zu mir gehört.' },
      { t: 'gap', nl: 'Het is niet iets wat je kunt ___.', o: ['genezen', 'geneest', 'genezen hebben'], de: 'Es ist nichts, was man heilen kann.' },
      { t: 'order', nl: 'Voor mij is polyamorie een geaardheid.', de: 'Für mich ist Polyamorie eine Orientierung.' },
      { t: 'order', nl: 'Peik is mijn man.', de: 'Peik ist mein Mann.' },
      { t: 'order', nl: 'Soms wel, maar dan praten we erover.', de: 'Manchmal schon, aber dann reden wir darüber.' },
      { t: 'order', nl: 'Ik begrijp dat het nieuw voor je is.', de: 'Ich verstehe, dass es neu für dich ist.' },
      { t: 'speak', nl: 'Ik heb drie geliefden: Peik, Justus en Ringo.', de: 'Ich habe drei Lieblingsmenschen: Peik, Justus und Ringo.' },
      { t: 'speak', nl: 'Zelf ben ik nooit op zoek naar nieuwe partners.', de: 'Selbst bin ich nie auf der Suche nach neuen Partnern.' },
      { t: 'speak', nl: 'Ik heb er niet voor gekozen, zo ben ik gewoon.', de: 'Ich habe es mir nicht ausgesucht, ich bin einfach so.' },
      { t: 'speak', nl: 'Ik vraag alleen om respect.', de: 'Ich bitte nur um Respekt.' }
    ],
    quest: {
      title: 'Na het kerstdiner: drie geliefden', intro: 'Nach dem Essen fragt die Tante neugierig nach, der Onkel ist skeptisch. Du bleibst freundlich und klar. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Tante: Klopt het dat je {{getrouwd|trouwen|trouwt}} bent én nog andere partners hebt?',
        'Ik: Ja, dat klopt. Ik ben polyamoureus. Peik is mijn man, en Justus en Ringo {{zijn|is|ben}} mijn partners. Ik heb drie {{geliefden|geliefd|liefdes}}.',
        'Oom: Is dat niet gewoon een {{fase|fout|feest}}?',
        'Ik: Nee hoor. Ik weet al heel lang dat ik zo {{ben|is|zijn}}. Voor mij is het een geaardheid, net als homoseksualiteit.',
        'Tante: En ben je dan nooit {{jaloers|jaloezie|eerlijk}}?',
        'Ik: Soms wel, maar dan praten we erover. Eigenlijk word ik blij als mijn partners plezier {{hebben|heeft|hebt}}. Dat heet compersie.',
        'Oom: Ben je dan steeds op zoek naar nieuwe mensen?',
        'Ik: Nee, zelf ben ik nooit op {{zoek|zoeken|gezocht}} naar nieuwe partners. Maar ik houd geen verbindingen tegen die vanzelf {{ontstaan|ontstaat|ontstond}}.',
        'Oom: Hoe werkt dat dan met afspraken en zo?',
        'Ik: Met veel eerlijkheid en {{vertrouwen|vertrouwd|vertrouwt}}. Maar de details zijn privé, als je het niet {{erg|ergens|eerlijk}} vindt.',
        'Tante: Natuurlijk. Ik vind het mooi dat je zo open bent.'
      ],
      de: 'Tante: Stimmt es, dass du verheiratet bist und noch andere Partner hast? – Ich: Ja, das stimmt. Ich bin polyamor. Peik ist mein Mann, und Justus und Ringo sind meine Partner. Ich habe drei Liebste. – Onkel: Ist das nicht einfach eine Phase? – Ich: Nein. Ich weiß schon sehr lange, dass ich so bin. Für mich ist es eine Orientierung, genau wie Homosexualität. – Tante: Und bist du dann nie eifersüchtig? – Ich: Manchmal schon, aber dann reden wir darüber. Eigentlich freue ich mich, wenn meine Partner Spaß haben. Das nennt man Compersion. – Onkel: Bist du dann ständig auf der Suche nach neuen Menschen? – Ich: Nein, selbst bin ich nie auf der Suche nach neuen Partnern. Aber ich verhindere keine Verbindungen, die von selbst entstehen. – Onkel: Wie funktioniert das denn mit Absprachen und so? – Ich: Mit viel Ehrlichkeit und Vertrauen. Aber die Details sind privat, wenn es dir nichts ausmacht. – Tante: Natürlich. Ich finde es schön, dass du so offen bist.'
    },
    summary: [
      'Erzählen: [[Peik is mijn man, Justus en Ringo zijn mijn partners.]] · [[Ik heb drie geliefden.]]',
      'Haltung: [[Ik houd geen verbindingen tegen die vanzelf ontstaan.]] · [[Zelf ben ik nooit op zoek.]]',
      'Orientierung: [[Voor mij is polyamorie een geaardheid, net als homoseksualiteit.]]',
      'Keine Wahl: [[Ik heb er niet voor gekozen.]] – Nebensatz: [[Ik weet dat ik zo ben.]]',
      'Mitfreude: [[Ik word blij als mijn partners plezier hebben.]] = [[compersie]]',
      'Fragen beantworten: [[Soms wel, maar dan praten we erover.]] · [[Ik vraag alleen om respect.]]',
      'Grenze: [[Daar praat ik liever niet over.]] · [[Dat is privé.]]'
    ]
  },
  {
    id: 'b1-5', level: 'B1', planet: 'Tederheid', extra: true, title: 'Zärtlichkeit: Kosenamen, Komplimente, Bett & Liebesgedichte',
    goal: 'Extra-Planet (freiwillig, sofort offen): Zärtlich sein auf Niederländisch – liebe Worte, Komplimente, Nähe im Bett und kleine Liebesgedichte.',
    concepts: [
      { h: 'Kosenamen – und die Verkleinerung -je', p: 'Niederländer lieben die Verkleinerung **-je**: sie macht alles weich und zärtlich. [[de schat → schatje]], [[lief → liefje]], [[de kus → kusje]], [[de knuffel]]. Die beliebtesten Kosenamen: [[schat]], [[lieverd]], [[liefje]], [[schatje]]. Alle -je-Wörter sind **het**-Wörter: [[het kusje]].', ex: [['Goedemorgen, schat.', 'Guten Morgen, Schatz.'], ['Dag lieverd!', 'Tschüss, Liebling!'], ['Geef me een kusje.', 'Gib mir ein Küsschen.'], ['Kom hier, liefje.', 'Komm her, Liebes.']] },
      { h: 'Liebe sagen – drei Stufen', p: '[[Ik vind je lief.]] = Ich hab dich lieb (auch unter Freunden). [[Ik ben verliefd op je.]] = Ich bin in dich verliebt (Präposition **op**!). [[Ik hou van je.]] = Ich liebe dich – die große Erklärung. Dazu: [[Ik mis je.]] und [[Ik denk aan je.]] (Präposition **aan**).', ex: [['Ik hou van je.', 'Ich liebe dich.'], ['Ik ben verliefd op je.', 'Ich bin in dich verliebt.'], ['Ik mis je nu al.', 'Ich vermisse dich jetzt schon.'], ['Ik denk de hele dag aan je.', 'Ich denke den ganzen Tag an dich.']] },
      { h: 'Komplimente mit Wat … !', p: 'Das Ausrufe-**Wat** macht jedes Kompliment warm: [[Wat ben je mooi.]] · [[Wat heb je mooie ogen.]] · [[Wat ruik je lekker.]] Achtung: nach **Wat** kommt das Verb direkt danach (Platz 2). Sanfter mit [[Je bent …]]: [[Je bent prachtig.]] · [[Je maakt me gelukkig.]] · [[Bij jou voel ik me thuis.]]', ex: [['Wat ben je mooi vandaag.', 'Wie schön du heute bist.'], ['Wat heb je een lieve glimlach.', 'Was für ein liebes Lächeln du hast.'], ['Je maakt me gelukkig.', 'Du machst mich glücklich.'], ['Bij jou voel ik me thuis.', 'Bei dir fühle ich mich zu Hause.']] },
      { h: 'Im Bett: kuscheln, Nähe, Wünsche', p: 'Kuscheln heißt [[knuffelen]] oder [[tegen elkaar aan liggen]]. Löffelchen heißt wunderbar [[lepeltje-lepeltje]]. Nach Wünschen fragen und sagen, was sich gut anfühlt: [[Vind je dit fijn?]] · [[Dat voelt heerlijk.]] · [[Doe maar rustig aan.]] · [[Mag ik je kussen?]] Und wenn du einfach Ruhe willst: [[Ik wil gewoon even bij je liggen.]]', ex: [['Kom eens lekker tegen me aan liggen.', 'Komm, kuschel dich an mich.'], ['Zullen we lepeltje-lepeltje liggen?', 'Wollen wir Löffelchen liegen?'], ['Mag ik je kussen?', 'Darf ich dich küssen?'], ['Vind je dit fijn?', 'Gefällt dir das?'], ['Dat voelt heerlijk.', 'Das fühlt sich herrlich an.'], ['Doe maar rustig aan.', 'Mach ruhig langsam.'], ['Ik wil gewoon even bij je liggen.', 'Ich will einfach ein bisschen bei dir liegen.'], ['Slaap lekker, schat.', 'Schlaf gut, Schatz.']] },
      { h: 'Liebesgedicht: „Jij“', p: 'Ein kleines Gedicht zum Vorlesen. Gedichte reimen im Niederländischen gern auf **-ijn / -ijn** oder **-acht / -acht**. Hör es dir Zeile für Zeile an und lies es laut mit.', ex: [['Jij bent mijn ochtend en mijn nacht,', 'Du bist mein Morgen und meine Nacht,'], ['het licht dat ’s avonds op me wacht.', 'das Licht, das abends auf mich wartet.'], ['Waar jij bent, wil ik graag zijn –', 'Wo du bist, will ich gern sein –'], ['met jou is zelfs de regen fijn.', 'mit dir ist sogar der Regen schön.']] },
      { h: 'Liebesgedicht: „Drie sterren“', p: 'Ein Gedicht für deine drei Liebsten – mit der Drachenjägerin als Stern-Fängerin. Achte auf das Verb am Ende im Nebensatz: [[omdat ik jullie hart al ken]].', ex: [['Drie sterren aan mijn hemel staan,', 'Drei Sterne stehen an meinem Himmel,'], ['ze laten mij nooit alleen gaan.', 'sie lassen mich nie allein gehen.'], ['Ik draag ze mee, waar ik ook ben,', 'Ich trage sie mit mir, wo ich auch bin,'], ['omdat ik jullie hart al ken.', 'weil ich euer Herz schon kenne.']] }
    ],
    vocab: [
      ['de schat', 'der Schatz'], ['lieverd', 'Liebling'], ['het liefje', 'das Liebchen, Liebste(r)'], ['het kusje', 'das Küsschen'],
      ['kussen', 'küssen'], ['knuffelen', 'kuscheln, umarmen'], ['de knuffel', 'die Umarmung, das Kuscheln'], ['lepeltje-lepeltje', 'Löffelchen (Liegeposition)'],
      ['verliefd op', 'verliebt in'], ['houden van', 'lieben'], ['missen', 'vermissen'], ['denken aan', 'denken an'],
      ['de glimlach', 'das Lächeln'], ['de ogen', 'die Augen'], ['de huid', 'die Haut'], ['zacht', 'weich, sanft'],
      ['heerlijk', 'herrlich, wunderbar'], ['fijn', 'schön, angenehm'], ['prachtig', 'wunderschön'], ['gelukkig', 'glücklich'],
      ['de tederheid', 'die Zärtlichkeit'], ['teder', 'zärtlich'], ['het gedicht', 'das Gedicht'], ['de hemel', 'der Himmel'],
      ['het hart', 'das Herz'], ['strelen', 'streicheln'], ['rustig aan', 'langsam, gemütlich'], ['slaap lekker', 'schlaf gut']
    ],
    pairs: [['kussen', 'het kussen'], ['de huid', 'het huis'], ['hart', 'hard']],
    drills: [
      { t: 'mc', q: 'Was heißt [[Ik ben verliefd op je.]]?', o: ['Ich bin in dich verliebt.', 'Ich liebe dich für immer.', 'Ich vermisse dich.'] },
      { t: 'mc', q: '„Ich liebe dich.“', o: ['Ik hou van je.', 'Ik lief je.', 'Ik houd je.'], oNl: true, why: 'lieben = houden van – mit van!' },
      { t: 'mc', q: 'Verkleinerung von [[kus]]?', o: ['het kusje', 'de kusje', 'het kussetje'], oNl: true, why: 'Alle -je-Wörter sind het-Wörter.' },
      { t: 'mc', q: 'Was bedeutet [[lepeltje-lepeltje]]?', o: ['Löffelchen liegen', 'Löffel für Löffel essen', 'langsam küssen'] },
      { t: 'mc', q: 'Welches Kompliment hat die richtige Wortstellung?', o: ['Wat ben je mooi.', 'Wat je bent mooi.', 'Wat mooi ben je bent.'], oNl: true, why: 'Nach dem Ausrufe-Wat kommt das Verb direkt.' },
      { t: 'mc', q: 'Was bedeutet [[Doe maar rustig aan.]]?', o: ['Mach ruhig langsam.', 'Sei bitte ruhig.', 'Zieh dich an.'] },
      { t: 'mc', q: '„Ich denke an dich.“', o: ['Ik denk aan je.', 'Ik denk op je.', 'Ik denk van je.'], oNl: true },
      { t: 'listen', nl: 'Mag ik je kussen?', o: ['Mag ik je kussen?', 'Mag ik je kussen geven?', 'Mag ik je missen?'], q: 'Was hörst du?' },
      { t: 'listen', nl: 'Bij jou voel ik me thuis.', o: ['Bij jou voel ik me thuis.', 'Bij jou ben ik thuis.', 'Met jou ga ik naar huis.'], q: 'Was hörst du?' },
      { t: 'gap', nl: 'Ik ben verliefd ___ je.', o: ['op', 'in', 'aan'], de: 'Ich bin in dich verliebt.' },
      { t: 'gap', nl: 'Ik hou ___ je.', o: ['van', 'op', 'aan'], de: 'Ich liebe dich.' },
      { t: 'gap', nl: 'Wat ___ je mooie ogen.', o: ['heb', 'hebt', 'ben'], de: 'Was für schöne Augen du hast.', why: 'Bei Umstellung fällt das -t weg: heb je.' },
      { t: 'gap', nl: 'Kom eens lekker tegen me ___ liggen.', o: ['aan', 'op', 'bij'], de: 'Komm, kuschel dich an mich.' },
      { t: 'gap', nl: 'Jij bent mijn ochtend en mijn ___,', o: ['nacht', 'licht', 'nachten'], de: 'Du bist mein Morgen und meine Nacht,' },
      { t: 'order', nl: 'Je maakt me heel gelukkig.', de: 'Du machst mich sehr glücklich.' },
      { t: 'order', nl: 'Ik denk de hele dag aan je.', de: 'Ich denke den ganzen Tag an dich.' },
      { t: 'order', nl: 'Zullen we lepeltje-lepeltje liggen?', de: 'Wollen wir Löffelchen liegen?' },
      { t: 'speak', nl: 'Ik hou van je.', de: 'Ich liebe dich.' },
      { t: 'speak', nl: 'Wat ben je mooi vandaag.', de: 'Wie schön du heute bist.' },
      { t: 'speak', nl: 'Slaap lekker, schat.', de: 'Schlaf gut, Schatz.' },
      { t: 'speak', nl: 'Met jou is zelfs de regen fijn.', de: 'Mit dir ist sogar der Regen schön.' }
    ],
    quest: {
      title: 'Zondagochtend in bed', intro: 'Ein verschlafener Sonntagmorgen, die Sonne fällt durchs Fenster. Wähle in jeder Lücke das richtige Wort.',
      text: [
        'Ik: Goedemorgen, {{schat|schatten|schaats}}. Heb je lekker geslapen?',
        'Hij: Heerlijk. Kom eens lekker tegen me {{aan|op|in}} liggen.',
        'Ik: Zullen we nog even lepeltje-{{lepeltje|lepel|lepels}} liggen?',
        'Hij: Graag. Wat {{ruik|ruikt|ruiken}} je lekker.',
        'Ik: En wat heb je een zachte {{huid|huis|hoed}}. Mag ik je kussen?',
        'Hij: Altijd. Ik ben nog steeds verliefd {{op|in|aan}} je, weet je dat?',
        'Ik: Ik hou {{van|op|aan}} je. Bij jou voel ik me thuis.',
        'Hij: Zal ik koffie maken, of blijven we de hele dag in {{bed|bad|beet}}?',
        'Ik: Doe maar rustig aan. Eerst nog een {{kusje|kussje|kussen}}.'
      ],
      de: 'Ich: Guten Morgen, Schatz. Hast du gut geschlafen? – Er: Herrlich. Komm, kuschel dich an mich. – Ich: Wollen wir noch ein bisschen Löffelchen liegen? – Er: Gern. Wie gut du riechst. – Ich: Und was für eine weiche Haut du hast. Darf ich dich küssen? – Er: Immer. Ich bin immer noch in dich verliebt, weißt du das? – Ich: Ich liebe dich. Bei dir fühle ich mich zu Hause. – Er: Soll ich Kaffee machen, oder bleiben wir den ganzen Tag im Bett? – Ich: Mach ruhig langsam. Erst noch ein Küsschen.'
    },
    summary: [
      'Kosenamen: [[schat]], [[lieverd]], [[liefje]] – -je macht alles zärtlich (und zum het-Wort).',
      'Liebe: [[Ik vind je lief]] → [[Ik ben verliefd op je]] → [[Ik hou van je]].',
      'Komplimente: [[Wat ben je mooi.]] · [[Je maakt me gelukkig.]]',
      'Im Bett: [[knuffelen]], [[lepeltje-lepeltje]], [[Vind je dit fijn?]], [[Mag ik je kussen?]]',
      'Präpositionen: verliefd **op**, houden **van**, denken **aan**.',
      'Gedicht: [[Waar jij bent, wil ik graag zijn – met jou is zelfs de regen fijn.]]'
    ]
  }
];

export const overview = {
  title: 'Sternkarte B1 · Der Erzähl-Nebel',
  points: [
    'Nebensatz → Verb ans Ende; [[want/maar/dus]] → normale Stellung.',
    'Verbgruppe: [[omdat ik niet kan komen]].',
    '[[toen]] = als (Vergangenheit), [[of]] = ob, [[die/dat]] als Relativpronomen.',
    'Imperfekt: -te/-de nach ’t kofschip; starke Formen [[was, ging, kwam, zei]].',
    '[[zou]] = würde – für Höflichkeit und Bedingungen.',
    'Meinung, Zustimmung, Widerspruch, Partikeln und Redewendungen.',
    'Extra-Planet Compersie: über Polyamorie sprechen – [[Ik heb drie geliefden.]]',
    'Extra-Planet Tederheid: Zärtlichkeit, Komplimente, Liebesgedichte – [[Ik hou van je.]]'
  ]
};
