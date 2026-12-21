import type { TokenKind } from "../types/game.types";

export class AudioSystem {
  private context: AudioContext | null = null;
  private soundEnabled = false;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicOscillator: OscillatorNode | null = null;
  private musicGain: GainNode | null = null;
  private musicStep = 0;

  setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    if (enabled) {
      void this.resumeContext();
    }
  }

  setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled) {
      void this.resumeContext().then(() => this.startMusic());
    } else {
      this.stopMusic();
    }
  }

  playToken(kind: TokenKind): void {
    if (!this.soundEnabled) {
      return;
    }

    const frequencies: Record<TokenKind, number> = {
      regular: 620,
      golden: 920,
      penalty: 180,
      bonus: 760,
    };
    void this.resumeContext().then(() => {
      if (!this.soundEnabled || !this.context) {
        return;
      }

      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = kind === "penalty" ? "sawtooth" : "sine";
      oscillator.frequency.setValueAtTime(frequencies[kind], this.context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(
        kind === "penalty" ? 100 : frequencies[kind] * 1.25,
        this.context.currentTime + 0.09,
      );
      gain.gain.setValueAtTime(0.0001, this.context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, this.context.currentTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.13);
      oscillator.connect(gain);
      gain.connect(this.context.destination);
      oscillator.start();
      oscillator.stop(this.context.currentTime + 0.14);
    });
  }

  destroy(): void {
    this.stopMusic();
    const context = this.context;
    this.context = null;
    if (context && context.state !== "closed") {
      void context.close();
    }
  }

  private async resumeContext(): Promise<void> {
    if (typeof window === "undefined" || !("AudioContext" in window)) {
      return;
    }

    this.context ??= new window.AudioContext();
    if (this.context.state === "suspended") {
      await this.context.resume();
    }
  }

  private startMusic(): void {
    if (!this.musicEnabled || !this.context || this.musicOscillator) {
      return;
    }

    const notes = [261.63, 329.63, 392, 329.63];
    this.musicOscillator = this.context.createOscillator();
    this.musicGain = this.context.createGain();
    this.musicOscillator.type = "triangle";
    this.musicGain.gain.setValueAtTime(0.0001, this.context.currentTime);
    this.musicGain.gain.exponentialRampToValueAtTime(0.018, this.context.currentTime + 0.4);
    this.musicOscillator.connect(this.musicGain);
    this.musicGain.connect(this.context.destination);
    this.musicOscillator.start();

    this.musicTimer = window.setInterval(() => {
      if (this.context && this.musicOscillator) {
        this.musicOscillator.frequency.setTargetAtTime(
          notes[this.musicStep % notes.length],
          this.context.currentTime,
          0.12,
        );
        this.musicStep += 1;
      }
    }, 550);
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicOscillator?.stop();
    this.musicOscillator?.disconnect();
    this.musicGain?.disconnect();
    this.musicOscillator = null;
    this.musicGain = null;
  }
}
