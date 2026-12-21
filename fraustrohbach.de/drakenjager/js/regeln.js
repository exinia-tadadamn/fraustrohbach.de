// Konjugationsregeln zum Nachschlagen: Spickzettel-Tabellen und Schritt-für-Schritt-Tipps.

import { esc, attr, ICON } from './ui.js';
import { conjugate, PRONOUNS } from './verben.js';

const say = t => `<button class="say mini" data-say="${attr(t)}" aria-label="Abspielen">${ICON.play}</button>`;
const nl = t => `<span class="nl-chip">${say(t)}<span class="nl-t">${esc(t)}</span></span>`;
const b = t => `<b class="hl">${esc(t)}</b>`;   // hervorgehobene Endung

// Beispielverben: regelmäßig (werken), Stamm mit Rechtschreib-Änderung (wonen), d-Gruppe (leven)
const PRES = `
<table class="rt">
  <thead><tr><th>Person</th><th>Regel</th><th>werken <small>arbeiten</small></th><th>wonen <small>wohnen</small></th><th>zitten <small>sitzen</small></th></tr></thead>
  <tbody>
    <tr><td>ik</td><td>Stamm</td><td>ik werk</td><td>ik woon</td><td>ik zit</td></tr>
    <tr><td>jij / je<br>u</td><td>Stamm + ${b('t')}</td><td>jij werk${b('t')}</td><td>jij woon${b('t')}</td><td>jij zit <small>(schon t)</small></td></tr>
    <tr><td>hij / zij / het</td><td>Stamm + ${b('t')}</td><td>hij werk${b('t')}</td><td>hij woon${b('t')}</td><td>hij zit</td></tr>
    <tr><td>wij / we</td><td>Infinitiv</td><td>wij werk${b('en')}</td><td>wij won${b('en')}</td><td>wij zitt${b('en')}</td></tr>
    <tr><td>jullie</td><td>Infinitiv</td><td>jullie werk${b('en')}</td><td>jullie won${b('en')}</td><td>jullie zitt${b('en')}</td></tr>
    <tr><td>zij / ze</td><td>Infinitiv</td><td>zij werk${b('en')}</td><td>zij won${b('en')}</td><td>zij zitt${b('en')}</td></tr>
  </tbody>
</table>
<p class="rt-note"><b>Frage / Umstellung mit jij:</b> das t fällt weg, wenn jij <i>hinter</i> dem Verb steht: ${nl('Werk jij?')} ${nl('Woon je hier?')} (bei hij bleibt es: ${nl('Werkt hij?')}).</p>`;

const STEM = `
<ol class="rt-steps">
  <li>Vom Infinitiv <b>-en</b> abschneiden: werk<s>en</s> → <b>werk</b>.</li>
  <li><b>Doppelter Konsonant</b> am Ende → nur einer: zitt<s>en</s> → zitt → <b>zit</b>; bakk<s>en</s> → <b>bak</b>.</li>
  <li><b>Langer Vokal</b> (offene Silbe wo-nen) muss jetzt verdoppelt werden, weil die Silbe zu ist: won<s>en</s> → <b>woon</b>; lop<s>en</s> → <b>loop</b>; ma<s>ken</s> → <b>maak</b>.</li>
  <li>Am Ende <b>v → f</b> und <b>z → s</b>: lev<s>en</s> → <b>leef</b>; reiz<s>en</s> → <b>reis</b>.</li>
  <li>Endet der Stamm schon auf <b>t</b>, kommt kein zweites t dazu: hij <b>zit</b>, hij <b>eet</b> (nicht „zitt“, „eett“).</li>
</ol>`;

const KOF = `
<p class="rt-note"><b>Merkwort ’t kofschip:</b> Steckt der <b>letzte Buchstabe des Stamms</b> in t·k·f·s·ch·p, nimmst du die <b>t-Endungen</b>, sonst die <b>d-Endungen</b>. Wichtig: es zählt der Buchstabe <i>vor</i> der f/s-Änderung – leven hat ein v → d-Endung: leefde, geleefd.</p>
<table class="rt">
  <thead><tr><th></th><th>Stamm endet auf t k f s ch p</th><th>alles andere</th></tr></thead>
  <tbody>
    <tr><td>Imperfekt Einzahl</td><td>Stamm + ${b('te')}: werk${b('te')}, maak${b('te')}</td><td>Stamm + ${b('de')}: woon${b('de')}, leef${b('de')}</td></tr>
    <tr><td>Imperfekt Mehrzahl</td><td>Stamm + ${b('ten')}: werk${b('ten')}</td><td>Stamm + ${b('den')}: woon${b('den')}</td></tr>
    <tr><td>Partizip</td><td>${b('ge')} + Stamm + ${b('t')}: ${b('ge')}werk${b('t')}</td><td>${b('ge')} + Stamm + ${b('d')}: ${b('ge')}woon${b('d')}</td></tr>
  </tbody>
</table>
<p class="rt-note">Endet der Stamm schon auf t oder d, kommt nichts dazu: praten → <b>gepraat</b>, antwoorden → <b>geantwoord</b>.</p>`;

