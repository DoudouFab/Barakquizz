class SoundEngine {
  private ctx: AudioContext | null = null;
  private outputNode: AudioNode | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.outputNode = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.outputNode) {
      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, this.ctx.currentTime);
      compressor.knee.setValueAtTime(14, this.ctx.currentTime);
      compressor.ratio.setValueAtTime(10, this.ctx.currentTime);
      compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
      compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(1.45, this.ctx.currentTime);
      compressor.connect(masterGain);
      masterGain.connect(this.ctx.destination);
      this.outputNode = compressor;
    }
    return this.ctx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.outputNode ?? ctx.destination;
  }

  public unlock() {
    this.getContext();
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0,
    endFreq?: number,
    filterCutoff?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq !== undefined) {
      osc.frequency.linearRampToValueAtTime(endFreq, start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    if (filterCutoff) {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterCutoff, start);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.getOutputNode(ctx));

    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  public playTick(urgent = false) {
    this.playTone(urgent ? 940 : 560, urgent ? 0.1 : 0.07, 'triangle', urgent ? 0.2 : 0.11);
  }

  public playBuzzIn() {
    this.playTone(440, 0.08, 'sine', 0.14, 0);
    this.playTone(660, 0.11, 'sine', 0.14, 0.05);
  }

  public playQuestionStart() {
    this.playTone(392, 0.12, 'triangle', 0.13, 0);
    this.playTone(523.25, 0.12, 'triangle', 0.13, 0.1);
    this.playTone(659.25, 0.22, 'triangle', 0.15, 0.2);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.15, 0.09);
    this.playTone(783.99, 0.16, 'triangle', 0.16, 0.18);
    this.playTone(1046.5, 0.32, 'triangle', 0.18, 0.27);
  }

  public playWrong() {
    this.playTone(311.13, 0.18, 'sawtooth', 0.1, 0);
    this.playTone(277.18, 0.18, 'sawtooth', 0.1, 0.17);
    this.playTone(233.08, 0.35, 'sawtooth', 0.11, 0.34);
  }

  public playPodiumFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durations = [0.12, 0.12, 0.14, 0.2, 0.12, 0.45];
    notes.forEach((n, idx) => {
      this.playTone(n, durations[idx], 'triangle', 0.16, delays[idx]);
    });
  }

  /** Son du Winner : fanfare de champion vive + accord triomphal */
  public playWinner() {
    const lead: Array<{ freq: number; dur: number; delay: number }> = [
      { freq: 523.25, dur: 0.11, delay: 0.0 },
      { freq: 523.25, dur: 0.11, delay: 0.12 },
      { freq: 659.25, dur: 0.13, delay: 0.24 },
      { freq: 783.99, dur: 0.16, delay: 0.38 },
      { freq: 659.25, dur: 0.11, delay: 0.56 },
      { freq: 1046.5, dur: 0.72, delay: 0.69 },
    ];
    lead.forEach((n) => {
      this.playTone(n.freq, n.dur, 'triangle', 0.18, n.delay);
      this.playTone(n.freq * 0.5, n.dur, 'sawtooth', 0.055, n.delay, undefined, 1400);
    });
    this.playTone(523.25, 0.72, 'triangle', 0.1, 0.69);
    this.playTone(659.25, 0.72, 'triangle', 0.1, 0.69);
    this.playTone(783.99, 0.72, 'triangle', 0.1, 0.69);
  }

  /** Son du Loser : trombone triste "Wah - Wah - Wah - Waaaah" */
  public playLoser() {
    this.playTone(311.13, 0.3, 'sawtooth', 0.12, 0.0, 293.66, 950);
    this.playTone(293.66, 0.3, 'sawtooth', 0.12, 0.34, 277.18, 900);
    this.playTone(277.18, 0.3, 'sawtooth', 0.12, 0.68, 261.63, 850);
    this.playTone(261.63, 0.92, 'sawtooth', 0.13, 1.02, 212.0, 780);
    this.playTone(155.56, 0.3, 'triangle', 0.1, 0.0, 146.83);
    this.playTone(146.83, 0.3, 'triangle', 0.1, 0.34, 138.59);
    this.playTone(138.59, 0.3, 'triangle', 0.1, 0.68, 130.81);
    this.playTone(130.81, 0.92, 'triangle', 0.11, 1.02, 106.0);
  }

  /** Bip 1 : tout le monde ferme les yeux (double bip fort bien audible) */
  public playNightBipClose() {
    this.playTone(440.0, 0.2, 'triangle', 0.42, 0.0);
    this.playTone(880.0, 0.18, 'sine', 0.24, 0.0);
    this.playTone(293.66, 0.48, 'triangle', 0.48, 0.22);
    this.playTone(146.83, 0.55, 'sawtooth', 0.22, 0.22, undefined, 950);
  }

  /** Bip 2 : éveil ciblé d'un rôle nocturne (double bip clair & percutant) */
  public playNightBipWake() {
    this.playTone(659.25, 0.16, 'triangle', 0.46, 0.0);
    this.playTone(1318.5, 0.14, 'sine', 0.26, 0.0);
    this.playTone(987.77, 0.38, 'triangle', 0.5, 0.17);
    this.playTone(1975.53, 0.32, 'sine', 0.22, 0.17);
  }

  /** Réveil des Baraki-Garous (Bip 2 Loups) : bip d'alerte + coin-coin baraki + hurlement de loup bourré bien audible ! */
  public playNightWolfWake() {
    const ctx = this.getContext();
    if (!ctx) return;

    // 1) Double bip d'attaque hyper net
    this.playTone(739.99, 0.1, 'square', 0.34, 0.0, undefined, 2600);
    this.playTone(1108.73, 0.12, 'triangle', 0.46, 0.11);

    // 2) Petit "coin-coin" nasal qui dérape avant le hurlement
    const quacks = [0.24, 0.4];
    quacks.forEach((delay, idx) => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(idx === 0 ? 540 : 620, start);
      osc.frequency.exponentialRampToValueAtTime(340, start + 0.12);
      filter.type = 'bandpass';
      filter.Q.setValueAtTime(4.5, start);
      filter.frequency.setValueAtTime(1150, start);
      filter.frequency.exponentialRampToValueAtTime(720, start + 0.12);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.55, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.getOutputNode(ctx));
      osc.start(start);
      osc.stop(start + 0.15);
    });

    // 3) Grand hurlement de loup-garou bourré ("Aouuuuuu-hooo!") avec vibrato chaloupé
    const howlStart = ctx.currentTime + 0.56;
    const howlDur = 1.25;

    const lead = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const formant = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    lead.type = 'sawtooth';
    sub.type = 'triangle';
    lead.frequency.setValueAtTime(240, howlStart);
    lead.frequency.exponentialRampToValueAtTime(590, howlStart + 0.28);
    lead.frequency.linearRampToValueAtTime(490, howlStart + 0.58);
    lead.frequency.linearRampToValueAtTime(620, howlStart + 0.78);
    lead.frequency.exponentialRampToValueAtTime(205, howlStart + howlDur);

    sub.frequency.setValueAtTime(120, howlStart);
    sub.frequency.exponentialRampToValueAtTime(295, howlStart + 0.28);
    sub.frequency.linearRampToValueAtTime(245, howlStart + 0.58);
    sub.frequency.linearRampToValueAtTime(310, howlStart + 0.78);
    sub.frequency.exponentialRampToValueAtTime(102, howlStart + howlDur);

    // Vibrato ivre de Baraki-Garou
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(7.5, howlStart);
    lfoGain.gain.setValueAtTime(22, howlStart);
    lfo.connect(lfoGain);
    lfoGain.connect(lead.frequency);

    formant.type = 'bandpass';
    formant.Q.setValueAtTime(2.6, howlStart);
    formant.frequency.setValueAtTime(700, howlStart);
    formant.frequency.linearRampToValueAtTime(1350, howlStart + 0.35);
    formant.frequency.linearRampToValueAtTime(850, howlStart + howlDur);

    amp.gain.setValueAtTime(0.0001, howlStart);
    amp.gain.exponentialRampToValueAtTime(0.65, howlStart + 0.08);
    amp.gain.setValueAtTime(0.62, howlStart + 0.85);
    amp.gain.exponentialRampToValueAtTime(0.0001, howlStart + howlDur);

    lead.connect(formant);
    sub.connect(formant);
    formant.connect(amp);
    amp.connect(this.getOutputNode(ctx));

    lead.start(howlStart);
    sub.start(howlStart);
    lfo.start(howlStart);
    lead.stop(howlStart + howlDur + 0.04);
    sub.stop(howlStart + howlDur + 0.04);
    lfo.stop(howlStart + howlDur + 0.04);
  }

  /** Bip 3 : fin de tour / réouverture ou transition */
  public playNightBipReclose() {
    this.playTone(587.33, 0.12, 'triangle', 0.42, 0.0);
    this.playTone(783.99, 0.12, 'triangle', 0.44, 0.14);
    this.playTone(1046.5, 0.34, 'triangle', 0.5, 0.28);
    this.playTone(523.25, 0.34, 'sine', 0.26, 0.28);
  }

  /** Gros bip / musique de réveil à l'Aube Oufti */
  public playNightHeavyCueMusic() {
    const notes = [
      { freq: 392.0, dur: 0.15, delay: 0.0 },
      { freq: 493.88, dur: 0.15, delay: 0.14 },
      { freq: 587.33, dur: 0.18, delay: 0.28 },
      { freq: 783.99, dur: 0.56, delay: 0.44 },
    ];
    notes.forEach((n) => {
      this.playTone(n.freq, n.dur, 'triangle', 0.46, n.delay);
      this.playTone(n.freq * 0.5, n.dur, 'sine', 0.26, n.delay);
    });
    this.playTone(987.77, 0.56, 'sine', 0.28, 0.44);
  }

  /** Roulement de tambour avant un verdict ou gage */
  public playDrumroll() {
    const ctx = this.getContext();
    if (!ctx) return;
    const hits = 14;
    for (let i = 0; i < hits; i++) {
      const t = i * 0.068;
      const vol = 0.08 + (i / hits) * 0.14;
      this.playTone(135 + (i % 2) * 18, 0.055, 'triangle', vol, t, 95);
    }
    // Cymbal crash accent at the end
    this.playTone(523.25, 0.35, 'triangle', 0.22, hits * 0.068);
    this.playTone(783.99, 0.35, 'sine', 0.16, hits * 0.068);
  }

  /** Applaudissements / bravo chaleureux de table */
  public playApplause() {
    const ctx = this.getContext();
    if (!ctx) return;
    const sampleCount = Math.floor(ctx.sampleRate * 1.15);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      const burst = Math.sin(i * 0.0025) > -0.3 ? 1 : 0.45;
      data[i] = (Math.random() * 2 - 1) * env * burst * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.45, ctx.currentTime);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx));
    src.start(ctx.currentTime);
  }

  /** Klaxon apéro festif ("Pouet-pouet-poueeeet !") */
  public playAirhorn() {
    const bursts = [
      { delay: 0, dur: 0.12 },
      { delay: 0.15, dur: 0.12 },
      { delay: 0.3, dur: 0.42 },
    ];
    bursts.forEach(({ delay, dur }) => {
      this.playTone(392, dur, 'sawtooth', 0.16, delay, undefined, 2200);
      this.playTone(493.88, dur, 'sawtooth', 0.13, delay, undefined, 2200);
      this.playTone(587.33, dur, 'square', 0.08, delay, undefined, 2400);
    });
  }
}

export const soundEngine = new SoundEngine();


