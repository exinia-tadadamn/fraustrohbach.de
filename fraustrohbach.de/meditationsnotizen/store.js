/* EXINIA · Tangle-Protokoll — kleiner Speicher: Artefakt-db, sonst Browser, sonst Sitzung */
(function () {
  'use strict';
  window.TangleStore = function (collection, lsKey, onChange) {
    const st = { db: null, ready: false, dbItems: [], localItems: [], sessionItems: [], lsOk: false };
    let readyResolve; st.readyP = new Promise(r => { readyResolve = r; });
    try { localStorage.setItem(lsKey + '-t', '1'); localStorage.removeItem(lsKey + '-t'); st.lsOk = true; } catch (e) { st.lsOk = false; }
    if (st.lsOk) {
      try { const a = JSON.parse(localStorage.getItem(lsKey) || '[]'); if (Array.isArray(a)) st.localItems = a.filter(v => v && typeof v === 'object' && v.id).map(v => Object.assign(v, { where: 'browser' })); } catch (e) { /* ignorieren */ }
    }
    const changed = () => { try { onChange && onChange(); } catch (e) { console.warn(e); } };
    function persist() {
      if (!st.lsOk) return false;
      try { localStorage.setItem(lsKey, JSON.stringify(st.localItems.map(v => { const c = Object.assign({}, v); delete c.where; return c; }))); return true; }
      catch (e) { return false; }
    }
    const api = {
      mode: () => st.db && !st.db.readOnly ? 'artefakt' : st.lsOk ? 'browser' : 'sitzung',
      ready: () => st.readyP,
      isReady: () => st.ready,
      all: () => { const own = new Set(st.localItems.concat(st.sessionItems).map(x => x.id)); return st.dbItems.filter(x => !own.has(x.id)).concat(st.localItems, st.sessionItems); },
      async put(rec) {
        await Promise.race([st.readyP, new Promise(r => setTimeout(r, 8000))]);
        let where = rec.where || api.mode();
        if (where === 'artefakt' && (!st.db || st.db.readOnly)) where = st.lsOk ? 'browser' : 'sitzung';
        const clean = Object.assign({}, rec); delete clean.where;
        const item = Object.assign({}, clean, { where });
        const swap = (arr) => { const i = arr.findIndex(x => x.id === rec.id); if (i >= 0) arr[i] = item; else arr.push(item); };
        if (where === 'artefakt' && st.db) {
          await st.db.doc(collection + '/' + rec.id).set(clean);
          st.dbItems = st.dbItems.slice(); swap(st.dbItems);
        } else if (where === 'browser' || (where === 'artefakt' && st.lsOk)) {
          item.where = 'browser'; swap(st.localItems);
          if (!persist()) { st.localItems = st.localItems.filter(x => x.id !== rec.id); item.where = 'sitzung'; swap(st.sessionItems); }
        } else { item.where = 'sitzung'; swap(st.sessionItems); }
        changed();
        return item;
      },
      async del(rec) {
        if (rec.where === 'artefakt' && st.db && st.db.readOnly) throw new Error('Nur lesen');
        if (rec.where === 'artefakt' && st.db) { await st.db.doc(collection + '/' + rec.id).delete(); st.dbItems = st.dbItems.filter(x => x.id !== rec.id); }
        else if (rec.where === 'browser') { st.localItems = st.localItems.filter(x => x.id !== rec.id); persist(); }
        else st.sessionItems = st.sessionItems.filter(x => x.id !== rec.id);
        changed();
      }
    };
    const C = window.claude;
    const finish = () => { if (!st.ready) { st.ready = true; readyResolve(); changed(); } };
    if (!C || typeof C.use !== 'function') setTimeout(finish, 0);
    else {
      const give = setTimeout(finish, 10000);
      C.use('db').catch(() => null).then(db => {
        st.db = db;
        if (db) {
          const apply = (snap) => {
            const docs = (snap && snap.docs) || [];
            st.dbItems = docs.map(s => { const v = Object.assign({}, typeof s.data === 'function' ? s.data() : s); v.id = s.id || v.id; v.where = 'artefakt'; return v; }).filter(v => v.id);
            changed();
          };
          try {
            const col = db.collection(collection);
            if (typeof col.onSnapshot === 'function') col.onSnapshot(apply, (e) => console.warn(e)); else col.get().then(apply, (e) => console.warn(e));
          } catch (e) { console.warn(e); }
        }
        clearTimeout(give); finish();
      });
    }
    return api;
  };
})();