const PERF = `
<table class="rt">
  <thead><tr><th>Person</th><th>hebben + Partizip</th><th>zijn + Partizip</th></tr></thead>
  <tbody>
    <tr><td>ik</td><td>ik ${b('heb')} gewerkt</td><td>ik ${b('ben')} gegaan</td></tr>
    <tr><td>jij / u</td><td>jij ${b('hebt')} gewerkt <small>(u heeft)</small></td><td>jij ${b('bent')} gegaan</td></tr>
    <tr><td>hij / zij</td><td>hij ${b('heeft')} gewerkt</td><td>hij ${b('is')} gegaan</td></tr>
    <tr><td>wij / jullie / zij</td><td>wij ${b('hebben')} gewerkt</td><td>wij ${b('zijn')} gegaan</td></tr>
  </tbody>
</table>
<ul class="rt-steps">
  <li><b>zijn</b> bei Bewegung zu einem Ziel und Veränderung (gaan, komen, worden, blijven, sterven …), sonst fast immer <b>hebben</b>.</li>
  <li><b>Trennbare</b> Verben: ge- steht in der Mitte – opbellen → op<b>ge</b>beld.</li>
  <li><b>Kein ge-</b> bei Vorsilben be-, ge-, ver-, her-, ont-, er-: betalen → <b>betaald</b>, vergeten → <b>vergeten</b>.</li>
  <li>Das Partizip steht <b>am Satzende</b>: ${nl('Ik heb gisteren lang gewerkt.')}</li>
</ul>`;

const FUT = `
<table class="rt">
  <thead><tr><th>Person</th><th>zullen</th><th>Beispiel</th></tr></thead>
  <tbody>
    <tr><td>ik</td><td>${b('zal')}</td><td>ik zal werken</td></tr>
    <tr><td>jij / u</td><td>${b('zult')} <small>(umgangssprachlich auch zal)</small></td><td>jij zult werken</td></tr>
    <tr><td>hij / zij</td><td>${b('zal')}</td><td>hij zal werken</td></tr>
    <tr><td>wij / jullie / zij</td><td>${b('zullen')}</td><td>wij zullen werken</td></tr>
  </tbody>
</table>
<p class="rt-note">Der Infinitiv bleibt unverändert und steht am Ende. Im Alltag sagt man oft einfach <b>gaan</b> + Infinitiv: ${nl('Ik ga morgen werken.')}</p>`;

const IRR = `
<table class="rt">
  <thead><tr><th></th><th>ik</th><th>jij</th><th>hij</th><th>wij/jullie/zij</th></tr></thead>
  <tbody>
    <tr><td>zijn <small>sein</small></td><td>ben</td><td>bent</td><td>is</td><td>zijn</td></tr>
    <tr><td>hebben <small>haben</small></td><td>heb</td><td>hebt</td><td>heeft</td><td>hebben</td></tr>
    <tr><td>kunnen <small>können</small></td><td>kan</td><td>kunt / kan</td><td>kan</td><td>kunnen</td></tr>
    <tr><td>willen <small>wollen</small></td><td>wil</td><td>wilt / wil</td><td>wil</td><td>willen</td></tr>
    <tr><td>mogen <small>dürfen</small></td><td>mag</td><td>mag</td><td>mag</td><td>mogen</td></tr>
    <tr><td>zullen <small>werden</small></td><td>zal</td><td>zult / zal</td><td>zal</td><td>zullen</td></tr>
    <tr><td>gaan, staan, slaan</td><td>ga</td><td>gaat</td><td>gaat</td><td>gaan</td></tr>
    <tr><td>komen</td><td>kom</td><td>komt</td><td>komt</td><td>komen</td></tr>
  </tbody>
</table>
<p class="rt-note"><b>Starke Verben</b> (wie im Deutschen „gehen – ging – gegangen“) ändern im Imperfekt und Partizip den Vokal und müssen gelernt werden: gaan – ging – gegaan, eten – at – gegeten, zien – zag – gezien. Die Verbliste zeigt bei jedem Verb alle Formen.</p>`;

