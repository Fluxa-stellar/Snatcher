import type { Difficulty } from "../types/game.types";

export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 600;
export const ROUND_DURATION_SECONDS = 30;

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  normal: "Normal",
  hard: "Hard",
};

export const DIFFICULTY_SETTINGS: Record<
  Difficulty,
  { spawnIntervalMs: number; targetLifetimeMs: number }
> = {
  easy: { spawnIntervalMs: 1320, targetLifetimeMs: 1450 },
  normal: { spawnIntervalMs: 1020, targetLifetimeMs: 1120 },
  hard: { spawnIntervalMs: 780, targetLifetimeMs: 850 },
};

export const TOKEN_POINTS = {
  regular: 10,
  golden: 30,
  penalty: -20,
  bonus: 20,
} as const;
