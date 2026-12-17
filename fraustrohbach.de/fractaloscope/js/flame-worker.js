// Fractaloscope — Render-Worker
// Nachrichten:
//   { type:'render', id, recipe, w, h, spp }   Vorschau: rechnet fortlaufend, schickt Bilder
//   { type:'look', look, stops }               nur neu einfärben (ohne neu zu rechnen)
//   { type:'accumulate', id, recipe, w, h, iterations, seed }  Export: nur zählen, am Ende Histogramm zurück
//   { type:'still', id, idx, recipe, w, h, spp }  Videobild: fertig rechnen, einfärben, zurückschicken
//   { type:'stop' }
importScripts('flame-core.js');

let job = null;
let running = false;
let lut = null;
let look = {};
let stillHist = null, stillState = null;

function post(job) {
    const px = FlameCore.tonemap(job.hist, lut, look);
    self.postMessage({ type: 'frame', id: job.id, w: job.hist.w, h: job.hist.h, done: job.done, target: job.target, pixels: px.buffer }, [px.buffer]);
}

function loop() {
    if (!job) { running = false; return; }
    const t0 = performance.now();
    const CHUNK = 20000;
    const budget = job.mode === 'export' ? 120 : 30;
    while (performance.now() - t0 < budget && job.done < job.target) {
        const n = Math.min(CHUNK, job.target - job.done);
        FlameCore.iterate(job.state, job.comp, job.cam, job.hist, n);
        job.done += n;
    }
    const now = performance.now();
    const finished = job.done >= job.target;
    if (job.mode === 'preview') {
        const gap = job.posted === 0 ? 0 : (job.posted < 5 ? 80 : 250);
        if (finished || now - job.lastPost > gap) { post(job); job.lastPost = now; job.posted++; }
    } else if (finished) {
        const h = job.hist;
        self.postMessage({ type: 'hist', id: job.id, count: h.count.buffer, col: h.col.buffer }, [h.count.buffer, h.col.buffer]);
        job = null;
    } else if (now - job.lastPost > 250) {
        self.postMessage({ type: 'progress', id: job.id, done: job.done, target: job.target });
        job.lastPost = now;
    }
    if (finished && job && job.mode === 'preview') { running = false; return; }
    if (job) setTimeout(loop, 0); else running = false;
}

self.onmessage = (e) => {
    const m = e.data;
    if (m.type === 'look') {
        look = m.look || {};
        lut = FlameCore.paletteLut(m.stops);
        if (job && job.mode === 'preview' && job.done > 0) post(job);
        return;
    }
    if (m.type === 'stop') { job = null; return; }
    if (m.type === 'still') {
        // Videobild: Histogramm und Zufallszustand bleiben zwischen den Bildern erhalten
        if (!stillHist || stillHist.w !== m.w || stillHist.h !== m.h) stillHist = FlameCore.createHist(m.w, m.h);
        else { stillHist.count.fill(0); stillHist.col.fill(0); }
        if (!stillState) stillState = FlameCore.newState(m.seed || 1);
        const r = m.recipe;
        FlameCore.iterate(stillState, FlameCore.compile(r), FlameCore.camera(r.view, m.w, m.h), stillHist, Math.round(m.w * m.h * m.spp));
        const px = FlameCore.tonemap(stillHist, FlameCore.paletteLut(r.look.palette), Object.assign({}, r.look, { transparent: false })); // Videos können keinen Alphakanal
        self.postMessage({ type: 'still', id: m.id, idx: m.idx, pixels: px.buffer }, [px.buffer]);
        return;
    }
    if (m.type === 'render' || m.type === 'accumulate') {
        const preview = m.type === 'render';
        let hist = job && job.hist && job.hist.w === m.w && job.hist.h === m.h && job.mode === 'preview' && preview ? job.hist : null;
        if (hist) { hist.count.fill(0); hist.col.fill(0); } else hist = FlameCore.createHist(m.w, m.h);
        job = {
            id: m.id,
            mode: preview ? 'preview' : 'export',
            comp: FlameCore.compile(m.recipe),
            cam: FlameCore.camera(m.recipe.view || {}, m.w, m.h),
            hist,
            state: FlameCore.newState(m.seed || ((Math.random() * 1e9) | 0)),
            done: 0,
            target: preview ? Math.round(m.w * m.h * (m.spp || 30)) : m.iterations,
            lastPost: 0,
            posted: 0,
        };
        if (m.look) { look = m.look; lut = FlameCore.paletteLut(m.look.palette); }
        if (!lut) lut = FlameCore.paletteLut(null);
        if (!running) { running = true; setTimeout(loop, 0); }
    }
};
