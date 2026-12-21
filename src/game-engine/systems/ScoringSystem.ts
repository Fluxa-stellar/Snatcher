import { TOKEN_POINTS } from "../config/gameConfig.ts";
import type { TokenKind } from "../types/game.types";

export class ScoringSystem {
  private currentScore = 0;

  award(kind: Exclude<TokenKind, "penalty">, multiplier: number, bonusActive: boolean): number {
    const boost = bonusActive && kind !== "bonus" ? 2 : 1;
    const points = TOKEN_POINTS[kind] * multiplier * boost;
    this.currentScore += points;
    return points;
  }

  penalize(): number {
    const points = this.currentScore === 0
      ? 0
      : -Math.min(this.currentScore, Math.abs(TOKEN_POINTS.penalty));
    this.currentScore = Math.max(0, this.currentScore + TOKEN_POINTS.penalty);
    return points;
  }

  get score(): number {
    return this.currentScore;
  }
}
