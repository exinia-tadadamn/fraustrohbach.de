// Fractaloscope — Paletten und Startrezepte
(function (root) {
    'use strict';

    // Farben gleichmäßig über den Verlauf verteilen
    const ev = (cols) => cols.map((c, i) => [+(i / (cols.length - 1)).toFixed(4), c]);
    const PALETTES = [
        { id: 'timefold', name: { de: 'Timefold Gradient', en: 'Timefold Gradient' }, stops: [[0, '#1e3a8a'], [0.25, '#06b6d4'], [0.5, '#a855f7'], [0.75, '#f43f5e'], [1, '#fbbf24']] },
        { id: 'chronofield', name: { de: 'Chronofeld', en: 'Chronofield' }, stops: [[0, '#0e7490'], [0.4, '#22d3ee'], [0.7, '#e0f2fe'], [1, '#f0abfc']] },
        { id: 'reentry', name: { de: 'Reentry-Kammer', en: 'Reentry Chamber' }, stops: [[0, '#7c2d12'], [0.35, '#ea580c'], [0.7, '#fbbf24'], [1, '#fff7ed']] },
        { id: 'plutonio', name: { de: 'Kater Plutonio', en: 'Plutonio the Cat' }, stops: [[0, '#4c1d95'], [0.4, '#7c3aed'], [0.75, '#22c55e'], [1, '#d9f99d']] },
        { id: 'exinia', name: { de: 'Exinia Neon', en: 'Exinia Neon' }, stops: [[0, '#06b6d4'], [0.33, '#3b82f6'], [0.66, '#f43f5e'], [1, '#f59e0b']] },
        { id: 'fire', name: { de: 'Feuer', en: 'Fire' }, stops: [[0, '#7f1d1d'], [0.3, '#dc2626'], [0.6, '#f97316'], [0.85, '#fde047'], [1, '#ffffff']] },
        { id: 'ocean', name: { de: 'Ozean', en: 'Ocean' }, stops: [[0, '#0c4a6e'], [0.4, '#0891b2'], [0.75, '#5eead4'], [1, '#f0fdfa']] },
        { id: 'aurora', name: { de: 'Polarlicht', en: 'Aurora' }, stops: [[0, '#059669'], [0.35, '#34d399'], [0.7, '#818cf8'], [1, '#c026d3']] },
        { id: 'rainbow', name: { de: 'Regenbogen', en: 'Rainbow' }, stops: [[0, '#ef4444'], [0.2, '#f59e0b'], [0.4, '#84cc16'], [0.6, '#06b6d4'], [0.8, '#6366f1'], [1, '#d946ef']] },
        { id: 'silver', name: { de: 'Silber', en: 'Silver' }, stops: [[0, '#475569'], [0.6, '#cbd5e1'], [1, '#ffffff']] },
        // Vielfarbige Paletten (gleichmäßig verteilte Farbpunkte)
        { id: 'spectrum', name: { de: 'Spektrum', en: 'Spectrum' }, stops: ev(['#7f1d1d', '#ef4444', '#f97316', '#facc15', '#a3e635', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#ec4899']) },
        { id: 'vaikunta', name: { de: 'Vaikunta', en: 'Vaikunta' }, stops: ev(['#1e1b4b', '#3730a3', '#0ea5e9', '#67e8f9', '#fde68a', '#f59e0b', '#fb7185', '#a21caf']) },
        { id: 'nebula', name: { de: 'Nebel', en: 'Nebula' }, stops: ev(['#312e81', '#6d28d9', '#c026d3', '#f472b6', '#fda4af', '#fff1f2', '#a5f3fc', '#22d3ee']) },
        { id: 'sunset', name: { de: 'Sonnenuntergang', en: 'Sunset' }, stops: ev(['#1e1b4b', '#4c1d95', '#9d174d', '#e11d48', '#f97316', '#fbbf24', '#fef3c7']) },
        { id: 'psychedelic', name: { de: 'Psychedelisch', en: 'Psychedelic' }, stops: ev(['#ff006e', '#fb5607', '#ffbe0b', '#8ac926', '#00f5d4', '#3a86ff', '#8338ec', '#ff006e']) },
        { id: 'tropical', name: { de: 'Tropen', en: 'Tropical' }, stops: ev(['#064e3b', '#059669', '#10b981', '#facc15', '#fb923c', '#f43f5e', '#be185d']) },
        { id: 'peacock', name: { de: 'Pfau', en: 'Peacock' }, stops: ev(['#1e3a8a', '#0e7490', '#14b8a6', '#22c55e', '#eab308', '#7c3aed', '#1e3a8a']) },
        { id: 'deepsea', name: { de: 'Tiefsee', en: 'Deep Sea' }, stops: ev(['#082f49', '#075985', '#0ea5e9', '#22d3ee', '#a5f3fc', '#34d399', '#065f46']) },
        { id: 'lava', name: { de: 'Lava', en: 'Lava' }, stops: ev(['#450a0a', '#991b1b', '#ea580c', '#facc15', '#fef9c3', '#f97316', '#7f1d1d']) },
        { id: 'candy', name: { de: 'Zuckerwatte', en: 'Cotton Candy' }, stops: ev(['#f9a8d4', '#c4b5fd', '#93c5fd', '#67e8f9', '#a7f3d0', '#fde68a', '#fca5a5']) },
        { id: 'opal', name: { de: 'Opal', en: 'Opal' }, stops: ev(['#a5b4fc', '#f0abfc', '#fbcfe8', '#99f6e4', '#bae6fd', '#fde68a', '#ffffff', '#c4b5fd']) },
        { id: 'forest', name: { de: 'Wald', en: 'Forest' }, stops: ev(['#14532d', '#166534', '#4d7c0f', '#a3e635', '#fde047', '#a16207', '#78350f']) },
        { id: 'autumn', name: { de: 'Herbst', en: 'Autumn' }, stops: ev(['#7c2d12', '#b45309', '#f59e0b', '#fde047', '#84cc16', '#dc2626', '#9f1239']) },
        { id: 'berry', name: { de: 'Beeren', en: 'Berries' }, stops: ev(['#2e1065', '#6b21a8', '#a21caf', '#db2777', '#f43f5e', '#fb7185', '#fecdd3']) },
        { id: 'glacier', name: { de: 'Gletscher', en: 'Glacier' }, stops: ev(['#1e40af', '#60a5fa', '#bfdbfe', '#ffffff', '#a5f3fc', '#0891b2', '#164e63']) },
        { id: 'gold', name: { de: 'Gold & Kupfer', en: 'Gold & Copper' }, stops: ev(['#451a03', '#92400e', '#d97706', '#fbbf24', '#fef3c7', '#b45309', '#78350f']) },
    ];

    // Rahmen aus anschaulichen Größen bauen
    function frame(scale, rotDeg, tx, ty, o) {
        o = o || {};
        const sx = scale * (o.stretch || 1), sy = scale;
        const r = rotDeg * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
        let a = sx * co, c = sx * si, b = -sy * si, d = sy * co;
        if (o.flip) { b = -b; d = -d; }
        return {
            a, b, c, d, e: tx, f: ty,
            weight: o.weight == null ? 1 : o.weight,
            color: o.color == null ? 0 : o.color,
            vars: o.vars || { linear: 1 },
        };
    }

    const look = (palette, extra) => Object.assign({ palette: PALETTES.find(p => p.id === palette).stops.map(s => s.slice()), brightness: 1.1, contrast: 2.2, bg: '#020617', offset: 0 }, extra || {});

    const TEMPLATES = [
        {
            id: 'triangle', name: { de: 'Zeitdreieck', en: 'Time Triangle' },
            recipe: () => ({
                frames: [
                    frame(0.5, 0, 0, 1, { color: 0 }),
                    frame(0.5, 0, -0.866, -0.5, { color: 0.5 }),
                    frame(0.5, 0, 0.866, -0.5, { color: 1 }),
                ],
                symmetry: { rotate: 1, mirror: false },
                view: { cx: 0, cy: 0.2, zoom: 1.6 },
                look: look('timefold'),
            }),
        },
        {
            id: 'fern', name: { de: 'Farn', en: 'Fern' },
            recipe: () => ({
                frames: [
                    { a: 0, b: 0, c: 0, d: 0.16, e: 0, f: 0, weight: 0.02, color: 0, vars: { linear: 1 } },
                    { a: 0.85, b: 0.04, c: -0.04, d: 0.85, e: 0, f: 1.6, weight: 0.84, color: 0.7, vars: { linear: 1 } },
                    { a: 0.2, b: -0.26, c: 0.23, d: 0.22, e: 0, f: 1.6, weight: 0.07, color: 0.2, vars: { linear: 1 } },
                    { a: -0.15, b: 0.28, c: 0.26, d: 0.24, e: 0, f: 0.44, weight: 0.07, color: 0.4, vars: { linear: 1 } },
                ],
                symmetry: { rotate: 1, mirror: false },
                view: { cx: 0.2, cy: 5, zoom: 0.4 },
                look: look('aurora'),
            }),
        },
        {
            id: 'dragon', name: { de: 'Drache', en: 'Dragon' },
            recipe: () => ({
                frames: [
                    { a: 0.5, b: -0.5, c: 0.5, d: 0.5, e: 0, f: 0, weight: 1, color: 0, vars: { linear: 1 } },
                    { a: -0.5, b: -0.5, c: 0.5, d: -0.5, e: 1, f: 0, weight: 1, color: 1, vars: { linear: 1 } },
                ],
                symmetry: { rotate: 1, mirror: false },
                view: { cx: 0.35, cy: 0.15, zoom: 2.4 },
                look: look('reentry'),
            }),
        },
        {
            id: 'chain', name: { de: 'Zeitkette', en: 'Time Chain' },
            recipe: () => ({
                frames: [
                    frame(0.9, 20, 0, 0, { weight: 3, color: 0.15, vars: { linear: 0.8, swirl: 0.12 } }),
                    frame(0.35, -30, 1, 0, { weight: 1, color: 0.9, vars: { linear: 1 } }),
                ],
                symmetry: { rotate: 2, mirror: false },
                view: { cx: 0, cy: 0, zoom: 0.45 },
                look: look('chronofield'),
            }),
        },
        {
            id: 'blossom', name: { de: 'Zeitblüte', en: 'Time Blossom' },
            recipe: () => ({
                frames: [
                    frame(0.7, 15, 0.3, 0.1, { color: 0, vars: { julia: 1 } }),
                    frame(0.55, -40, -0.6, 0.4, { color: 1, vars: { spherical: 0.6, linear: 0.3 } }),
                ],
                symmetry: { rotate: 6, mirror: false },
                view: { cx: 0, cy: 0, zoom: 1.1 },
                look: look('timefold'),
            }),
        },
        {
            id: 'snowflake', name: { de: 'Schneekristall', en: 'Snow Crystal' },
            recipe: () => ({
                frames: [
                    frame(0.38, 0, 0, 0.62, { color: 0.2 }),
                    frame(0.38, 0, 0, 0, { color: 0.8 }),
                    frame(0.25, 30, 0.3, 0.9, { color: 0.5, weight: 0.6 }),
                ],
                symmetry: { rotate: 6, mirror: true },
                view: { cx: 0, cy: 0, zoom: 1.6 },
                look: look('silver', { bg: '#020617' }),
            }),
        },
        {
            id: 'vortex', name: { de: 'Wirbelsturm', en: 'Vortex' },
            recipe: () => ({
                frames: [
                    frame(0.8, 40, 0.2, 0, { color: 0, weight: 2, vars: { swirl: 0.6, linear: 0.4 } }),
                    frame(0.5, -60, -0.8, 0.3, { color: 1, vars: { spiral: 0.4, linear: 0.5 } }),
                ],
                symmetry: { rotate: 3, mirror: false },
                view: { cx: 0, cy: 0, zoom: 1.0 },
                look: look('fire'),
            }),
        },
        {
            id: 'eddy', name: { de: 'Zeitstrudel', en: 'Time Eddy' },
            recipe: () => ({
                frames: [
                    { a: -0.255, b: 0.236, c: -0.176, d: -0.342, e: 0.076, f: -0.834, weight: 0.92, color: 0, vars: { sinusoidal: 0.78, linear: 0.2 } },
                    { a: -0.797, b: -0.206, c: 0.211, d: -0.779, e: -0.458, f: 0.334, weight: 0.98, color: 0.5, vars: { heart: 0.8 } },
                    { a: 0.271, b: 0.375, c: -0.448, d: 0.227, e: -0.097, f: -0.992, weight: 0.72, color: 1, vars: { cylinder: 0.71 } },
                ],
                symmetry: { rotate: 4, mirror: false },
                view: { cx: 0, cy: 0, zoom: 1 },
                look: look('timefold'),
            }),
        },
        {
            id: 'starbloom', name: { de: 'Sternblüte', en: 'Star Bloom' },
            recipe: () => ({
                frames: [
                    { a: 0.422, b: 0.343, c: -0.302, d: 0.48, e: 0.343, f: 0.354, weight: 1.01, color: 0, vars: { heart: 0.9, linear: 0.22 } },
                    { a: 0.223, b: 0.266, c: -0.251, d: 0.237, e: 0.594, f: -0.611, weight: 1.03, color: 0.5, vars: { cylinder: 0.9, linear: 0.36 } },
                    { a: -0.082, b: 0.577, c: -0.744, d: -0.064, e: -0.415, f: -0.676, weight: 1.32, color: 1, vars: { fold: 0.56, linear: 0.2 } },
                ],
                symmetry: { rotate: 5, mirror: false },
                view: { cx: 0, cy: 0, zoom: 1 },
                look: look('exinia'),
            }),
        },
        {
            id: 'resonance', name: { de: 'Resonanzschleife', en: 'Resonance Loop' },
            recipe: () => ({
                frames: [
                    { a: -0.5, b: 0.236, c: -0.239, d: -0.492, e: -0.473, f: 0.585, weight: 1.05, color: 0, vars: { linear: 1 } },
                    { a: 0.982, b: 0.234, c: -0.296, d: 0.775, e: 0.66, f: 0.417, weight: 0.9, color: 0.5, vars: { julia: 0.51, linear: 0.22 } },
                    { a: 0.25, b: -0.555, c: 0.389, d: 0.358, e: -0.716, f: 0.249, weight: 1.16, color: 1, vars: { heart: 0.77 } },
                ],
                symmetry: { rotate: 2, mirror: false },
                view: { cx: 0, cy: 0, zoom: 1 },
                look: look('chronofield'),
            }),
        },
    ];

    // „Überrasch mich“: zufälliges Rezept, das garantiert etwas Sichtbares ergibt
    const NONLINEAR = ['swirl', 'spherical', 'sinusoidal', 'julia', 'heart', 'disc', 'spiral', 'horseshoe', 'polar', 'bubble', 'fisheye', 'fold', 'cylinder'];
    function randomRecipe(rnd, core) {
        rnd = rnd || Math.random;
        const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
        const range = (a, b) => a + (b - a) * rnd();
        let best = null;
        for (let tries = 0; tries < 25; tries++) {
            const n = 2 + Math.floor(rnd() * 3);
            const frames = [];
            for (let i = 0; i < n; i++) {
                const vars = {};
                if (rnd() < 0.8) {
                    vars[pick(NONLINEAR)] = +range(0.5, 1).toFixed(2);
                    if (rnd() < 0.5) vars.linear = +range(0.2, 0.6).toFixed(2);
                } else vars.linear = 1;
                frames.push(frame(range(0.35, 0.9), range(-180, 180), range(-1, 1), range(-1, 1), {
                    stretch: range(0.7, 1.3), flip: rnd() < 0.15, weight: +range(0.5, 1.5).toFixed(2),
                    color: n === 1 ? 0 : i / (n - 1), vars,
                }));
            }
            const recipe = {
                frames,
                symmetry: { rotate: pick([1, 1, 1, 2, 3, 4, 5, 6, 8]), mirror: rnd() < 0.25 },
                view: { cx: 0, cy: 0, zoom: 1 },
                look: Object.assign({ brightness: 1.1, contrast: 2.2, bg: '#020617', offset: 0 }, { palette: pick(PALETTES).stops.map(x => x.slice()) }),
            };
            if (!core) return recipe;
            recipe.view = core.fitView(recipe, 1);
            const cov = core.coverage(recipe, 64);
            if (cov.filled > 0.12 && cov.filled < 0.85 && cov.peak < 0.05) return recipe;
            if (!best || cov.filled > best.cov) best = { recipe, cov: cov.filled };
        }
        return best.recipe;
    }

    root.FractalPresets = { PALETTES, TEMPLATES, frame, randomRecipe };
})(typeof self !== 'undefined' ? self : this);
