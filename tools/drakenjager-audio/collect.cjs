// Sammelt alle niederländischen Texte, die die App vorlesen kann.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.route('**/js/admin-nav.js', r => r.fulfill({ body: '', contentType: 'text/javascript' }));
  await p.goto('http://localhost:3000/drakenjager/'); await p.waitForTimeout(1200);
  const out = await p.evaluate(async () => {
    const base = location.pathname.replace(/[^/]*$/, '');
    const { LESSONS, PHRASES } = await import(base + 'js/content.js');
    const { VERBS, conjugate } = await import(base + 'js/verben.js');
    const { WORDS } = await import(base + 'js/wortschatz.js');
    const { analyzeWord } = await import(base + 'js/lesen.js');
    const { sayText } = await import(base + 'js/ui.js');
    const LEX = (await import(base + 'js/data/lexikon.js')).default;
    const texts = new Set(), words = new Set(), syl = new Set();
    const add = t => { if (t && /[a-zà-ÿ]/i.test(t)) { texts.add(String(t)); texts.add(sayText(t)); } };
    const chips = s => String(s || '').replace(/\[\[(.+?)\]\]/g, (_, t) => { add(t); return ''; });
    for (const L of LESSONS) {
      chips(L.goal);
      for (const c of L.concepts || []) { chips(c.p); chips(c.h); for (const e of c.ex || []) add(e[0]); }
      for (const v of L.vocab || []) add(v[0]);
      for (const pr of L.pairs || []) pr.forEach(add);
      for (const d of L.drills || []) {
        chips(d.q); chips(d.why);
        if (d.nl) { add(d.nl); add(d.nl.replace('___', '…')); if (d.o) add(d.nl.replace('___', d.o[0])); }
        if (d.o && (d.oNl || d.t === 'gap' || d.t === 'listen' || d.t === 'order')) d.o.forEach(add);
      }
      (L.summary || []).forEach(chips);
      if (L.quest) {
        chips(L.quest.intro);
        for (const para of L.quest.text) {
          add(para.replace(/\{\{(.+?)\}\}/g, (_, m) => m.split('|')[0]));
          add(para.replace(/\{\{(.+?)\}\}/g, ' … ').replace(/\s+/g, ' ').trim());
          para.replace(/\{\{(.+?)\}\}/g, (_, m) => { add(m.split('|')[0]); return ''; });
        }
      }
    }
    for (const c of PHRASES) for (const [nl] of c.items) add(nl);
    const DLG = (await import(base + 'js/data/gespraeche.js')).default;
    for (const d of DLG) for (const t of d.turns) { add(t.q); add(t.a); }
    for (const w of WORDS) add(w.nl);
    for (const v of VERBS) {
      add(v.inf); if (v.ex) add(v.ex[0]);
      const c = conjugate(v);
      for (const rows of [c.present, c.past, c.perfect, c.future]) (rows || []).forEach(r => add(r.replace('hij/zij', 'hij')));
      add(c.imperative); add(c.inverted);
    }
    for (const line of LEX) add(line.split('|')[0]);
    ['Goedemorgen! Ik ben een drakenjager en ik leer Nederlands. Het is heel gezellig!', 'Hallo, ik ben je nieuwe stem.', 'Hallo! Kun je mij horen?', 'Welkom! Veel succes, drakenjager!'].forEach(add);
    // Beispiele im Spickzettel (Konjugationsregeln)
    const R = await import(base + 'js/regeln.js');
    for (const [, , h] of R.RULE_SECTIONS) for (const m of h.matchAll(/data-say="([^"]+)"/g)) add(m[1].replace(/&amp;/g, '&'));
    // Einzelwörter (Lese-Lupe + Ersatz für zusammengesetzte Sätze) und Silben
    for (const t of texts) for (const m of t.matchAll(/[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ’'-]*/g)) words.add(m[0]);
    for (const w of words) { try { const a = analyzeWord(w); if (a.syllables.length > 1) a.syllables.forEach(s => syl.add(s.text)); } catch (_) {} }
    return { texts: [...texts], words: [...words], syl: [...syl] };
  });
  fs.writeFileSync(process.argv[2], JSON.stringify(out));
  console.log(out.texts.length, out.words.length, out.syl.length);
  await b.close();
})();
