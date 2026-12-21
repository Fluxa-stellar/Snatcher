import type { Difficulty, GameResult } from "@/game-engine/types/game.types";

export type SavedGame = {
  id: string;
  playedAt: string;
  score: number;
  targetsCaught: number;
  accuracy: number;
  maxCombo: number;
  difficulty: Difficulty;
};

export type PlayerRecords = {
  version: 1;
  gamesPlayed: number;
  totalPracticePoints: number;
  bestScore: number;
  games: SavedGame[];
};

export type LeaderboardPeriod = "daily" | "weekly" | "allTime";

type LeaderboardEntry = {
  id: string;
  name: string;
  avatar: string;
  color: string;
  score: number;
  isLocalPlayer: boolean;
};

export type LeaderboardRow = LeaderboardEntry & { rank: number };

export type PlayerAchievement = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
};

const PLAYER_RECORDS_KEY = "token-snatcher:player-records-v1";
const LEGACY_BEST_SCORE_KEY = "token-snatcher:best-score";

export const EMPTY_PLAYER_RECORDS: PlayerRecords = {
  version: 1,
  gamesPlayed: 0,
  totalPracticePoints: 0,
  bestScore: 0,
  games: [],
};

const SAMPLE_LEADERBOARDS: Record<
  LeaderboardPeriod,
  Array<Omit<LeaderboardEntry, "isLocalPlayer">>
> = {
  daily: [
    { id: "pip-pop", name: "PipPop", avatar: "PP", color: "lavender", score: 1840 },
    { id: "comet-kid", name: "CometKid", avatar: "CK", color: "yellow", score: 1620 },
    { id: "mochi-mouse", name: "MochiMouse", avatar: "MM", color: "mint", score: 1490 },
    { id: "lilac-loop", name: "LilacLoop", avatar: "LL", color: "pink", score: 1270 },
    { id: "sunny-side", name: "SunnySide", avatar: "SS", color: "blue", score: 1080 },
    { id: "pixel-panda", name: "PixelPanda", avatar: "PX", color: "lavender", score: 960 },
    { id: "berry-bop", name: "BerryBop", avatar: "BB", color: "pink", score: 820 },
    { id: "toast-ghost", name: "ToastGhost", avatar: "TG", color: "yellow", score: 690 },
  ],
  weekly: [
    { id: "pip-pop", name: "PipPop", avatar: "PP", color: "lavender", score: 12480 },
    { id: "comet-kid", name: "CometKid", avatar: "CK", color: "yellow", score: 10920 },
    { id: "mochi-mouse", name: "MochiMouse", avatar: "MM", color: "mint", score: 9380 },
    { id: "lilac-loop", name: "LilacLoop", avatar: "LL", color: "pink", score: 8260 },
    { id: "sunny-side", name: "SunnySide", avatar: "SS", color: "blue", score: 7410 },
    { id: "pixel-panda", name: "PixelPanda", avatar: "PX", color: "lavender", score: 6280 },
    { id: "berry-bop", name: "BerryBop", avatar: "BB", color: "pink", score: 5170 },
    { id: "toast-ghost", name: "ToastGhost", avatar: "TG", color: "yellow", score: 4030 },
  ],
  allTime: [
    { id: "pip-pop", name: "PipPop", avatar: "PP", color: "lavender", score: 78320 },
    { id: "comet-kid", name: "CometKid", avatar: "CK", color: "yellow", score: 69410 },
    { id: "mochi-mouse", name: "MochiMouse", avatar: "MM", color: "mint", score: 58260 },
    { id: "lilac-loop", name: "LilacLoop", avatar: "LL", color: "pink", score: 47580 },
    { id: "sunny-side", name: "SunnySide", avatar: "SS", color: "blue", score: 39240 },
    { id: "pixel-panda", name: "PixelPanda", avatar: "PX", color: "lavender", score: 31760 },
    { id: "berry-bop", name: "BerryBop", avatar: "BB", color: "pink", score: 24690 },
    { id: "toast-ghost", name: "ToastGhost", avatar: "TG", color: "yellow", score: 18420 },
  ],
};

function isDifficulty(value: unknown): value is Difficulty {
  return value === "easy" || value === "normal" || value === "hard";
}

