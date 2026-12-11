import { audio } from './mix.mjs?v=72';

// Zero-latency Qwen3-TTS East End Pub Family Voice Pack (309 Trev, Bev & Kev MP3s in assets/trev_voice/*.mp3)
export class StudioClipEngine {
  constructor() {
    this.cache = new Map(); // clipId -> AudioBuffer
    this.inFlight = new Map(); // clipId -> Promise<AudioBuffer|null>
    this.latestReqId = 0;
    this.lastPlayedId = null;
    this.lastPlayedAt = 0;
  }
  cancelPending() {
    this.latestReqId++;
  }
  async loadClip(clipId) {
    if (!clipId) return null;
    if (this.cache.has(clipId)) return this.cache.get(clipId);
    if (this.inFlight.has(clipId)) return this.inFlight.get(clipId);
    const p = (async () => {
      try {
        if (!audio.ctx && audio.enabled) audio.unlock();
        if (!audio.ctx) return null;
        const resp = await fetch(`assets/trev_voice/${clipId}.mp3?v=72`);
        if (!resp.ok) return null;
        const ab = await resp.arrayBuffer();
        const buf = await audio.ctx.decodeAudioData(ab.slice(0));
        this.cache.set(clipId, buf);
        return buf;
      } catch (_) {
        return null;
      } finally {
        this.inFlight.delete(clipId);
      }
    })();
    this.inFlight.set(clipId, p);
    return p;
  }
  preload(ids = []) {
    ids.forEach(id => { this.loadClip(id); });
  }
  async play(clipId, { onStart, onEnd, onFallback, onAudioMeta, forceReplay = false } = {}) {
    if (!clipId) { if (onFallback) onFallback(); return false; }
    // Guard against rapid duplicate triggers of the exact same clip (which would chop word #1 and restart from 0ms)
    const now = performance.now();
    if (!forceReplay && audio.voiceSrc && this.lastPlayedId === clipId && (now - this.lastPlayedAt) < 900) {
      return true;
    }
    const reqId = ++this.latestReqId;
    const buf = await this.loadClip(clipId);
    if (reqId !== this.latestReqId) return true; // superseded by newer callout
    if (!buf) {
      if (onFallback) onFallback();
      return false;
    }
    if (onAudioMeta) { try { onAudioMeta(buf.duration); } catch (_) {} }
    this.lastPlayedId = clipId;
    this.lastPlayedAt = performance.now();
    audio.playVoiceBuffer(buf, { rate: 1.0, onStart, onEnd });
    return true;
  }
}
export const trevClips = new StudioClipEngine();

export const KOKORO_VOICES = {
  bm_george: { id: 'bm_george', label: 'George', desc: 'Lively cheeky UK pub banter', rate: 1.05 },
  bm_lewis:  { id: 'bm_lewis',  label: 'Lewis',  desc: 'Deep warm East End gravel',  rate: 1.03 },
  bm_daniel: { id: 'bm_daniel', label: 'Daniel', desc: 'Seasoned pub darts regular', rate: 1.04 },
  bm_fable:  { id: 'bm_fable',  label: 'Fable',  desc: 'Theatrical TV darts caller', rate: 1.05 },
};

