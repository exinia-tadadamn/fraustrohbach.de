// Chronogenese – Oberfläche: Feld, Diagramme, Steuerung
(function () {
  "use strict";

  var Sim = window.ChronoSim;
  var TEMPI = Sim.TEMPI;
  var TAU_HUMAN = 4;

  var COLORS = {
    coop: "#0891b2",
    defect: "#d97706",
    moves: "#43a047",
    // sequenziell, eine Hue: schnell (hell) → langsam (dunkel)
    tempo: ["#a5f3fc", "#67e8f9", "#22d3ee", "#06b6d4", "#0891b2", "#0e7490"],
    ink: "#e2e8f0",
    inkBright: "#ffffff",
    inkMuted: "#94a3b8",
    line: "#1e293b",
    lineStrong: "#64748b",
    teal: "#06b6d4",
    tealBright: "#22d3ee",
    surface: "#0f172a",
    void: "#020617"
  };

  var EPOCH_TEXT = [
    "Ein Photon in der Schleife. Es beobachtet sich selbst.",
    "Erste stabile Strukturen. Das Feld erinnert sich.",
    "Sie erinnern sich aneinander. Wer verraten wurde, hält sich zurück und vergibt manchmal.",
    "Vier Tempi koexistieren. Es gibt keine übergeordnete Uhr.",
    "If you have read this far, the interface has already begun to synchronize with your temporal gradient."
  ];

  var STATE_TONE = {
    IDLE: "muted", LISTENING: "teal pulse", TUNING: "teal", CONTACT: "forest pulse", DRIFT: "amber", UNSAFE: "rose"
  };

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(id) { return document.getElementById(id); }
  function randomSeed() { return (Math.random() * 4294967296) >>> 0; }

  var sim = new Sim({ seed: randomSeed() });
  var running = false;
  var speed = 2;
  var acc = 0;
  var colorMode = "strat";
  var tool = "observe";
  var observer = true;
  var selected = -1;
  var pointer = null;     // {ring, sec, x, y}
  var rot = 0;            // Rotation der Zeitebene ab ε = 4
  var lastEps = 0;
  var lastEventCount = 0;
  var frame = 0;

  // ---------------------------------------------------------------- Feld
  var field = $("field");
  var fctx = field.getContext("2d");
  var bg = document.createElement("canvas");
  var geo = null;

  function layoutField() {
    var rect = field.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var size = Math.max(1, Math.round(rect.width));
    field.width = bg.width = Math.round(size * dpr);
    field.height = bg.height = Math.round(size * dpr);
    var outer = size * 0.455;
    var r0 = outer / Math.pow(sim.q, sim.R);
    var cells = new Float32Array(sim.N * 4); // r, θ, Breite, –
    for (var ring = 0; ring < sim.R; ring++) {
      var rc = r0 * Math.pow(sim.q, ring + 0.5);
      for (var s = 0; s < sim.S; s++) {
        var i = ring * sim.S + s;
        cells[i * 4] = rc;
        cells[i * 4 + 1] = ((s + 0.5) / sim.S) * Math.PI * 2;
        cells[i * 4 + 2] = (rc * Math.PI * 2) / sim.S;
      }
    }
    geo = { size: size, dpr: dpr, cx: size / 2, cy: size / 2, outer: outer, r0: r0, cells: cells };
    drawBackground();
  }

  function drawBackground() {
    var c = bg.getContext("2d");
    c.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0);
    c.clearRect(0, 0, geo.size, geo.size);
    c.fillStyle = COLORS.void;
    c.fillRect(0, 0, geo.size, geo.size);
    // Linsenringe: jede sechste Windung der geometrischen Folge
    c.lineWidth = 1;
    for (var ring = 0; ring <= sim.R; ring += 6) {
      c.strokeStyle = ring === 0 || ring >= sim.R - 1 ? "#334155" : COLORS.line;
      c.beginPath();
      c.arc(geo.cx, geo.cy, geo.r0 * Math.pow(sim.q, ring), 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = "#334155";
    c.beginPath();
    c.arc(geo.cx, geo.cy, geo.r0 * Math.pow(sim.q, sim.R), 0, Math.PI * 2);
    c.stroke();
    // Speichen bei ω = 0°, 90°, 180°, 270°
    c.strokeStyle = COLORS.line;
    for (var k = 0; k < 4; k++) {
      var a = (k * Math.PI) / 2;
      c.beginPath();
      c.moveTo(geo.cx + Math.cos(a) * geo.r0, geo.cy + Math.sin(a) * geo.r0);
      c.lineTo(geo.cx + Math.cos(a) * geo.outer * 1.04, geo.cy + Math.sin(a) * geo.outer * 1.04);
      c.stroke();
    }
    // Pupille
    c.fillStyle = COLORS.void;
    c.beginPath(); c.arc(geo.cx, geo.cy, geo.r0, 0, Math.PI * 2); c.fill();
  }

  function cellColor(i) {
    if (colorMode === "tempo") return COLORS.tempo[sim.tk[i]];
    if (colorMode === "energy") return COLORS.tealBright;
    if (colorMode === "move") return sim.lastMove[i] === 1 ? COLORS.coop : sim.lastMove[i] === 0 ? COLORS.defect : COLORS.lineStrong;
    return sim.strat[i] ? COLORS.coop : COLORS.defect;
  }

  function polar(r, a) {
    return [geo.cx + Math.cos(a + rot) * r, geo.cy + Math.sin(a + rot) * r];
  }

  function drawField() {
    var c = fctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(bg, 0, 0);
    c.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0);

    // Lichtstrahl des zerfallenen Photons
    if (sim.started && !sim.genesis && sim.params.light > 0) {
      var half = sim.params.beamWidth / 2;
      var a0 = sim.beam - half + rot, a1 = sim.beam + half + rot;
      var g = c.createRadialGradient(geo.cx, geo.cy, geo.r0, geo.cx, geo.cy, geo.outer);
      var alpha = Math.min(0.14, 0.05 + sim.params.light * 0.05);
      g.addColorStop(0, "rgba(6,182,212,0)");
      g.addColorStop(1, "rgba(6,182,212," + alpha + ")");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(geo.cx, geo.cy);
      c.arc(geo.cx, geo.cy, geo.outer, a0, a1);
      c.closePath();
      c.fill();
    }

    // Entitäten
    var cells = geo.cells, cap = sim.params.birthCost * 2;
    for (var i = 0; i < sim.N; i++) {
      if (!sim.alive[i]) continue;
      var r = cells[i * 4], a = cells[i * 4 + 1], w = cells[i * 4 + 2];
      var e = sim.energy[i] / cap; if (e < 0) e = 0; if (e > 1) e = 1;
      var p = polar(r, a);
      var rad = w * (0.22 + 0.2 * Math.sqrt(e));
      if (rad < 0.6) rad = 0.6;
      c.globalAlpha = colorMode === "energy" ? 0.15 + 0.85 * e : 0.55 + 0.45 * e;
      c.fillStyle = cellColor(i);
      c.beginPath();
      c.arc(p[0], p[1], rad, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // Photon in der Genese
    if (sim.genesis) {
      var ph = sim.photon;
      c.strokeStyle = "rgba(34,211,238,0.35)";
      c.lineWidth = 1;
      c.beginPath();
      var steps = Math.max(2, Math.floor(ph.theta / 0.05));
      for (var k = 0; k <= steps; k++) {
        var th = (ph.theta * k) / steps;
        var rg = -1.5 + (th / (Math.PI * 2)) * (sim.R / 3);
        var pr = geo.r0 * Math.pow(sim.q, rg + 0.5);
        var pp = polar(pr, th);
        if (k === 0) c.moveTo(pp[0], pp[1]); else c.lineTo(pp[0], pp[1]);
      }
      c.stroke();
      var hr = geo.r0 * Math.pow(sim.q, ph.ring + 0.5);
      var hp = polar(hr, ph.theta);
      c.shadowColor = "rgba(34,211,238,0.9)";
      c.shadowBlur = 18;
      c.fillStyle = COLORS.inkBright;
      c.beginPath(); c.arc(hp[0], hp[1], 3.5, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    } else if (!sim.started) {
      // ruhendes Photon in der Pupille
      var pulse = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(performance.now() / 500);
      c.shadowColor = "rgba(34,211,238,0.9)";
      c.shadowBlur = 16 * pulse;
      c.fillStyle = COLORS.inkBright;
      c.beginPath(); c.arc(geo.cx, geo.cy, 3.5, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    }

    // Pupillenpunkt
    if (sim.started) {
      c.fillStyle = COLORS.teal;
      c.beginPath(); c.arc(geo.cx, geo.cy, 2.5, 0, Math.PI * 2); c.fill();
    }

    // Aufmerksamkeit
    if (pointer && observer) {
      var pr2 = geo.r0 * Math.pow(sim.q, pointer.ring + 0.5);
      var cw = (pr2 * Math.PI * 2) / sim.S;
      c.strokeStyle = tool === "seed" ? "rgba(255,255,255,0.6)" : "rgba(6,182,212,0.6)";
      c.lineWidth = 1;
      c.beginPath(); c.arc(pointer.x, pointer.y, Math.max(8, cw * 3), 0, Math.PI * 2); c.stroke();
    }

    // Auswahl
    if (selected >= 0) {
      var sp = polar(cells[selected * 4], cells[selected * 4 + 1]);
      var sw = Math.max(5, cells[selected * 4 + 2] * 0.75);
      c.strokeStyle = COLORS.inkBright;
      c.lineWidth = 1;
      c.beginPath(); c.arc(sp[0], sp[1], sw, 0, Math.PI * 2); c.stroke();
    }
  }

  function hitTest(evt) {
    var rect = field.getBoundingClientRect();
    var x = evt.clientX - rect.left, y = evt.clientY - rect.top;
    var dx = x - geo.cx, dy = y - geo.cy;
    var r = Math.sqrt(dx * dx + dy * dy);
    if (r < geo.r0 || r > geo.r0 * Math.pow(sim.q, sim.R)) return { x: x, y: y, ring: -1 };
    var ring = Math.floor(Math.log(r / geo.r0) / Math.log(sim.q));
    var a = Math.atan2(dy, dx) - rot;
    a = ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    var sec = Math.floor((a / (Math.PI * 2)) * sim.S) % sim.S;
    return { x: x, y: y, ring: Math.min(sim.R - 1, ring), sec: sec };
  }

  field.addEventListener("pointermove", function (e) {
    var h = hitTest(e);
    pointer = h.ring >= 0 ? h : null;
  });
  field.addEventListener("pointerleave", function () { pointer = null; });
  field.addEventListener("click", function (e) {
    var h = hitTest(e);
    if (h.ring < 0) return;
    if (!sim.started) { initiate(); return; }
    if (tool === "seed" || e.shiftKey) {
      sim.seedPhoton(h.ring, h.sec);
      sim.computeStats();
      updateUI(true);
      return;
    }
    var i = sim.idx(h.ring, h.sec);
    if (!sim.alive[i]) {
      // nächstgelegene lebende Entität in direkter Nachbarschaft
      for (var k = 0; k < 8; k++) { var b = sim.nb[i * 8 + k]; if (b >= 0 && sim.alive[b]) { i = b; break; } }
    }
    selected = sim.alive[i] ? i : -1;
    snapshot = selected >= 0 ? readEntity(selected) : null;
    if (observer && selected >= 0) sim.observe(h.ring, h.sec, 2, 1);
    renderInspector();
  });

  // ---------------------------------------------------------------- Liniendiagramme
  var CH = { padL: 40, padR: 48, padT: 10, padB: 22 };

  function sizeCanvas(cv, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(cv.getBoundingClientRect().width));
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + "px";
    return { w: w, h: h, dpr: dpr };
  }
  var barsBox = null;

  function niceMax(v) {
    if (v <= 10) return 10;
    var p = Math.pow(10, Math.floor(Math.log10(v)));
    var m = v / p;
    var n = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
    return n * p;
  }
  function fmt(n) { return Math.round(n).toLocaleString("de-DE"); }
  function pct(n) { return Math.round(n * 100) + " %"; }

  // cfg: { canvas, tip, height, series: [{key, color, label}], max (fest) | null, fmt }
  function LineChart(cfg) {
    this.cfg = cfg;
    this.ctx = cfg.canvas.getContext("2d");
    this.box = null;
    this.hover = null;
    var self = this;
    cfg.canvas.addEventListener("pointermove", function (e) {
      self.hover = e.clientX - cfg.canvas.getBoundingClientRect().left;
      self.draw();
    });
    cfg.canvas.addEventListener("pointerleave", function () { self.hover = null; self.draw(); });
  }
  LineChart.prototype.layout = function () { this.box = sizeCanvas(this.cfg.canvas, this.cfg.height); this.draw(); };
  LineChart.prototype.draw = function () {
    if (!this.box) return;
    var cfg = this.cfg, b = this.box, c = this.ctx, H = sim.history, tip = cfg.tip, F = cfg.fmt;
    c.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
    c.clearRect(0, 0, b.w, b.h);
    var x0 = CH.padL, x1 = b.w - CH.padR, y0 = CH.padT, y1 = b.h - CH.padB;
    var max = cfg.max;
    if (!max) {
      max = 10;
      for (var i = 0; i < H.length; i++) cfg.series.forEach(function (s) { max = Math.max(max, H[i][s.key]); });
      max = niceMax(max);
    }
    c.font = "11px 'Share Tech Mono', monospace";
    c.textBaseline = "middle";
    c.lineWidth = 1;
    for (var g = 0; g <= 2; g++) {
      var v = (max * g) / 2, y = Math.round(y1 - ((y1 - y0) * g) / 2) + 0.5;
      c.strokeStyle = COLORS.line;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.fillStyle = COLORS.inkMuted;
      c.textAlign = "right";
      c.fillText(F(v), x0 - 8, y);
    }
    if (H.length < 2) {
      c.textAlign = "left";
      c.fillStyle = COLORS.inkMuted;
      c.fillText("Wartet auf Signal …", x0 + 8, (y0 + y1) / 2);
      if (tip) tip.hidden = true;
      return;
    }
    var tA = H[0].t, tB = H[H.length - 1].t;
    function X(t) { return x0 + ((t - tA) / Math.max(1, tB - tA)) * (x1 - x0); }
    function Y(v) { return y1 - (v / max) * (y1 - y0); }
    c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.fillStyle = COLORS.inkMuted;
    c.fillText("t₁ " + tA, x0, b.h - 4);
    c.textAlign = "right";
    c.fillText("t₁ " + tB, x1, b.h - 4);

    cfg.series.forEach(function (s) {
      c.strokeStyle = s.color; c.lineWidth = 2; c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath();
      for (var j = 0; j < H.length; j++) {
        var px = X(H[j].t), py = Y(H[j][s.key]);
        if (j === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    });
    // Endpunkte + Direktlabels (Text in Tinte, nicht in Serienfarbe)
    var last = H[H.length - 1];
    var ly = cfg.series.map(function (s) { return Y(last[s.key]); });
    if (ly.length === 2 && Math.abs(ly[0] - ly[1]) < 12) { var mid = (ly[0] + ly[1]) / 2; var up = ly[0] <= ly[1] ? -6 : 6; ly[0] = mid + up; ly[1] = mid - up; }
    cfg.series.forEach(function (s, k) {
      var ex = X(last.t), ey = Y(last[s.key]);
      c.fillStyle = COLORS.surface; c.beginPath(); c.arc(ex, ey, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = s.color; c.beginPath(); c.arc(ex, ey, 4, 0, Math.PI * 2); c.fill();
      c.fillStyle = COLORS.ink; c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(F(last[s.key]), ex + 10, Math.min(y1, Math.max(y0 + 4, ly[k])));
    });

    if (this.hover !== null && tip) {
      var idx = Math.round(((this.hover - x0) / (x1 - x0)) * (H.length - 1));
      if (idx < 0 || idx >= H.length) { tip.hidden = true; return; }
      var d = H[idx], hx = X(d.t);
      c.strokeStyle = COLORS.lineStrong; c.lineWidth = 1;
      c.beginPath(); c.moveTo(Math.round(hx) + 0.5, y0); c.lineTo(Math.round(hx) + 0.5, y1); c.stroke();
      var html = "t₁ <b>" + d.t + "</b>";
      cfg.series.forEach(function (s) {
        c.fillStyle = COLORS.surface; c.beginPath(); c.arc(hx, Y(d[s.key]), 6, 0, Math.PI * 2); c.fill();
        c.fillStyle = s.color; c.beginPath(); c.arc(hx, Y(d[s.key]), 4, 0, Math.PI * 2); c.fill();
        html += "<br><i style=\"background:" + s.color + "\"></i>" + s.label + " <b>" + F(d[s.key]) + "</b>";
      });
      if (cfg.extra) html += cfg.extra(d);
      tip.innerHTML = html;
      tip.hidden = false;
      var tw = tip.offsetWidth;
      var left = hx + 12; if (left + tw > b.w) left = hx - tw - 12;
      tip.style.left = Math.max(0, left) + "px";
    } else if (tip) tip.hidden = true;
  };

  var popChart = new LineChart({
    canvas: $("chart"), tip: $("chart-tip"), height: 150, max: null, fmt: fmt,
    series: [
      { key: "coop", color: COLORS.coop, label: "Vergebende" },
      { key: "defect", color: COLORS.defect, label: "Defektierende" }
    ],
    extra: function (d) { return "<br>Σ <b>" + d.sigma.toFixed(2) + "</b> bit"; }
  });
  var rateChart = new LineChart({
    canvas: $("rate-chart"), tip: $("rate-tip"), height: 130, max: 1, fmt: pct,
    series: [
      { key: "share", color: COLORS.coop, label: "Anteil Vergebende" },
      { key: "moves", color: COLORS.moves, label: "Kooperative Züge" }
    ]
  });
  function drawChart() { popChart.draw(); rateChart.draw(); }

  // ---------------------------------------------------------------- Säulen (Tempo)
  var bars = $("bars"), bctx = bars.getContext("2d");
  function drawBars() {
    var b = barsBox, c = bctx, t = sim.stats.tempo;
    c.setTransform(b.dpr, 0, 0, b.dpr, 0, 0);
    c.clearRect(0, 0, b.w, b.h);
    var top = 18, base = b.h - 34, band = b.w / TEMPI.length;
    var max = 1; for (var i = 0; i < t.length; i++) max = Math.max(max, t[i]);
    c.strokeStyle = COLORS.line; c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, base + 0.5); c.lineTo(b.w, base + 0.5); c.stroke();
    c.font = "11px 'Share Tech Mono', monospace";
    c.textAlign = "center";
    for (var k = 0; k < TEMPI.length; k++) {
      var cx = band * k + band / 2, w = Math.min(24, band * 0.55);
      var h = (t[k] / max) * (base - top);
      if (t[k] > 0 && h < 2) h = 2;
      c.fillStyle = COLORS.tempo[k];
      roundTop(c, cx - w / 2, base - h, w, h, Math.min(4, h));
      c.fillStyle = COLORS.ink; c.textBaseline = "bottom";
      c.fillText(t[k] ? fmt(t[k]) : "–", cx, base - h - 3);
      c.textBaseline = "top";
      c.fillStyle = COLORS.ink;
      c.fillText("τ " + TEMPI[k], cx, base + 6);
      c.fillStyle = COLORS.inkMuted;
      c.fillText((TEMPI[k] / TAU_HUMAN).toFixed(2), cx, base + 20);
    }
  }
  function roundTop(c, x, y, w, h, r) {
    if (h <= 0) return;
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h);
    c.closePath();
    c.fill();
  }

  // ---------------------------------------------------------------- Panel
  var snapshot = null;
  function readEntity(i) {
    var known = 0, grudge = 0;
    for (var k = 0; k < 8; k++) {
      var b = sim.nb[i * 8 + k];
      if (b < 0 || !sim.alive[b] || sim.memBorn[i * 8 + k] !== sim.born[b] || sim.mem[i * 8 + k] < 0) continue;
      known++; if (sim.mem[i * 8 + k] === 0) grudge++;
    }
    return { strat: sim.strat[i], tk: sim.tk[i], energy: sim.energy[i], age: sim.age[i], gen: sim.gen[i], born: sim.born[i],
      moves: sim.moves[i], coopMoves: sim.coopMoves[i], lastMove: sim.lastMove[i], forgiven: sim.forgiven[i], known: known, grudge: grudge };
  }
  function renderInspector() {
    var el = $("inspector");
    if (selected < 0 || !snapshot) {
      el.innerHTML = "<p class=\"muted\">Klicke eine Entität im Feld an. Wer eine Struktur erkennt, verändert sie.</p>";
      return;
    }
    var i = selected;
    var ring = Math.floor(i / sim.S), sec = i % sim.S;
    var omega = Math.round(((sec + 0.5) / sim.S) * 360);
    // Dieselbe Entität nur, solange an diesem Ort niemand Neues geboren wurde
    var alive = sim.alive[i] && sim.born[i] === snapshot.born;
    if (alive) snapshot = readEntity(i);
    var d = snapshot;
    var tau = TEMPI[d.tk];
    var tgi = tau / TAU_HUMAN;
    var html = "<div class=\"id\"><span class=\"ex-tag-dot\" style=\"background:" + (d.strat ? COLORS.coop : COLORS.defect) + "\"></span>Entität " +
      String(i).padStart(4, "0") + "</div><dl>" +
      "<dt>Strategie</dt><dd>" + (d.strat ? "vergebende Gegenseitigkeit" : "defektiert immer") + "</dd>" +
      "<dt>Letzter Zug</dt><dd>" + (d.lastMove === 1 ? "kooperiert" : d.lastMove === 0 ? "nicht kooperiert" : "noch keiner") + "</dd>" +
      "<dt>Kooperations&shy;rate</dt><dd>" + (d.moves ? Math.round((100 * d.coopMoves) / d.moves) + " % bisher (" + d.coopMoves + " von " + d.moves + " Zügen)" : "– (noch keine Begegnung)") + "</dd>" +
      (d.strat ? "<dt>Gedächtnis</dt><dd>" + d.known + " Nachbarn bekannt" + (d.grudge ? ", " + d.grudge + " davon zuletzt nicht kooperativ" : "") + "</dd>" +
        "<dt>Vergeben</dt><dd>" + d.forgiven + "-mal</dd>" : "") +
      "<dt>Eigentempo</dt><dd>τ = " + tau + " · TGI " + tgi.toFixed(2) + (tgi < 1 ? " (schneller als der Mensch)" : tgi > 1 ? " (langsamer als der Mensch)" : " (menschliches Tempo)") + "</dd>" +
      "<dt>Energie</dt><dd>" + (alive ? d.energy.toFixed(1) : "0") + "</dd>" +
      "<dt>Alter</dt><dd>" + d.age + " eigene Takte</dd>" +
      "<dt>Generation</dt><dd>" + d.gen + (d.gen === 0 ? " (Echo des Photons)" : "") + "</dd>" +
      "<dt>Geboren</dt><dd>t₁ = " + d.born + "</dd>" +
      "<dt>Ort</dt><dd>r = " + ring + " · ω = " + omega + "°</dd></dl>";
    if (!alive) html += "<p class=\"gone\">Erloschen. Das Protokoll bleibt.</p>";
    el.innerHTML = html;
  }

  function setState(state) {
    var tag = $("state-tag");
    var tone = STATE_TONE[state] || "teal";
    tag.className = "ex-tag " + tone.split(" ").map(function (t) { return "ex-tag-" + t; }).join(" ");
    $("state-text").textContent = state;
    $("ro-state").textContent = "STATE // " + state;
  }

  function setLadder(eps) {
    var items = $("ladder").children;
    for (var i = 0; i < items.length; i++) {
      items[i].className = i < eps ? "done" : i === eps && sim.started ? "now" : "";
    }
    $("ro-eps").textContent = "ε = " + eps + " · " + Sim.EPOCHS[eps].toUpperCase();
  }

  var announceTimer = null;
  function announce(eps) {
    var el = $("announce");
    el.innerHTML = "<span class=\"a-eps\">ε = " + eps + "</span><span class=\"a-name\">" + Sim.EPOCHS[eps] + "</span><span class=\"a-text\">" + EPOCH_TEXT[eps] + "</span>";
    el.classList.add("show");
    clearTimeout(announceTimer);
    announceTimer = setTimeout(function () { el.classList.remove("show"); }, eps === 4 ? 9000 : 4200);
  }

  function renderLog() {
    if (sim.eventCount === lastEventCount) return;
    lastEventCount = sim.eventCount;
    var ol = $("log");
    var html = "";
    for (var i = sim.events.length - 1; i >= 0; i--) {
      var ev = sim.events[i];
      html += "<li class=\"k-" + ev.kind + "\"><span class=\"lt\">T+" + String(ev.t).padStart(5, "0") + "</span><span>" + ev.text + "</span></li>";
    }
    ol.innerHTML = html;
  }

  function renderTable() {
    if ($("table-wrap").hidden) return;
    var H = sim.history, html = "";
    for (var i = H.length - 1; i >= Math.max(0, H.length - 60); i -= 5) {
      html += "<tr><td>" + H[i].t + "</td><td>" + H[i].coop + "</td><td>" + H[i].defect + "</td><td>" + pct(H[i].moves) + "</td><td>" + H[i].sigma.toFixed(2) + "</td></tr>";
    }
    $("table-body").innerHTML = html;
  }

  function updateUI(force) {
    var st = sim.stats;
    $("ro-rec").textContent = "REC // T+" + String(sim.t).padStart(6, "0");
    $("m-pop").textContent = fmt(st.pop);
    $("m-coop").textContent = st.pop ? Math.round(st.coopRate * 100) + " %" : "–";
    $("m-moves").textContent = sim.moveRateEma >= 0 ? Math.round(st.moveRateEma * 100) + " %" : "–";
    $("m-rec").textContent = fmt(sim.totalReconcile);
    $("m-sigma").textContent = st.sigma.toFixed(2);
    $("m-gen").textContent = fmt(st.maxGen);
    setState(sim.state());
    if (sim.eps !== lastEps) {
      for (var e = lastEps + 1; e <= sim.eps; e++) announce(e);
      lastEps = sim.eps;
    }
    setLadder(sim.eps);
    renderLog();
    if (selected >= 0) renderInspector();
    drawChart();
    drawBars();
    renderTable();
    if (sim.started && !sim.genesis && st.pop === 0) showOverlay("unsafe");
  }

  // ---------------------------------------------------------------- Ablauf
  var overlay = $("overlay");
  function showOverlay(kind) {
    if (kind === "unsafe") {
      if (!overlay.hidden) return;
      running = false; syncRunButton();
      overlay.querySelector(".overlay-eyebrow").textContent = "UNSAFE // Signal verloren";
      overlay.querySelector(".overlay-text").textContent = "Keine Entität mehr im Feld. Das Archiv erinnert sich trotzdem.";
      $("btn-initiate").lastChild.textContent = "Neues Photon";
    } else {
      overlay.querySelector(".overlay-eyebrow").textContent = "Interface bereit";
      overlay.querySelector(".overlay-text").textContent = "Ein Photon wartet auf seine erste Schleife.";
      $("btn-initiate").lastChild.textContent = "Initiate Sequence";
    }
    overlay.hidden = false;
  }

  function initiate() {
    if (sim.started && sim.stats.pop === 0 && !sim.genesis) reset();
    overlay.hidden = true;
    sim.start();
    running = true;
    syncRunButton();
    updateUI(true);
  }

  function reset() {
    sim.reset(randomSeed());
    selected = -1; rot = 0; lastEps = 0; lastEventCount = -1;
    running = false;
    $("announce").classList.remove("show");
    showOverlay("idle");
    syncRunButton();
    updateUI(true);
    renderInspector();
  }

  function syncRunButton() {
    var btn = $("btn-run");
    var icon = btn.querySelector("i"), label = btn.querySelector("span");
    if (!sim.started) { icon.className = "ph ph-play"; label.textContent = "Initiate"; }
    else if (running) { icon.className = "ph ph-pause"; label.textContent = "Pause"; }
    else { icon.className = "ph ph-play"; label.textContent = "Weiter"; }
  }

  $("btn-initiate").addEventListener("click", initiate);
  $("btn-run").addEventListener("click", function () {
    if (!sim.started || sim.stats.pop === 0 && !sim.genesis) { initiate(); return; }
    running = !running; syncRunButton();
  });
  $("btn-step").addEventListener("click", function () {
    if (!sim.started) { overlay.hidden = true; sim.start(); }
    running = false; syncRunButton();
    sim.step(); updateUI(true);
  });
  $("btn-reset").addEventListener("click", reset);
  $("btn-table").addEventListener("click", function () {
    var w = $("table-wrap"); w.hidden = !w.hidden;
    this.setAttribute("aria-expanded", String(!w.hidden));
    renderTable();
  });

  function radioGroup(attr, onPick) {
    var btns = document.querySelectorAll("[data-" + attr + "]");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        btns.forEach(function (o) { o.setAttribute("aria-checked", String(o === b)); });
        onPick(b.getAttribute("data-" + attr));
      });
    });
  }
  radioGroup("speed", function (v) { speed = parseFloat(v); });
  radioGroup("color", function (v) { colorMode = v; });
  radioGroup("tool", function (v) { tool = v; });

  function bindSlider(id, key, digits) {
    var input = $("p-" + id), out = $("o-" + id);
    function apply() { sim.params[key] = parseFloat(input.value); out.textContent = parseFloat(input.value).toFixed(digits); }
    input.addEventListener("input", apply); apply();
  }
  bindSlider("T", "T", 1);
  bindSlider("mu", "mu", 3);
  bindSlider("light", "light", 1);
  bindSlider("delta", "delta", 1);
  bindSlider("forgive", "forgive", 2);
  bindSlider("noise", "noise", 2);
  $("p-ethik").addEventListener("change", function () { sim.params.tempoEthik = this.checked; });
  $("p-observer").addEventListener("change", function () { observer = this.checked; });

  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input, button, textarea, select")) return;
    if (e.code === "Space") { e.preventDefault(); $("btn-run").click(); }
  });

  function loop() {
    frame++;
    if (running) {
      acc += speed;
      while (acc >= 1) {
        if (pointer && observer && tool === "observe") sim.observe(pointer.ring, pointer.sec, 3, 0.6);
        sim.step();
        acc -= 1;
        if (sim.stats.pop === 0 && !sim.genesis) break;
      }
      if (sim.eps >= 4 && !reduceMotion) rot += 0.0012;
    }
    drawField();
    if (running && frame % 6 === 0) updateUI(false);
    requestAnimationFrame(loop);
  }

  function layoutAll() {
    layoutField();
    popChart.layout(); rateChart.layout();
    barsBox = sizeCanvas(bars, 132);
    drawChart(); drawBars();
  }
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { layoutAll(); });
    ro.observe(field); ro.observe($("chart"));
  } else window.addEventListener("resize", layoutAll);

  layoutAll();
  updateUI(true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { drawChart(); drawBars(); });
  requestAnimationFrame(loop);
})();
