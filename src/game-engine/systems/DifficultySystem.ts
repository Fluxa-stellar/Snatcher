import { DIFFICULTY_SETTINGS } from "../config/gameConfig";
import type { Difficulty } from "../types/game.types";

export class DifficultySystem {
  constructor(private readonly difficulty: Difficulty) {}

  spawnInterval(score: number): number {
    const base = DIFFICULTY_SETTINGS[this.difficulty].spawnIntervalMs;
    const progression = Math.floor(Math.max(0, score) / 250) * 35;
    return Math.max(Math.round(base * 0.62), base - progression);
  }

  targetLifetime(): number {
    return DIFFICULTY_SETTINGS[this.difficulty].targetLifetimeMs;
  }
}