export class KokoroVoiceEngine {
  constructor() {
    this.status = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
    this.progressPct = 0;
    this.errorMsg = '';
    this.worker = null;
    this.directTts = null;
    this.cache = new Map(); // key: voice|text -> AudioBuffer
    this.latestReqId = 0;
    this.pendingMeta = new Map();
    this.listeners = new Set();
  }
  onState(fn) { this.listeners.add(fn); }
  emit() {
    for (const fn of this.listeners) {
      try { fn(this.status, this.progressPct, this.errorMsg); } catch (_) {}
    }
  }
  buildWorkerSource() {
    return `
      let tts = null;
      let busy = false;
      let nextJob = null;
      const CDN_URLS = [
        'https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.min.js',
        'https://esm.sh/kokoro-js@1.2.1'
      ];
      async function importKokoro() {
        let lastErr = null;
        for (const url of CDN_URLS) {
          try { return await import(url); } catch (e) { lastErr = e; }
        }
        throw lastErr || new Error('Failed to load kokoro-js');
      }
      async function runNext() {
        if (busy || !nextJob || !tts) return;
        const job = nextJob;
        nextJob = null;
        busy = true;
        try {
          const out = await tts.generate(job.text, { voice: job.voice });
          const raw = out.audio || out.data;
          const samples = raw instanceof Float32Array ? new Float32Array(raw) : Float32Array.from(raw);
          const sr = out.sampling_rate || 24000;
          self.postMessage({ type: 'audio', id: job.id, key: job.key, samples, sampleRate: sr }, [samples.buffer]);
        } catch (err) {
          self.postMessage({ type: 'gen_error', id: job.id, message: String(err && err.message || err) });
        } finally {
          busy = false;
          if (nextJob) runNext();
        }
      }
      self.onmessage = async (e) => {
        const msg = e.data || {};
        if (msg.type === 'init') {
          if (tts) { self.postMessage({ type: 'ready' }); return; }
          try {
            const mod = await importKokoro();
            const KokoroTTS = mod.KokoroTTS || (mod.default && mod.default.KokoroTTS);
            if (!KokoroTTS) throw new Error('KokoroTTS export missing');
            const fileProg = {};
            tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
              dtype: 'q8',
              device: 'wasm',
              progress_callback: (p) => {
                if (!p) return;
                if (p.file && typeof p.progress === 'number') {
                  fileProg[p.file] = p.progress;
                  const vals = Object.values(fileProg);
                  const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
                  self.postMessage({ type: 'progress', pct: Math.min(99, Math.max(1, avg)) });
                } else if (typeof p.progress === 'number') {
                  self.postMessage({ type: 'progress', pct: Math.min(99, Math.max(1, Math.round(p.progress))) });
                }
              },
            });
            self.postMessage({ type: 'ready' });
          } catch (err) {
            self.postMessage({ type: 'init_error', message: String(err && err.message || err) });
          }
        } else if (msg.type === 'speak') {
          nextJob = msg;
          runNext();
        }
      };
    `;
  }
  async load() {
    if (this.status === 'ready' || this.status === 'loading') return;
    this.status = 'loading';
    this.progressPct = 2;
    this.errorMsg = '';
    this.emit();

    // Run Kokoro-82M inside an inline ES-module Web Worker so Three.js & the Accuracy Gauge never drop a frame!
    try {
      const blob = new Blob([this.buildWorkerSource()], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      const w = new Worker(url, { type: 'module' });
      this.worker = w;
      w.onmessage = (e) => {
        const msg = e.data || {};
        if (msg.type === 'progress') {
          this.progressPct = msg.pct || this.progressPct;
          this.emit();
        } else if (msg.type === 'ready') {
          this.status = 'ready';
          this.progressPct = 100;
          this.emit();
        } else if (msg.type === 'init_error') {
          this.worker = null;
          try { w.terminate(); } catch (_) {}
          this.loadDirectFallback(msg.message);
        } else if (msg.type === 'audio') {
          this.onSamplesReady(msg.id, msg.key, msg.samples, msg.sampleRate);
        } else if (msg.type === 'gen_error') {
          const meta = this.pendingMeta.get(msg.id);
          this.pendingMeta.delete(msg.id);
          if (meta && meta.onFallback) meta.onFallback();
        }
      };
      w.onerror = () => {
        if (this.status === 'loading') {
          this.worker = null;
          try { w.terminate(); } catch (_) {}
          this.loadDirectFallback('Worker module unavailable');
        }
      };
      w.postMessage({ type: 'init' });
    } catch (err) {
      this.loadDirectFallback(String(err && err.message || err));
    }
  }
  async loadDirectFallback(priorReason) {
    try {
      const mod = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.min.js');
      const KokoroTTS = mod.KokoroTTS || (mod.default && mod.default.KokoroTTS);
      this.directTts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
        dtype: 'q8',
        device: 'wasm',
        progress_callback: (p) => {
          if (p && typeof p.progress === 'number') {
            this.progressPct = Math.min(99, Math.max(1, Math.round(p.progress)));
            this.emit();
          }
        },
      });
      this.status = 'ready';
      this.progressPct = 100;
      this.emit();
    } catch (err) {
      this.status = 'error';
      this.errorMsg = String(err && err.message || priorReason || 'Could not load Kokoro-82M');
      this.emit();
    }
  }
  cacheBuffer(key, buf) {
    if (this.cache.has(key)) this.cache.delete(key);
    this.cache.set(key, buf);
    if (this.cache.size > 80) {
      const oldest = this.cache.keys().next().value;
      this.cache.delete(oldest);
    }
  }
  onSamplesReady(id, key, samples, sampleRate) {
    const meta = this.pendingMeta.get(id);
    this.pendingMeta.delete(id);
    if (!audio.ctx || !samples || !samples.length) return;
    const buf = audio.ctx.createBuffer(1, samples.length, sampleRate || 24000);
    buf.copyToChannel(samples, 0);
    this.cacheBuffer(key, buf);
    if (id === this.latestReqId && meta && audio.enabled) {
      audio.playVoiceBuffer(buf, { rate: meta.rate || 1.04, onStart: meta.onStart, onEnd: meta.onEnd });
    }
  }
  cancelPending() {
    this.latestReqId++;
    this.pendingMeta.clear();
    audio.stopVoice();
  }
  async speak(text, voiceId = 'bm_george', { rate = 1.04, onStart = null, onEnd = null, onFallback = null } = {}) {
    if (this.status !== 'ready') {
      if (onFallback) onFallback();
      return false;
    }
    const clean = String(text || '').trim();
    if (!clean) return false;
    const key = `${voiceId}|${clean}`;
    const reqId = ++this.latestReqId;

    // 0ms instant cache hit for repeated Trev banter!
    if (this.cache.has(key)) {
      const buf = this.cache.get(key);
      audio.playVoiceBuffer(buf, { rate, onStart, onEnd });
      return true;
    }

    this.pendingMeta.set(reqId, { rate, onStart, onEnd, onFallback });
    if (this.worker) {
      this.worker.postMessage({ type: 'speak', id: reqId, key, text: clean, voice: voiceId });
      return true;
    }
    if (this.directTts) {
      try {
        const out = await this.directTts.generate(clean, { voice: voiceId });
        const raw = out.audio || out.data;
        const samples = raw instanceof Float32Array ? raw : Float32Array.from(raw);
        this.onSamplesReady(reqId, key, samples, out.sampling_rate || 24000);
        return true;
      } catch (_) {
        this.pendingMeta.delete(reqId);
        if (onFallback) onFallback();
      }
    }
    return false;
  }
}
export const kokoro = new KokoroVoiceEngine();