function isSavedGame(value: unknown): value is SavedGame {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const game = value as Record<string, unknown>;
  return (
    typeof game.id === "string" &&
    typeof game.playedAt === "string" &&
    Number.isFinite(game.score) &&
    Number.isFinite(game.targetsCaught) &&
    Number.isFinite(game.accuracy) &&
    Number.isFinite(game.maxCombo) &&
    isDifficulty(game.difficulty)
  );
}

function isPlayerRecords(value: unknown): value is PlayerRecords {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const records = value as Record<string, unknown>;
  return (
    records.version === 1 &&
    Number.isInteger(records.gamesPlayed) &&
    Number.isFinite(records.totalPracticePoints) &&
    Number.isFinite(records.bestScore) &&
    Array.isArray(records.games) &&
    records.games.every(isSavedGame)
  );
}

function getLegacyBestScore(): number {
  const stored = Number(window.localStorage.getItem(LEGACY_BEST_SCORE_KEY));
  return Number.isFinite(stored) && stored > 0 ? stored : 0;
}

export function readPlayerRecords(): PlayerRecords {
  const stored = window.localStorage.getItem(PLAYER_RECORDS_KEY);
  if (!stored) {
    return { ...EMPTY_PLAYER_RECORDS, bestScore: getLegacyBestScore() };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stored);
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }
    throw new Error("Saved player records are unreadable. Clear this site's local data to start fresh.", {
      cause: error,
    });
  }

  if (!isPlayerRecords(parsed)) {
    throw new Error("Saved player records have an unsupported format. Clear this site's local data to start fresh.");
  }

  return parsed;
}

export function saveGameResult(result: GameResult, playedAt = new Date()): PlayerRecords {
  const current = readPlayerRecords();
  const game: SavedGame = {
    id: `${playedAt.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    playedAt: playedAt.toISOString(),
    score: result.score,
    targetsCaught: result.targetsCaught,
    accuracy: result.accuracy,
    maxCombo: result.maxCombo,
    difficulty: result.difficulty,
  };
  const updated: PlayerRecords = {
    version: 1,
    gamesPlayed: current.gamesPlayed + 1,
    totalPracticePoints: current.totalPracticePoints + Math.max(0, result.score),
    bestScore: Math.max(current.bestScore, result.score),
    games: [...current.games, game].slice(-500),
  };

  window.localStorage.setItem(PLAYER_RECORDS_KEY, JSON.stringify(updated));
  return updated;
}

function getPeriodScore(
  period: LeaderboardPeriod,
  records: PlayerRecords,
  now: Date,
): number {
  if (period === "allTime") {
    return records.totalPracticePoints;
  }

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (period === "weekly") {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  }

  return records.games.reduce((total, game) => {
    const playedAt = new Date(game.playedAt);
    return playedAt >= start && playedAt <= now ? total + game.score : total;
  }, 0);
}

export function getLeaderboardRows(
  period: LeaderboardPeriod,
  records: PlayerRecords,
  now = new Date(),
): LeaderboardRow[] {
  const rows: LeaderboardEntry[] = [
    ...SAMPLE_LEADERBOARDS[period].map((row) => ({ ...row, isLocalPlayer: false })),
    {
      id: "local-player",
      name: "You",
      avatar: "YOU",
      color: "local",
      score: getPeriodScore(period, records, now),
      isLocalPlayer: true,
    },
  ];

  return rows
    .sort((left, right) => right.score - left.score || left.name.localeCompare(right.name))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export function getPlayerAchievements(records: PlayerRecords): PlayerAchievement[] {
  const bestCombo = records.games.reduce((best, game) => Math.max(best, game.maxCombo), 0);

  return [
    {
      id: "first-round",
      title: "First Snatch",
      description: "Finish your first arcade round.",
      unlocked: records.gamesPlayed >= 1,
    },
    {
      id: "combo-five",
      title: "Combo Crafter",
      description: "Build a combo of five or more.",
      unlocked: bestCombo >= 5,
    },
    {
      id: "score-thousand",
      title: "High Score Hero",
      description: "Set a personal best of 1,000 points.",
      unlocked: records.bestScore >= 1000,
    },
    {
      id: "ten-rounds",
      title: "Arcade Regular",
      description: "Complete ten rounds on this device.",
      unlocked: records.gamesPlayed >= 10,
    },
  ];
}
