// Die wichtigsten niederländischen Verben bis B1 – mit allen Formen.
// Format: 'Infinitiv|Deutsch|Niveau|Besonderheiten|Beispiel NL|Beispiel DE'
//   Infinitiv mit „+“ = trennbar (op+bellen → ik bel op, opgebeld)
//   Besonderheiten (mit ; getrennt):
//     s=Stamm (wenn die Regel nicht greift)   p=ik,jij,hij (unregelmäßiges Präsens)
//     i=Einzahl,Mehrzahl (Imperfekt)          pp=Partizip
//     a=z (Perfekt mit zijn) / hz (hebben oder zijn)
//     n (untrennbare Vorsilbe: kein ge-)      r (reflexiv: zich …)
//     w=feste Verbindung (z. B. „houden van“)
// Alles ohne Angaben ist regelmäßig und wird nach der Silben-Regel und ’t kofschip gebildet.

export default `
zijn|sein|A1.0|p=ben,bent,is;i=was,waren;pp=geweest;a=z;imp=wees|Ik ben moe.|Ich bin müde.
hebben|haben|A1.0|p=heb,hebt,heeft;i=had,hadden;pp=gehad|Ik heb een broer.|Ich habe einen Bruder.
heten|heißen|A1.0|i=heette,heetten;pp=geheten|Ik heet Kater.|Ich heiße Kater.
komen|kommen|A1.0|i=kwam,kwamen;pp=gekomen;a=z;p=kom,komt,komt|Ik kom uit Duitsland.|Ich komme aus Deutschland.
spreken|sprechen|A1.0|i=sprak,spraken;pp=gesproken|Spreekt u Duits?|Sprechen Sie Deutsch?
wonen|wohnen|A1.0||Ik woon in Berlijn.|Ich wohne in Berlin.
gaan|gehen, fahren|A1.0|p=ga,gaat,gaat;i=ging,gingen;pp=gegaan;a=z|Hoe gaat het?|Wie geht es?
doen|tun, machen|A1.0|p=doe,doet,doet;i=deed,deden;pp=gedaan|Wat doe je?|Was machst du?
zeggen|sagen|A1.0|i=zei,zeiden;pp=gezegd|Wat zeg je?|Was sagst du?
lezen|lesen|A1.0|i=las,lazen;pp=gelezen|Ik lees een boek.|Ich lese ein Buch.
leren|lernen|A1.0||Ik leer Nederlands.|Ich lerne Niederländisch.
begrijpen|verstehen|A1.0|n;i=begreep,begrepen;pp=begrepen|Ik begrijp het niet.|Ich verstehe es nicht.
herhalen|wiederholen|A1.0|n|Kunt u dat herhalen?|Können Sie das wiederholen?
werken|arbeiten|A1||Waar werk je?|Wo arbeitest du?
maken|machen|A1||Ik maak koffie.|Ich mache Kaffee.
kunnen|können|A1|p=kan,kunt,kan;i=kon,konden;pp=gekund;imp=-|Kun je me helpen?|Kannst du mir helfen?
willen|wollen|A1|p=wil,wilt,wil;i=wilde,wilden;pp=gewild;imp=-|Ik wil graag thee.|Ich möchte gern Tee.
moeten|müssen|A1|i=moest,moesten;pp=gemoeten;imp=-|Ik moet nu gaan.|Ich muss jetzt gehen.
mogen|dürfen, mögen|A1|p=mag,mag,mag;i=mocht,mochten;pp=gemogen;imp=-|Mag ik binnenkomen?|Darf ich hereinkommen?
zullen|werden (Zukunft), sollen|A1|p=zal,zult,zal;i=zou,zouden;pp=–;imp=-|Ik zal het doen.|Ich werde es tun.
weten|wissen|A1|i=wist,wisten;pp=geweten;imp=-|Ik weet het niet.|Ich weiß es nicht.
kennen|kennen|A1||Ken je mijn zus?|Kennst du meine Schwester?
eten|essen|A1|i=at,aten;pp=gegeten|We eten om zes uur.|Wir essen um sechs Uhr.
drinken|trinken|A1|i=dronk,dronken;pp=gedronken|Wat drink je?|Was trinkst du?
koken|kochen|A1||Mijn schoonmoeder kookt heerlijk.|Meine Schwiegermutter kocht köstlich.
kopen|kaufen|A1|i=kocht,kochten;pp=gekocht|Ik koop een cadeau.|Ich kaufe ein Geschenk.
betalen|bezahlen|A1|n|Mag ik betalen?|Darf ich bezahlen?
geven|geben|A1|i=gaf,gaven;pp=gegeven|Geef me de kaas, alsjeblieft.|Gib mir bitte den Käse.
nemen|nehmen|A1|i=nam,namen;pp=genomen|Ik neem de trein.|Ich nehme den Zug.
zien|sehen|A1|p=zie,ziet,ziet;i=zag,zagen;pp=gezien|Ik zie je morgen.|Ich sehe dich morgen.
kijken|schauen|A1|i=keek,keken;pp=gekeken|We kijken een film.|Wir schauen einen Film.
horen|hören|A1||Hoor je dat?|Hörst du das?
luisteren|zuhören|A1|w=luisteren naar|Ik luister naar muziek.|Ich höre Musik.
praten|reden, sich unterhalten|A1||We praten over het weer.|Wir reden über das Wetter.
vragen|fragen|A1|i=vroeg,vroegen;pp=gevraagd|Mag ik iets vragen?|Darf ich etwas fragen?
antwoorden|antworten|A1||Hij antwoordt niet.|Er antwortet nicht.
staan|stehen|A1|p=sta,staat,staat;i=stond,stonden;pp=gestaan|De kerstboom staat in de kamer.|Der Weihnachtsbaum steht im Zimmer.
zitten|sitzen|A1|i=zat,zaten;pp=gezeten|Ik zit vol.|Ich bin satt.
liggen|liegen|A1|i=lag,lagen;pp=gelegen|Het boek ligt op tafel.|Das Buch liegt auf dem Tisch.
slapen|schlafen|A1|i=sliep,sliepen;pp=geslapen|Heb je goed geslapen?|Hast du gut geschlafen?
lopen|laufen, gehen|A1|i=liep,liepen;pp=gelopen;a=hz|We lopen naar het centrum.|Wir laufen ins Zentrum.
fietsen|Rad fahren|A1|a=hz|Ik fiets naar mijn werk.|Ich fahre mit dem Rad zur Arbeit.
rijden|fahren (Auto)|A1|i=reed,reden;pp=gereden;a=hz|Wie rijdt er?|Wer fährt?
reizen|reisen|A1|a=hz|Ik reis graag.|Ich reise gern.
wachten|warten|A1|w=wachten op|We wachten op de bus.|Wir warten auf den Bus.
spelen|spielen|A1||De kinderen spelen buiten.|Die Kinder spielen draußen.
houden|halten|A1|p=hou,houdt,houdt;i=hield,hielden;pp=gehouden;w=houden van (lieben)|Ik hou van jou.|Ich liebe dich.
vinden|finden; meinen|A1|i=vond,vonden;pp=gevonden|Ik vind het leuk.|Ich finde es schön.
denken|denken|A1|i=dacht,dachten;pp=gedacht|Ik denk het wel.|Ich glaube schon.
geloven|glauben|A1|n|Ik geloof je.|Ich glaube dir.
bellen|anrufen, klingeln|A1||Ik bel je morgen.|Ich rufe dich morgen an.
schrijven|schreiben|A1|i=schreef,schreven;pp=geschreven|Ik schrijf een kaartje.|Ich schreibe eine Karte.
helpen|helfen|A1|i=hielp,hielpen;pp=geholpen|Kan ik helpen?|Kann ich helfen?
brengen|bringen|A1|i=bracht,brachten;pp=gebracht|Ik breng een fles wijn.|Ich bringe eine Flasche Wein.
halen|holen|A1||Ik haal brood.|Ich hole Brot.
krijgen|bekommen|A1|i=kreeg,kregen;pp=gekregen|Ik krijg een cadeau.|Ich bekomme ein Geschenk.
zoeken|suchen|A1|i=zocht,zochten;pp=gezocht|Ik zoek het station.|Ich suche den Bahnhof.
blijven|bleiben|A1|i=bleef,bleven;pp=gebleven;a=z|Blijf je eten?|Bleibst du zum Essen?
worden|werden|A1|p=word,wordt,wordt;i=werd,werden;pp=geworden;a=z|Het wordt koud.|Es wird kalt.
beginnen|anfangen|A1|n;i=begon,begonnen;pp=begonnen;a=z|Het feest begint om acht uur.|Das Fest beginnt um acht.
stoppen|aufhören, anhalten|A1||De bus stopt hier.|Der Bus hält hier.
openen|öffnen|A1||Mag ik het raam openen?|Darf ich das Fenster öffnen?
sluiten|schließen|A1|i=sloot,sloten;pp=gesloten|De winkel sluit om zes uur.|Der Laden schließt um sechs.
wassen|waschen|A1|i=waste,wasten;pp=gewassen|Ik was mijn handen.|Ich wasche mir die Hände.
lachen|lachen|A1|pp=gelachen|We lachen veel.|Wir lachen viel.
leven|leben|A1||Leve de koningin!|Es lebe die Königin!
hopen|hoffen|A1||Ik hoop het.|Ich hoffe es.
missen|vermissen, verpassen|A1||Ik mis je.|Ich vermisse dich.
kosten|kosten|A1||Wat kost dat?|Was kostet das?
smaken|schmecken|A1||Smaakt het?|Schmeckt es?
dansen|tanzen|A1||Wil je dansen?|Willst du tanzen?
zingen|singen|A1|i=zong,zongen;pp=gezongen|We zingen een kerstlied.|Wir singen ein Weihnachtslied.
wandelen|spazieren gehen|A1|a=hz|Zullen we wandelen?|Sollen wir spazieren gehen?
studeren|studieren|A1|s=studeer|Mijn neef studeert in Leiden.|Mein Cousin studiert in Leiden.
bestellen|bestellen|A1|n|Ik wil graag bestellen.|Ich möchte gern bestellen.
proberen|versuchen, probieren|A1|s=probeer|Probeer het eens!|Probier es mal!
gebruiken|benutzen|A1|n|Mag ik je telefoon gebruiken?|Darf ich dein Telefon benutzen?
zetten|stellen, setzen; (Kaffee) kochen|A1||Ik zet koffie.|Ich koche Kaffee.
leggen|legen|A1||Leg het op tafel.|Leg es auf den Tisch.
op+staan|aufstehen|A2|p=sta,staat,staat;i=stond,stonden;pp=opgestaan;a=z|Ik sta om zeven uur op.|Ich stehe um sieben Uhr auf.
op+bellen|anrufen|A2||Ik bel je straks op.|Ich rufe dich nachher an.
mee+nemen|mitnehmen|A2|i=nam,namen;pp=meegenomen|Neem je een jas mee?|Nimmst du eine Jacke mit?
mee+brengen|mitbringen|A2|i=bracht,brachten;pp=meegebracht|Ik breng een taart mee.|Ich bringe eine Torte mit.
mee+komen|mitkommen|A2|i=kwam,kwamen;pp=meegekomen;a=z;p=kom,komt,komt|Kom je mee?|Kommst du mit?
aan+komen|ankommen|A2|i=kwam,kwamen;pp=aangekomen;a=z;p=kom,komt,komt|De trein komt om drie uur aan.|Der Zug kommt um drei Uhr an.
terug+komen|zurückkommen|A2|i=kwam,kwamen;pp=teruggekomen;a=z;p=kom,komt,komt|Wanneer kom je terug?|Wann kommst du zurück?
binnen+komen|hereinkommen|A2|i=kwam,kwamen;pp=binnengekomen;a=z;p=kom,komt,komt|Kom binnen!|Komm herein!
langs+komen|vorbeikommen|A2|i=kwam,kwamen;pp=langsgekomen;a=z;p=kom,komt,komt|Kom gerust langs!|Komm ruhig vorbei!
uit+nodigen|einladen|A2||Ze nodigen ons uit voor kerst.|Sie laden uns zu Weihnachten ein.
op+ruimen|aufräumen|A2||Ik ruim de tafel op.|Ich räume den Tisch ab.
af+wassen|abwaschen|A2|i=waste,wasten;pp=afgewassen|Ik was af, jij droogt af.|Ich spüle, du trocknest ab.
af+drogen|abtrocknen|A2||Wie droogt af?|Wer trocknet ab?
schoon+maken|putzen|A2||We maken de keuken schoon.|Wir putzen die Küche.
klaar+maken|zubereiten|A2||Ik maak het eten klaar.|Ich bereite das Essen zu.
af+spreken|sich verabreden|A2|i=sprak,spraken;pp=afgesproken|Zullen we morgen afspreken?|Sollen wir uns morgen verabreden?
uit+gaan|ausgehen|A2|p=ga,gaat,gaat;i=ging,gingen;pp=uitgegaan;a=z|We gaan vanavond uit.|Wir gehen heute Abend aus.
weg+gaan|weggehen|A2|p=ga,gaat,gaat;i=ging,gingen;pp=weggegaan;a=z|Ga je al weg?|Gehst du schon?
mee+gaan|mitgehen|A2|p=ga,gaat,gaat;i=ging,gingen;pp=meegegaan;a=z|Ga je mee naar de markt?|Gehst du mit zum Markt?
uit+leggen|erklären|A2||Kun je dat uitleggen?|Kannst du das erklären?
voor+stellen|vorstellen; vorschlagen|A2||Mag ik me even voorstellen?|Darf ich mich kurz vorstellen?
aan+trekken|anziehen|A2|i=trok,trokken;pp=aangetrokken|Trek je jas aan!|Zieh deine Jacke an!
uit+trekken|ausziehen|A2|i=trok,trokken;pp=uitgetrokken|Trek je schoenen maar uit.|Zieh ruhig deine Schuhe aus.
uit+pakken|auspacken|A2||We pakken de cadeaus uit.|Wir packen die Geschenke aus.
in+pakken|einpacken|A2||Ik pak het cadeau in.|Ich packe das Geschenk ein.
op+halen|abholen|A2||Ik haal je op van het station.|Ich hole dich vom Bahnhof ab.
terug+bellen|zurückrufen|A2||Ik bel je zo terug.|Ich rufe dich gleich zurück.
aan+zetten|einschalten|A2||Zet de tv maar aan.|Schalt ruhig den Fernseher ein.
uit+zetten|ausschalten|A2||Zet je telefoon uit.|Schalt dein Telefon aus.
thuis+blijven|zu Hause bleiben|A2|i=bleef,bleven;pp=thuisgebleven;a=z|Ik blijf vandaag thuis.|Ich bleibe heute zu Hause.
uit+rusten|sich ausruhen|A2||Rust lekker uit!|Ruh dich gut aus!
aan+bieden|anbieten|A2|i=bood,boden;pp=aangeboden|Mag ik je iets aanbieden?|Darf ich dir etwas anbieten?
op+passen|aufpassen|A2|w=oppassen op|Pas op, het is heet!|Pass auf, es ist heiß!
vertellen|erzählen|A2|n|Vertel eens!|Erzähl mal!
ontmoeten|treffen, kennenlernen|A2|n|Leuk je te ontmoeten!|Schön, dich kennenzulernen!
bedanken|sich bedanken|A2|n|Ik wil jullie bedanken.|Ich möchte euch danken.
danken|danken|A2||Dank je wel!|Danke schön!
feliciteren|gratulieren|A2|s=feliciteer|Ik feliciteer je met je verjaardag!|Ich gratuliere dir zum Geburtstag!
vieren|feiern|A2||We vieren kerst samen.|Wir feiern Weihnachten zusammen.
wensen|wünschen|A2||Ik wens je fijne feestdagen.|Ich wünsche dir schöne Feiertage.
trouwen|heiraten|A2|a=z|Ze zijn vorig jaar getrouwd.|Sie haben letztes Jahr geheiratet.
verhuizen|umziehen|A2|n;a=z|We zijn vorig jaar verhuisd.|Wir sind letztes Jahr umgezogen.
verdienen|verdienen|A2|n|Hij verdient goed.|Er verdient gut.
vergeten|vergessen|A2|n;i=vergat,vergaten;pp=vergeten;a=hz;s=vergeet|Ik ben zijn naam vergeten.|Ich habe seinen Namen vergessen.
verliezen|verlieren|A2|n;i=verloor,verloren;pp=verloren|Ik heb mijn sleutel verloren.|Ich habe meinen Schlüssel verloren.
kiezen|wählen, aussuchen|A2|i=koos,kozen;pp=gekozen|Kies maar een kaart.|Such dir eine Karte aus.
vallen|fallen|A2|i=viel,vielen;pp=gevallen;a=z|Pas op, je valt!|Pass auf, du fällst!
vliegen|fliegen|A2|i=vloog,vlogen;pp=gevlogen;a=hz|We vliegen naar Amsterdam.|Wir fliegen nach Amsterdam.
zwemmen|schwimmen|A2|i=zwom,zwommen;pp=gezwommen;a=hz|Kun je zwemmen?|Kannst du schwimmen?
schaatsen|Schlittschuh laufen|A2|a=hz|In de winter schaatsen we.|Im Winter laufen wir Schlittschuh.
regenen|regnen|A2||Het regent weer.|Es regnet wieder.
sneeuwen|schneien|A2||Het sneeuwt!|Es schneit!
waaien|wehen (Wind)|A2|i=waaide,waaiden;pp=gewaaid|Het waait hard.|Es ist sehr windig.
voelen|fühlen|A2|r|Ik voel me niet lekker.|Ich fühle mich nicht gut.
zich+herinneren|sich erinnern|B1|n;r|Ik herinner me dat nog.|Ich erinnere mich noch daran.
lijken|scheinen, ähneln|A2|i=leek,leken;pp=geleken;w=lijken op|Je lijkt op je moeder.|Du ähnelst deiner Mutter.
duren|dauern|A2||Hoe lang duurt het?|Wie lange dauert es?
gebeuren|passieren|A2|n;a=z|Wat is er gebeurd?|Was ist passiert?
lukken|gelingen|A2|a=z|Het is gelukt!|Es hat geklappt!
passen|passen; anprobieren|A2||Past dat?|Passt das?
kloppen|stimmen; klopfen|A2||Dat klopt!|Das stimmt!
noemen|nennen|A2||Hoe noem je dat?|Wie nennt man das?
betekenen|bedeuten|A2|n|Wat betekent dat?|Was bedeutet das?
tellen|zählen|A2||Kun je tot tien tellen?|Kannst du bis zehn zählen?
delen|teilen|A2||Zullen we de taart delen?|Sollen wir die Torte teilen?
lenen|leihen|A2||Mag ik je fiets lenen?|Darf ich dein Fahrrad leihen?
sturen|schicken|A2||Ik stuur je een foto.|Ich schicke dir ein Foto.
volgen|folgen|A2||Volg mij maar.|Folg mir einfach.
zorgen|sorgen|A2|w=zorgen voor|Ik zorg voor de kinderen.|Ich kümmere mich um die Kinder.
groeien|wachsen|A2|a=z|Wat ben je gegroeid!|Was bist du gewachsen!
huilen|weinen|A2||Waarom huil je?|Warum weinst du?
knuffelen|kuscheln, umarmen|A2||Kom, even knuffelen!|Komm, lass dich drücken!
zoenen|küssen|A2||Ze zoenen drie keer.|Sie küssen sich dreimal.
proeven|probieren (Essen)|A2||Wil je even proeven?|Willst du mal probieren?
bakken|backen, braten|A2|i=bakte,bakten;pp=gebakken|Oma bakt oliebollen.|Oma backt Silvester-Krapfen.
snijden|schneiden|A2|i=sneed,sneden;pp=gesneden|Wie snijdt de taart?|Wer schneidet die Torte an?
dragen|tragen|A2|i=droeg,droegen;pp=gedragen|Ik draag een trui.|Ich trage einen Pullover.
hangen|hängen|A2|i=hing,hingen;pp=gehangen|De ballen hangen in de boom.|Die Kugeln hängen im Baum.
roepen|rufen|A2|i=riep,riepen;pp=geroepen|Mama roept ons.|Mama ruft uns.
laten|lassen|A2|i=liet,lieten;pp=gelaten|Laat maar!|Lass nur!
trekken|ziehen|A2|i=trok,trokken;pp=getrokken|Trek!|Zieh!
springen|springen|A2|i=sprong,sprongen;pp=gesprongen;a=hz|De kat springt op tafel.|Die Katze springt auf den Tisch.
winkelen|einkaufen, bummeln|A2||Zullen we gaan winkelen?|Sollen wir shoppen gehen?
boodschappen+doen|Einkäufe erledigen|A2|p=doe,doet,doet;i=deed,deden;pp=boodschappen gedaan|Ik doe boodschappen.|Ich gehe einkaufen.
verwachten|erwarten|B1|n|Ik verwacht veel gasten.|Ich erwarte viele Gäste.
besluiten|beschließen|B1|n;i=besloot,besloten;pp=besloten|We hebben besloten te blijven.|Wir haben beschlossen zu bleiben.
beslissen|entscheiden|B1|n|Jij mag beslissen.|Du darfst entscheiden.
veranderen|ändern, sich ändern|B1|n;a=hz|Er is veel veranderd.|Es hat sich viel verändert.
verbeteren|verbessern|B1|n|Mijn Nederlands verbetert snel.|Mein Niederländisch wird schnell besser.
vergelijken|vergleichen|B1|n;i=vergeleek,vergeleken;pp=vergeleken|Je kunt dat niet vergelijken.|Das kann man nicht vergleichen.
verklaren|erklären (Grund)|B1|n|Dat verklaart alles.|Das erklärt alles.
vertalen|übersetzen|B1|n|Kun je dat vertalen?|Kannst du das übersetzen?
beloven|versprechen|B1|n|Ik beloof het.|Ich verspreche es.
bereiken|erreichen|B1|n|We hebben veel bereikt.|Wir haben viel erreicht.
bespreken|besprechen|B1|n;i=besprak,bespraken;pp=besproken;s=bespreek|Dat bespreken we later.|Das besprechen wir später.
beweren|behaupten|B1|n;s=beweer|Hij beweert dat het klopt.|Er behauptet, dass es stimmt.
bezoeken|besuchen|B1|n;i=bezocht,bezochten;pp=bezocht|We bezoeken de familie.|Wir besuchen die Familie.
ontdekken|entdecken|B1|n|We ontdekken de stad.|Wir entdecken die Stadt.
ontvangen|empfangen, erhalten|B1|n;i=ontving,ontvingen;pp=ontvangen|We zijn hartelijk ontvangen.|Wir wurden herzlich empfangen.
ontbijten|frühstücken|B1|n;i=ontbeet,ontbeten;pp=ontbeten|Hoe laat ontbijten jullie?|Um wie viel Uhr frühstückt ihr?
overtuigen|überzeugen|B1|n|Je hebt me overtuigd.|Du hast mich überzeugt.
genieten|genießen|B1|n;i=genoot,genoten;pp=genoten;w=genieten van|We genieten van het eten.|Wir genießen das Essen.
gebeuren2|–|X|||
zich+voelen|sich fühlen|B1|r|Voel je je thuis?|Fühlst du dich wie zu Hause?
zich+vergissen|sich irren|B1|n;r|Sorry, ik vergis me.|Entschuldigung, ich irre mich.
zich+haasten|sich beeilen|B1|r|We moeten ons haasten.|Wir müssen uns beeilen.
zich+vervelen|sich langweilen|B1|n;r;s=verveel|Verveel je je?|Langweilst du dich?
zich+verheugen|sich freuen (auf)|B1|n;r;w=zich verheugen op|Ik verheug me op kerst.|Ich freue mich auf Weihnachten.
zich+interesseren|sich interessieren|B1|r;s=interesseer;w=zich interesseren voor;pp=geïnteresseerd|Ik interesseer me voor geschiedenis.|Ich interessiere mich für Geschichte.
zich+aan+kleden|sich anziehen|B1|r|Ik kleed me snel aan.|Ich ziehe mich schnell an.
zich+voor+stellen|sich vorstellen|B1|r|Stel je voor!|Stell dir vor!
merken|merken|B1||Ik merk dat je moe bent.|Ich merke, dass du müde bist.
vermoeden|vermuten|B1|n|Dat vermoedde ik al.|Das habe ich schon vermutet.
twijfelen|zweifeln|B1|w=twijfelen aan|Ik twijfel nog.|Ich bin noch unsicher.
klagen|klagen, sich beschweren|B1|w=klagen over|Hij klaagt altijd over het weer.|Er beklagt sich immer über das Wetter.
discussiëren|diskutieren|B1|s=discussieer|We discussiëren over politiek.|Wir diskutieren über Politik.
reageren|reagieren|B1|s=reageer|Hoe reageert je familie?|Wie reagiert deine Familie?
organiseren|organisieren|B1|s=organiseer|Wie organiseert het feest?|Wer organisiert das Fest?
reserveren|reservieren|B1|s=reserveer|Ik heb een tafel gereserveerd.|Ich habe einen Tisch reserviert.
regelen|regeln, organisieren|B1||Ik regel het wel.|Ich kümmere mich darum.
herkennen|wiedererkennen|B1|n|Ik herken je bijna niet!|Ich erkenne dich kaum wieder!
gebeuren3|–|X|||
stellen|stellen|B1|w=een vraag stellen|Mag ik een vraag stellen?|Darf ich eine Frage stellen?
tonen|zeigen|B1||Kun je me de weg tonen?|Kannst du mir den Weg zeigen?
wijzen|zeigen (auf)|B1|i=wees,wezen;pp=gewezen|Hij wijst naar de kerk.|Er zeigt auf die Kirche.
bieden|bieten|B1|i=bood,boden;pp=geboden|Wat kunnen we je bieden?|Was können wir dir bieten?
blijken|sich herausstellen|B1|i=bleek,bleken;pp=gebleken;a=z|Het bleek een grap.|Es stellte sich als Witz heraus.
schijnen|scheinen|B1|i=scheen,schenen;pp=geschenen|De zon schijnt.|Die Sonne scheint.
sterven|sterben|B1|i=stierf,stierven;pp=gestorven;a=z|Zijn opa is vorig jaar gestorven.|Sein Opa ist letztes Jahr gestorben.
verdwijnen|verschwinden|B1|n;i=verdween,verdwenen;pp=verdwenen;a=z|Mijn sleutels zijn verdwenen.|Meine Schlüssel sind verschwunden.
vriezen|frieren (Wetter)|B1|i=vroor,vroren;pp=gevroren|Het vriest vannacht.|Es friert heute Nacht.
vertrekken|abfahren, aufbrechen|B1|n;i=vertrok,vertrokken;pp=vertrokken;a=z|De trein vertrekt om negen uur.|Der Zug fährt um neun ab.
voor+komen|vorkommen|B1|i=kwam,kwamen;pp=voorgekomen;a=z;p=kom,komt,komt|Dat komt vaak voor.|Das kommt oft vor.
op+geven|aufgeben|B1|i=gaf,gaven;pp=opgegeven|Geef niet op!|Gib nicht auf!
op+letten|aufpassen, achten auf|B1||Let goed op!|Pass gut auf!
toe+voegen|hinzufügen|B1||Voeg wat zout toe.|Gib etwas Salz dazu.
af+hangen|abhängen|B1|i=hing,hingen;pp=afgehangen;w=afhangen van|Dat hangt ervan af.|Das kommt darauf an.
mee+doen|mitmachen|B1|p=doe,doet,doet;i=deed,deden;pp=meegedaan|Doe je mee?|Machst du mit?
na+denken|nachdenken|B1|i=dacht,dachten;pp=nagedacht;w=nadenken over|Ik denk erover na.|Ich denke darüber nach.
in+vullen|ausfüllen|B1||Vul het formulier in.|Füll das Formular aus.
aan+raden|empfehlen|B1|i=raadde,raadden;pp=aangeraden|Wat raad je me aan?|Was empfiehlst du mir?
door+gaan|weitermachen; stattfinden|B1|p=ga,gaat,gaat;i=ging,gingen;pp=doorgegaan;a=z|Het feest gaat door.|Das Fest findet statt.
zich+voor+bereiden|sich vorbereiten|B1|r;n|Ik bereid me voor op het examen.|Ich bereite mich auf die Prüfung vor.
verwarmen|heizen, wärmen|B1|n|We verwarmen het huis.|Wir heizen das Haus.
`.trim().split('\n').filter(l => !/\|X\|/.test(l));
