// Audio Engine: Backsound ceria looping (WebAudio synth default + dukungan lagu unggahan pengguna) & SFX

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted = false;
  private isPlayingBgm = false;
  private bgmTimer: number | null = null;
  private stepIndex = 0;

  // Custom uploaded audio support
  private customAudioEl: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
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

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.customAudioEl) {
      this.customAudioEl.muted = muted;
      if (!muted && this.isPlayingBgm) {
        this.customAudioEl.play().catch(() => {});
      }
    }
    if (muted && this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    } else if (!muted && this.isPlayingBgm && !this.customAudioUrl) {
      this.startSynthLoop();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setCustomTrack(url: string | null) {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl = null;
    }
    this.customAudioUrl = url;
    if (url) {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = 0.42;
      audio.muted = this.isMuted;
      this.customAudioEl = audio;
      if (this.bgmTimer !== null) {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
      if (this.isPlayingBgm && !this.isMuted) {
        audio.play().catch(() => {});
      }
    } else if (this.isPlayingBgm && !this.isMuted) {
      this.startSynthLoop();
    }
  }

  public startMissionBgm() {
    this.isPlayingBgm = true;
    if (this.isMuted) return;

    if (this.customAudioUrl && this.customAudioEl) {
      this.customAudioEl.loop = true;
      this.customAudioEl.play().catch(() => {});
      return;
    }

    this.ensureContext();
    this.startSynthLoop();
  }

  public stopMissionBgm() {
    this.isPlayingBgm = false;
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl.currentTime = 0;
    }
  }

  private startSynthLoop() {
    if (this.bgmTimer !== null) return;
    // Melodi pentatonik ceria ala petualangan taman botani (tempo santai & menyenangkan)
    const melody = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0,
      698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 523.25, 0,
    ];
    const bass = [
      261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
      261.63, 0, 196.0, 0, 293.66, 0, 261.63, 0,
      349.23, 0, 261.63, 0, 196.0, 0, 220.0, 0,
      196.0, 0, 293.66, 0, 261.63, 0, 261.63, 0,
    ];

    this.bgmTimer = window.setInterval(() => {
      if (this.isMuted || !this.isPlayingBgm || this.customAudioUrl) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.stepIndex % melody.length;
      const note = melody[idx];
      const bassNote = bass[idx];
      const now = ctx.currentTime;

      if (note > 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.055, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      }

      if (bassNote > 0) {
        const oscB = ctx.createOscillator();
        const gainB = ctx.createGain();
        oscB.type = 'sine';
        oscB.frequency.setValueAtTime(bassNote, now);
        gainB.gain.setValueAtTime(0.001, now);
        gainB.gain.exponentialRampToValueAtTime(0.04, now + 0.02);
        gainB.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        oscB.connect(gainB);
        gainB.connect(ctx.destination);
        oscB.start(now);
        oscB.stop(now + 0.36);
      }

      this.stepIndex++;
    }, 280);
  }

  public playClick() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.06);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playCorrect() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    });
  }

  public playWrong() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [330, 260];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.065, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    });
  }

  public playLevelUp() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  public playBadge() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    });
  }
}

export const soundEngine = new SoundEngine();
