// Fractaloscope — Animation: zwischen „Momenten“ überblenden
// Kombinierbar: Verwandlung (Rahmen/Bausteine), Zoom-Reise (Ansicht), Farbfluss (Verlauf wandert).
(function (root) {
    'use strict';
    const C = root.FlameCore;
    const lerp = (a, b, s) => a + (b - a) * s;
    const TAU = Math.PI * 2;

    // Spalte (x, y) als Länge + Winkel überblenden: Drehungen bleiben Drehungen
    function lerpColumn(x0, y0, x1, y1, s) {
        const l0 = Math.hypot(x0, y0), l1 = Math.hypot(x1, y1);
        if (l0 < 1e-9 || l1 < 1e-9) return [lerp(x0, x1, s), lerp(y0, y1, s)];
        const a0 = Math.atan2(y0, x0);
        let da = Math.atan2(y1, x1) - a0;
        da -= TAU * Math.round(da / TAU);
        const l = Math.exp(lerp(Math.log(l0), Math.log(l1), s)), a = a0 + da * s;
        return [l * Math.cos(a), l * Math.sin(a)];
    }

    function lerpFrame(f0, f1, s) {
        const [a, c] = lerpColumn(f0.a, f0.c, f1.a, f1.c, s);
        const [b, d] = lerpColumn(f0.b, f0.d, f1.b, f1.d, s);
        const vars = {};
        for (const k of new Set([...Object.keys(f0.vars), ...Object.keys(f1.vars)])) {
            const v = lerp(f0.vars[k] || 0, f1.vars[k] || 0, s);
            if (Math.abs(v) > 1e-4) vars[k] = v;
        }
        if (!Object.keys(vars).length) vars.linear = 1e-4;
        return { a, b, c, d, e: lerp(f0.e, f1.e, s), f: lerp(f0.f, f1.f, s), weight: lerp(f0.weight, f1.weight, s), color: lerp(f0.color, f1.color, s), vars };
    }

    const hex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('');
    function lerpHex(h0, h1, s) {
        const a = C.hexToRgb(h0), b = C.hexToRgb(h1);
        return hex(lerp(a[0], b[0], s), lerp(a[1], b[1], s), lerp(a[2], b[2], s));
    }
    function lerpPalette(p0, p1, s) {
        if (JSON.stringify(p0) === JSON.stringify(p1)) return p0.map((x) => x.slice());
        const L0 = C.paletteLut(p0), L1 = C.paletteLut(p1), out = [];
        for (let i = 0; i <= 16; i++) {
            const j = Math.round(i / 16 * 255) * 3;
            out.push([i / 16, hex(lerp(L0[j], L1[j], s), lerp(L0[j + 1], L1[j + 1], s), lerp(L0[j + 2], L1[j + 2], s))]);
        }
        return out;
    }

    // Zoom-Reise: Zoom logarithmisch, Mitte so, dass die Fahrt gleichmäßig wirkt
    function lerpView(v0, v1, s) {
        const z = Math.exp(lerp(Math.log(v0.zoom), Math.log(v1.zoom), s));
        let u = s;
        if (Math.abs(v1.zoom - v0.zoom) > 1e-9 * v0.zoom) u = (1 / z - 1 / v0.zoom) / (1 / v1.zoom - 1 / v0.zoom);
        return { zoom: z, cx: lerp(v0.cx, v1.cx, u), cy: lerp(v0.cy, v1.cy, u) };
    }

    // Symmetrien lassen sich nicht „halb“ einstellen: stattdessen werden beide gemischt,
    // der Anteil der neuen wächst von 0 auf 1 (siehe FlameCore.iterate).
    function blendSymmetry(a, b, s) {
        const same = (a.rotate || 1) === (b.rotate || 1) && !!a.mirror === !!b.mirror;
        if (same || s <= 0) return { rotate: a.rotate, mirror: !!a.mirror };
        if (s >= 1) return { rotate: b.rotate, mirror: !!b.mirror };
        return { rotate: a.rotate, mirror: !!a.mirror, to: { rotate: b.rotate, mirror: !!b.mirror }, mix: s };
    }

    function blend(r0, r1, s) {
        const n = Math.max(r0.frames.length, r1.frames.length);
        const frames = [];
        for (let i = 0; i < n; i++) {
            const f0 = r0.frames[i] || Object.assign({}, r1.frames[i], { weight: 0 });
            const f1 = r1.frames[i] || Object.assign({}, r0.frames[i], { weight: 0 });
            frames.push(lerpFrame(f0, f1, s));
        }
        const L0 = r0.look, L1 = r1.look;
        return {
            name: r0.name,
            frames,
            symmetry: blendSymmetry(r0.symmetry, r1.symmetry, s),
            colorSpeed: lerp(r0.colorSpeed, r1.colorSpeed, s),
            view: lerpView(r0.view, r1.view, s),
            look: {
                palette: lerpPalette(L0.palette, L1.palette, s),
                brightness: lerp(L0.brightness, L1.brightness, s),
                contrast: lerp(L0.contrast, L1.contrast, s),
                bg: lerpHex(L0.bg, L1.bg, s),
                offset: lerp(L0.offset, L1.offset, s),
            },
        };
    }

    const ease = (s) => s * s * (3 - 2 * s);

    // anim: { moments:[recipe…], loop, smooth, cycles }  ·  T: 0..1 über das ganze Video
    function sample(anim, current, T) {
        const ms = anim.moments && anim.moments.length ? anim.moments.slice() : [current];
        if (anim.loop && ms.length > 1) ms.push(ms[0]);
        let r;
        if (ms.length === 1) r = JSON.parse(JSON.stringify(ms[0]));
        else {
            const segs = ms.length - 1;
            const x = Math.min(segs - 1e-9, Math.max(0, T * segs));
            const i = Math.floor(x);
            let s = x - i;
            if (anim.smooth !== false) s = ease(s);
            r = blend(ms[i], ms[i + 1], s);
        }
        if (anim.cycles) {
            const o = r.look.offset + anim.cycles * T;
            r.look.offset = o - Math.floor(o);
        }
        return r;
    }

    root.FractalAnim = { blend, sample };
})(typeof self !== 'undefined' ? self : this);