// Die zwei wichtigsten Verben: alle Personen mit Deutsch
const HZ = {
  hebben: { de: 'haben', rows: [
    ['ik', 'heb', 'ich habe', 'had', 'ich hatte', 'heb gehad', 'ich habe gehabt'],
    ['jij / je', 'hebt', 'du hast', 'had', 'du hattest', 'hebt gehad', 'du hast gehabt'],
    ['u', 'heeft', 'Sie haben', 'had', 'Sie hatten', 'heeft gehad', 'Sie haben gehabt'],
    ['hij / zij / het', 'heeft', 'er / sie / es hat', 'had', 'er hatte', 'heeft gehad', 'er hat gehabt'],
    ['wij / we', 'hebben', 'wir haben', 'hadden', 'wir hatten', 'hebben gehad', 'wir haben gehabt'],
    ['jullie', 'hebben', 'ihr habt', 'hadden', 'ihr hattet', 'hebben gehad', 'ihr habt gehabt'],
    ['zij / ze', 'hebben', 'sie haben', 'hadden', 'sie hatten', 'hebben gehad', 'sie haben gehabt']
  ], note: 'Achtung: <b>hij heeft</b> (nicht „hebt“) und <b>u heeft</b>. Fragen: <b>Heb jij?</b> – das t fällt weg.' },
  zijn: { de: 'sein', rows: [
    ['ik', 'ben', 'ich bin', 'was', 'ich war', 'ben geweest', 'ich bin gewesen'],
    ['jij / je', 'bent', 'du bist', 'was', 'du warst', 'bent geweest', 'du bist gewesen'],
    ['u', 'bent', 'Sie sind', 'was', 'Sie waren', 'bent geweest', 'Sie sind gewesen'],
    ['hij / zij / het', 'is', 'er / sie / es ist', 'was', 'er war', 'is geweest', 'er ist gewesen'],
    ['wij / we', 'zijn', 'wir sind', 'waren', 'wir waren', 'zijn geweest', 'wir sind gewesen'],
    ['jullie', 'zijn', 'ihr seid', 'waren', 'ihr wart', 'zijn geweest', 'ihr seid gewesen'],
    ['zij / ze', 'zijn', 'sie sind', 'waren', 'sie waren', 'zijn geweest', 'sie sind gewesen']
  ], note: 'Fragen: <b>Ben jij moe?</b> – bei jij hinter dem Verb kein t. <b>zijn</b> ist auch das Hilfsverb für Bewegung: ik ben gegaan.' }
};
const first = p => p.split(' / ')[0];
function hzTable(verb) {
  const v = HZ[verb];
  return `<div class="hz">
    <h3>${nl(verb)} <span class="muted">= ${v.de}</span></h3>
    <table class="rt hz-t">
      <thead><tr><th>Person</th><th>Präsens <small>jetzt</small></th><th>Imperfekt <small>früher</small></th><th>Perfekt</th></tr></thead>
      <tbody>${v.rows.map(([p, pr, prDe, im, imDe, pf, pfDe]) => `<tr>
        <td><span class="hz-p">${say(first(p) + ' ' + pr)}${esc(p)}</span></td>
        <td><b class="hl">${esc(pr)}</b><small>${esc(prDe)}</small></td>
        <td><b>${esc(im)}</b><small>${esc(imDe)}</small></td>
        <td><b>${esc(pf)}</b><small>${esc(pfDe)}</small></td></tr>`).join('')}</tbody>
    </table>
    <p class="rt-note">${v.note}</p></div>`;
}
export function hebbenZijnCard() {
  return `<article class="card hz-card"><p class="eyebrow">Die zwei wichtigsten Verben</p><h2>hebben &amp; zijn</h2>
    <p class="muted">Diese beiden brauchst du in fast jedem Satz – und für das Perfekt aller anderen Verben. Einfach auswendig lernen.</p>
    <div class="hz-grid">${hzTable('hebben')}${hzTable('zijn')}</div></article>`;
}
const HZ_HTML = () => hzTable('hebben') + hzTable('zijn');

export const RULE_SECTIONS = [
  ['hz', 'hebben & zijn – ich habe, ich bin', HZ_HTML()],
  ['present', 'Präsens – jetzt', `${PRES}<h4>So findest du den Stamm</h4>${STEM}`],
  ['perfect', 'Perfekt – ich habe gemacht', `${PERF}<h4>Das Partizip bilden</h4>${KOF}`],
  ['past', 'Imperfekt – ich machte', KOF],
  ['future', 'Zukunft – ich werde machen', FUT],
  ['irr', 'Die wichtigsten Unregelmäßigen', IRR]
];

