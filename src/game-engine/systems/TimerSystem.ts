export class TimerSystem {
  private remainingMs: number;
  private lastReportedSecond: number;

  constructor(durationSeconds: number) {
    this.remainingMs = durationSeconds * 1000;
    this.lastReportedSecond = durationSeconds;
  }

  advance(deltaMs: number): { secondsLeft: number; secondChanged: boolean; finished: boolean } {
    this.remainingMs = Math.max(0, this.remainingMs - deltaMs);
    const secondsLeft = Math.ceil(this.remainingMs / 1000);
    const secondChanged = secondsLeft !== this.lastReportedSecond;
    this.lastReportedSecond = secondsLeft;

    return {
      secondsLeft,
      secondChanged,
      finished: this.remainingMs === 0,
    };
  }

  get secondsLeft(): number {
    return Math.ceil(this.remainingMs / 1000);
  }
}
