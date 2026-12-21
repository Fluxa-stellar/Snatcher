export class ComboSystem {
  private current = 0;
  private best = 0;

  hit(): { combo: number; multiplier: number } {
    this.current += 1;
    this.best = Math.max(this.best, this.current);

    return {
      combo: this.current,
      multiplier: Math.min(5, 1 + Math.floor((this.current - 1) / 5)),
    };
  }

  miss(): void {
    this.current = 0;
  }

  get combo(): number {
    return this.current;
  }

  get maxCombo(): number {
    return this.best;
  }

  get multiplier(): number {
    return this.current === 0
      ? 1
      : Math.min(5, 1 + Math.floor((this.current - 1) / 5));
  }
}
