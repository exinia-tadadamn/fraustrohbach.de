/* EXINIA · Tangle-Protokoll — Galerie gespeicherter Muster */
(function () {
  'use strict';
  const A = window.TangleApp, T = window.TG;
  if (!A) return;
  const $ = (id) => document.getElementById(id);
  const LS_KEY = 'exinia-tangle-galerie-v1';
  // Alles, was ein Muster eindeutig macht (Ansichtsoptionen wie Schritte/Tempo bleiben draußen)
  const KEYS = { fam: 's', format: 's', ink: 's', cx: 'n', loops: 'b', fractal: 'b', illusion: 'b', calli: 'b', calliText: 's', calliStyle: 's', calliPos: 's', pen: 'n', wobble: 'n', texture: 'b', outline: 'b', seed: 'n' };
  const FORMAT_NAME = { karte: 'Karte', kachel: 'Kachel', buch: 'Doppelseite' };

  function pickState(src) {
    const o = {};
    for (const [k, t] of Object.entries(KEYS)) {
      const v = src[k];
      if (t === 'n') { const n = +v; if (isFinite(n)) o[k] = n; }
      else if (t === 'b') o[k] = !!v;
      else if (typeof v === 'string') o[k] = v.slice(0, 40);
    }
    return o;
  }
  const keyOf = (st) => JSON.stringify(Object.keys(KEYS).map(k => st[k]));

  // ---------- Speicher ----------
  const store = { db: null, assets: null, ready: false, dbItems: [], localItems: [], sessionItems: [], lsOk: false };
  let readyResolve; const ready = new Promise(r => { readyResolve = r; });
  try { localStorage.setItem(LS_KEY + '-t', '1'); localStorage.removeItem(LS_KEY + '-t'); store.lsOk = true; } catch (e) { store.lsOk = false; }
  if (store.lsOk) {
    try { const a = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); if (Array.isArray(a)) store.localItems = a.filter(v => v && typeof v === 'object' && v.state).map(v => Object.assign(v, { where: 'browser' })); } catch (e) { /* ignorieren */ }
  }
  function persistLocal() {
    if (!store.lsOk) return false;
    try { localStorage.setItem(LS_KEY, JSON.stringify(store.localItems.map(v => { const c = Object.assign({}, v); delete c.where; return c; }))); return true; }
    catch (e) { return false; }
  }
  const mode = () => store.db && store.assets ? 'artefakt' : store.lsOk ? 'browser' : 'sitzung';
  function updateStoreOut() {
    const m = mode();
    $('galStore').textContent = !store.ready ? 'SPEICHER // VERBINDE …' : m === 'artefakt' ? 'SPEICHER // WEBSITE · ALLE GERÄTE' : m === 'browser' ? 'SPEICHER // NUR DIESER BROWSER' : 'SPEICHER // NUR DIESE SITZUNG';
  }
  const allItems = () => store.dbItems.concat(store.localItems, store.sessionItems)
    .filter(v => v && v.state && typeof v.state === 'object')
    .sort((a, b) => (b.created || 0) - (a.created || 0));

  function connect() {
    const C = window.claude;
    if (!C || typeof C.use !== 'function') { store.ready = true; readyResolve(); updateStoreOut(); render(); return; }
    const give = setTimeout(() => { if (!store.ready) { store.ready = true; readyResolve(); updateStoreOut(); } }, 10000);
    Promise.all([C.use('db').catch(() => null), C.use('assets').catch(() => null)]).then(([db, assets]) => {
      store.db = db; store.assets = assets;
      if (db) {
        let first = true;
        const t = setTimeout(() => { if (first) $('galMsg').textContent = 'Die gespeicherte Galerie antwortet nicht. Neues Speichern geht trotzdem.'; }, 10000);
        const apply = (snap) => {
          first = false; clearTimeout(t);
          const docs = (snap && snap.docs) || [];
          store.dbItems = docs.map(s => { const v = Object.assign({}, typeof s.data === 'function' ? s.data() : s); v.id = s.id || v.id; v.where = 'artefakt'; return v; }).filter(v => v.id);
          render();
        };
        const fail = (err) => { clearTimeout(t); console.warn(err); $('galMsg').textContent = 'Die Galerie konnte nicht geladen werden.'; };
        try {
          const col = db.collection('galerie');
          if (typeof col.onSnapshot === 'function') col.onSnapshot(apply, fail); else col.get().then(apply, fail);
        } catch (e) { console.warn(e); }
      }
      clearTimeout(give); store.ready = true; readyResolve(); updateStoreOut(); render();
    });
  }
  function docOf(v) { return store.db.doc('galerie/' + v.id); }
  function writeItem(v) {
    const c = Object.assign({}, v); delete c.where;
    if (v.where === 'artefakt') return docOf(v).set(c);
    if (v.where === 'browser') { persistLocal(); return Promise.resolve(); }
    return Promise.resolve();
  }

  // ---------- Speichern ----------
  const toBlob = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  let saving = false;
  async function saveCurrent() {
    if (saving) return;
    const gen = A.current(); if (!gen) return;
    const st = pickState(A.getState());
    const dupe = allItems().find(v => keyOf(pickState(v.state)) === keyOf(st));
    const btn = $('saveBtn');
    if (dupe) { flash('Schon in der Galerie: „' + dupe.title + '“', true); return; }
    saving = true; btn.disabled = true; btn.querySelector('span').textContent = 'Speichere …';
    try {
      await Promise.race([ready, new Promise(r => setTimeout(r, 8000))]);
      const famN = allItems().filter(v => v.state.fam === st.fam).length + 1;
      const rec = {
        id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), created: Date.now(),
        title: gen.F.name + ' ' + String(famN).padStart(2, '0'), state: st,
        steps: gen.steps.length,
        extras: ['loops', 'fractal', 'illusion'].filter(k => st[k] && A.extrasAllowed(k))
      };
      const m = mode();
      if (m === 'artefakt') {
        const blob = await toBlob(A.fullImage(0.42), 0.86);
        const a = await store.assets.upload(blob);
        rec.assetId = a.id;
        await store.db.doc('galerie/' + rec.id).set(rec);
        if (!store.dbItems.some(v => v.id === rec.id)) store.dbItems = store.dbItems.concat([Object.assign({ where: 'artefakt' }, rec)]);
      } else {
        rec.src = A.fullImage(0.3).toDataURL('image/jpeg', 0.78);
        if (m === 'browser') {
          store.localItems.push(Object.assign({ where: 'browser' }, rec));
          if (!persistLocal()) { store.localItems.pop(); store.sessionItems.push(Object.assign({ where: 'sitzung' }, rec)); $('galMsg').textContent = 'Browserspeicher voll: dieses Muster bleibt nur bis zum Neuladen.'; }
        } else store.sessionItems.push(Object.assign({ where: 'sitzung' }, rec));
      }
      render();
      flash('In der Galerie: „' + rec.title + '“');
    } catch (err) {
      console.warn(err); flash('Speichern fehlgeschlagen: ' + ((err && err.message) || 'unbekannter Fehler'), true);
    } finally {
      saving = false; btn.disabled = false; btn.querySelector('span').textContent = 'In Galerie speichern';
    }
  }
  let flashT;
  function flash(text, warn) {
    const ro = $('roTR');
    clearTimeout(flashT);
    ro.hidden = false; ro.classList.remove('fade');
    ro.textContent = (warn ? 'GALERIE // ' : 'GESPEICHERT // ') + text.toUpperCase();
    flashT = setTimeout(() => ro.classList.add('fade'), 3800);
    $('galMsg').textContent = text + '.';
    const b = $('saveBtn'); b.classList.toggle('saved', !warn);
    setTimeout(() => b.classList.remove('saved'), 1600);
  }
  async function remove(v) {
    if (v.where === 'artefakt') {
      await docOf(v).delete();
      store.dbItems = store.dbItems.filter(x => x.id !== v.id);
      if (v.assetId && store.assets) { try { await store.assets.delete(v.assetId); } catch (e) { /* Bild bleibt liegen */ } }
    } else if (v.where === 'browser') { store.localItems = store.localItems.filter(x => x.id !== v.id); persistLocal(); }
    else store.sessionItems = store.sessionItems.filter(x => x.id !== v.id);
    render();
  }
  function open(v) {
    const st = pickState(v.state);
    A.loadFam(st.fam, st);
  }

  // ---------- Darstellung ----------
  function srcOf(v) {
    if (v.assetId && /^[\w.-]+$/.test(v.assetId)) return window.exBlob(v.assetId);
    if (typeof v.src === 'string' && v.src.startsWith('data:image/')) return v.src;
    return '';
  }
  function meta(v) {
    const st = v.state, F = A.FAMS.find(f => f.id === st.fam), pal = T.PALETTES[st.ink];
    const bits = [F ? F.name : '?', 'Stufe ' + (+st.cx || 0), pal ? pal.name.split(' ')[0] : '', FORMAT_NAME[st.format] || ''];
    const ex = (v.extras || []).map(k => ({ loops: 'Schleifen', fractal: 'Fraktal', illusion: 'Täuschung' })[k]).filter(Boolean);
    if (ex.length) bits.push(ex.join(' + '));
    if (st.calli) bits.push('Schrift');
    if (st.outline) bits.push('Vorlage');
    return bits.filter(Boolean).join(' · ');
  }
  function dateOf(ms) {
    if (!ms) return '';
    const d = new Date(ms);
    return String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + d.getFullYear();
  }
  function render() {
    const items = allItems(), g = $('galGrid');
    // Filter
    const sel = $('galFilter'), cur = sel.value;
    const fams = [...new Set(items.map(v => v.state.fam))];
    sel.innerHTML = '<option value="">Alle Musterfamilien</option>';
    A.FAMS.filter(f => fams.includes(f.id)).forEach(f => { const o = document.createElement('option'); o.value = f.id; o.textContent = f.name + ' (' + items.filter(v => v.state.fam === f.id).length + ')'; sel.appendChild(o); });
    sel.value = fams.includes(cur) ? cur : '';
    const shown = sel.value ? items.filter(v => v.state.fam === sel.value) : items;
    $('galTools').hidden = items.length < 4;
    $('galEmpty').hidden = items.length > 0;
    $('galCount').textContent = shown.length + ' / ' + items.length + ' MUSTER';
    // Karten: vorhandene behalten, damit ein Titelfeld beim Tippen nicht neu gebaut wird
    const keep = new Map([...g.children].map(el => [el.dataset.id, el]));
    const want = new Set(shown.map(v => v.id));
    keep.forEach((el, id) => { if (!want.has(id)) el.remove(); });
    shown.forEach((v, i) => {
      let el = keep.get(v.id);
      if (!el) el = card(v);
      else {
        const t = el.querySelector('.gal-title');
        if (document.activeElement !== t) t.value = String(v.title || '');
        el.querySelector('.gal-meta').textContent = meta(v);
      }
      el.querySelector('.tl').textContent = 'GAL // ' + String(items.length - items.indexOf(v)).padStart(3, '0');
      if (g.children[i] !== el) g.insertBefore(el, g.children[i] || null);
    });
  }
  function card(v) {
    const el = document.createElement('article'); el.className = 'gal'; el.dataset.id = v.id;
    el.innerHTML =
      '<button type="button" class="gal-open"><span class="gal-thumb"><img loading="lazy" alt=""></span><span class="readout-ov tl"></span><span class="readout-ov br"></span></button>' +
      '<input class="gal-title" maxlength="40" aria-label="Name des Musters">' +
      '<p class="gal-meta"></p>' +
      '<div class="gal-acts"><button type="button" class="ghost" data-a="open">Laden</button><button type="button" class="ghost" data-a="link">Sequenz kopieren</button><button type="button" class="ghost del" data-a="del">Entfernen</button></div>';
    const q = (s) => el.querySelector(s);
    const src = srcOf(v); if (src) q('img').src = src;
    q('img').alt = String(v.title || '');
    q('.br').textContent = 'SEQ ' + String(v.state.seed).padStart(6, '0') + (dateOf(v.created) ? ' · ' + dateOf(v.created) : '');
    const t = q('.gal-title'); t.value = String(v.title || '');
    q('.gal-meta').textContent = meta(v);
    q('.gal-open').addEventListener('click', () => open(v));
    q('[data-a="open"]').addEventListener('click', () => open(v));
    // Umbenennen: beim Verlassen des Feldes oder mit Enter
    const commit = async () => {
      const nv = t.value.trim().slice(0, 40);
      if (!nv) { t.value = v.title; return; }
      if (nv === v.title) return;
      v.title = nv;
      try { await writeItem(v); } catch (e) { console.warn(e); $('galMsg').textContent = 'Umbenennen fehlgeschlagen.'; }
    };
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); t.blur(); } if (e.key === 'Escape') { t.value = v.title; t.blur(); } });
    t.addEventListener('blur', commit);
    // Einstellungen als Text kopieren (zum Weitergeben oder Notieren)
    q('[data-a="link"]').addEventListener('click', async () => {
      const st = v.state, F = A.FAMS.find(f => f.id === st.fam);
      const txt = 'EXINIA Tangle · ' + (F ? F.name : st.fam) + ' · SEQ ' + st.seed + ' · Stufe ' + st.cx + ' · ' + meta(v);
      const b = q('[data-a="link"]');
      try { await navigator.clipboard.writeText(txt); b.textContent = 'Kopiert'; }
      catch (e) { b.textContent = 'SEQ ' + st.seed; }
      setTimeout(() => { b.textContent = 'Sequenz kopieren'; }, 1800);
    });
    const del = q('[data-a="del"]'); let armed = 0;
    if (v.where === 'artefakt' && (!store.db || store.db.readOnly)) { del.hidden = true; t.readOnly = true; }
    del.addEventListener('click', async () => {
      if (!armed) { del.textContent = 'Wirklich entfernen?'; del.classList.add('armed'); armed = setTimeout(() => { armed = 0; del.textContent = 'Entfernen'; del.classList.remove('armed'); }, 3500); return; }
      clearTimeout(armed); del.disabled = true; del.textContent = 'Entferne …';
      try { await remove(v); } catch (e) { console.warn(e); del.disabled = false; del.textContent = 'Fehlgeschlagen'; }
    });
    return el;
  }

  $('saveBtn').addEventListener('click', saveCurrent);
  $('galFilter').addEventListener('change', render);
  A.saveToGallery = saveCurrent;
  updateStoreOut(); render(); connect();
})();
