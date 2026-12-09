/* ============================================================================
   3. PROCEDURAL WEB AUDIO: WORKING-CLASS PUB CHATTER, 80s JUKEBOX & FOLEY
   ============================================================================ */
export class PubAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.ambientMaster = null;
    this.jukeboxTimer = null;
    this.chatterTimer = null;
    this.step80s = 0;
    this.ducked = false;
    this.voiceSrc = null;
    this.voiceBus = null;
  }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.startAmbience();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.enabled = true;
    this.updateAmbientLevel();
    return true;
  }
  ensureResumed() {
    if (this.enabled && this.ctx && this.ctx.state === 'suspended') {
      try { this.ctx.resume(); } catch (_) {}
    }
  }
  toggle() {
    if (!this.ctx) return this.unlock();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
      this.enabled = true;
      this.updateAmbientLevel();
      return true;
    }
    this.enabled = !this.enabled;
    this.updateAmbientLevel();
    return this.enabled;
  }
  duckAmbience(on) {
    this.ducked = on;
    this.updateAmbientLevel();
  }
  updateAmbientLevel() {
    if (!this.ambientMaster || !this.ctx) return;
    const target = !this.enabled ? 0.0 : (this.ducked ? 0.42 : 1.0);
    this.ambientMaster.gain.setTargetAtTime(target, this.ctx.currentTime, 0.22);
  }
  startAmbience() {
    const ctx = this.ctx;
    const master = ctx.createGain();
    master.gain.value = 1.0;
    master.connect(ctx.destination);
    this.ambientMaster = master;

    // --- A. WORKING-CLASS PUB CHATTER (3 overlapping vocal-formant murmur bands + organic LFOs) ---
    const len = ctx.sampleRate * 5;
    const noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      nd[i] = (b0 + b1 + b2 + w * 0.018) * 1.45;
    }
    const chatterBus = ctx.createGain();
    chatterBus.gain.value = 0.055;
    chatterBus.connect(master);

    [
      { freq: 310, q: 1.6, rate: 0.21, depth: 0.35, gain: 0.65 }, // low bar murmur
      { freq: 720, q: 2.2, rate: 0.39, depth: 0.45, gain: 0.55 }, // warm East End voices
      { freq: 1480, q: 2.6, rate: 0.63, depth: 0.42, gain: 0.32 }, // distant conversational consonants
    ].forEach(band => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf; src.loop = true;
      src.playbackRate.value = 0.96 + Math.random() * 0.08;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = band.freq; bp.Q.value = band.q;
      const g = ctx.createGain();
      g.gain.value = band.gain;
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = band.rate;
      lfoG.gain.value = band.gain * band.depth;
      lfo.connect(lfoG).connect(g.gain);
      lfo.start();
      src.connect(bp).connect(g).connect(chatterBus);
      src.start(0, Math.random() * 3.5);
    });

    // Organic pub micro-sounds: occasional distant pint-glass clinks & warm chuckles
    const schedulePubMicro = () => {
      const waitMs = 2400 + Math.random() * 3800;
      this.chatterTimer = setTimeout(() => {
        if (this.enabled && this.ctx && this.ctx.state === 'running') {
          const t = ctx.currentTime;
          if (Math.random() < 0.48) {
            // Distant pint-glass clink
            [2180, 3640].forEach((f, idx) => {
              const o = ctx.createOscillator();
              const g = ctx.createGain();
              o.type = 'sine';
              o.frequency.setValueAtTime(f * (0.94 + Math.random() * 0.12), t);
              g.gain.setValueAtTime(0.011 / (idx + 1), t);
              g.gain.exponentialRampToValueAtTime(0.0002, t + 0.14);
              o.connect(g).connect(master);
              o.start(t); o.stop(t + 0.16);
            });
          } else {
            // Warm distant pub chuckle / conversational swell
            const bursts = 2 + Math.floor(Math.random() * 3);
            for (let k = 0; k < bursts; k++) {
              const bt = t + k * 0.11;
              const s = ctx.createBufferSource(); s.buffer = noiseBuf;
              const bp = ctx.createBiquadFilter();
              bp.type = 'bandpass'; bp.frequency.value = 520 + Math.random() * 480; bp.Q.value = 3.2;
              const g = ctx.createGain();
              g.gain.setValueAtTime(0.0005, bt);
              g.gain.linearRampToValueAtTime(0.022, bt + 0.035);
              g.gain.exponentialRampToValueAtTime(0.0005, bt + 0.095);
              s.connect(bp).connect(g).connect(master);
              s.start(bt, Math.random() * 3, 0.11);
            }
          }
        }
        schedulePubMicro();
      }, waitMs);
    };
    schedulePubMicro();

    // --- B. FAINT CATCHY 1980s PUB JUKEBOX (Corner-Speaker Synth-Pop Loop at 116 BPM) ---
    const jukeBus = ctx.createGain();
    jukeBus.gain.value = 0.044; // faint cozy corner jukebox volume!
    const jukeLP = ctx.createBiquadFilter();
    jukeLP.type = 'lowpass'; jukeLP.frequency.value = 1850; jukeLP.Q.value = 0.7;
    const jukeHP = ctx.createBiquadFilter();
    jukeHP.type = 'highpass'; jukeHP.frequency.value = 155;
    jukeBus.connect(jukeHP).connect(jukeLP).connect(master);

    // Classic upbeat 80s British synth-pop progression (C -> G -> Am -> F, 32 eighth-note steps)
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const bassSeq = [
      48, 60, 48, 60, 48, 60, 52, 55,  // C
      43, 55, 43, 55, 43, 55, 47, 50,  // G
      45, 57, 45, 57, 45, 57, 48, 52,  // Am
      41, 53, 41, 53, 43, 55, 47, 50,  // F -> G turnaround
    ];
    const leadSeq = [
      72,  0, 76, 79,  0, 76, 74, 72,  // catchy bright 80s hook
      74,  0, 71, 74,  0, 79, 76, 74,
      72,  0, 76, 81,  0, 79, 76, 72,
      74, 76, 77, 76, 74,  0, 71,  0,
    ];
    const chords = [
      [60, 64, 67], // C
      [59, 62, 67], // G
      [60, 64, 69], // Am
      [60, 65, 69], // F
    ];

    const stepMs = (60 / 116 / 2) * 1000; // 116 BPM eighth notes (~258ms)
    this.jukeboxTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const t = ctx.currentTime + 0.02;
      const i = this.step80s % 32;
      this.step80s++;

      // 1. Bouncy 80s Juno/DX octave bassline
      const bNote = bassSeq[i];
      if (bNote) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(mtof(bNote), t);
        g.gain.setValueAtTime(0.24, t);
        g.gain.exponentialRampToValueAtTime(0.002, t + 0.21);
        o.connect(g).connect(jukeBus);
        o.start(t); o.stop(t + 0.22);
      }

      // 2. Warm 80s synth pad / brass offbeat stabs
      if (i % 8 === 0 || i % 8 === 3 || i % 8 === 6) {
        const chord = chords[Math.floor(i / 8)];
        chord.forEach(n => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(mtof(n), t);
          g.gain.setValueAtTime(0.075, t);
          g.gain.exponentialRampToValueAtTime(0.002, t + 0.30);
          o.connect(g).connect(jukeBus);
          o.start(t); o.stop(t + 0.32);
        });
      }

      // 3. Catchy 80s square/pulse lead melody
      const lNote = leadSeq[i];
      if (lNote) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(mtof(lNote), t);
        g.gain.setValueAtTime(0.095, t);
        g.gain.exponentialRampToValueAtTime(0.002, t + 0.23);
        o.connect(g).connect(jukeBus);
        o.start(t); o.stop(t + 0.24);
      }

      // 4. Tight soft 80s drum machine kick (beats 1 & 3) + gated snare (beats 2 & 4)
      if (i % 4 === 0) {
        const k = ctx.createOscillator();
        const kg = ctx.createGain();
        k.type = 'sine';
        k.frequency.setValueAtTime(125, t);
        k.frequency.exponentialRampToValueAtTime(44, t + 0.08);
        kg.gain.setValueAtTime(0.32, t);
        kg.gain.exponentialRampToValueAtTime(0.002, t + 0.10);
        k.connect(kg).connect(jukeBus);
        k.start(t); k.stop(t + 0.11);
      } else if (i % 4 === 2) {
        const sn = ctx.createBufferSource(); sn.buffer = noiseBuf;
        const shp = ctx.createBiquadFilter(); shp.type = 'bandpass'; shp.frequency.value = 1350; shp.Q.value = 0.9;
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.16, t);
        sg.gain.exponentialRampToValueAtTime(0.002, t + 0.095);
        sn.connect(shp).connect(sg).connect(jukeBus);
        sn.start(t, Math.random() * 2, 0.11);
      }
    }, stepMs);
  }
  playThud(kind = 'S') {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Deep hollow sisal body
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const baseF = kind === 'BULL' ? 92 : kind === 'T' ? 142 : kind === 'D' ? 130 : 112;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseF * 1.45, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(42, baseF * 0.42), t + 0.095);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.12);

    // Sisal fiber impact transient
    const nLen = Math.floor(ctx.sampleRate * 0.045);
    const nBuf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = nBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (nLen * 0.28));
    const ns = ctx.createBufferSource(); ns.buffer = nBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = kind === 'T' ? 1350 : 900; bp.Q.value = 1.4;
    const ng = ctx.createGain(); ng.gain.value = 0.24;
    ns.connect(bp).connect(ng).connect(ctx.destination);
    ns.start(t);

    if (kind === 'T' || kind === 'BULL') {
      // Crisp dart-flight snap overtone
      const snap = ctx.createOscillator();
      const sg = ctx.createGain();
      snap.type = 'sine';
      snap.frequency.setValueAtTime(kind === 'BULL' ? 520 : 760, t);
      snap.frequency.exponentialRampToValueAtTime(240, t + 0.055);
      sg.gain.setValueAtTime(0.09, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      snap.connect(sg).connect(ctx.destination);
      snap.start(t); snap.stop(t + 0.065);
    }
  }
  playWireTink(withFloorClatter = false) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // 1. Sharp tungsten-on-steel spider-wire impact transient (bright metallic snap)
    const cLen = Math.floor(ctx.sampleRate * 0.018);
    const cBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
    const cd = cBuf.getChannelData(0);
    for (let i = 0; i < cLen; i++) cd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (cLen * 0.22));
    const cs = ctx.createBufferSource(); cs.buffer = cBuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3600;
    const cg = ctx.createGain(); cg.gain.value = 0.28;
    cs.connect(hp).connect(cg).connect(ctx.destination);
    cs.start(t);

    // 2. Ringing inharmonic steel-wire "CLINK / TING!" harmonics
    [2740, 4490, 6820, 9120].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx === 0 ? 'triangle' : 'sine';
      o.frequency.setValueAtTime(f * (0.98 + Math.random() * 0.04), t);
      o.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.19);
      g.gain.setValueAtTime(0.11 / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0007, t + 0.21 - idx * 0.025);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.23);
    });

    // 3. Soft pub-floor double-tap clatter as the bounced dart hits the floor below the board
    if (withFloorClatter) {
      [0.36, 0.50].forEach((offset, bIdx) => {
        const bt = t + offset;
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(bIdx === 0 ? 220 : 175, bt);
        o.frequency.exponentialRampToValueAtTime(72, bt + 0.045);
        g.gain.setValueAtTime(bIdx === 0 ? 0.12 : 0.065, bt);
        g.gain.exponentialRampToValueAtTime(0.001, bt + 0.055);
        o.connect(g).connect(ctx.destination);
        o.start(bt); o.stop(bt + 0.06);
      });
    }
  }
  playChalk() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const nLen = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      const env = Math.sin((i / nLen) * Math.PI);
      const rasp = 0.6 + 0.4 * Math.sin(i * 0.09);
      d[i] = (Math.random() * 2 - 1) * env * rasp;
    }
    const s = ctx.createBufferSource(); s.buffer = buf;
    const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 3400; hp.Q.value = 2.6;
    const g = ctx.createGain(); g.gain.value = 0.075;
    s.connect(hp).connect(g).connect(ctx.destination);
    s.start(t);
  }
  playBell(tone = 'ok') {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const freqs = tone === 'ok' ? [880, 1765, 2642] : tone === 'timeout' ? [520, 1042] : [660, 1320];
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime((tone === 'ok' ? 0.09 : 0.065) / (i + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (tone === 'ok' ? 0.55 : 0.35));
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.6);
    });
  }
  playApplause() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const nLen = Math.floor(ctx.sampleRate * 0.9);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      const u = i / nLen;
      const env = Math.sin(u * Math.PI) * Math.pow(1 - u, 0.55);
      const flutter = 0.65 + 0.35 * Math.sin(i * 0.015) * Math.cos(i * 0.004);
      d[i] = (Math.random() * 2 - 1) * env * flutter;
    }
    const s = ctx.createBufferSource(); s.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1150; bp.Q.value = 0.9;
    const g = ctx.createGain(); g.gain.value = 0.095;
    s.connect(bp).connect(g).connect(ctx.destination);
    s.start(t);
  }
  playSweetSpot() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [1046.5, 1318.5, 1568.0, 2093.0].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t + idx * 0.025);
      g.gain.setValueAtTime(0.065 / (idx * 0.4 + 1), t + idx * 0.025);
      g.gain.exponentialRampToValueAtTime(0.0006, t + idx * 0.025 + 0.24);
      o.connect(g).connect(ctx.destination);
      o.start(t + idx * 0.025); o.stop(t + idx * 0.025 + 0.26);
    });
  }
  playCrowdRoar(intensity = 1.0) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const dur = 1.35 * Math.min(1.5, intensity);
    const nLen = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      const u = i / nLen;
      const env = Math.sin(Math.min(1, u * 3.5) * (Math.PI / 2)) * Math.pow(1 - u, 0.7);
      const cheer = 0.72 + 0.28 * Math.sin(i * 0.012) * Math.cos(i * 0.003);
      d[i] = (Math.random() * 2 - 1) * env * cheer;
    }
    [620, 1280, 2250].forEach((freq, idx) => {
      const s = ctx.createBufferSource(); s.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = freq; bp.Q.value = idx === 0 ? 1.1 : 1.6;
      const g = ctx.createGain(); g.gain.value = (idx === 0 ? 0.14 : 0.085) * intensity;
      s.connect(bp).connect(g).connect(ctx.destination);
      s.start(t);
    });
    // Rising victorious brass fanfare triad!
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      const st = t + idx * 0.07;
      o.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.065 * intensity, st);
      g.gain.exponentialRampToValueAtTime(0.0006, st + 0.42);
      o.connect(g).connect(ctx.destination);
      o.start(st); o.stop(st + 0.45);
    });
  }
  playPubGroan() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Cheeky falling "ooohhh!" pub groan on 26 Breakfast / Bust!
    [320, 240].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.66, t + 0.48);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 640;
      g.gain.setValueAtTime(0.045 / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.52);
      o.connect(lp).connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 0.55);
    });
  }
  playHeartbeat() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [0, 0.22].forEach((off, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(idx === 0 ? 74 : 62, t + off);
      o.frequency.exponentialRampToValueAtTime(34, t + off + 0.14);
      g.gain.setValueAtTime(idx === 0 ? 0.20 : 0.14, t + off);
      g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.16);
      o.connect(g).connect(ctx.destination);
      o.start(t + off); o.stop(t + off + 0.18);
    });
  }
  playBeatLock(zone = 'green', beatStep = 1) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const stepMult = beatStep === 3 ? 1.38 : beatStep === 2 ? 1.18 : 1.0;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = zone === 'green' ? 'triangle' : zone === 'amber' ? 'sine' : 'sawtooth';
    const baseF = zone === 'green' ? 560 : zone === 'amber' ? 400 : 210;
    const f = baseF * stepMult;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(zone === 'green' ? f * 1.16 : f * 0.84, t + 0.07);
    g.gain.setValueAtTime(zone === 'red' ? 0.08 : 0.095, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.082);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.088);
  }
  playOchePause(rhythmStreak = 0) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Subtle tactile brass/wood detent tick when hitting STTP's Drawback Pause (keeps eyes on the 3D board!)
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const baseF = rhythmStreak >= 2 ? 620 : rhythmStreak === 1 ? 540 : 470;
    o.type = 'triangle';
    o.frequency.setValueAtTime(baseF, t);
    o.frequency.exponentialRampToValueAtTime(baseF * 1.18, t + 0.055);
    g.gain.setValueAtTime(0.085, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.072);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.078);
  }
  playOcheTick(isSweet = false, overheld = false) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Soft Golf-Clash style auditory cadence metronome pulse as the release arc passes sweet spot or turnarounds!
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = overheld ? 'sawtooth' : 'sine';
    const f = overheld ? 260 : isSweet ? 780 : 390;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * (isSweet ? 1.12 : 0.88), t + 0.036);
    g.gain.setValueAtTime(isSweet ? 0.068 : 0.042, t);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 0.042);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + 0.048);
  }
  playOcheRelease(zone = 'green', rhythmStreak = 0) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Soft airy tungsten release flick + harmonic chime matching release window cleanliness
    const nLen = Math.floor(ctx.sampleRate * 0.07);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / nLen) * Math.PI) * 0.5;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = zone === 'green' ? 1950 : 1250; bp.Q.value = 1.6;
    const ng = ctx.createGain(); ng.gain.value = 0.14;
    src.connect(bp).connect(ng).connect(ctx.destination);
    src.start(t);
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    const semi = Math.min(4, rhythmStreak * 2);
    const pitchMult = Math.pow(2, semi / 12);
    o.type = zone === 'green' ? 'triangle' : zone === 'amber' ? 'sine' : 'sawtooth';
    const f0 = (zone === 'green' ? 660 : zone === 'amber' ? 460 : 240) * pitchMult;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(zone === 'green' ? f0 * 1.24 : f0 * 0.82, t + 0.075);
    og.gain.setValueAtTime(zone === 'red' ? 0.07 : 0.095, t);
    og.gain.exponentialRampToValueAtTime(0.0008, t + 0.092);
    o.connect(og).connect(ctx.destination);
    o.start(t); o.stop(t + 0.098);
  }
  playFlightClack() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Crisp high-frequency polycarbonate flight & tungsten barrel clack on tight dart grouping!
    const nLen = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (nLen * 0.16));
    const s = ctx.createBufferSource(); s.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3400; bp.Q.value = 3.2;
    const g = ctx.createGain(); g.gain.value = 0.24;
    s.connect(bp).connect(g).connect(ctx.destination);
    s.start(t);
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(2450, t);
    o.frequency.exponentialRampToValueAtTime(1420, t + 0.032);
    og.gain.setValueAtTime(0.09, t);
    og.gain.exponentialRampToValueAtTime(0.0008, t + 0.038);
    o.connect(og).connect(ctx.destination);
    o.start(t); o.stop(t + 0.042);
  }
  setTensionHush(active) {
    if (this.tensionHushed === active) return;
    this.tensionHushed = active;
    if (!this.ambientMaster || !this.ctx) return;
    const t = this.ctx.currentTime;
    const target = this.ducked ? 0.22 : (active ? 0.30 : 1.0);
    try {
      this.ambientMaster.gain.cancelScheduledValues(t);
      this.ambientMaster.gain.setTargetAtTime(target, t, 0.28);
    } catch (_) {}
  }
  playDeepBreath() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Calming 0.72s oche exhale sigh + soft warm composure chord!
    const nLen = Math.floor(ctx.sampleRate * 0.75);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      const u = i / nLen;
      const env = Math.sin(Math.min(1, u * 4.0) * (Math.PI / 2)) * Math.pow(1 - u, 1.35);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(920, t);
    bp.frequency.exponentialRampToValueAtTime(420, t + 0.7); bp.Q.value = 1.6;
    const g = ctx.createGain(); g.gain.value = 0.14;
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(t);
    [293.66, 440.0].forEach((f, idx) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t + 0.08);
      og.gain.setValueAtTime(0.001, t + 0.08);
      og.gain.linearRampToValueAtTime(0.032 / (idx + 1), t + 0.26);
      og.gain.exponentialRampToValueAtTime(0.0005, t + 0.72);
      o.connect(og).connect(ctx.destination);
      o.start(t + 0.08); o.stop(t + 0.76);
    });
  }
  playPubGasp() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Collective East End pub "OOOOOH!" gasp when kissing the wire on a Match Dart!
    const nLen = Math.floor(ctx.sampleRate * 0.65);
    const buf = ctx.createBuffer(1, nLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      const u = i / nLen;
      const env = Math.sin(Math.min(1, u * 5.0) * (Math.PI / 2)) * Math.pow(1 - u, 1.1);
      d[i] = (Math.random() * 2 - 1) * env;
    }
    [480, 960].forEach((freq, idx) => {
      const s = ctx.createBufferSource(); s.buffer = buf;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 1.15, t);
      bp.frequency.exponentialRampToValueAtTime(freq * 0.74, t + 0.58);
      bp.Q.value = 3.2;
      const g = ctx.createGain(); g.gain.value = idx === 0 ? 0.16 : 0.085;
      s.connect(bp).connect(g).connect(ctx.destination);
      s.start(t);
    });
  }
  playGolden44Chime() {
    if (!this.enabled || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - (this._lastG44ChimeAt || 0) < 1800) return;
    this._lastG44ChimeAt = nowMs;
    const ctx = this.ctx, t = ctx.currentTime;
    // Signature gilded harp/celesta sparkle whenever "Golden 44" is mentioned!
    [659.25, 830.61, 987.77, 1318.51].forEach((freq, idx) => {
      const start = t + idx * 0.058;
      const o = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(freq, start);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(freq * 2, start);
      const g2 = ctx.createGain(); g2.gain.value = 0.22;
      g.gain.setValueAtTime(0.0005, start);
      g.gain.linearRampToValueAtTime(0.088 - idx * 0.008, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, start + 0.48);
      o.connect(g);
      o2.connect(g2).connect(g);
      g.connect(ctx.destination);
      o.start(start); o2.start(start);
      o.stop(start + 0.50); o2.stop(start + 0.50);
    });
  }
  playStreakChime(streak = 1) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Warm subtle brass/bell confirmation stepping up a C-major pentatonic scale (clamped 1..6)
    const pentatonic = [0, 2, 4, 7, 9, 12];
    const stepIdx = Math.max(1, Math.min(6, Math.floor(Number(streak) || 1))) - 1;
    const freq = 523.25 * Math.pow(2, pentatonic[stepIdx] / 12);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, t);
    lp.Q.value = 0.7;
    lp.connect(ctx.destination);

    // Warm bell fundamental
    const body = ctx.createOscillator();
    const bg = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(freq, t);
    bg.gain.setValueAtTime(0.0005, t);
    bg.gain.linearRampToValueAtTime(0.044, t + 0.014);
    bg.gain.exponentialRampToValueAtTime(0.0005, t + 0.27);
    body.connect(bg).connect(lp);
    body.start(t); body.stop(t + 0.29);

    // Subtle brass harmonic overtone
    const brass = ctx.createOscillator();
    const brg = ctx.createGain();
    brass.type = 'triangle';
    brass.frequency.setValueAtTime(freq * 2, t);
    brg.gain.setValueAtTime(0.0005, t);
    brg.gain.linearRampToValueAtTime(0.014, t + 0.012);
    brg.gain.exponentialRampToValueAtTime(0.0005, t + 0.15);
    brass.connect(brg).connect(lp);
    brass.start(t); brass.stop(t + 0.17);

    // Faint pub-bell shimmer partial
    const ping = ctx.createOscillator();
    const pg = ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(freq * 3, t);
    pg.gain.setValueAtTime(0.0005, t);
    pg.gain.linearRampToValueAtTime(0.0055, t + 0.008);
    pg.gain.exponentialRampToValueAtTime(0.0004, t + 0.085);
    ping.connect(pg).connect(lp);
    ping.start(t); ping.stop(t + 0.095);
  }
  playFlowTierUp(tier = 'sharp') {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const isInFlow = tier === 'in_flow' || tier === 'flow';

    const busLP = ctx.createBiquadFilter();
    busLP.type = 'lowpass';
    busLP.Q.value = 0.85;
    busLP.connect(ctx.destination);

    if (!isInFlow) {
      // 55% DIALLED IN ('sharp'): warm harmonic brass swell (G4 -> C5 perfect fourth/fifth bloom)
      busLP.frequency.setValueAtTime(620, t);
      busLP.frequency.exponentialRampToValueAtTime(1650, t + 0.18);
      busLP.frequency.exponentialRampToValueAtTime(860, t + 0.56);

      [392.0, 523.25].forEach((freq, idx) => {
        const st = t + idx * 0.045;
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const g = ctx.createGain();
        const g2 = ctx.createGain();
        o1.type = 'triangle';
        o1.frequency.setValueAtTime(freq, st);
        o2.type = 'sawtooth';
        o2.frequency.setValueAtTime(freq * 1.003, st); // warm brass chorus detune
        g2.gain.value = 0.28;
        g.gain.setValueAtTime(0.0005, st);
        g.gain.linearRampToValueAtTime(0.046 - idx * 0.004, st + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0005, st + 0.54);
        o1.connect(g);
        o2.connect(g2).connect(g);
        g.connect(busLP);
        o1.start(st); o2.start(st);
        o1.stop(st + 0.57); o2.stop(st + 0.57);
      });
      return;
    }

    // 85% IN THE ZONE ('in_flow'): rich 3-note golden pub chord (C5 - E5 - G5) with warm brass + bell glow
    busLP.frequency.setValueAtTime(900, t);
    busLP.frequency.exponentialRampToValueAtTime(2400, t + 0.22);
    busLP.frequency.exponentialRampToValueAtTime(1150, t + 0.82);

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const st = t + idx * 0.055;
      const body = ctx.createOscillator();
      const brass = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const g = ctx.createGain();
      const gBrass = ctx.createGain();
      const gBell = ctx.createGain();

      body.type = 'triangle';
      body.frequency.setValueAtTime(freq, st);
      brass.type = 'sawtooth';
      brass.frequency.setValueAtTime(freq * 0.5 * 1.002, st); // subtle warm octave-below brass foundation
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, st);

      gBrass.gain.value = 0.22;
      gBell.gain.value = 0.18;

      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.048 - idx * 0.004, st + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.72);

      body.connect(g);
      brass.connect(gBrass).connect(g);
      bell.connect(gBell).connect(g);
      g.connect(busLP);

      body.start(st); brass.start(st); bell.start(st);
      body.stop(st + 0.76); brass.stop(st + 0.76); bell.stop(st + 0.76);
    });
  }
  playClutchSave() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Quick uplifting 2-note rescue chime (G5 -> C6) for Flow recovery
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, t);
    lp.Q.value = 0.7;
    lp.connect(ctx.destination);

    [
      { freq: 783.99, off: 0.0, peak: 0.048, dur: 0.20 },
      { freq: 1046.5, off: 0.082, peak: 0.058, dur: 0.34 },
    ].forEach((n) => {
      const st = t + n.off;
      const o = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const g = ctx.createGain();
      const g2 = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(n.freq, st);
      o2.type = 'triangle';
      o2.frequency.setValueAtTime(n.freq * 2, st);
      g2.gain.value = 0.18;

      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(n.peak, st + 0.011);
      g.gain.exponentialRampToValueAtTime(0.0005, st + n.dur);

      o.connect(g);
      o2.connect(g2).connect(g);
      g.connect(lp);
      o.start(st); o2.start(st);
      o.stop(st + n.dur + 0.02); o2.stop(st + n.dur + 0.02);
    });
  }
  playZoneSurge() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Whole-room Zone Surge: warm pub brass chord swell + celebratory pint-glass clinks!
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2400, t);
    lp.Q.value = 0.7;
    lp.connect(ctx.destination);
    [261.63, 329.63, 392.0, 523.25].forEach((freq, idx) => {
      const st = t + idx * 0.045;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = idx === 3 ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(freq, st);
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.038 - idx * 0.004, st + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0004, st + 0.68);
      o.connect(g).connect(lp);
      o.start(st); o.stop(st + 0.72);
    });
    // Twin celebratory pint-glass clinks
    [0.09, 0.21].forEach((off, k) => {
      const ct = t + off;
      [2340, 3890].forEach((f, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f * (1 + k * 0.06), ct);
        g.gain.setValueAtTime(0.018 / (idx + 1), ct);
        g.gain.exponentialRampToValueAtTime(0.0002, ct + 0.16);
        o.connect(g).connect(ctx.destination);
        o.start(ct); o.stop(ct + 0.18);
      });
    });
  }
  playStumperConquered() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Crisp 3-note triumph fanfare when conquering a previously missed bed/sum!
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(2800, t); lp.Q.value = 0.6;
    lp.connect(ctx.destination);
    [
      { freq: 523.25, off: 0.0,  dur: 0.16 },
      { freq: 659.25, off: 0.09, dur: 0.16 },
      { freq: 783.99, off: 0.18, dur: 0.34 },
    ].forEach((n) => {
      const st = t + n.off;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(n.freq, st);
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.052, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, st + n.dur);
      o.connect(g).connect(lp);
      o.start(st); o.stop(st + n.dur + 0.02);
    });
  }
  ensureVoiceBus() {
    if (!this.ctx) return null;
    if (this.voiceBus) return this.voiceBus;
    const ctx = this.ctx;
    // Clean, intimate studio vocal bus for Qwen3-TTS cast (Trev, Bev & Kev) — zero boxy slapback/comb-filter!
    const input = ctx.createGain();
    input.gain.value = 1.04;
    const warm = ctx.createBiquadFilter();
    warm.type = 'peaking'; warm.frequency.value = 210; warm.Q.value = 0.9; warm.gain.value = 0.8;
    const pres = ctx.createBiquadFilter();
    pres.type = 'peaking'; pres.frequency.value = 3000; pres.Q.value = 1.1; pres.gain.value = 1.4;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 11200;
    const out = ctx.createGain(); out.gain.value = 0.98;

    input.connect(warm).connect(pres).connect(lp).connect(out).connect(ctx.destination);
    this.voiceBus = input;
    return input;
  }
  stopVoice() {
    if (this.voiceSrc) {
      try {
        this.voiceSrc.onended = null;
        this.voiceSrc.stop();
        this.voiceSrc.disconnect();
      } catch (_) {}
      this.voiceSrc = null;
    }
    this.duckAmbience(false);
  }
  playVoiceBuffer(audioBuffer, { rate = 1.0, onStart = null, onEnd = null } = {}) {
    if (!this.enabled || !this.ctx || !audioBuffer) {
      if (onEnd) onEnd();
      return false;
    }
    this._voicePlaySeq = (this._voicePlaySeq || 0) + 1;
    const mySeq = this._voicePlaySeq;
    const startPlayback = () => {
      if (mySeq !== this._voicePlaySeq) return;
      if (!this.enabled || !this.ctx) {
        if (onEnd) onEnd();
        return;
      }
      this.stopVoice();
      const bus = this.ensureVoiceBus();
      const src = this.ctx.createBufferSource();
      src.buffer = audioBuffer;
      src.playbackRate.value = rate;
      src.connect(bus);
      this.voiceSrc = src;
      this.duckAmbience(true);
      if (onStart) onStart();
      src.onended = () => {
        if (this.voiceSrc === src) {
          this.voiceSrc = null;
          this.duckAmbience(false);
        }
        if (onEnd) onEnd();
      };
      // Schedule 18ms ahead so freshly resumed WebAudio contexts never glitch/double-attack syllable #1
      const when = Math.max(this.ctx.currentTime + 0.018, 0.018);
      src.start(when);
    };
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().then(startPlayback).catch(() => { if (mySeq === this._voicePlaySeq && onEnd) onEnd(); });
      return true;
    }
    startPlayback();
    return true;
  }
}
export const audio = new PubAudio();

// Highlight every mention of "Golden 44" / "The Golden 44" with a shimmering gold badge + signature sparkle chime!
export const GOLDEN_44_RE = /\b(?:The\s+)?Golden\s+44\b/gi;
export function formatRichPubText(rawText, { playChime = false } = {}) {
  const s = String(rawText ?? '');
  const escaped = s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  let matched = false;
  const html = escaped.replace(GOLDEN_44_RE, (m) => {
    matched = true;
    return `<span class="golden-44-glint">✦ ${m} ✦</span>`;
  });
  if (matched && playChime && audio && audio.ctx) {
    audio.playGolden44Chime();
  }
  return html;
}
