/* EXINIA · Tangle-Protokoll — Musterfamilien: eigene Familien anlegen, alle bearbeiten, zusammenführen */
(function () {
  'use strict';
  const A = window.TangleApp, T = window.TG, FAMS = window.FAMILIES;
  if (!A || !window.TangleStore) return;
  const $ = (id) => document.getElementById(id);
  const BUILTIN = FAMS.slice();
  const ORIG = new Map(BUILTIN.map(f => [f.id, { name: f.name, dna: f.dna, gen: f.gen, extras: f.extras }]));
  // Original-Generator (für Mischungen: nie ein überschriebener, damit keine Kreise entstehen)
  const origOf = (f) => ({ id: f.id, name: ORIG.get(f.id).name, extras: ORIG.get(f.id).extras, gen: ORIG.get(f.id).gen });
  const MIX_EXTRAS = { loops: 'gilt für alle Felder der Mischung', fractal: 'gilt für alle Felder der Mischung', illusion: 'gilt für alle Felder der Mischung' };
  const FORMAT_NAME = { karte: 'Karte', kachel: 'Kachel', buch: 'Doppelseite' };
  const clean = (v, n) => String(v == null ? '' : v).slice(0, n);
  const GN = window.TangleGenom;

  const store = window.TangleStore('familien', 'exinia-tangle-familien-v1', sync);

  // Eigene Familie = eigener Algorithmus (Genom) oder Generator-Basis/Mischung, dazu Voreinstellungen
  function makeFam(rec) {
    const genom = rec.algo === 'genom' && rec.genom && GN ? GN.sanitize(rec.genom) : null;
    const base = BUILTIN.find(f => f.id === rec.base) || BUILTIN[0];
    const mix = (Array.isArray(rec.mix) ? rec.mix : []).map(id => BUILTIN.find(f => f.id === id && f.id !== 'komposition')).filter(Boolean);
    const p = rec.preset && typeof rec.preset === 'object' ? rec.preset : {};
    return {
      id: rec.id, user: true, rec, name: clean(rec.name, 48) || 'Eigene Familie', dna: clean(rec.dna, 600) || (genom ? GN.describe(genom) : ''),
      base: base.id, mix: mix.map(f => f.id), archiv: [], algo: genom ? 'genom' : 'basis', genom,
      preset: { ink: p.ink, format: p.format, cx: +p.cx || 4, loops: !!p.loops, fractal: !!p.fractal, illusion: !!p.illusion },
      extras: genom ? GN.EXTRAS : mix.length > 1 ? MIX_EXTRAS : base.extras,
      gen(R, o) { return genom ? GN.gen(R, o, genom) : mix.length > 1 ? window.komponiere(R, o, mix) : base.gen(R, o); }
    };
  }
  const presetFrom = (p) => p && typeof p === 'object' ? { ink: p.ink, format: p.format, cx: +p.cx || 4, loops: !!p.loops, fractal: !!p.fractal, illusion: !!p.illusion } : null;
  let lastSig = new Map();
  function sync() {
    const recs = store.all();
    // Eingebaute Familien: alles überschreibbar (Name, Beschreibung, Algorithmus, Voreinstellungen), jederzeit zurücksetzbar
    BUILTIN.forEach(f => {
      const o = ORIG.get(f.id);
      Object.assign(f, { name: o.name, dna: o.dna, gen: o.gen, extras: o.extras, override: null, algo: 'orig', genom: null, base: undefined, mix: undefined, preset: null });
    });
    recs.filter(r => r.kind === 'override').forEach(r => {
      const f = BUILTIN.find(x => x.id === r.id); if (!f) return;
      if (r.name) f.name = clean(r.name, 48);
      f.override = r;
      f.preset = presetFrom(r.preset);
      if (r.algo === 'genom' && r.genom && GN) {
        const g = GN.sanitize(r.genom);
        Object.assign(f, { algo: 'genom', genom: g, extras: GN.EXTRAS, gen: (R, o) => GN.gen(R, o, g) });
      } else if (r.algo === 'basis') {
        const base = BUILTIN.find(x => x.id === r.base && x.id !== f.id && x.id !== 'komposition');
        const mix = (Array.isArray(r.mix) ? r.mix : []).map(id => BUILTIN.find(x => x.id === id && x.id !== 'komposition')).filter(Boolean).map(origOf);
        if (base || mix.length > 1) {
          const b = base ? origOf(base) : null;
          Object.assign(f, { algo: 'basis', base: b ? b.id : undefined, mix: mix.map(x => x.id), extras: mix.length > 1 ? MIX_EXTRAS : b.extras, gen: (R, o) => mix.length > 1 ? window.komponiere(R, o, mix) : b.gen(R, o) });
        }
      }
      if (typeof r.dna === 'string' && r.dna.trim()) f.dna = clean(r.dna, 600);
      else if (f.genom) f.dna = GN.describe(f.genom);
    });
    const users = recs.filter(r => r.kind === 'user' && /^u-[\w-]+$/.test(r.id)).sort((a, b) => (a.created || 0) - (b.created || 0)).map(makeFam);
    FAMS.length = 0; FAMS.push(...BUILTIN, ...users);
    // Welche Generatoren haben sich geändert? Nur dann wird das aktuelle Muster neu gezeichnet
    const sig = new Map(FAMS.map(f => [f.id, JSON.stringify([f.algo, f.genom, f.base, f.mix])]));
    const changed = [...sig].filter(([k, v]) => lastSig.has(k) && lastSig.get(k) !== v).map(([k]) => k);
    lastSig = sig;
    A.refreshFamilies({ regen: true, changed });
    document.dispatchEvent(new CustomEvent('tangle:familien'));
  }

  const newId = () => 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  async function create(o) {
    const rec = { id: o.id || newId(), kind: 'user', created: Date.now(), name: clean(o.name, 48) || 'Eigene Familie', dna: clean(o.dna, 600), base: o.base || 'sanduhr', mix: o.mix || [], preset: o.preset || {} };
    if (o.genom && GN) { rec.algo = 'genom'; rec.genom = GN.sanitize(o.genom); if (o.fit) rec.fit = { sim: +o.fit.sim || 0, n: +o.fit.n || 0 }; }
    await store.put(rec);
    return rec.id;
  }
  function recOf(id) { return store.all().find(r => r.id === id); }
  async function update(id, patch) {
    const F = FAMS.find(f => f.id === id); if (!F) return;
    if (F.user) await store.put(Object.assign({}, F.rec, patch));
    else await store.put(Object.assign({ id, kind: 'override' }, F.override || {}, patch, { kind: 'override' }));
  }
  async function remove(id, moveTo) {
    const F = FAMS.find(f => f.id === id); if (!F || !F.user) return;
    if (A.reassignTemplates) await A.reassignTemplates(id, moveTo || F.base);
    await store.del(recOf(id) || F.rec);
  }

  // ---------- Bearbeiten ----------
  function option(sel, val, text) { const o = document.createElement('option'); o.value = val; o.textContent = text; sel.appendChild(o); return o; }
  function editFamily(id) {
    const F = id ? FAMS.find(f => f.id === id) : null;
    const isNew = !F, user = isNew || F.user;
    const box = document.createElement('form'); box.className = 'fam-form'; box.noValidate = true;
    box.innerHTML =
      '<div class="fam-cols"><div class="fam-col">' +
      '<label class="flabel" for="fName">Name</label><input class="input" id="fName" maxlength="48" required>' +
      '<label class="flabel" for="fDna">Beschreibung · Muster-DNA</label><textarea class="input" id="fDna" rows="5" maxlength="600" placeholder="Was macht diese Familie aus? Raster, Linien, Füllungen, die eine Störung …"></textarea>' +
      '<div class="fam-user">' +
      '<span class="flabel">Zeichen-Algorithmus</span><div class="fam-algo">' +
      '<label class="check fam-orig"><input type="radio" name="fAlgo" value="orig"><span class="box"></span><span><b>Original-Generator</b><small>so, wie die Familie aus deinem Archiv gebaut ist</small></span></label>' +
      '<label class="check"><input type="radio" name="fAlgo" value="genom"><span class="box"></span><span><b>Eigener Algorithmus</b><small>aus den Vorlagen erzeugt, frei veränderbar</small></span></label>' +
      '<label class="check"><input type="radio" name="fAlgo" value="basis"><span class="box"></span><span><b>Vorhandener Generator</b><small>Basis-Familie oder Mischung</small></span></label></div>' +
      '<div class="fam-basis"><label class="flabel" for="fBase">Generator-Basis</label><select class="input" id="fBase"></select>' +
      '<span class="flabel">Mit weiteren Familien mischen <span class="readout">FELDER PER STRING</span></span><div class="fam-mix" id="fMix"></div></div>' +
      '</div></div><div class="fam-col fam-user">' +
      '<span class="flabel">Voreinstellungen beim Laden</span>' +
      '<div class="up-row"><div><label class="flabel small" for="fInk">Tinte</label><select class="input" id="fInk"></select></div><div><label class="flabel small" for="fFmt">Format</label><select class="input" id="fFmt"></select></div></div>' +
      '<label class="flabel small" for="fCx">Komplexität <span class="readout" id="fCxOut"></span></label><input type="range" id="fCx" min="1" max="10" step="1">' +
      '<label class="check"><input type="checkbox" id="fLoops"><span class="box"></span><span><b>Schleifen ineinander</b></span></label>' +
      '<label class="check"><input type="checkbox" id="fFractal"><span class="box"></span><span><b>Fraktal</b></span></label>' +
      '<label class="check"><input type="checkbox" id="fIllusion"><span class="box"></span><span><b>Optische Täuschung</b></span></label>' +
      '</div></div>' +
      '<div class="fam-genom fam-user"><div class="fam-gprev"><canvas id="fPrev" width="260" height="260"></canvas><span class="readout" id="fFit"></span></div>' +
      '<div class="fam-gside"><div class="fam-genes" id="fGenes"></div>' +
      '<div class="fam-gbtns"><button class="btn secondary" type="button" data-roll>Neu würfeln</button><button class="btn secondary" type="button" data-vary>Variieren</button><button class="btn secondary" type="button" data-fit>An Vorlagen anpassen</button></div></div></div>' +
      '<div class="fam-tpl"><span class="readout" id="fTplHead"></span><div class="fam-thumbs" id="fThumbs"></div></div>' +
      '<div class="up-btns"><button class="btn primary" type="submit">Speichern</button><button class="btn secondary" type="button" data-try>Im Generator ansehen</button></div>' +
      '<div class="fam-danger"></div><p class="hint fam-msg" role="status"></p>';
    const q = (s) => box.querySelector(s);
    q('.fam-orig').hidden = user;
    q('#fName').value = isNew ? 'Eigene Familie ' + (FAMS.filter(f => f.user).length + 1) : F.name;
    q('#fDna').value = isNew ? '' : (F.dna || '');
    BUILTIN.filter(f => user || (f.id !== id && f.id !== 'komposition')).forEach(f => option(q('#fBase'), f.id, ORIG.get(f.id).name));
    const mixBox = q('#fMix');
    BUILTIN.filter(f => f.id !== 'komposition').forEach(f => {
      const l = document.createElement('label'); l.className = 'check';
      l.innerHTML = '<input type="checkbox"><span class="box"></span><span></span>';
      l.querySelector('input').value = f.id; l.querySelector('span:last-child').textContent = f.name;
      mixBox.appendChild(l);
    });
    Object.entries(T.PALETTES).forEach(([k, p]) => option(q('#fInk'), k, p.name));
    Object.entries(FORMAT_NAME).forEach(([k, t]) => option(q('#fFmt'), k, t));
    const cxOut = () => { q('#fCxOut').textContent = String(q('#fCx').value).padStart(2, '0') + ' / 10'; };
    q('#fCx').addEventListener('input', cxOut);
    const S = A.getState();
    // Voreinstellungen: eigene, sonst (bei Archiv-Familien) die der ersten Archivseite, sonst der aktuelle Stand
    const page = !user && A.ARCHIV ? A.ARCHIV.find(a => a[1] === id) : null;
    const pageP = page ? Object.assign({ cx: S.cx, loops: false, fractal: false, illusion: false }, page[4]) : null;
    const P = !isNew && F.preset ? F.preset : pageP || { ink: S.ink, format: S.format, cx: S.cx, loops: S.loops, fractal: S.fractal, illusion: S.illusion };
    q('#fBase').value = !isNew && F.base ? F.base : user ? (BUILTIN.some(f => f.id === S.fam) ? S.fam : 'sanduhr') : (q('#fBase').options[0] || {}).value;
    (!isNew && F.mix ? F.mix : []).forEach(mid => { const c = mixBox.querySelector('input[value="' + mid + '"]'); if (c) c.checked = true; });
    q('#fInk').value = T.PALETTES[P.ink] ? P.ink : 'tusche';
    q('#fFmt').value = FORMAT_NAME[P.format] ? P.format : 'karte';
    q('#fCx').value = +P.cx || 4; cxOut();
    q('#fLoops').checked = !!P.loops; q('#fFractal').checked = !!P.fractal; q('#fIllusion').checked = !!P.illusion;
    // Vorlagen dieser Familie
    const tpl = isNew ? [] : (A.ownTemplates ? A.ownTemplates() : []).filter(v => v.fam === id);
    const arch = isNew ? [] : (F.archiv || []);
    q('#fTplHead').textContent = isNew ? 'NEU // NOCH KEINE VORLAGEN' : 'VORLAGEN // ' + arch.length + ' AUS DEM ARCHIV · ' + tpl.length + ' EIGENE';
    arch.forEach(a => {
      const nr = a.replace(/\D/g, ''), im = document.createElement('img');
      im.src = A.archivSrc ? A.archivSrc(nr) : 'archiv/' + a; im.alt = 'Archivseite #' + nr; im.title = 'Archivseite #' + nr + (A.editArchiv ? ' bearbeiten' : '');
      if (A.editArchiv) { im.tabIndex = 0; im.className = 'editable'; const go = () => A.editArchiv(nr); im.addEventListener('click', go); im.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); }); }
      q('#fThumbs').appendChild(im);
    });
    tpl.forEach(v => { const src = A.templateSrc ? A.templateSrc(v) : ''; if (!src) return; const im = document.createElement('img'); im.src = src; im.alt = String(v.title || ''); im.title = String(v.title || ''); q('#fThumbs').appendChild(im); });
    if (!arch.length && !tpl.length) q('.fam-tpl').hidden = isNew;
    // ---------- Eigener Algorithmus (Genom) ----------
    const GLABEL = { raster: 'Raster', motivA: 'Motiv A', motivB: 'Motiv B', wechsel: 'Wechsel', fuellung: 'Füllung', naht: 'Kanten', dichte: 'Dichte', groesse: 'Feldanzahl', unruhe: 'Hand-Unruhe', winkel: 'Winkel', drehung: 'Paradox-Drehung', stoerung: 'Eine bewusste Störung' };
    const recNow = isNew ? null : user ? F.rec : F.override;
    let genom = null, fitInfo = recNow && recNow.fit ? recNow.fit : null;
    const oldDesc = !isNew && F.genom && GN ? GN.describe(F.genom) : null;
    const genesBox = q('#fGenes');
    if (GN) {
      genom = !isNew && F.genom ? Object.assign({}, F.genom) : GN.random(T.rng(Date.now() % 1e9));
      Object.entries(GN.GENES).forEach(([k, d]) => {
        const wrap = document.createElement('div'); wrap.className = 'fam-gene';
        if (d === 'bool') {
          wrap.innerHTML = '<label class="check"><input type="checkbox" data-g="' + k + '"><span class="box"></span><span><b></b></span></label>';
          wrap.querySelector('b').textContent = GLABEL[k];
        } else if (typeof d[0] === 'number') {
          wrap.innerHTML = '<label class="flabel small"><span></span> <span class="readout"></span></label><input type="range" data-g="' + k + '" min="' + d[0] + '" max="' + d[1] + '" step="' + ((d[1] - d[0]) / 50) + '">';
          wrap.querySelector('span').textContent = GLABEL[k];
        } else {
          wrap.innerHTML = '<label class="flabel small"></label><select class="input" data-g="' + k + '"></select>';
          wrap.querySelector('label').textContent = GLABEL[k];
          const L = GN.LABELS[k];
          d.forEach(v => option(wrap.querySelector('select'), v, typeof L[v] === 'string' ? L[v] : L[v].name));
        }
        genesBox.appendChild(wrap);
      });
    }
    const putGenes = () => {
      if (!genom) return;
      genesBox.querySelectorAll('[data-g]').forEach(el => {
        const k = el.dataset.g;
        if (el.type === 'checkbox') el.checked = !!genom[k]; else el.value = genom[k];
        if (el.type === 'range') el.previousElementSibling.querySelector('.readout').textContent = k === 'winkel' ? Math.round(genom[k]) + '°' : (+genom[k]).toFixed(2);
      });
    };
    const takeGenes = () => {
      genesBox.querySelectorAll('[data-g]').forEach(el => { const k = el.dataset.g; genom[k] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? +el.value : el.value; });
      genom = GN.sanitize(genom);
    };
    let prevT = 0;
    const drawPrev = () => {
      clearTimeout(prevT);
      prevT = setTimeout(() => {
        if (!genom) return;
        const fmt = q('#fFmt').value, ar = fmt === 'buch' ? 1400 / 720 : fmt === 'kachel' ? 1 : 1000 / 1400;
        const cx = +q('#fCx').value, ext = cx >= 5;
        try { GN.preview(q('#fPrev'), genom, { aspect: ar, cx, ink: q('#fInk').value, px: 260, seed: 5, loops: ext && q('#fLoops').checked, fractal: ext && q('#fFractal').checked, illusion: ext && q('#fIllusion').checked }); } catch (e) { console.warn(e); }
        q('#fFit').textContent = (GN.nameOf(genom).toUpperCase()) + (fitInfo && fitInfo.sim ? ' // ' + fitInfo.sim + '% NAH AN DEN VORLAGEN' : '');
      }, 60);
    };
    const algoOf = () => (box.querySelector('input[name="fAlgo"]:checked') || {}).value || (user ? 'basis' : 'orig');
    const showAlgo = () => {
      const a = algoOf(), g = a === 'genom' && !!genom;
      q('.fam-basis').hidden = a !== 'basis'; q('.fam-genom').hidden = !g;
      if (g) drawPrev();
    };
    {
      const startAlgo = isNew ? (GN ? 'genom' : 'basis') : F.algo === 'genom' && GN ? 'genom' : F.algo === 'basis' || user ? 'basis' : 'orig';
      box.querySelector('input[name="fAlgo"][value="' + startAlgo + '"]').checked = true;
      if (!GN) box.querySelector('input[name="fAlgo"][value="genom"]').disabled = true;
      box.querySelectorAll('input[name="fAlgo"]').forEach(el => el.addEventListener('change', showAlgo));
      putGenes(); showAlgo();
      genesBox.addEventListener('input', () => { takeGenes(); fitInfo = null; putGenes(); drawPrev(); });
      genesBox.addEventListener('change', () => { takeGenes(); fitInfo = null; putGenes(); drawPrev(); });
      ['#fInk', '#fFmt', '#fCx', '#fLoops', '#fFractal', '#fIllusion'].forEach(sel => q(sel).addEventListener('input', drawPrev));
      ['#fInk', '#fFmt', '#fLoops', '#fFractal', '#fIllusion'].forEach(sel => q(sel).addEventListener('change', drawPrev));
      const rr = T.rng(Date.now() % 1e9);
      q('[data-roll]').addEventListener('click', () => { genom = GN.random(rr); fitInfo = null; putGenes(); drawPrev(); });
      q('[data-vary]').addEventListener('click', () => { genom = GN.sanitize(GN.mutate(genom, rr, 0.6)); fitInfo = null; putGenes(); drawPrev(); });
      q('[data-fit]').addEventListener('click', async (e) => {
        const b = e.currentTarget; b.disabled = true;
        const fvs = tpl.map(v => v.fv).filter(f => f && typeof f === 'object');
        if (!isNew && A.archivVectors) { try { fvs.push(...await A.archivVectors(id)); } catch (err) { console.warn(err); } }
        if (!fvs.length) { b.disabled = false; msg(isNew ? 'Eine neue Familie hat noch keine Vorlagen. Lade eine Seite hoch und wähle diese Familie.' : 'Diese Familie hat noch keine eigenen Vorlagen mit Bildmerkmalen.'); return; }
        b.disabled = true;
        try {
          const res = await GN.fit(fvs, { cx: +q('#fCx').value, hints: [user ? F.base : id], onProgress: (p) => { b.textContent = 'Suche … ' + Math.round(p * 100) + '%'; } });
          if (res) { genom = res.genome; fitInfo = { sim: res.sim, n: fvs.length }; putGenes(); drawPrev(); msg('Neuer Algorithmus aus ' + fvs.length + (fvs.length === 1 ? ' Vorlage' : ' Vorlagen') + ': ' + res.sim + '% Ähnlichkeit der Bildmerkmale.'); }
        } catch (err) { console.warn(err); msg('Anpassen fehlgeschlagen.'); }
        b.disabled = false; b.textContent = 'An Vorlagen anpassen';
      });
    }
    const read = () => {
      const mix = [...mixBox.querySelectorAll('input:checked')].map(c => c.value);
      const base = q('#fBase').value;
      return {
        name: q('#fName').value.trim() || 'Eigene Familie', dna: q('#fDna').value.trim(),
        base, mix: mix.length ? Array.from(new Set([base === 'komposition' ? mix[0] : base, ...mix])).filter(x => x !== 'komposition') : [],
        algo: algoOf() === 'genom' && genom ? 'genom' : algoOf() === 'orig' && !user ? 'orig' : 'basis', genom: genom ? GN.sanitize(genom) : null, fit: fitInfo,
        preset: { ink: q('#fInk').value, format: q('#fFmt').value, cx: +q('#fCx').value, loops: q('#fLoops').checked, fractal: q('#fFractal').checked, illusion: q('#fIllusion').checked }
      };
    };
    const msg = (t) => { q('.fam-msg').textContent = t; };
    box.addEventListener('submit', async (e) => {
      e.preventDefault();
      const r = read(), btn = q('button[type="submit"]'); btn.disabled = true;
      try {
        if (r.algo === 'genom' && (!r.dna || r.dna === oldDesc)) r.dna = GN.describe(r.genom);
        else if (r.algo !== 'genom' && oldDesc && r.dna === oldDesc) r.dna = user ? '' : ORIG.get(id).dna;
        if (user && r.algo === 'genom' && !isNew && F.genom && r.name === GN.nameOf(F.genom)) r.name = GN.nameOf(r.genom);
        if (!user && r.dna === ORIG.get(id).dna) r.dna = '';
        if (!user && r.name === ORIG.get(id).name) r.name = '';
        if (isNew) { const nid = await create(r.algo === 'genom' ? r : Object.assign({}, r, { genom: null })); $('overlay').hidden = true; A.loadFam(nid, A.presetOf(FAMS.find(f => f.id === nid) || {})); }
        else if (user) { await update(id, { name: r.name, dna: r.dna, base: r.base, mix: r.mix, preset: r.preset, algo: r.algo, genom: r.genom, fit: r.fit || null }); $('overlay').hidden = true; }
        else { await update(id, { name: r.name, dna: r.dna, algo: r.algo, genom: r.algo === 'genom' ? r.genom : null, base: r.base, mix: r.mix, preset: r.preset, fit: r.algo === 'genom' ? r.fit || null : null }); $('overlay').hidden = true; }
      } catch (err) { console.warn(err); btn.disabled = false; msg('Speichern fehlgeschlagen: ' + ((err && err.message) || 'unbekannter Fehler') + '.'); }
    });
    q('[data-try]').addEventListener('click', async () => {
      if (isNew) { msg('Erst speichern, dann ansehen.'); return; }
      $('overlay').hidden = true; A.loadFam(id, F.preset ? A.presetOf(F) : null);
    });
    // Zusammenführen, löschen, zurücksetzen
    const danger = q('.fam-danger');
    if (!isNew && F.user) {
      danger.innerHTML = '<div class="fam-merge"><label class="flabel" for="fMerge">In andere Familie zusammenführen</label><div class="fam-merge-row"><select class="input" id="fMerge"></select><button class="btn secondary" type="button" data-merge>Zusammenführen</button></div></div><button class="ghost del" type="button" data-del>Familie löschen</button>';
      FAMS.filter(f => f.id !== id).forEach(f => option(q('#fMerge'), f.id, (f.user ? 'Eigene · ' : '') + f.name));
      q('#fMerge').value = F.base;
      let armM = 0;
      q('[data-merge]').addEventListener('click', async (e) => {
        const b = e.currentTarget, to = q('#fMerge').value, T2 = FAMS.find(f => f.id === to);
        if (!armM) { b.textContent = 'Wirklich? ' + tpl.length + ' Vorlagen wandern'; armM = setTimeout(() => { armM = 0; b.textContent = 'Zusammenführen'; }, 4000); return; }
        clearTimeout(armM); b.disabled = true;
        try { await remove(id, to); $('overlay').hidden = true; flash('„' + F.name + '“ ist jetzt Teil von „' + (T2 ? T2.name : to) + '“.'); }
        catch (err) { console.warn(err); b.disabled = false; msg('Zusammenführen fehlgeschlagen.'); }
      });
      let armD = 0;
      q('[data-del]').addEventListener('click', async (e) => {
        const b = e.currentTarget, baseName = (BUILTIN.find(f => f.id === F.base) || {}).name;
        if (!armD) { b.textContent = 'Wirklich löschen? Vorlagen gehen zu „' + baseName + '“'; b.classList.add('armed'); armD = setTimeout(() => { armD = 0; b.textContent = 'Familie löschen'; b.classList.remove('armed'); }, 4000); return; }
        clearTimeout(armD); b.disabled = true;
        try { await remove(id, F.base); $('overlay').hidden = true; flash('Familie „' + F.name + '“ gelöscht.'); }
        catch (err) { console.warn(err); b.disabled = false; msg('Löschen fehlgeschlagen.'); }
      });
    } else if (!isNew && F.override) {
      danger.innerHTML = '<button class="ghost" type="button" data-reset>Alles auf das Original zurücksetzen</button>';
      q('[data-reset]').addEventListener('click', async () => {
        try { await store.del(F.override); $('overlay').hidden = true; } catch (err) { console.warn(err); msg('Zurücksetzen fehlgeschlagen.'); }
      });
    }
    A.showOverlay(isNew ? 'Neue Musterfamilie' : (F.user ? 'Eigene Familie bearbeiten' : 'Familie bearbeiten') + ' · ' + (isNew ? '' : F.name), box,
      user ? 'Eine eigene Familie zeichnet mit ihrem eigenen Algorithmus (Raster, Motive, Füllung … aus deinen Vorlagen erzeugt) oder mit einem vorhandenen Generator, und lädt ihre Voreinstellungen.' : 'Auch Familien aus deinem Archiv sind ganz bearbeitbar: Name, Beschreibung, Voreinstellungen und der Zeichen-Algorithmus (Original, eigener oder ein anderer Generator). „Zurücksetzen“ stellt das Original wieder her.');
    setTimeout(() => q('#fName').focus(), 30);
  }
  function flash(t) { const m = $('famMsg'); if (m) m.textContent = t; }

  A.families = {
    create, update, remove, builtins: () => BUILTIN.slice(), all: () => FAMS.slice(),
    get: (id) => FAMS.find(f => f.id === id), mode: store.mode, ready: store.ready
  };
  A.editFamily = editFamily;
  const nb = $('newFamBtn'); if (nb) nb.addEventListener('click', () => editFamily(null));
  sync();
})();