// Spickzettel mit aufklappbaren Abschnitten
export function rulesCard(open = 'present') {
  return `<article class="card conj-rules">
    <p class="eyebrow">Spickzettel</p><h2>Konjugationsregeln</h2>
    <p class="muted">Kein Raten nötig: Fast alle Verben folgen diesen Mustern. Tipp auf eine Zeit, um die Tabelle zu öffnen.</p>
    ${RULE_SECTIONS.map(([id, title, html]) => `<details class="rule-sec" ${id === open ? 'open' : ''}><summary>${esc(title)}</summary>${html}</details>`).join('')}
  </article>`;
}

// Für eine Aufgabe: die passende Regel kurz + Herleitung für genau dieses Verb
export function ruleFor(tense) {
  return {
    present: 'ik = Stamm · jij/hij = Stamm + t · wij/jullie/zij = Infinitiv',
    perfect: 'hebben/zijn + Partizip (ge + Stamm + t/d)',
    past: 'Stamm + te/ten (’t kofschip) oder + de/den',
    future: 'zal / zult / zal / zullen + Infinitiv'
  }[tense];
}

export function stepsFor(v, tense, person) {
  const c = conjugate(v);
  const pron = PRONOUNS[person];
  const plural = person >= 3;
  const s = [];
  const irrPres = !!v.f.p, strong = !!v.f.i;
  const infWord = v.verb;
  if (tense === 'present') {
    if (irrPres && !plural) s.push(`<b>${esc(v.inf)}</b> ist im Präsens unregelmäßig – siehe Tabelle „Unregelmäßige“. Formen: ${esc(c.forms.pres.slice(0, 3).join(' · '))}.`);
    else if (plural) s.push(`Mehrzahl (${esc(pron)}) = einfach der Infinitiv: <b>${esc(infWord)}</b>.`);
    else {
      s.push(`Stamm von ${esc(infWord)}: <b>${esc(c.stem)}</b> (-en weg, dann Rechtschreibregeln).`);
      s.push(person === 0 ? `ik = nur der Stamm.` : c.stem.endsWith('t') ? `${esc(pron)} = Stamm + t – der Stamm endet schon auf t, also bleibt es <b>${esc(c.stem)}</b>.` : `${esc(pron)} = Stamm + t.`);
    }
  } else if (tense === 'past') {
    if (strong) s.push(`<b>${esc(v.inf)}</b> ist ein starkes Verb: Imperfekt ${esc(c.forms.past[0])} / ${esc(c.forms.past[3])} – auswendig lernen.`);
    else {
      const vz = !c.kof && /[fs]$/.test(c.stem) && /[vz]en$/.test(infWord);
      s.push(`Stamm: <b>${esc(c.stem)}</b>. ${vz ? `Achtung: im Infinitiv steht <b>${esc(infWord.slice(-3, -2))}</b> (nicht f/s) – das zählt, und ${esc(infWord.slice(-3, -2))} steckt nicht in ’t kofschip` : `Letzter Buchstabe ${c.kof ? 'steckt' : 'steckt nicht'} in ’t kofschip`} → <b>-${c.kof ? 'te' : 'de'}</b> (Mehrzahl -${c.kof ? 'ten' : 'den'}).`);
    }
  } else if (tense === 'perfect') {
    s.push(`Hilfsverb: <b>${esc(c.aux)}</b> → ${esc(pron)} ${esc(c.perfect[person].split(' ')[1])}.`);
    if (strong || v.f.pp) s.push(`Partizip unregelmäßig: <b>${esc(c.pp)}</b>.`);
    else s.push(`Partizip: ${v.f.n ? 'keine ge- (Vorsilbe)' : 'ge'} + ${esc(c.stem)} + ${/[td]$/.test(c.stem) ? 'nichts (Stamm endet auf t/d)' : c.kof ? 't (’t kofschip)' : 'd'}.`);
  } else if (tense === 'future') {
    s.push(`${esc(pron)} → ${esc(['zal', 'zult', 'zal', 'zullen', 'zullen', 'zullen'][person])}, dann der Infinitiv <b>${esc(c.future[0].split(' ').slice(2).join(' '))}</b>.`);
  }
  if (v.particle && !v.particle.includes(' ') && tense !== 'future') s.push(`Trennbar: <b>${esc(v.particle)}</b> kommt ans Ende${tense === 'perfect' ? ' bzw. vor ge- ins Partizip' : ''}.`);
  return s;
}
