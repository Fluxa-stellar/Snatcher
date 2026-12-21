import type { TokenKind } from "../types/game.types";

const TOKEN_WEIGHTS: Array<{ kind: TokenKind; threshold: number }> = [
  { kind: "regular", threshold: 0.68 },
  { kind: "golden", threshold: 0.8 },
  { kind: "penalty", threshold: 0.94 },
  { kind: "bonus", threshold: 1 },
];

export class SpawnSystem {
  private lastHole = -1;

  chooseToken(randomValue = Math.random()): TokenKind {
    const entry = TOKEN_WEIGHTS.find(({ threshold }) => randomValue < threshold);
    return entry?.kind ?? "bonus";
  }

  chooseHole(availableHoles: number[], randomValue = Math.random()): number | null {
    if (availableHoles.length === 0) {
      return null;
    }

    const alternatives =
      availableHoles.length > 1
        ? availableHoles.filter((hole) => hole !== this.lastHole)
        : availableHoles;
    const hole = alternatives[Math.floor(randomValue * alternatives.length)];
    this.lastHole = hole;
    return hole;
  }
}
