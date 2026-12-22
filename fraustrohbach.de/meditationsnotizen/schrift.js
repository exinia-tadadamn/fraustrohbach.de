/* EXINIA · Tangle-Protokoll — Kalligraphie
   Ein eigenes Einstrich-Alphabet (Skelett), gezeichnet als Breitfeder, Stempel oder Einlinie.
   Jeder Strich ist ein eigener Zeichenschritt in Schreibrichtung. */
(function (G) {
  'use strict';
  const T = G.TG;
  // Raster: Breite ~4, Versalhöhe 6, y nach unten. A = Bogen (cx cy rx ry a0 a1 in Grad)
  const GL = {
    'A': [4, 'M0 6 L2 0 L4 6|M0.75 3.9 L3.25 3.9'],
    'B': [3.9, 'M0 6 L0 0 L2.3 0 A2.3 1.5 1.5 1.5 -90 90 L0 3|M0 3 L2.4 3 A2.4 4.5 1.5 1.5 -90 90 L0 6'],
    'C': [4, 'A2.2 3 2.1 3 -40 -320'],
    'D': [4, 'M0 0 L0 6|M0 0 L1.4 0 A1.4 3 2.6 3 -90 90 L0 6'],
    'E': [3.4, 'M3.4 0 L0 0 L0 6 L3.4 6|M0 3 L2.6 3'],
    'F': [3.3, 'M3.3 0 L0 0 L0 6|M0 3 L2.6 3'],
    'G': [4.2, 'A2.2 3 2.1 3 -40 -360 L4.3 6|M4.3 3 L2.6 3'],
    'H': [4, 'M0 0 L0 6|M4 0 L4 6|M0 3 L4 3'],
    'I': [0.6, 'M0.3 0 L0.3 6'],
    'J': [3.2, 'M3 0 L3 4.5 A1.5 4.5 1.5 1.5 0 160'],
    'K': [3.8, 'M0 0 L0 6|M3.8 0 L0 3.8|M1.3 2.9 L3.9 6'],
    'L': [3.2, 'M0 0 L0 6 L3.2 6'],
    'M': [5, 'M0 6 L0 0 L2.5 4.2 L5 0 L5 6'],
    'N': [4, 'M0 6 L0 0 L4 6 L4 0'],
    'O': [4.4, 'A2.2 3 2.2 3 -90 270'],
    'P': [3.8, 'M0 6 L0 0 L2.3 0 A2.3 1.6 1.5 1.6 -90 90 L0 3.2'],
    'Q': [4.4, 'A2.2 3 2.2 3 -90 270|M2.6 4.4 L4.4 6.4'],
    'R': [3.9, 'M0 6 L0 0 L2.3 0 A2.3 1.6 1.5 1.6 -90 90 L0 3.2|M1.8 3.2 L3.9 6'],
    'S': [3.8, 'A2 1.5 1.75 1.5 -25 -270 A2 4.5 1.9 1.5 -90 155'],
    'T': [4, 'M0 0 L4 0|M2 0 L2 6'],
    'U': [4, 'M0 0 L0 4 A2 4 2 2 180 0 L4 0'],
    'V': [4, 'M0 0 L2 6 L4 0'],
    'W': [5.4, 'M0 0 L1.35 6 L2.7 1.6 L4.05 6 L5.4 0'],
    'X': [4, 'M0 0 L4 6|M4 0 L0 6'],
    'Y': [4, 'M0 0 L2 3 L4 0|M2 3 L2 6'],
    'Z': [4, 'M0 0 L4 0 L0 6 L4 6'],
    '0': [3.6, 'A1.8 3 1.8 3 -90 270'],
    '1': [2.2, 'M0 1.3 L1.8 0 L1.8 6'],
    '2': [3.8, 'A1.9 1.8 1.85 1.8 -165 25 L0 6 L3.8 6'],
    '3': [3.6, 'A1.8 1.5 1.7 1.5 -160 90|M1.6 3 A1.8 4.5 1.9 1.5 -90 155'],
    '4': [3.8, 'M2.9 6 L2.9 0 L0 4.2 L3.8 4.2'],
    '5': [3.6, 'M3.4 0 L0.4 0 L0.2 2.7 A1.8 4.2 1.8 1.75 -125 150'],
    '6': [3.7, 'M3.2 0 L0.5 3.4 A1.85 4.3 1.8 1.7 -150 210'],
    '7': [3.6, 'M0 0 L3.6 0 L1.3 6'],
    '8': [3.6, 'A1.8 1.45 1.45 1.45 90 450|M1.8 2.9 A1.8 4.5 1.8 1.55 -90 270'],
    '9': [3.7, 'A1.85 1.8 1.8 1.8 0 360|M3.65 1.8 L3.3 6'],
    '-': [2.4, 'M0 3.5 L2.4 3.5'],
    '.': [0.6, 'M0.3 5.7 L0.3 6'],
    ',': [0.8, 'M0.5 5.6 L0.1 6.8'],
    ':': [0.6, 'M0.3 2.2 L0.3 2.5|M0.3 5.7 L0.3 6'],
    '!': [0.6, 'M0.3 0 L0.3 4.2|M0.3 5.7 L0.3 6'],
    '?': [3.4, 'A1.7 1.6 1.7 1.6 -170 60 L1.7 4.2|M1.7 5.7 L1.7 6'],
    '/': [3, 'M3 0 L0 6'],
    '&': [4.4, 'M4.2 6 L0.8 2.2 A1.7 1.2 1.1 1.2 150 -150 L0.4 4.6 A1.8 4.6 1.5 1.4 180 70 L4.2 3'],
    '+': [3.4, 'M0 3.4 L3.4 3.4|M1.7 1.7 L1.7 5.1'],
    '*': [3, 'M1.5 0.4 L1.5 3.4|M0 1 L3 2.8|M3 1 L0 2.8'],
    '<': [3, 'M3 1.5 L0 3.5 L3 5.5'],
    '>': [3, 'M0 1.5 L3 3.5 L0 5.5'],
    ' ': [2.4, '']
  };
  const DOTS = 'M1.1 -1.1 L1.1 -0.7|M2.9 -1.1 L2.9 -0.7';
  GL['Ä'] = [4, GL.A[1] + '|' + DOTS];
  GL['Ö'] = [4.4, GL.O[1] + '|M1.3 -1.1 L1.3 -0.7|M3.1 -1.1 L3.1 -0.7'];
  GL['Ü'] = [4, GL.U[1] + '|' + DOTS];

  function parse(def) {
    if (!def) return [];
    return def.split('|').map(str => {
      const tok = str.trim().split(/\s+/); const pts = [];
      for (let i = 0; i < tok.length;) {
        const c = tok[i][0], first = tok[i].slice(1);
        if (c === 'M' || c === 'L') { pts.push([+first, +tok[i + 1]]); i += 2; }
        else if (c === 'A') {
          const cx = +first, cy = +tok[i + 1], rx = +tok[i + 2], ry = +tok[i + 3], a0 = +tok[i + 4] * Math.PI / 180, a1 = +tok[i + 5] * Math.PI / 180;
          pts.push(...T.arc(cx, cy, rx, ry, a0, a1, Math.ceil(Math.abs(a1 - a0) / 0.12)));
          i += 6;
        } else i++;
      }
      return pts;
    }).filter(p => p.length);
  }

  function normalize(text) {
    return (text || '').toUpperCase().replace(/ß/g, 'SS').replace(/[^A-Z0-9ÄÖÜ\-.,:!?/&+*<> ]/g, '');
  }

  function measure(text, track) {
    let w = 0; const chars = [...text];
    chars.forEach((ch, i) => { w += (GL[ch] || GL[' '])[0] + (i < chars.length - 1 ? track : 0); });
    return w;
  }

  // Erzeugt Schritte für Band + Schrift
  // o: { text, style: 'feder'|'stempel'|'linie', pos: 'band'|'kopf'|'fuss'|'seite', seed }
  function steps(R, o) {
    const S = T.Steps();
    const r = T.rng((o.seed || 1) * 31 + 7);
    const text = normalize(o.text) || 'EXINIA';
    const style = o.style || 'feder';
    const vertical = o.pos === 'seite';
    const track = style === 'stempel' ? 1.1 : style === 'feder' ? 1.25 : 1.1;
    // Band
    let B;
    const bh = Math.min(R.w, R.h) * (o.pos === 'band' ? 0.17 : 0.14);
    if (o.pos === 'kopf') B = { x: R.x + R.w * 0.05, y: R.y + R.h * 0.04, w: R.w * 0.9, h: bh };
    else if (o.pos === 'fuss') B = { x: R.x + R.w * 0.05, y: R.y + R.h * 0.96 - bh, w: R.w * 0.9, h: bh };
    else if (vertical) { const bw = Math.min(R.w, R.h) * 0.13; B = { x: R.x + R.w - bw * 1.35, y: R.y + R.h * 0.05, w: bw, h: R.h * 0.9 }; }
    else B = { x: R.x + R.w * 0.04, y: R.y + R.h / 2 - bh / 2, w: R.w * 0.92, h: bh };

    S.step('Schriftband aussparen', 'Ein Band mit Bleistift vorzeichnen, den Bereich beim Tangeln frei lassen und die Kante mit Tusche nachziehen. In der Vorlage ist es das leere Feld, in das die Schrift kommt.');
    const rr = Math.min(B.w, B.h) * 0.5;
    const bandPoly = capsule(B, style === 'stempel' ? rr * 0.15 : rr);
    S.fill(bandPoly, 'paper', { noOutline: true });
    S.loop(bandPoly, { w: 1.4 });
    if (style === 'stempel') {
      // gestempelte Linien wie auf der Meditationsnotizen-Seite
      const m = B.h * 0.12;
      if (!vertical) {
        S.line([[B.x + B.w * 0.03, B.y + m], [B.x + B.w * 0.97, B.y + m]], { w: 1.6, dash: [5, 2.5] });
        S.line([[B.x + B.w * 0.03, B.y + B.h - m], [B.x + B.w * 0.97, B.y + B.h - m]], { w: 1.6, dash: [5, 2.5] });
      } else {
        S.line([[B.x + m, B.y + B.h * 0.03], [B.x + m, B.y + B.h * 0.97]], { w: 1.6, dash: [5, 2.5] });
      }
    }

    // Größe bestimmen
    const inner = vertical ? { w: B.h * 0.9, h: B.w * 0.62 } : { w: B.w * 0.9, h: B.h * 0.58 };
    const tw = measure([...text].join(''), track);
    const sc = Math.min(inner.h / 6.6, inner.w / tw);
    const totalW = tw * sc;
    const nib = { feder: 1.15, stempel: 1.05, linie: 0.4 }[style] * sc;
    const slant = style === 'feder' ? 0.2 : 0;
    const words = text.split(' ');
    let cursor = 0;
    const start = (vertical ? inner.w : inner.w) / 2 - totalW / 2 + (vertical ? B.h * 0.05 : B.w * 0.05);
    const base = (vertical ? B.w : B.h) / 2 + 3 * sc;
    const place = (p) => {
      let x = start + (cursor + p[0] + (6 - p[1]) * slant) * sc;
      let y = base - (6 - p[1]) * sc;
      if (vertical) return [B.x + y, B.y + B.h - x]; // von unten nach oben lesen
      return [B.x + x, B.y + y];
    };
    const descr = {
      feder: 'Breitfeder (oder angeschrägter Marker) im festen Winkel von etwa 35° halten. Abstriche werden breit, Haarstriche dünn: nicht drehen, nur führen. Jeder Strich in Pfeilrichtung, von oben nach unten und von links nach rechts.',
      stempel: 'Stempel-Versalien: kräftige, gleichmäßige Striche mit fast eckigen Enden. Leicht schief setzen und nicht ganz deckend füllen, damit das Papier durchkommt wie bei einem echten Stempeldruck.',
      linie: 'Einlinie: ein Fineliner, gleichmäßiger Druck. Gut als Grundlage, die man später mit Breitfeder überarbeiten kann.'
    }[style];
    words.forEach((wd, wi) => {
      S.step('Schrift: ' + wd, descr);
      [...wd].forEach((ch) => {
        const g = GL[ch] || GL[' '];
        const strokes = parse(g[1]);
        const jit = style === 'stempel' ? { a: r.range(-0.07, 0.07), dy: r.range(-0.35, 0.35), dx: r.range(-0.15, 0.15) } : null;
        strokes.forEach(st => {
          let pts = st;
          if (jit) {
            const c = [g[0] / 2, 3];
            pts = pts.map(p => { const q = T.rot(p, c, jit.a); return [q[0] + jit.dx, q[1] + jit.dy]; });
          }
          const world = T.resample(pts.map(place), Math.max(1.5, sc * 0.25));
          if (world.length === 1) world.push([world[0][0] + 0.1, world[0][1] + 0.1]);
          if (style === 'feder') S.op({ k: 'N', pts: world, nw: nib, na: vertical ? -35 * Math.PI / 180 - Math.PI / 2 : -35 * Math.PI / 180 });
          else if (style === 'stempel') S.op({ k: 'S', pts: world, w: nib, seed: r.int(1, 1e6), ghost: r.chance(0.35) });
          else S.line(world, { w: nib, abs: true });
        });
        cursor += g[0] + track;
      });
      cursor += (GL[' '][0] + track) * (wi < words.length - 1 ? 1 : 0);
    });
    return S.steps;
  }

  function capsule(B, r) {
    r = Math.min(r, B.w / 2, B.h / 2);
    const pts = [];
    pts.push(...T.arc(B.x + B.w - r, B.y + r, r, r, -Math.PI / 2, 0, 8));
    pts.push(...T.arc(B.x + B.w - r, B.y + B.h - r, r, r, 0, Math.PI / 2, 8));
    pts.push(...T.arc(B.x + r, B.y + B.h - r, r, r, Math.PI / 2, Math.PI, 8));
    pts.push(...T.arc(B.x + r, B.y + r, r, r, Math.PI, Math.PI * 1.5, 8));
    return pts;
  }

  // Rendering der Schrift-Ops
  function drawOp(R, o, t, inkCol) {
    const ctx = R.ctx;
    const col = inkCol || R.color('ink');
    const pts = o.pts;
    const n = Math.max(2, Math.ceil(pts.length * Math.min(1, t)));
    const P = pts.slice(0, n).map(p => R.disp(p));
    if (o.k === 'N') {
      const hx = Math.cos(o.na) * o.nw / 2, hy = Math.sin(o.na) * o.nw / 2;
      ctx.fillStyle = col;
      if (R.style.pal.glow) { ctx.shadowColor = 'rgba(6,182,212,.55)'; ctx.shadowBlur = 6; }
      ctx.beginPath();
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i];
        ctx.moveTo(a[0] + hx, a[1] + hy); ctx.lineTo(b[0] + hx, b[1] + hy);
        ctx.lineTo(b[0] - hx, b[1] - hy); ctx.lineTo(a[0] - hx, a[1] - hy); ctx.closePath();
      }
      ctx.fill('nonzero');
      // feine Kante, damit es nicht ausfranst
      ctx.strokeStyle = col; ctx.lineWidth = 0.6; ctx.stroke();
    } else if (o.k === 'S') {
      ctx.strokeStyle = col; ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
      if (o.ghost) {
        ctx.globalAlpha = 0.22; ctx.lineWidth = o.w;
        ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0] + 1.6, p[1] - 1.2) : ctx.moveTo(p[0] + 1.6, p[1] - 1.2)); ctx.stroke();
      }
      ctx.globalAlpha = 0.9; ctx.lineWidth = o.w;
      ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
      ctx.globalAlpha = 1;
      if (t >= 1 && !R.style.outline) {
        // Stempelkorn: Papier blitzt durch
        const r = T.rng(o.seed);
        ctx.fillStyle = R.color('paper');
        const L = T.polyLen(P), cnt = Math.ceil(L * o.w / 9);
        for (let i = 0; i < cnt; i++) {
          const k = Math.floor(r() * P.length), p = P[k];
          const rad = r.range(0.25, 0.9) * (r() < 0.12 ? 2.2 : 1);
          ctx.beginPath(); ctx.arc(p[0] + r.range(-0.55, 0.55) * o.w, p[1] + r.range(-0.55, 0.55) * o.w, rad, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }

  G.Schrift = { steps, drawOp, normalize, glyphs: GL };
})(window);
