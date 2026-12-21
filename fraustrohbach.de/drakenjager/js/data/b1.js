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
    'Meinung, Zustimmung, Widerspruch, Partikeln und Redewendungen.'
  ]
};
