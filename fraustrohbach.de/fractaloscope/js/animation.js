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
        for (let i = 0; i <= 31; i++) { // 32 Punkte: genug auch für vielfarbige Verläufe
            const j = Math.round(i / 31 * 255) * 3;
            out.push([i / 31, hex(lerp(L0[j], L1[j], s), lerp(L0[j + 1], L1[j + 1], s), lerp(L0[j + 2], L1[j + 2], s))]);
        }
        return out;
    }

    // Zoom-Reise: Zoom logarithmisch, Mitte so, dass die Fahrt gleichmäßig wirkt
    function lerpView(v0, v1, s) {
        const z = Math.exp(lerp(Math.log(v0.zoom), Math.log(v1.zoom), s));
        let u = s;
        if (Math.abs(v1.zoom - v0.zoom) > 1e-9 * v0.zoom) u = (1 / z - 1 / v0.zoom) / (1 / v1.zoom - 1 / v0.zoom);
        // Drehung linear: mehrere Umdrehungen zwischen zwei Momenten sind so möglich
        return { zoom: z, cx: lerp(v0.cx, v1.cx, u), cy: lerp(v0.cy, v1.cy, u), rot: lerp(+v0.rot || 0, +v1.rot || 0, s) };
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
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    // Flüssig: Catmull-Rom-Kurve durch alle Momente (Barry–Goldman, nur mit blend gebaut).
    // An den Momenten bleibt nichts stehen, die Bewegung läuft mit Schwung weiter.
    function spline(p0, p1, p2, p3, t) {
        const a1 = blend(p0, p1, t + 1), a2 = blend(p1, p2, t), a3 = blend(p2, p3, t - 1);
        const b1 = blend(a1, a2, (t + 1) / 2), b2 = blend(a2, a3, t / 2);
        const r = blend(b1, b2, t);
        // Überschwinger dürfen nichts kaputt machen
        for (const f of r.frames) { f.weight = Math.max(0, f.weight); f.color = clamp(f.color, 0, 1); }
        if (!r.frames.some((f) => f.weight > 1e-6)) r.frames.forEach((f) => { f.weight = 1; });
        const L = r.look;
        L.brightness = Math.max(0.05, L.brightness); L.contrast = Math.max(0.1, L.contrast);
        r.colorSpeed = clamp(r.colorSpeed, 0, 1);
        r.view.zoom = Math.max(1e-9, r.view.zoom);
        r.symmetry = blendSymmetry(p1.symmetry, p2.symmetry, t);
        return r;
    }

    // anim: { moments:[recipe…], loop, pace:'flow'|'ease'|'even', bounce, duration, cycles }  ·  T: 0..1 über das ganze Video
    // ease = an jedem Moment kurz anhalten, even = gleichmäßig (mit Knick), flow = flüssig hindurch
    function paceOf(anim) {
        if (anim.pace === 'flow' || anim.pace === 'ease' || anim.pace === 'even') return anim.pace;
        return anim.smooth === false ? 'even' : 'ease';
    }
    function sample(anim, current, T) {
        const base = anim.moments && anim.moments.length ? anim.moments.slice() : [current];
        const pace = paceOf(anim);
        const loop = !!anim.loop && base.length > 1;
        const ms = loop ? base.concat([base[0]]) : base;
        let r;
        if (ms.length === 1) r = JSON.parse(JSON.stringify(ms[0]));
        else {
            const segs = ms.length - 1;
            const x = Math.min(segs - 1e-9, Math.max(0, T * segs));
            const i = Math.floor(x);
            let s = x - i;
            if (pace === 'flow' && ms.length > 2) {
                const n = base.length;
                const at = (k) => (loop ? base[((k % n) + n) % n] : ms[clamp(k, 0, segs)]);
                // Ohne Schleife: sanft los- und ausrollen, dazwischen ohne Halt
                const easeIn = (u) => u * u * (2 - u);
                if (!loop && i === 0) s = easeIn(s);
                else if (!loop && i === segs - 1) s = 1 - easeIn(1 - s);
                r = spline(at(i - 1), at(i), at(i + 1), at(i + 2), s);
            } else {
                if (pace === 'ease' || (pace === 'flow' && !loop)) s = ease(s);
                r = blend(ms[i], ms[i + 1], s);
            }
        }
        // Zoom-Puls: an jedem Moment kurz hineinzoomen und sofort wieder hinaus
        const amp = +anim.bounce || 0;
        if (amp > 0 && ms.length > 1) {
            const segs = ms.length - 1;
            const half = Math.min(0.45 / segs, 0.3 / Math.max(1, +anim.duration || 8)); // ca. 0,3 s je Seite
            const d = Math.abs(T * segs - Math.round(T * segs)) / segs;
            if (d < half) {
                const u = d / half, bump = (1 - u * u) * (1 - u * u);
                r.view.zoom *= 1 + amp * bump;
            }
        }
        if (anim.cycles) {
            const o = r.look.offset + anim.cycles * T;
            r.look.offset = o - Math.floor(o);
        }
        return r;
    }

    root.FractalAnim = { blend, sample };
})(typeof self !== 'undefined' ? self : this);
