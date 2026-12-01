class WorkoutAudioEngine {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  private playTone(
    frequency: number,
    durationMs: number,
    volume = 0.25,
    type: OscillatorType = 'sine',
    delayMs = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const startTime = ctx.currentTime + delayMs / 1000;
      const durationSec = durationMs / 1000;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + durationSec + 0.02);
    } catch {
      // Ignore audio failures when blocked by browser autoplay policy
    }
  }

  public playCountdownBeep(secondsLeft: number): void {
    const pitch = secondsLeft <= 1 ? 1046.5 : 784;
    this.playTone(pitch, 130, 0.28, 'triangle');
  }

  public playTransitionChime(): void {
    this.playTone(880, 120, 0.3, 'sine', 0);
    this.playTone(1318.5, 220, 0.32, 'sine', 130);
  }

  public playCompletionFanfare(): void {
    this.playTone(523.25, 140, 0.26, 'triangle', 0);
    this.playTone(659.25, 140, 0.26, 'triangle', 140);
    this.playTone(783.99, 140, 0.28, 'triangle', 280);
    this.playTone(1046.5, 360, 0.32, 'triangle', 420);
  }
}

export const workoutAudio = new WorkoutAudioEngine();
