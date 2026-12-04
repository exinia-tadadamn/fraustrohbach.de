// Chronogenese – Simulationskern (ohne DOM)
(function (root) {
  "use strict";
  var TEMPI = [1, 2, 3, 4, 6, 8];

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function Sim(opts) {
    opts = opts || {};
    this.S = opts.sectors || 96;
    this.ratio = opts.ratio || 10;               // r_aussen / r_innen
    this.q = 1 + (2 * Math.PI) / this.S;         // geometrische Ringfolge (log-polar)
    this.R = Math.floor(Math.log(this.ratio) / Math.log(this.q));
    this.N = this.S * this.R;
    this.params = Object.assign({
      T: 4.2,            // Versuchung (Defektion gegen Kooperation)
      m: 0.9,            // Stoffwechsel pro eigenem Takt
      mu: 0.02,          // Mutationsrate
      delta: 0.6,        // gewünschte Tempo-Fehlanpassung (log2)
      tempoEthik: true,
      light: 0.6,        // Energie des Photonenstrahls
      beamWidth: 0.5,    // Breite des Strahls (rad)
      beamSpeed: 0.012,  // Umlauf (rad/Tick)
      birthCost: 4,
      lifespan: 90,      // in eigenen Takten
      m0: 0.08,          // Grundumsatz pro Tick (unabhängig vom Tempo)
      kappa: 6,          // Beobachterkopplung
      forgive: 0.1,      // Vergebung: Wahrscheinlichkeit, nach einem Verrat wieder zu kooperieren
      noise: 0.05        // Fehlsignal: Wahrscheinlichkeit, dass ein Zug verkehrt ankommt
    }, opts.params || {});
    this.seed = opts.seed || 1;
    this.alloc();
    this.buildNeighbors();
    this.reset(this.seed);
  }

  Sim.TEMPI = TEMPI;

  Sim.prototype.alloc = function () {
    var N = this.N;
    this.alive = new Uint8Array(N);
    this.strat = new Uint8Array(N);   // 1 = vergebende Gegenseitigkeit, 0 = defektiert immer
    this.tk = new Uint8Array(N);      // Index in TEMPI
    this.phase = new Uint8Array(N);
    this.energy = new Float32Array(N);
    this.age = new Uint16Array(N);
    this.gen = new Uint16Array(N);
    this.lin = new Uint32Array(N);
    this.born = new Uint32Array(N);
    this.attn = new Float32Array(N);
    this.next = new Uint8Array(N);
    this.nb = new Int32Array(N * 8);
    this.rev = new Int8Array(N * 8);      // welcher Platz bin ich in der Liste meines Nachbarn
    this.mem = new Int8Array(N * 8);      // letzter gesehener Zug des Nachbarn: -1 unbekannt, 0 Verrat, 1 Kooperation
    this.memBorn = new Uint32Array(N * 8); // Geburtszeit des Nachbarn, an den sich die Erinnerung richtet
    this.moves = new Uint32Array(N);      // Züge bisher
    this.coopMoves = new Uint32Array(N);  // davon kooperativ
    this.lastMove = new Int8Array(N);     // letzter eigener Zug (-1 noch keiner)
    this.forgiven = new Uint32Array(N);   // wie oft diese Entität vergeben hat
  };

  Sim.prototype.idx = function (ring, sec) {
    sec = ((sec % this.S) + this.S) % this.S;
    return ring * this.S + sec;
  };

  Sim.prototype.buildNeighbors = function () {
    var S = this.S, R = this.R, nb = this.nb;
    for (var r = 0; r < R; r++) for (var s = 0; s < S; s++) {
      var i = r * S + s, k = 0;
      for (var dr = -1; dr <= 1; dr++) for (var ds = -1; ds <= 1; ds++) {
        if (!dr && !ds) continue;
        var rr = r + dr;
        nb[i * 8 + k++] = (rr < 0 || rr >= R) ? -1 : this.idx(rr, s + ds);
      }
    }
    for (var a = 0; a < this.N; a++) for (var ka = 0; ka < 8; ka++) {
      var b = nb[a * 8 + ka];
      this.rev[a * 8 + ka] = -1;
      if (b < 0) continue;
      for (var kb = 0; kb < 8; kb++) if (nb[b * 8 + kb] === a) { this.rev[a * 8 + ka] = kb; break; }
    }
  };

  Sim.prototype.reset = function (seed) {
    this.rand = mulberry32(seed >>> 0);
    this.alive.fill(0); this.energy.fill(0); this.age.fill(0); this.attn.fill(0);
    this.mem.fill(-1); this.memBorn.fill(0); this.moves.fill(0); this.coopMoves.fill(0);
    this.lastMove.fill(-1); this.forgiven.fill(0);
    this.totalReconcile = 0; this.totalForgive = 0; this.moveRateEma = -1;
    this.tickMoves = 0; this.tickCoopMoves = 0; this.tickReconcile = 0;
    this.t = 0;
    this.lineages = 1;
    this.eps = 0;
    this.started = false;
    this.genesis = false;
    this.photon = { theta: 0, ring: -1.5, windings: 0 };
    this.beam = 0;
    this.stats = this.emptyStats();
    this.history = [];
    this.events = [];
    this.eventCount = 0;
    this.coopRun = 0; this.contact = false; this.everContact = false;
    this.popRun = 0; this.sigmaRun = 0; this.mixRun = 0; this.extinct = false;
    this.loopHashes = new Map();
    this.loop = null;
  };

  Sim.prototype.emptyStats = function () {
    return { pop: 0, coop: 0, defect: 0, tempo: [0, 0, 0, 0, 0, 0], sigma: 0, coopRate: 0, maxGen: 0, lineagesAlive: 0, moveRate: 0, moveRateEma: 0, reconcile: 0 };
  };

  Sim.prototype.log = function (kind, text) {
    this.events.push({ t: this.t, kind: kind, text: text });
    this.eventCount++;
    if (this.events.length > 200) this.events.shift();
  };

  Sim.prototype.start = function () {
    if (this.started) return;
    this.started = true;
    this.genesis = true;
    this.log("photon", "Photon emittiert. RPDL-Schleife geschlossen.");
  };

  // Resonanz zweier Tempi (Axiom 3: kontrollierte Fehlanpassung)
  Sim.prototype.resonance = function (ka, kb) {
    if (!this.params.tempoEthik) return 1;
    var a = TEMPI[ka], b = TEMPI[kb];
    var l = Math.abs(Math.log2(a / b)) - this.params.delta;
    return Math.exp(-(l * l) / 1.28);
  };

  Sim.prototype.place = function (i, strat, tk, energy, lin, gen) {
    this.alive[i] = 1;
    this.strat[i] = strat;
    this.tk[i] = tk;
    this.phase[i] = Math.floor(this.rand() * 8);
    this.energy[i] = energy;
    this.age[i] = 0;
    this.lin[i] = lin;
    this.gen[i] = gen;
    this.born[i] = this.t;
    this.resetMemory(i);
  };

  // Eine neue Entität kennt noch niemanden und hat noch keinen Zug gemacht
  Sim.prototype.resetMemory = function (i) {
    for (var k = 0; k < 8; k++) this.mem[i * 8 + k] = -1;
    this.moves[i] = 0; this.coopMoves[i] = 0; this.lastMove[i] = -1; this.forgiven[i] = 0;
  };

  // Was die Entität i ihrem Nachbarn auf Platz k zeigen will (vor dem Fehlsignal)
  Sim.prototype.intend = function (i, k, b) {
    if (!this.strat[i]) return 0;                       // Defektierer: nie
    var j = i * 8 + k;
    var seen = this.memBorn[j] === this.born[b] ? this.mem[j] : -1;
    if (seen !== 0) return 1;                           // erste Begegnung oder zuletzt kooperiert: kooperieren
    if (this.rand() < this.params.forgive) {            // zuletzt verraten: meistens zurückhalten, manchmal vergeben
      this.forgiven[i]++; this.totalForgive++;
      return 1;
    }
    return 0;
  };

  // Eine Begegnung zwischen i und seinem Nachbarn b (Platz k). Liefert i's Ertrag.
  Sim.prototype.encounter = function (i, k, b, T) {
    var j = i * 8 + k, rk = this.rev[j], jb = b * 8 + rk;
    var hadGrudgeI = this.memBorn[j] === this.born[b] && this.mem[j] === 0;
    var hadGrudgeB = this.memBorn[jb] === this.born[i] && this.mem[jb] === 0;
    var mi = this.intend(i, k, b), mb = this.intend(b, rk, i);
    var noise = this.params.noise;
    if (this.rand() < noise) mi = 1 - mi;               // Fehlsignal: der Zug kommt verkehrt an
    if (this.rand() < noise) mb = 1 - mb;
    // beide merken sich, was sie gesehen haben
    this.mem[j] = mb; this.memBorn[j] = this.born[b];
    this.mem[jb] = mi; this.memBorn[jb] = this.born[i];
    this.moves[i]++; this.coopMoves[i] += mi; this.lastMove[i] = mi;
    this.moves[b]++; this.coopMoves[b] += mb; this.lastMove[b] = mb;
    this.tickMoves += 2; this.tickCoopMoves += mi + mb;
    // Versöhnung: Es gab einen Groll, jetzt kooperieren beide wieder
    if ((hadGrudgeI || hadGrudgeB) && mi && mb) {
      this.tickReconcile++; this.totalReconcile++;
      if (this.totalReconcile === 1) this.log("contact", "Erste Versöhnung: Ein Verrat wurde vergeben, beide kooperieren wieder.");
      else if (this.totalReconcile === 1000 || this.totalReconcile === 100000)
        this.log("contact", this.totalReconcile + " Versöhnungen. Das Feld lernt zu vergeben.");
    }
    if (mi) return mb ? 3 : 0;
    return mb ? T : 1;
  };

  Sim.prototype.mutate = function (i, strat, tk) {
    var mu = this.params.mu * (1 + this.params.kappa * this.attn[i]);
    if (this.rand() < mu) strat = 1 - strat;
    if (this.rand() < mu) {
      tk += this.rand() < 0.5 ? -1 : 1;
      if (tk < 0) tk = 0; if (tk >= TEMPI.length) tk = TEMPI.length - 1;
    }
    return [strat, tk];
  };

  // Photon säen (Klick in das Feld)
  Sim.prototype.seedPhoton = function (ring, sec) {
    var lin = ++this.lineages;
    for (var dr = -1; dr <= 1; dr++) for (var ds = -2; ds <= 2; ds++) {
      var rr = ring + dr; if (rr < 0 || rr >= this.R) continue;
      if (this.rand() < 0.6) {
        var i = this.idx(rr, sec + ds);
        var g = this.mutate(i, 1, 0);
        this.place(i, g[0], g[1], this.params.birthCost, lin, 0);
      }
    }
    this.log("photon", "Photon gesät bei r=" + ring + ", ω=" + Math.round((sec / this.S) * 360) + "°.");
  };

  Sim.prototype.stepGenesis = function () {
    var ph = this.photon, P = this.params;
    var windings = 3;
    ph.theta += 0.09;
    ph.ring = -1.5 + (ph.theta / (2 * Math.PI)) * (this.R / windings);
    var w = Math.floor(ph.theta / (2 * Math.PI));
    if (w > ph.windings) {
      ph.windings = w;
      this.log("photon", "Umlauf " + w + " – das Photon begegnet seinem Echo.");
    }
    if (ph.ring >= 0) {
      var r = Math.round(ph.ring);
      var s = Math.round((ph.theta / (2 * Math.PI)) * this.S);
      for (var dr = -1; dr <= 1; dr++) {
        var rr = r + dr; if (rr < 0 || rr >= this.R) continue;
        if (this.rand() < 0.55) {
          var i = this.idx(rr, s + Math.floor(this.rand() * 3) - 1);
          var g = this.mutate(i, this.rand() < 0.85 ? 1 : 0, 0);
          // Echos tragen die Schleifentiefe als Tempo
          var tk = Math.min(TEMPI.length - 1, g[1] + Math.floor(this.rand() * (ph.windings + 1)));
          this.place(i, g[0], tk, P.birthCost, 1, 0);
        }
      }
    }
    if (ph.ring >= this.R - 1) {
      this.genesis = false;
      this.log("phase", "Photon zerfällt in Licht. Der Strahl beginnt zu kreisen.");
    }
  };

  Sim.prototype.step = function () {
    if (!this.started) return;
    this.t++;
    var P = this.params;
    if (this.genesis) this.stepGenesis();
    var N = this.N, S = this.S, nb = this.nb;
    var alive = this.alive, strat = this.strat, tk = this.tk, energy = this.energy, t = this.t;

    // Licht
    if (!this.genesis) {
      this.beam = (this.beam + P.beamSpeed) % (2 * Math.PI);
      if (P.light > 0) {
        var half = P.beamWidth / 2;
        var s0 = Math.floor(((this.beam - half) / (2 * Math.PI)) * S);
        var s1 = Math.ceil(((this.beam + half) / (2 * Math.PI)) * S);
        for (var s = s0; s <= s1; s++) {
          var ss = ((s % S) + S) % S;
          for (var r = 0; r < this.R; r++) {
            var j = r * S + ss;
            if (alive[j]) energy[j] += P.light / (s1 - s0 + 1) * 3;
          }
        }
      }
    }

    // Spiele & Stoffwechsel (jede Zelle nach eigener Uhr)
    var T = P.T;
    this.next.set(alive);
    var next = this.next;
    this.tickMoves = 0; this.tickCoopMoves = 0; this.tickReconcile = 0;
    for (var i = 0; i < N; i++) {
      if (!alive[i]) continue;
      energy[i] -= P.m0;
      var p = TEMPI[tk[i]];
      if ((t + this.phase[i]) % p !== 0) continue;
      var pay = 0, n = 0;
      for (var k = 0; k < 8; k++) {
        var b = nb[i * 8 + k];
        if (b < 0 || !alive[b]) continue;
        n++;
        pay += this.encounter(i, k, b, T) * this.resonance(tk[i], tk[b]);
      }
      energy[i] += pay / 4 - P.m;
      this.age[i]++;
      if (energy[i] <= 0 || this.age[i] > P.lifespan || n >= 7) next[i] = 0;
    }
    // Langsame Zellen zehren zwischen ihren Takten vom Grundumsatz
    for (var d = 0; d < N; d++) if (alive[d] && energy[d] <= -P.birthCost) next[d] = 0;

    // Geburten (in leere Zellen, Elternteil = energiereichster Nachbar)
    for (var e = 0; e < N; e++) {
      if (alive[e]) continue;
      var cnt = 0, best = -1, be = P.birthCost * 2;
      for (var k2 = 0; k2 < 8; k2++) {
        var b2 = nb[e * 8 + k2];
        if (b2 < 0 || !alive[b2] || !next[b2]) continue;
        cnt++;
        if (energy[b2] > be) { be = energy[b2]; best = b2; }
      }
      if (best >= 0 && cnt >= 1 && cnt <= 3) {
        energy[best] -= P.birthCost;
        var g = this.mutate(e, strat[best], tk[best]);
        next[e] = 2; // 2 = in diesem Takt geboren (kann noch nicht Elternteil sein)
        this.strat[e] = g[0]; this.tk[e] = g[1];
        this.lin[e] = this.lin[best];
        this.phase[e] = Math.floor(this.rand() * 8);
        energy[e] = P.birthCost;
        this.age[e] = 0;
        this.gen[e] = this.gen[best] + 1;
        this.born[e] = t;
        this.resetMemory(e);
      }
    }
    for (var z = 0; z < N; z++) {
      alive[z] = next[z] ? 1 : 0;
      if (!alive[z]) energy[z] = 0;
    }
    // Aufmerksamkeit klingt ab
    for (var a = 0; a < N; a++) if (this.attn[a] > 0) this.attn[a] *= 0.9;

    this.computeStats();
    this.checkLoop();
    this.checkMilestones();
  };

  Sim.prototype.computeStats = function () {
    var st = this.emptyStats();
    var cls = new Float64Array(12);
    for (var i = 0; i < this.N; i++) {
      if (!this.alive[i]) continue;
      st.pop++;
      if (this.strat[i]) st.coop++; else st.defect++;
      st.tempo[this.tk[i]]++;
      cls[this.tk[i] * 2 + this.strat[i]]++;
      if (this.gen[i] > st.maxGen) st.maxGen = this.gen[i];
    }
    var H = 0;
    if (st.pop) for (var c = 0; c < 12; c++) if (cls[c]) { var pp = cls[c] / st.pop; H -= pp * Math.log2(pp); }
    st.sigma = H;
    st.coopRate = st.pop ? st.coop / st.pop : 0;
    // Kooperationsrate der tatsächlichen Züge (vorläufig, geglättet)
    if (this.tickMoves) {
      st.moveRate = this.tickCoopMoves / this.tickMoves;
      this.moveRateEma = this.moveRateEma < 0 ? st.moveRate : this.moveRateEma * 0.9 + st.moveRate * 0.1;
    } else st.moveRate = this.moveRateEma < 0 ? 0 : this.moveRateEma;
    st.moveRateEma = Math.max(0, this.moveRateEma);
    st.reconcile = this.tickReconcile;
    this.stats = st;
    if (this.t % 4 === 0) {
      this.history.push({ t: this.t, coop: st.coop, defect: st.defect, sigma: H, share: st.coopRate, moves: st.moveRateEma });
      if (this.history.length > 300) this.history.shift();
    }
  };

  Sim.prototype.checkLoop = function () {
    if (this.genesis) return;
    var h = 2166136261;
    for (var i = 0; i < this.N; i++) {
      var v = this.alive[i] ? 1 + this.strat[i] + 2 * this.tk[i] : 0;
      h ^= v; h = Math.imul(h, 16777619);
    }
    h >>>= 0;
    var prev = this.loopHashes.get(h);
    if (prev !== undefined && !this.loop) {
      this.loop = { period: this.t - prev, at: this.t };
      this.log("loop", "LOOP erkannt, Periode " + (this.t - prev) + ". Plutonio hat es von außen gesehen.");
    }
    this.loopHashes.set(h, this.t);
    if (this.loopHashes.size > 600) this.loopHashes.delete(this.loopHashes.keys().next().value);
  };

  var EPOCHS = [
    "Photon",
    "Echo",
    "Agenten",
    "Chronomorphen",
    "Universum"
  ];
  Sim.EPOCHS = EPOCHS;

  Sim.prototype.checkMilestones = function () {
    var st = this.stats;
    // CONTACT misst das Verhalten, nicht die Gesinnung: tatsächlich kooperative Züge
    if (this.eps >= 2 && st.moveRateEma >= 0.6 && st.pop > 40) this.coopRun++; else this.coopRun = 0;
    var wasContact = this.contact;
    this.contact = this.coopRun >= 200;
    if (this.contact && !wasContact) {
      this.everContact = true;
      this.log("contact", "CONTACT bestätigt: Über 60 % der Züge sind seit 200 Takten kooperativ.");
    }
    if (!this.contact && wasContact) this.log("drift", "Kontakt abgerissen. Drift beginnt.");

    var up = -1;
    if (this.eps === 0 && !this.genesis && st.pop > 40) { this.popRun++; if (this.popRun > 60) up = 1; }
    else if (this.eps === 1) {
      // Agenten: Sie erinnern sich, halten sich nach Verrat zurück und vergeben
      if (st.pop >= 120 && st.reconcile > 0) this.mixRun++; else this.mixRun = 0;
      if (this.mixRun >= 150) up = 2;
    }
    else if (this.eps === 2) {
      var classes = 0;
      for (var k = 0; k < 6; k++) if (st.tempo[k] >= 0.03 * st.pop) classes++;
      if (classes >= 4) up = 3;
    } else if (this.eps === 3) {
      if (this.everContact && st.sigma >= 1.6) this.sigmaRun++; else this.sigmaRun = 0;
      if (this.sigmaRun >= 300) up = 4;
    }
    if (up > 0) {
      this.eps = up;
      this.log("epoch", "ε = " + up + " · " + EPOCHS[up]);
    }
    if (st.pop === 0 && !this.genesis && !this.extinct) {
      this.extinct = true;
      this.log("unsafe", "Signal verloren. Keine Entität mehr im Feld.");
    }
    if (st.pop > 0) this.extinct = false;
  };

  Sim.prototype.state = function () {
    if (!this.started) return "IDLE";
    if (this.genesis) return "LISTENING";
    if (this.stats.pop === 0) return "UNSAFE";
    if (this.contact) return "CONTACT";
    if (this.everContact) return "DRIFT";
    return "TUNING";
  };

  Sim.prototype.observe = function (ring, sec, radius, amount) {
    for (var dr = -radius; dr <= radius; dr++) for (var ds = -radius; ds <= radius; ds++) {
      var rr = ring + dr; if (rr < 0 || rr >= this.R) continue;
      var d = Math.sqrt(dr * dr + ds * ds) / radius; if (d > 1) continue;
      var i = this.idx(rr, sec + ds);
      this.attn[i] = Math.max(this.attn[i], amount * (1 - d));
    }
  };

  root.ChronoSim = Sim;
  if (typeof module !== "undefined") module.exports = Sim;
})(typeof window !== "undefined" ? window : globalThis);
