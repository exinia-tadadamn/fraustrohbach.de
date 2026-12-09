// ═══════════════════════════════════════════════════════════════
// Fractaloscope — Rechenkern (läuft im Hauptfenster und im Worker)
//
// Ein Fraktal ist ein „Rezept“: mehrere Rahmen (Kopien des Bildes),
// jeder Rahmen hat eine Lage (verschieben, drehen, strecken) und eine
// Kette von Bausteinen (Verformungen). Das Bild entsteht durch das
// „Chaos-Spiel“: ein Punkt springt Millionen Mal zufällig von Rahmen
// zu Rahmen, jeder Treffer wird gezählt und später eingefärbt.
// ═══════════════════════════════════════════════════════════════
(function (root) {
    'use strict';

    // Bausteine (Variationen). Reihenfolge = Index im kompilierten Rezept.
    const VARIATIONS = [
        { id: 'linear', icon: 'ph-square' },
        { id: 'swirl', icon: 'ph-hurricane' },
        { id: 'spherical', icon: 'ph-circle-half' },
        { id: 'sinusoidal', icon: 'ph-wave-sine' },
        { id: 'julia', icon: 'ph-yin-yang' },
        { id: 'heart', icon: 'ph-heart' },
        { id: 'disc', icon: 'ph-disc' },
        { id: 'spiral', icon: 'ph-spiral' },
        { id: 'horseshoe', icon: 'ph-horseshoe' },
        { id: 'polar', icon: 'ph-globe-hemisphere-west' },
        { id: 'bubble', icon: 'ph-drop' },
        { id: 'fisheye', icon: 'ph-eye' },
        { id: 'fold', icon: 'ph-arrows-in-line-horizontal' },
        { id: 'cylinder', icon: 'ph-cylinder' },
    ];
    const VAR_INDEX = {};
    VARIATIONS.forEach((v, i) => { VAR_INDEX[v.id] = i; });

    const PI = Math.PI;

    // Wendet Baustein `k` auf (x, y) an; schreibt nach out[0], out[1].
    // rnd: Zufallszahl 0..1 (für julia).
    function applyVariation(k, x, y, rnd, out) {
        let r2, r, th, s, c;
        switch (k) {
            case 0: out[0] = x; out[1] = y; return;
            case 1: // swirl
                r2 = x * x + y * y; s = Math.sin(r2); c = Math.cos(r2);
                out[0] = x * s - y * c; out[1] = x * c + y * s; return;
            case 2: // spherical
                r2 = x * x + y * y + 1e-9;
                out[0] = x / r2; out[1] = y / r2; return;
            case 3: out[0] = Math.sin(x); out[1] = Math.sin(y); return;
            case 4: // julia
                r = Math.sqrt(Math.sqrt(x * x + y * y));
                th = Math.atan2(y, x) / 2 + (rnd < 0.5 ? 0 : PI);
                out[0] = r * Math.cos(th); out[1] = r * Math.sin(th); return;
            case 5: // heart
                r = Math.sqrt(x * x + y * y); th = Math.atan2(y, x);
                out[0] = r * Math.sin(th * r); out[1] = -r * Math.cos(th * r); return;
            case 6: // disc
                r = Math.sqrt(x * x + y * y) * PI; th = Math.atan2(y, x) / PI;
                out[0] = th * Math.sin(r); out[1] = th * Math.cos(r); return;
            case 7: // spiral
                r = Math.sqrt(x * x + y * y) + 1e-9; th = Math.atan2(y, x);
                out[0] = (Math.cos(th) + Math.sin(r)) / r;
                out[1] = (Math.sin(th) - Math.cos(r)) / r; return;
            case 8: // horseshoe
                r = Math.sqrt(x * x + y * y) + 1e-9;
                out[0] = (x - y) * (x + y) / r; out[1] = 2 * x * y / r; return;
            case 9: // polar
                out[0] = Math.atan2(y, x) / PI; out[1] = Math.sqrt(x * x + y * y) - 1; return;
            case 10: // bubble
                r2 = x * x + y * y; s = 4 / (r2 + 4);
                out[0] = x * s; out[1] = y * s; return;
            case 11: // fisheye
                r = Math.sqrt(x * x + y * y); s = 2 / (r + 1);
                out[0] = s * y; out[1] = s * x; return;
            case 12: // fold (Kaleidoskop-Faltung)
                out[0] = Math.abs(x); out[1] = Math.abs(y); return;
            case 13: // cylinder
                out[0] = Math.sin(x); out[1] = y; return;
        }
        out[0] = x; out[1] = y;
    }

    // ─── Zufall (xorshift128, schnell und reproduzierbar) ───
    function makeRng(seed) {
        let a = (seed >>> 0) || 123456789, b = 362436069, c = 521288629, d = 88675123;
        return function () {
            const t = a ^ (a << 11);
            a = b; b = c; c = d;
            d = (d ^ (d >>> 19)) ^ (t ^ (t >>> 8));
            return (d >>> 0) / 4294967296;
        };
    }

    // ─── Rezept → schnelle Form ───
    function compile(recipe) {
        const frames = (recipe.frames || []).filter(f => (f.weight || 0) > 0);
        const out = [];
        let total = 0;
        for (const f of frames) {
            const vars = [];
            for (const [id, w] of Object.entries(f.vars || {})) {
                if (w && VAR_INDEX[id] !== undefined) vars.push(VAR_INDEX[id], +w);
            }
            if (!vars.length) vars.push(0, 1);
            out.push({
                a: +f.a, b: +f.b, c: +f.c, d: +f.d, e: +f.e, f: +f.f,
                color: Math.min(1, Math.max(0, +f.color || 0)),
                vars: new Float64Array(vars),
            });
            total += +f.weight;
        }
        // Verteilungstabelle: zufälliger Index → Rahmen, proportional zum Gewicht
        const N = 1024;
        const table = new Uint16Array(N);
        if (out.length) {
            let acc = 0, j = 0;
            for (let i = 0; i < out.length; i++) {
                acc += frames[i].weight / total;
                const end = i === out.length - 1 ? N : Math.round(acc * N);
                for (; j < end; j++) table[j] = i;
            }
        }
        const sym = recipe.symmetry || {};
        const makeSym = (sy) => {
            const n = Math.max(1, Math.min(24, Math.round(sy.rotate || 1)));
            const co = new Float64Array(n), si = new Float64Array(n);
            for (let k = 0; k < n; k++) { co[k] = Math.cos(2 * PI * k / n); si[k] = Math.sin(2 * PI * k / n); }
            return { rot: n, cos: co, sin: si, mirror: !!sy.mirror };
        };
        const symA = makeSym(sym);
        const rot = symA.rot, symCos = symA.cos, symSin = symA.sin;
        // Überblendung zwischen zwei Symmetrien (für Videos): symmetry.to + symmetry.mix (0..1)
        const symB = sym.to && typeof sym.to === 'object' ? makeSym(sym.to) : null;
        const symMix = symB ? Math.min(1, Math.max(0, +sym.mix || 0)) : 0;
        return {
            frames: out, table, rot, symCos, symSin, mirror: symA.mirror, symA, symB, symMix,
            colorSpeed: recipe.colorSpeed == null ? 0.5 : +recipe.colorSpeed,
        };
    }

    // Kamera: Bildmitte (cx, cy), zoom; die kürzere Bildseite zeigt 4/zoom Welteinheiten.
    function camera(view, w, h) {
        // rot: Drehung des ganzen Bildes in Grad (gegen den Uhrzeigersinn)
        const a = (+view.rot || 0) * Math.PI / 180;
        return { cx: +view.cx || 0, cy: +view.cy || 0, scale: Math.min(w, h) * (+view.zoom || 1) / 4, w, h, cos: Math.cos(a), sin: Math.sin(a) };
    }

    function createHist(w, h) {
        return { w, h, count: new Float32Array(w * h), col: new Float32Array(w * h) };
    }

    function newState(seed) {
        const rng = makeRng(seed);
        return { rng, x: rng() * 2 - 1, y: rng() * 2 - 1, c: rng(), warm: 20, tmp: new Float64Array(2) };
    }

    // Führt n Sprünge aus und zählt die Treffer in hist.
    function iterate(state, comp, cam, hist, n) {
        const frames = comp.frames;
        if (!frames.length) return;
        const table = comp.table, rng = state.rng, tmp = state.tmp;
        const cs = comp.colorSpeed, symA = comp.symA, symB = comp.symB, symMix = comp.symMix;
        const w = hist.w, h = hist.h, count = hist.count, col = hist.col;
        const cx = cam.cx, cy = cam.cy, sc = cam.scale, hw = w / 2, hh = h / 2;
        const rc = cam.cos == null ? 1 : cam.cos, rs = cam.sin || 0;
        let x = state.x, y = state.y, c = state.c, warm = state.warm;
        for (let i = 0; i < n; i++) {
            const fr = frames[table[(rng() * 1024) | 0]];
            const ax = fr.a * x + fr.b * y + fr.e;
            const ay = fr.c * x + fr.d * y + fr.f;
            const vars = fr.vars;
            let nx = 0, ny = 0;
            for (let k = 0; k < vars.length; k += 2) {
                applyVariation(vars[k], ax, ay, rng(), tmp);
                nx += vars[k + 1] * tmp[0];
                ny += vars[k + 1] * tmp[1];
            }
            x = nx; y = ny;
            // Symmetrie wirkt im Spiel selbst: das Gebilde wird drehsymmetrisch und rechnet damit weiter.
            // Beim Überblenden wird bei jedem Sprung zufällig die alte oder neue Symmetrie benutzt;
            // der Anteil der neuen wächst mit symMix, so geht die eine Form fließend in die andere über.
            const g = symMix > 0 && rng() < symMix ? symB : symA;
            if (g.rot > 1) {
                const k = (rng() * g.rot) | 0;
                if (k) {
                    const s = g.sin[k], co = g.cos[k];
                    const tx = x * co - y * s;
                    y = x * s + y * co; x = tx;
                }
            }
            if (g.mirror && rng() < 0.5) x = -x;
            c = c * (1 - cs) + fr.color * cs;
            if (!(x === x && y === y) || x > 1e8 || x < -1e8 || y > 1e8 || y < -1e8) {
                x = rng() * 2 - 1; y = rng() * 2 - 1; warm = 20; continue;
            }
            if (warm > 0) { warm--; continue; }
            const dx = x - cx, dy = y - cy;
            const sx = (hw + (dx * rc - dy * rs) * sc) | 0;
            const sy = (hh - (dx * rs + dy * rc) * sc) | 0;
            if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
                const idx = sy * w + sx;
                count[idx] += 1;
                col[idx] += c;
            }
        }
        state.x = x; state.y = y; state.c = c; state.warm = warm;
    }

    // ─── Farben ───
    function hexToRgb(hex) {
        const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
        const n = m ? parseInt(m[1], 16) : 0;
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    // stops: [[pos 0..1, '#rrggbb'], ...] → Uint8Array(256*3)
    function paletteLut(stops) {
        const s = (stops && stops.length ? stops : [[0, '#000000'], [1, '#ffffff']])
            .map(([p, c]) => [Math.min(1, Math.max(0, +p)), hexToRgb(c)])
            .sort((a, b) => a[0] - b[0]);
        const lut = new Uint8Array(256 * 3);
        for (let i = 0; i < 256; i++) {
            const t = i / 255;
            let j = 0;
            while (j < s.length - 1 && s[j + 1][0] < t) j++;
            const A = s[j], B = s[Math.min(j + 1, s.length - 1)];
            let u = 0;
            if (t <= A[0]) u = 0; else if (t >= B[0]) u = 1; else u = (t - A[0]) / (B[0] - A[0] || 1);
            for (let k = 0; k < 3; k++) lut[i * 3 + k] = Math.round(A[1][k] + (B[1][k] - A[1][k]) * u);
        }
        return lut;
    }

    // Histogramm → RGBA-Pixel. look: { brightness, contrast, bg, transparent, offset }
    function tonemap(hist, lut, look, out) {
        const w = hist.w, h = hist.h, count = hist.count, col = hist.col, n = w * h;
        const px = out || new Uint8ClampedArray(n * 4);
        // Bezugsdichte: hohes Perzentil der getroffenen Pixel (stabil gegen Ausreißer)
        const sample = [];
        const step = Math.max(1, Math.floor(n / 60000));
        for (let i = (step >> 1); i < n; i += step) if (count[i] > 0) sample.push(count[i]);
        sample.sort((a, b) => a - b);
        const ref = sample.length ? sample[Math.min(sample.length - 1, Math.floor(sample.length * 0.995))] : 1;
        const bright = look.brightness == null ? 1 : +look.brightness;
        const gamma = 1 / Math.max(0.2, look.contrast == null ? 2.2 : +look.contrast);
        const offset = +look.offset || 0;
        const bg = hexToRgb(look.bg || '#000000');
        const transparent = !!look.transparent;
        const k = 4;
        const norm = 1 / Math.log1p(k);
        const refInv = 1 / Math.max(1, ref);
        for (let i = 0, o = 0; i < n; i++, o += 4) {
            const cnt = count[i];
            if (cnt <= 0) {
                if (transparent) { px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0; }
                else { px[o] = bg[0]; px[o + 1] = bg[1]; px[o + 2] = bg[2]; px[o + 3] = 255; }
                continue;
            }
            let a = Math.log1p(cnt * refInv * k) * norm * bright;
            a = a >= 1 ? 1 : Math.pow(a, gamma);
            let t = col[i] / cnt + offset;
            t -= Math.floor(t);
            const li = ((t * 255) | 0) * 3;
            if (transparent) {
                px[o] = lut[li]; px[o + 1] = lut[li + 1]; px[o + 2] = lut[li + 2]; px[o + 3] = a * 255;
            } else {
                px[o] = bg[0] + (lut[li] - bg[0]) * a;
                px[o + 1] = bg[1] + (lut[li + 1] - bg[1]) * a;
                px[o + 2] = bg[2] + (lut[li + 2] - bg[2]) * a;
                px[o + 3] = 255;
            }
        }
        return px;
    }

    // Schnelltest, ob ein Rezept etwas Sichtbares ergibt (für „Überrasch mich“).
    function coverage(recipe, size) {
        size = size || 64;
        const comp = compile(recipe);
        const cam = camera(recipe.view || {}, size, size);
        const hist = createHist(size, size);
        iterate(newState(7), comp, cam, hist, 40000);
        let hit = 0, max = 0;
        for (let i = 0; i < size * size; i++) { if (hist.count[i] > 0) hit++; if (hist.count[i] > max) max = hist.count[i]; }
        return { filled: hit / (size * size), peak: max / 40000 };
    }

    // Punktwolke als Stichprobe (für Einpassen und Zentrieren)
    function samplePoints(recipe) {
        const comp = compile(recipe);
        if (!comp.frames.length) return null;
        const xs = [], ys = [];
        const st = newState(11), rng = st.rng, tmp = st.tmp;
        let x = st.x, y = st.y;
        for (let i = 0; i < 30000; i++) {
            const fr = comp.frames[comp.table[(rng() * 1024) | 0]];
            const ax = fr.a * x + fr.b * y + fr.e, ay = fr.c * x + fr.d * y + fr.f;
            let nx = 0, ny = 0;
            for (let k = 0; k < fr.vars.length; k += 2) {
                applyVariation(fr.vars[k], ax, ay, rng(), tmp);
                nx += fr.vars[k + 1] * tmp[0]; ny += fr.vars[k + 1] * tmp[1];
            }
            x = nx; y = ny;
            if (comp.rot > 1) {
                const k = (rng() * comp.rot) | 0;
                const t = x * comp.symCos[k] - y * comp.symSin[k];
                y = x * comp.symSin[k] + y * comp.symCos[k]; x = t;
            }
            if (comp.mirror && rng() < 0.5) x = -x;
            if (!(isFinite(x) && isFinite(y)) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) { x = rng(); y = rng(); continue; }
            if (i < 50) continue;
            const px = x, py = y;
            xs.push(px); ys.push(py);
        }
        if (xs.length < 100) return null;
        return { xs, ys };
    }
    const quant = (arr, p) => arr[Math.floor((arr.length - 1) * p)];
    function boxOf(pts) {
        const xs = pts.xs.slice().sort((a, b) => a - b), ys = pts.ys.slice().sort((a, b) => a - b);
        return { x0: quant(xs, 0.005), x1: quant(xs, 0.995), y0: quant(ys, 0.005), y1: quant(ys, 0.995) };
    }

    // Grenzen der Punktwolke (für „Ansicht einpassen“)
    function bounds(recipe) {
        const pts = samplePoints(recipe);
        return pts ? boxOf(pts) : null;
    }

    // Optische Mitte: Schwerpunkt der Helligkeit, wie man sie sieht. Die Dichte wird dafür
    // logarithmisch gewichtet (wie beim Tonemapping), so ziehen dichte Kerne nicht alles an sich
    // und zarte Ausläufer zählen mit. Ergebnis { cx, cy, box } oder null.
    function visualCenter(recipe) {
        const pts = samplePoints(recipe);
        if (!pts) return null;
        const b = boxOf(pts), N = 96;
        const w = Math.max(1e-9, b.x1 - b.x0), h = Math.max(1e-9, b.y1 - b.y0);
        const grid = new Float32Array(N * N);
        for (let i = 0; i < pts.xs.length; i++) {
            const gx = Math.floor((pts.xs[i] - b.x0) / w * N), gy = Math.floor((pts.ys[i] - b.y0) / h * N);
            if (gx >= 0 && gx < N && gy >= 0 && gy < N) grid[gy * N + gx]++;
        }
        let sw = 0, sx = 0, sy = 0;
        for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
            const c = grid[gy * N + gx];
            if (!c) continue;
            const wt = Math.log1p(c);
            sw += wt; sx += wt * (b.x0 + (gx + 0.5) / N * w); sy += wt * (b.y0 + (gy + 0.5) / N * h);
        }
        if (!sw) return null;
        // Hälfte optischer Schwerpunkt, Hälfte Mitte der Umrisse: wirkt ruhig und ausgewogen
        return { cx: 0.5 * sx / sw + 0.25 * (b.x0 + b.x1), cy: 0.5 * sy / sw + 0.25 * (b.y0 + b.y1), box: b };
    }

    // Anteil der Punktwolke, der in der Ansicht liegt (aspect = Breite/Höhe)
    function shareInView(recipe, view, aspect) {
        const pts = samplePoints(recipe);
        if (!pts) return 0;
        const half = 2 / (+view.zoom || 1);
        const hw = aspect >= 1 ? half * aspect : half, hh = aspect >= 1 ? half : half / aspect;
        const a = (+view.rot || 0) * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
        let n = 0;
        for (let i = 0; i < pts.xs.length; i++) {
            const dx = pts.xs[i] - view.cx, dy = pts.ys[i] - view.cy;
            if (Math.abs(dx * co - dy * si) <= hw && Math.abs(dx * si + dy * co) <= hh) n++;
        }
        return n / pts.xs.length;
    }

    // Ansicht so wählen, dass das ganze Gebilde ins Bild passt (aspect = Breite/Höhe)
    function fitView(recipe, aspect) {
        // Gedrehte Ansicht: Grenzen in Bildschirm-Richtung messen, Mitte zurückdrehen
        const rot = +(recipe.view && recipe.view.rot) || 0, a = rot * Math.PI / 180, co = Math.cos(a), si = Math.sin(a);
        const pts = samplePoints(recipe);
        if (!pts) return { cx: 0, cy: 0, zoom: 1, rot };
        if (rot) for (let i = 0; i < pts.xs.length; i++) {
            const x = pts.xs[i], y = pts.ys[i];
            pts.xs[i] = x * co - y * si; pts.ys[i] = x * si + y * co;
        }
        const b = boxOf(pts);
        aspect = aspect || 1;
        const wW = Math.max(1e-6, b.x1 - b.x0), wH = Math.max(1e-6, b.y1 - b.y0);
        // kürzere Bildseite zeigt 4/zoom Einheiten
        const shortIsW = aspect < 1;
        const needShort = Math.max(shortIsW ? wW : wW / aspect, shortIsW ? wH * aspect : wH);
        const zoom = 4 / (needShort * 1.12);
        const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2;
        return { cx: mx * co + my * si, cy: -mx * si + my * co, zoom: Math.max(0.01, Math.min(1e5, zoom)), rot };
    }

    root.FlameCore = {
        fitView, visualCenter, shareInView,
        VARIATIONS, VAR_INDEX, applyVariation, makeRng, compile, camera, createHist,
        newState, iterate, paletteLut, tonemap, hexToRgb, coverage, bounds,
    };
})(typeof self !== 'undefined' ? self : this);
