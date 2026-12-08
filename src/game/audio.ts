// Procedural Web Audio API sound engine (zero external audio files, headset-mic lo-fi vibe)

class SelpoAudioEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  private radioInterval: number | null = null;
  public radioPlaying = false;
  private nogganoInterval: number | null = null;
  public nogganoPlaying = false;
  private nogganoVolume = 0.85;
  private nogganoAudioEl: HTMLAudioElement | null = null;
  private nogganoTrackUrl: string | null = null;
  public customNogganoTrackName: string | null = null;
  public nogganoCurrentLyric = '«Застрахуй братуху, застрахуй!»';
  private nogganoLyricListeners = new Set<(lyric: string) => void>();
  private nogganoTrackListeners = new Set<(name: string | null) => void>();
  private nogganoDbLoaded = false;
  private piyalaInterval: number | null = null;
  public piyalaPlaying = false;
  private piyalaVolume = 0.65;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playSquelch() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playStoneThrow() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playStoneHit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playCash() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [660, 880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.1, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.13);
    });
  }

  public playWhistle() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, now);
    lfo.frequency.setValueAtTime(28, now);
    lfoGain.gain.setValueAtTime(140, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);
    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.36);
    osc.stop(now + 0.36);
  }

  public playMeow() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.linearRampToValueAtTime(780, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.25);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  // Realistic synthesized cat hiss ("ШШШШХ!") using filtered white noise burst
  public playCatHiss() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.45;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1900, now);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.exponentialRampToValueAtTime(2200, now + dur);
    bp.Q.setValueAtTime(2.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  }

  public playCrocSnap() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playBusHorn() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [185, 233].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  public playPhoneNotify() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.09, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.15);
    });
  }

  public playLockpick() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  // Lo-fi "headset microphone" Babka Zinaida gibberish + optional Russian SpeechSynthesis
  public playBabkaHeadsetVoice(text: string) {
    const ctx = this.ensureCtx();
    if (ctx) {
      const now = ctx.currentTime;
      // Static mic click + 4 raspy syllables
      const syllables = [290, 340, 250, 310];
      syllables.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f + (text.length % 40), now + idx * 0.085);
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now + idx * 0.085);
        filter.Q.setValueAtTime(3.2, now + idx * 0.085);
        gain.gain.setValueAtTime(0.07, now + idx * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.085 + 0.075);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 0.08);
      });
    }

    if (!this.muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ru-RU';
        utter.pitch = 1.25;
        utter.rate = 1.08;
        utter.volume = 0.6;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore if browser blocks speechSynthesis
      }
    }
  }

  public playClayKnead(strong = false) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(strong ? 130 : 185, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    gain.gain.setValueAtTime(strong ? 0.18 : 0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playGunshot() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Sharp supersonic crack + low barrel thump
    const crack = ctx.createOscillator();
    const crackGain = ctx.createGain();
    crack.type = 'sawtooth';
    crack.frequency.setValueAtTime(620, now);
    crack.frequency.exponentialRampToValueAtTime(55, now + 0.11);
    crackGain.gain.setValueAtTime(0.28, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    crack.connect(crackGain);
    crackGain.connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 0.14);

    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(140, now);
    boom.frequency.exponentialRampToValueAtTime(34, now + 0.22);
    boomGain.gain.setValueAtTime(0.24, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.25);
  }

  public playShellClink() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + 0.18;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3100, now);
    osc.frequency.exponentialRampToValueAtTime(2400, now + 0.05);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playReload() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Mag release click -> mag insert -> metallic slide/bolt rack
    [
      { freq: 920, delay: 0, dur: 0.055, type: 'triangle' as OscillatorType, vol: 0.1 },
      { freq: 540, delay: 0.22, dur: 0.08, type: 'square' as OscillatorType, vol: 0.09 },
      { freq: 1180, delay: 0.42, dur: 0.06, type: 'triangle' as OscillatorType, vol: 0.11 },
      { freq: 1460, delay: 0.5, dur: 0.07, type: 'sawtooth' as OscillatorType, vol: 0.08 },
    ].forEach((step) => {
      const t = now + step.delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = step.type;
      osc.frequency.setValueAtTime(step.freq, t);
      osc.frequency.exponentialRampToValueAtTime(step.freq * 0.65, t + step.dur);
      gain.gain.setValueAtTime(step.vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + step.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + step.dur + 0.01);
    });
  }

  public playDryFire() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.035);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playCarWashSpray() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.42;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2900, now);
    bp.frequency.linearRampToValueAtTime(1800, now + dur);
    bp.Q.setValueAtTime(1.5, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  }

  public playHeal() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554, 659].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.11, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.24);
    });
  }

  public playMeleeHit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.1);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playEngineStart() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.25);
    osc.frequency.linearRampToValueAtTime(95, now + 0.45);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playWasted() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 185, 146.8].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.22);
      gain.gain.setValueAtTime(0.16, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.46);
    });
  }

  public playCigaretteLight() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playMopHit() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.18);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playGavel() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 780].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.14, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.24);
    });
  }

  public playMetroEcho() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(58, now);
    osc.frequency.linearRampToValueAtTime(84, now + 0.45);
    osc.frequency.linearRampToValueAtTime(48, now + 0.9);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  public playPitBikeFart(volumeScale = 1) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.max(0.015, Math.min(0.18, 0.12 * volumeScale));
    const pulses = 4;
    for (let i = 0; i < pulses; i++) {
      const t = now + i * 0.048;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(72 + (i % 2) * 18 + Math.random() * 14, t);
      osc.frequency.exponentialRampToValueAtTime(44, t + 0.045);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, t);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.046);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.048);
    }
  }

  public playBikeCrash() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Pole metallic clang + mud body thud
    const clang = ctx.createOscillator();
    const clangGain = ctx.createGain();
    clang.type = 'triangle';
    clang.frequency.setValueAtTime(640, now);
    clang.frequency.exponentialRampToValueAtTime(160, now + 0.28);
    clangGain.gain.setValueAtTime(0.24, now);
    clangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    clang.connect(clangGain);
    clangGain.connect(ctx.destination);
    clang.start(now);
    clang.stop(now + 0.31);

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sawtooth';
    thud.frequency.setValueAtTime(95, now + 0.05);
    thud.frequency.exponentialRampToValueAtTime(32, now + 0.32);
    thudGain.gain.setValueAtTime(0.22, now + 0.05);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now + 0.05);
    thud.stop(now + 0.35);
  }

  public playSnusBuzz() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Tin snap + deep headrush sweep
    const snap = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(1280, now);
    snap.frequency.exponentialRampToValueAtTime(340, now + 0.05);
    snapGain.gain.setValueAtTime(0.11, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    snap.connect(snapGain);
    snapGain.connect(ctx.destination);
    snap.start(now);
    snap.stop(now + 0.07);

    const buzz = ctx.createOscillator();
    const buzzGain = ctx.createGain();
    buzz.type = 'sine';
    buzz.frequency.setValueAtTime(140, now + 0.06);
    buzz.frequency.linearRampToValueAtTime(310, now + 0.25);
    buzz.frequency.exponentialRampToValueAtTime(95, now + 0.45);
    buzzGain.gain.setValueAtTime(0.12, now + 0.06);
    buzzGain.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
    buzz.connect(buzzGain);
    buzzGain.connect(ctx.destination);
    buzz.start(now + 0.06);
    buzz.stop(now + 0.47);
  }

  public playWaterSpray() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  }

  public playSmgShot() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.085;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.Q.setValueAtTime(1.0, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.06);
    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playDroneBuzz() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc.frequency.setValueAtTime(126, now);
    osc2.frequency.setValueAtTime(131, now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.4);
    osc2.stop(now + 0.4);
  }

  public playExplosion() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.85;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now);
    lp.frequency.exponentialRampToValueAtTime(70, now + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);

    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(95, now);
    boom.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    boomGain.gain.setValueAtTime(0.35, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.6);
  }

  public playSplash(volume = 1) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.18;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, now);
    bp.Q.setValueAtTime(1.1, now);
    const gain = ctx.createGain();
    const vol = Math.max(0.05, Math.min(1.5, volume));
    gain.gain.setValueAtTime(0.08 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  }

  public playJump() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(275, now + 0.11);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playLand() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public toggleRadioChanson(forceState?: boolean): boolean {
    const next = forceState !== undefined ? forceState : !this.radioPlaying;
    this.radioPlaying = next;

    if (this.radioInterval !== null) {
      window.clearInterval(this.radioInterval);
      this.radioInterval = null;
    }

    if (next && !this.muted) {
      const chords = [
        [220, 261.63, 329.63], // Am
        [174.61, 220, 261.63], // F
        [146.83, 220, 293.66], // Dm
        [164.81, 207.65, 246.94], // E
      ];
      let step = 0;
      const playBeat = () => {
        if (this.muted || !this.radioPlaying) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        const chord = chords[step % chords.length];
        const now = ctx.currentTime;
        // Bass + gentle lo-fi guitar strum
        chord.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = i === 0 ? 'triangle' : 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + i * 0.03);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(650, now);
          gain.gain.setValueAtTime(i === 0 ? 0.06 : 0.025, now + i * 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.03);
          osc.stop(now + 0.7);
        });
        step++;
      };
      playBeat();
      this.radioInterval = window.setInterval(playBeat, 720);
    }
    return this.radioPlaying;
  }

  public playRepairWrench() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [420, 610, 480, 740].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + i * 0.08 + 0.06);
      gain.gain.setValueAtTime(0.14, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.08);
    });
  }

  public playFuelPump() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(340, now + 0.42);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  public playSodaFizz() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.38;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.55));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2800, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(hp);
    hp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + dur);
  }

  public playBankAlarm() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 880 : 660, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.21);
    }
  }

  public playAmbulanceSiren() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.linearRampToValueAtTime(920, now + 0.25);
    osc.frequency.linearRampToValueAtTime(620, now + 0.5);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.54);
  }

  private openNogganoDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open('gta_selpo_noggano_audio', 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('tracks')) {
          db.createObjectStore('tracks');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('IDB error'));
    });
  }

  public async initCustomNogganoFromStorage(): Promise<string | null> {
    if (this.nogganoDbLoaded) return this.customNogganoTrackName;
    this.nogganoDbLoaded = true;
    try {
      const db = await this.openNogganoDb();
      const record = await new Promise<{ name: string; blob: Blob } | undefined>((resolve, reject) => {
        const tx = db.transaction('tracks', 'readonly');
        const req = tx.objectStore('tracks').get('noggano_main');
        req.onsuccess = () => resolve(req.result as { name: string; blob: Blob } | undefined);
        req.onerror = () => reject(req.error);
      });
      if (record && record.blob) {
        if (this.nogganoTrackUrl) URL.revokeObjectURL(this.nogganoTrackUrl);
        this.nogganoTrackUrl = URL.createObjectURL(record.blob);
        this.customNogganoTrackName = record.name;
        this.nogganoTrackListeners.forEach((cb) => cb(this.customNogganoTrackName));
      }
    } catch {
      // ignore storage errors
    }
    return this.customNogganoTrackName;
  }

  public async setCustomNogganoTrack(file: File): Promise<string> {
    if (this.nogganoTrackUrl) URL.revokeObjectURL(this.nogganoTrackUrl);
    this.nogganoTrackUrl = URL.createObjectURL(file);
    this.customNogganoTrackName = file.name;
    this.nogganoDbLoaded = true;
    try {
      const db = await this.openNogganoDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('tracks', 'readwrite');
        tx.objectStore('tracks').put({ name: file.name, blob: file }, 'noggano_main');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // still playable in-session
    }
    this.nogganoTrackListeners.forEach((cb) => cb(this.customNogganoTrackName));
    if (this.nogganoPlaying) {
      this.toggleNogganoConcert(true);
    }
    return file.name;
  }

  public async clearCustomNogganoTrack(): Promise<void> {
    if (this.nogganoAudioEl) {
      this.nogganoAudioEl.pause();
      this.nogganoAudioEl.src = '';
    }
    if (this.nogganoTrackUrl) {
      URL.revokeObjectURL(this.nogganoTrackUrl);
      this.nogganoTrackUrl = null;
    }
    this.customNogganoTrackName = null;
    try {
      const db = await this.openNogganoDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('tracks', 'readwrite');
        tx.objectStore('tracks').delete('noggano_main');
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // ignore
    }
    this.nogganoTrackListeners.forEach((cb) => cb(null));
    if (this.nogganoPlaying) {
      this.toggleNogganoConcert(true);
    }
  }

  public subscribeNogganoLyric(cb: (lyric: string) => void): () => void {
    this.nogganoLyricListeners.add(cb);
    return () => this.nogganoLyricListeners.delete(cb);
  }

  public subscribeNogganoTrack(cb: (name: string | null) => void): () => void {
    this.nogganoTrackListeners.add(cb);
    return () => this.nogganoTrackListeners.delete(cb);
  }

  public setNogganoVolume(vol01: number) {
    this.nogganoVolume = Math.max(0.04, Math.min(1, vol01));
    if (this.nogganoAudioEl) {
      this.nogganoAudioEl.volume = this.muted ? 0 : this.nogganoVolume;
    }
  }

  private startNogganoSynthLoop() {
    if (this.nogganoInterval !== null) {
      window.clearInterval(this.nogganoInterval);
      this.nogganoInterval = null;
    }
    // 90 BPM 16th-note groove inspired by "Застрахуй братуху" (Dm - C - Bb - A acoustic/Rhodes + 808 + boom-bap)
    const bassNotes = [
      73.42, 0, 73.42, 0, 110.0, 0, 73.42, 87.31,
      65.41, 0, 65.41, 0, 98.0, 0, 65.41, 73.42,
      58.27, 0, 58.27, 0, 87.31, 0, 58.27, 65.41,
      55.0, 0, 55.0, 82.41, 110.0, 0, 69.3, 65.41,
    ];
    const riffNotes = [
      587.33, 0, 523.25, 440.0, 0, 349.23, 440.0, 523.25,
      523.25, 0, 392.0, 329.63, 0, 261.63, 392.0, 440.0,
      466.16, 0, 349.23, 293.66, 0, 349.23, 466.16, 440.0,
      440.0, 0, 329.63, 277.18, 329.63, 440.0, 554.37, 0,
    ];
    const chords = [
      [293.66, 349.23, 440.0], // Dm
      [261.63, 329.63, 392.0], // C
      [233.08, 293.66, 349.23], // Bb
      [220.0, 277.18, 329.63], // A
    ];
    const bars = [
      '«Застрахуй братуху, застрахуй!»',
      '«Застрахуй, эй — по любасу застрахуй!»',
      '«Камень на Оби, вся деревня у софитов!»',
      '«Золотая Бэха у сцены — даём жару!»',
    ];
    let step = 0;

    const emitLyricAndMc = (barIdx: number) => {
      const line = bars[barIdx % bars.length];
      this.nogganoCurrentLyric = line;
      this.nogganoLyricListeners.forEach((cb) => cb(line));
      if (
        !this.muted &&
        !this.nogganoTrackUrl &&
        barIdx % 2 === 0 &&
        this.nogganoVolume > 0.25 &&
        typeof window !== 'undefined' &&
        'speechSynthesis' in window
      ) {
        try {
          if (!window.speechSynthesis.speaking) {
            const utter = new SpeechSynthesisUtterance(line.replace(/[«»]/g, ''));
            utter.lang = 'ru-RU';
            utter.rate = 1.02;
            utter.pitch = 0.72;
            utter.volume = Math.min(0.65, 0.45 * this.nogganoVolume);
            window.speechSynthesis.speak(utter);
          }
        } catch {
          // ignore speech synthesis blockers
        }
      }
    };

    const playStep = () => {
      if (this.muted || !this.nogganoPlaying) return;
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = this.nogganoVolume;
      const idx = step % 32;
      const beat16 = step % 16;

      if (step % 16 === 0) {
        emitLyricAndMc(Math.floor(step / 16));
      }

      // Boom-bap Kick (0, 3, 6, 8, 11)
      if (beat16 === 0 || beat16 === 3 || beat16 === 6 || beat16 === 8 || beat16 === 11) {
        const kOsc = ctx.createOscillator();
        const kGain = ctx.createGain();
        kOsc.type = 'sine';
        kOsc.frequency.setValueAtTime(132, now);
        kOsc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
        kGain.gain.setValueAtTime(0.24 * vol, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        kOsc.connect(kGain);
        kGain.connect(ctx.destination);
        kOsc.start(now);
        kOsc.stop(now + 0.17);
      }

      // Crisp Snare + Clap (4 and 12)
      if (beat16 === 4 || beat16 === 12) {
        const dur = 0.11;
        const bSize = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, bSize, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < bSize; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bSize * 0.34));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1850, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.14 * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur);
      }

      // Closed Hi-Hat 8th pulse
      if (step % 2 === 0) {
        const dur = 0.032;
        const bSize = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, bSize, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < bSize; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bSize * 0.25));
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(6800, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime((beat16 % 4 === 2 ? 0.055 : 0.032) * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        src.connect(hp);
        hp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        src.stop(now + dur);
      }

      // 808 Sub Bass
      const bFreq = bassNotes[idx];
      if (bFreq > 0) {
        const bOsc = ctx.createOscillator();
        const bGain = ctx.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bFreq, now);
        bGain.gain.setValueAtTime(0.16 * vol, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        bOsc.connect(bGain);
        bGain.connect(ctx.destination);
        bOsc.start(now);
        bOsc.stop(now + 0.29);
      }

      // Acoustic/Rhodes Pluck Lead Riff
      const rFreq = riffNotes[idx];
      if (rFreq > 0) {
        const rOsc = ctx.createOscillator();
        const rLp = ctx.createBiquadFilter();
        const rGain = ctx.createGain();
        rOsc.type = 'triangle';
        rOsc.frequency.setValueAtTime(rFreq, now);
        rLp.type = 'lowpass';
        rLp.frequency.setValueAtTime(2200, now);
        rLp.frequency.exponentialRampToValueAtTime(750, now + 0.22);
        rGain.gain.setValueAtTime(0.055 * vol, now);
        rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        rOsc.connect(rLp);
        rLp.connect(rGain);
        rGain.connect(ctx.destination);
        rOsc.start(now);
        rOsc.stop(now + 0.25);
      }

      // Warm Pad/Guitar Chord on beat 0 of each 8-step bar
      if (step % 8 === 0) {
        const chord = chords[Math.floor(step / 8) % chords.length];
        chord.forEach((f, ci) => {
          const cOsc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const cGain = ctx.createGain();
          cOsc.type = 'sawtooth';
          cOsc.frequency.setValueAtTime(f, now + ci * 0.018);
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(980, now);
          cGain.gain.setValueAtTime(0.024 * vol, now + ci * 0.018);
          cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
          cOsc.connect(lp);
          lp.connect(cGain);
          cGain.connect(ctx.destination);
          cOsc.start(now + ci * 0.018);
          cOsc.stop(now + 0.68);
        });
      }

      step++;
    };
    playStep();
    this.nogganoInterval = window.setInterval(playStep, 166);
  }

  public toggleNogganoConcert(forceState?: boolean): boolean {
    const next = forceState !== undefined ? forceState : !this.nogganoPlaying;
    this.nogganoPlaying = next;

    if (this.nogganoInterval !== null) {
      window.clearInterval(this.nogganoInterval);
      this.nogganoInterval = null;
    }
    if (this.nogganoAudioEl) {
      this.nogganoAudioEl.pause();
    }

    if (next && !this.muted) {
      void this.initCustomNogganoFromStorage();
      if (this.nogganoTrackUrl && typeof Audio !== 'undefined') {
        if (!this.nogganoAudioEl) {
          this.nogganoAudioEl = new Audio();
          this.nogganoAudioEl.loop = true;
        }
        if (this.nogganoAudioEl.src !== this.nogganoTrackUrl) {
          this.nogganoAudioEl.src = this.nogganoTrackUrl;
        }
        this.nogganoAudioEl.volume = this.muted ? 0 : Math.min(1, Math.max(0.05, this.nogganoVolume));
        this.nogganoCurrentLyric = this.customNogganoTrackName
          ? `Играет трек: ${this.customNogganoTrackName}`
          : '«Застрахуй братуху, застрахуй!»';
        this.nogganoLyricListeners.forEach((cb) => cb(this.nogganoCurrentLyric));
        this.nogganoAudioEl.play().catch(() => {
          if (this.nogganoPlaying) this.startNogganoSynthLoop();
        });
      } else {
        this.startNogganoSynthLoop();
      }
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    return this.nogganoPlaying;
  }

  public setPiyalaVolume(vol01: number) {
    this.piyalaVolume = Math.max(0.02, Math.min(1, vol01));
  }

  public togglePiyalaMusic(forceState?: boolean): boolean {
    const next = forceState !== undefined ? forceState : !this.piyalaPlaying;
    if (next === this.piyalaPlaying && (!next || this.piyalaInterval !== null)) {
      return this.piyalaPlaying;
    }
    this.piyalaPlaying = next;
    if (this.piyalaInterval !== null) {
      window.clearInterval(this.piyalaInterval);
      this.piyalaInterval = null;
    }
    if (next && !this.muted) {
      // Haunting 134 BPM minor synth groove evoking «Пыяла» (АИГЕЛ / Слово пацана) from VAZ-2110 "4К"
      const bassLine = [
        65.41, 0, 65.41, 65.41, 0, 65.41, 77.78, 0,
        58.27, 0, 58.27, 58.27, 0, 58.27, 65.41, 0,
        51.91, 0, 51.91, 51.91, 0, 51.91, 58.27, 0,
        49.0, 0, 49.0, 65.41, 0, 58.27, 51.91, 0,
      ];
      const motifNotes = [
        523.25, 0, 622.25, 587.33, 523.25, 0, 392.0, 0,
        466.16, 0, 587.33, 523.25, 466.16, 0, 349.23, 0,
        415.3, 0, 523.25, 466.16, 415.3, 0, 392.0, 0,
        392.0, 466.16, 523.25, 0, 587.33, 523.25, 392.0, 0,
      ];
      let step = 0;
      const playStep = () => {
        if (this.muted || !this.piyalaPlaying) return;
        const ctx = this.ensureCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const vol = this.piyalaVolume;
        const idx = step % 32;
        const b16 = step % 16;

        // Deep driving 4-on-the-floor club kick
        if (b16 % 4 === 0) {
          const kOsc = ctx.createOscillator();
          const kGain = ctx.createGain();
          kOsc.type = 'sine';
          kOsc.frequency.setValueAtTime(118, now);
          kOsc.frequency.exponentialRampToValueAtTime(34, now + 0.13);
          kGain.gain.setValueAtTime(0.28 * vol, now);
          kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          kOsc.connect(kGain);
          kGain.connect(ctx.destination);
          kOsc.start(now);
          kOsc.stop(now + 0.16);
        }

        // Sharp off-beat clap / snare
        if (b16 === 4 || b16 === 12) {
          const dur = 0.095;
          const bSize = Math.floor(ctx.sampleRate * dur);
          const buf = ctx.createBuffer(1, bSize, ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < bSize; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bSize * 0.28));
          const src = ctx.createBufferSource();
          src.buffer = buf;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(2100, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.14 * vol, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + dur);
          src.connect(bp);
          bp.connect(g);
          g.connect(ctx.destination);
          src.start(now);
          src.stop(now + dur);
        }

        // Pulsing minor synth bass
        const bf = bassLine[idx];
        if (bf > 0) {
          const bOsc = ctx.createOscillator();
          const bLp = ctx.createBiquadFilter();
          const bGain = ctx.createGain();
          bOsc.type = 'sawtooth';
          bOsc.frequency.setValueAtTime(bf, now);
          bLp.type = 'lowpass';
          bLp.frequency.setValueAtTime(420, now);
          bGain.gain.setValueAtTime(0.16 * vol, now);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
          bOsc.connect(bLp);
          bLp.connect(bGain);
          bGain.connect(ctx.destination);
          bOsc.start(now);
          bOsc.stop(now + 0.22);
        }

        // Haunting cold minor synth vocal/bell motif
        const mf = motifNotes[idx];
        if (mf > 0) {
          const mOsc = ctx.createOscillator();
          const mOsc2 = ctx.createOscillator();
          const mLp = ctx.createBiquadFilter();
          const mGain = ctx.createGain();
          mOsc.type = 'triangle';
          mOsc2.type = 'sine';
          mOsc.frequency.setValueAtTime(mf, now);
          mOsc2.frequency.setValueAtTime(mf * 1.004, now);
          mLp.type = 'lowpass';
          mLp.frequency.setValueAtTime(2600, now);
          mGain.gain.setValueAtTime(0.08 * vol, now);
          mGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
          mOsc.connect(mLp);
          mOsc2.connect(mLp);
          mLp.connect(mGain);
          mGain.connect(ctx.destination);
          mOsc.start(now);
          mOsc2.start(now);
          mOsc.stop(now + 0.27);
          mOsc2.stop(now + 0.27);
        }
        step++;
      };
      playStep();
      this.piyalaInterval = window.setInterval(playStep, 112);
    }
    return this.piyalaPlaying;
  }

  public playDubstepPotion() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.linearRampToValueAtTime(41, now + 0.65);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(450, now);
    lp.Q.setValueAtTime(6.5, now);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(11, now);
    lfoGain.gain.setValueAtTime(360, now);
    lfo.connect(lfoGain);
    lfoGain.connect(lp.frequency);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.74);
    osc.stop(now + 0.74);
  }

  public playSteamLeak() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.42;
    const bSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bSize; i++) data[i] = (Math.random() * 2 - 1) * 0.7;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3100, now);
    hp.Q.setValueAtTime(0.85, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur);
  }
}

export const audio = new SelpoAudioEngine();
