/**
 * Procedural Web Audio API futuristic electronic soundtrack for Cyber Genesis.
 * Zero external audio assets needed — instant load, crisp cinema feel, clean mute/dispose.
 */
export class CyberGenesisAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
  private muted = false;
  private started = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public initAndStart(startMuted = false): boolean {
    this.muted = startMuted;
    if (this.started) return true;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(this.muted ? 0 : 0.22, ctx.currentTime);
      master.connect(ctx.destination);
      this.masterGain = master;

      // Deep cinematic sub-bass atmosphere
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = "lowpass";
      droneFilter.frequency.setValueAtTime(140, ctx.currentTime);
      droneFilter.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 4.2);
      droneFilter.connect(master);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.001, ctx.currentTime);
      droneGain.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 1.2);
      droneGain.gain.exponentialRampToValueAtTime(0.45, ctx.currentTime + 4.0);
      droneGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 6.4);
      droneGain.connect(droneFilter);

      const oscA = ctx.createOscillator();
      oscA.type = "sawtooth";
      oscA.frequency.setValueAtTime(46, ctx.currentTime);
      oscA.frequency.exponentialRampToValueAtTime(62, ctx.currentTime + 4.3);
      oscA.connect(droneGain);
      oscA.start();

      const oscB = ctx.createOscillator();
      oscB.type = "sine";
      oscB.frequency.setValueAtTime(92, ctx.currentTime);
      oscB.frequency.exponentialRampToValueAtTime(184, ctx.currentTime + 4.3);
      oscB.connect(droneGain);
      oscB.start();

      this.droneOscA = oscA;
      this.droneOscB = oscB;

      // Try resuming (browsers may suspend until user gesture)
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => undefined);
      }
      this.started = true;
      return true;
    } catch {
      return false;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (!this.started && !muted) {
      this.initAndStart(false);
    }
    if (this.ctx && this.masterGain) {
      if (this.ctx.state === "suspended" && !muted) {
        void this.ctx.resume().catch(() => undefined);
      }
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.22, now + 0.12);
    }
  }

  /** Subtle crystalline shimmer chime as elements enter */
  public triggerEntryShimmer() {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 987.77];
    freqs.forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now + i * 0.18);
      osc.frequency.exponentialRampToValueAtTime(f * 1.15, now + i * 0.18 + 0.7);
      g.gain.setValueAtTime(0.0001, now + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.06, now + i * 0.18 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.9);
      osc.connect(g);
      g.connect(this.masterGain!);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 0.95);
    });
  }

  /** Crisp magnetic fusion impact + harmonic swell */
  public triggerFusionPulse() {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    // Clean cinematic sub impact
    const sub = this.ctx.createOscillator();
    const subG = this.ctx.createGain();
    sub.type = "sine";
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.85);
    subG.gain.setValueAtTime(0.001, now);
    subG.gain.exponentialRampToValueAtTime(0.65, now + 0.03);
    subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
    sub.connect(subG);
    subG.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 1.05);

    // High crystalline chord wash
    [392, 587.33, 783.99, 1174.66].forEach((f) => {
      const o = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.02, now + 1.1);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.055, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
      o.connect(g);
      g.connect(this.masterGain!);
      o.start(now);
      o.stop(now + 1.35);
    });
  }

  /** Filtered airy whoosh during portal zoom-through */
  public triggerPortalWhoosh() {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    const bufLen = Math.floor(this.ctx.sampleRate * 1.1);
    const buffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(2.6, now);
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1950, now + 0.6);
    filter.frequency.exponentialRampToValueAtTime(320, now + 1.1);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.28, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 1.12);
  }

  public dispose() {
    try {
      this.droneOscA?.stop();
      this.droneOscB?.stop();
      void this.ctx?.close();
    } catch {
      // Safe no-op on already-closed contexts
    }
    this.ctx = null;
    this.masterGain = null;
    this.started = false;
  }
}
