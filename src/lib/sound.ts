class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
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
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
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

    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  public playTick(urgent = false) {
    this.playTone(urgent ? 880 : 520, urgent ? 0.09 : 0.06, 'triangle', urgent ? 0.11 : 0.06);
  }

  public playBuzzIn() {
    this.playTone(440, 0.08, 'sine', 0.12, 0);
    this.playTone(660, 0.11, 'sine', 0.12, 0.05);
  }

  public playQuestionStart() {
    this.playTone(392, 0.12, 'triangle', 0.11, 0);
    this.playTone(523.25, 0.12, 'triangle', 0.11, 0.1);
    this.playTone(659.25, 0.22, 'triangle', 0.13, 0.2);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.13, 0.09);
    this.playTone(783.99, 0.16, 'triangle', 0.14, 0.18);
    this.playTone(1046.5, 0.32, 'triangle', 0.15, 0.27);
  }

  public playWrong() {
    this.playTone(311.13, 0.18, 'sawtooth', 0.08, 0);
    this.playTone(277.18, 0.18, 'sawtooth', 0.08, 0.17);
    this.playTone(233.08, 0.35, 'sawtooth', 0.09, 0.34);
  }

  public playPodiumFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.11, 0.22, 0.34, 0.5, 0.62];
    const durations = [0.12, 0.12, 0.14, 0.2, 0.12, 0.45];
    notes.forEach((n, idx) => {
      this.playTone(n, durations[idx], 'triangle', 0.14, delays[idx]);
    });
  }

  /** Son du Winner : fanfare de champion vive + accord triomphal */
  public playWinner() {
    const lead: Array<{ freq: number; dur: number; delay: number }> = [
      { freq: 523.25, dur: 0.11, delay: 0.0 },   // C5
      { freq: 523.25, dur: 0.11, delay: 0.12 },  // C5
      { freq: 659.25, dur: 0.13, delay: 0.24 },  // E5
      { freq: 783.99, dur: 0.16, delay: 0.38 },  // G5
      { freq: 659.25, dur: 0.11, delay: 0.56 },  // E5
      { freq: 1046.5, dur: 0.72, delay: 0.69 },  // C6
    ];
    lead.forEach((n) => {
      this.playTone(n.freq, n.dur, 'triangle', 0.16, n.delay);
      this.playTone(n.freq * 0.5, n.dur, 'sawtooth', 0.045, n.delay, undefined, 1400);
    });
    // Accord final C majeur
    this.playTone(523.25, 0.72, 'triangle', 0.09, 0.69);
    this.playTone(659.25, 0.72, 'triangle', 0.09, 0.69);
    this.playTone(783.99, 0.72, 'triangle', 0.09, 0.69);
  }

  /** Son du Loser : trombone triste "Wah - Wah - Wah - Waaaah" */
  public playLoser() {
    // 4 descentes chromatiques façon trombone de foire
    this.playTone(311.13, 0.30, 'sawtooth', 0.11, 0.0, 293.66, 950);   // D#4 -> D4
    this.playTone(293.66, 0.30, 'sawtooth', 0.11, 0.34, 277.18, 900);  // D4 -> C#4
    this.playTone(277.18, 0.30, 'sawtooth', 0.11, 0.68, 261.63, 850);  // C#4 -> C4
    this.playTone(261.63, 0.92, 'sawtooth', 0.12, 1.02, 212.0, 780);   // C4 -> chute longue triste
    // Doublage grave doux pour le corps du trombone
    this.playTone(155.56, 0.30, 'triangle', 0.09, 0.0, 146.83);
    this.playTone(146.83, 0.30, 'triangle', 0.09, 0.34, 138.59);
    this.playTone(138.59, 0.30, 'triangle', 0.09, 0.68, 130.81);
    this.playTone(130.81, 0.92, 'triangle', 0.10, 1.02, 106.0);
  }

  /** Bip 1 : tout le monde ferme les yeux (double bip grave enveloppant) */
  public playNightBipClose() {
    this.playTone(392.0, 0.22, 'sine', 0.16, 0.0);
    this.playTone(293.66, 0.42, 'sine', 0.18, 0.24);
    this.playTone(146.83, 0.55, 'triangle', 0.09, 0.24, undefined, 900);
  }

  /** Bip 2 : éveil ciblé d'un rôle nocturne */
  public playNightBipWake() {
    this.playTone(587.33, 0.14, 'triangle', 0.16, 0.0);
    this.playTone(880.0, 0.32, 'sine', 0.17, 0.14);
  }

  /** Bip 3 : fin de tour / réouverture ou transition */
  public playNightBipReclose() {
    this.playTone(523.25, 0.11, 'triangle', 0.15, 0.0);
    this.playTone(659.25, 0.11, 'triangle', 0.15, 0.13);
    this.playTone(783.99, 0.28, 'triangle', 0.17, 0.26);
  }

  /** Gros bip / musique de réveil ou de reprise de la nuit Oufti */
  public playNightHeavyCueMusic() {
    const notes = [
      { freq: 392.0, dur: 0.14, delay: 0.0 },
      { freq: 493.88, dur: 0.14, delay: 0.13 },
      { freq: 587.33, dur: 0.16, delay: 0.26 },
      { freq: 783.99, dur: 0.52, delay: 0.41 },
    ];
    notes.forEach((n) => {
      this.playTone(n.freq, n.dur, 'triangle', 0.18, n.delay);
      this.playTone(n.freq * 0.5, n.dur, 'sine', 0.10, n.delay);
    });
    this.playTone(987.77, 0.52, 'sine', 0.09, 0.41);
  }
}

export const soundEngine = new SoundEngine();

