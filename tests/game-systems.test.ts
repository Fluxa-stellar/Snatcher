import assert from "node:assert/strict";
import test from "node:test";
import { ComboSystem } from "../src/game-engine/systems/ComboSystem.ts";
import { ScoringSystem } from "../src/game-engine/systems/ScoringSystem.ts";
import { SpawnSystem } from "../src/game-engine/systems/SpawnSystem.ts";
import { TimerSystem } from "../src/game-engine/systems/TimerSystem.ts";
import {
  EMPTY_PLAYER_RECORDS,
  getLeaderboardRows,
  getPlayerAchievements,
  saveGameResult,
  type PlayerRecords,
} from "../src/services/playerRecords.ts";

test("combo multiplier rises every five catches and resets after a miss", () => {
  const combo = new ComboSystem();
  for (let hit = 0; hit < 5; hit += 1) {
    assert.equal(combo.hit().multiplier, 1);
  }
  assert.deepEqual(combo.hit(), { combo: 6, multiplier: 2 });
  combo.miss();
  assert.equal(combo.combo, 0);
  assert.equal(combo.multiplier, 1);
  assert.equal(combo.maxCombo, 6);
});

test("scoring applies combos, bonus boost, and a zero score floor", () => {
  const scoring = new ScoringSystem();
  assert.equal(scoring.award("regular", 2, false), 20);
  assert.equal(scoring.award("golden", 2, true), 120);
  assert.equal(scoring.score, 140);
  assert.equal(scoring.penalize(), -20);
  assert.equal(scoring.score, 120);

  const emptyScore = new ScoringSystem();
  assert.equal(emptyScore.penalize(), 0);
  assert.equal(emptyScore.score, 0);
});

test("timer clamps at zero and reports second changes", () => {
  const timer = new TimerSystem(2);
  assert.deepEqual(timer.advance(1250), {
    secondsLeft: 1,
    secondChanged: true,
    finished: false,
  });
  assert.deepEqual(timer.advance(1000), {
    secondsLeft: 0,
    secondChanged: true,
    finished: true,
  });
  assert.equal(timer.advance(100).secondsLeft, 0);
});

test("spawning uses weighted token ranges and avoids consecutive holes", () => {
  const spawn = new SpawnSystem();
  assert.equal(spawn.chooseToken(0.1), "regular");
  assert.equal(spawn.chooseToken(0.75), "golden");
  assert.equal(spawn.chooseToken(0.9), "penalty");
  assert.equal(spawn.chooseToken(0.98), "bonus");
  assert.equal(spawn.chooseHole([0, 1], 0), 0);
  assert.equal(spawn.chooseHole([0, 1], 0), 1);
  assert.equal(spawn.chooseHole([], 0), null);
});

test("leaderboard periods aggregate only the matching local practice rounds", () => {
  const now = new Date(2026, 11, 22, 12, 0);
  const today = new Date(2026, 11, 22, 9, 0).toISOString();
  const earlierThisWeek = new Date(2026, 11, 21, 9, 0).toISOString();
  const previousWeek = new Date(2026, 11, 20, 9, 0).toISOString();
  const records: PlayerRecords = {
    ...EMPTY_PLAYER_RECORDS,
    gamesPlayed: 3,
    totalPracticePoints: 175,
    bestScore: 100,
    games: [
      { id: "today", playedAt: today, score: 100, targetsCaught: 4, accuracy: 80, maxCombo: 5, difficulty: "normal" },
      { id: "week", playedAt: earlierThisWeek, score: 50, targetsCaught: 3, accuracy: 60, maxCombo: 3, difficulty: "easy" },
      { id: "old", playedAt: previousWeek, score: 25, targetsCaught: 1, accuracy: 20, maxCombo: 1, difficulty: "hard" },
    ],
  };

  const scoreFor = (period: "daily" | "weekly" | "allTime") =>
    getLeaderboardRows(period, records, now).find((row) => row.isLocalPlayer)?.score;

  assert.equal(scoreFor("daily"), 100);
  assert.equal(scoreFor("weekly"), 150);
  assert.equal(scoreFor("allTime"), 175);
});

test("player achievements unlock from saved round milestones", () => {
  const records: PlayerRecords = {
    ...EMPTY_PLAYER_RECORDS,
    gamesPlayed: 10,
    bestScore: 1200,
    games: [
      { id: "one", playedAt: new Date().toISOString(), score: 1200, targetsCaught: 10, accuracy: 90, maxCombo: 5, difficulty: "hard" },
    ],
  };

  assert.deepEqual(
    getPlayerAchievements(records).map(({ unlocked }) => unlocked),
    [true, true, true, true],
  );
});

test("completed rounds update the local history, best, and practice-point total", () => {
  const savedValues = new Map<string, string>();
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => savedValues.get(key) ?? null,
        setItem: (key: string, value: string) => savedValues.set(key, value),
      },
    },
  });

  try {
    const playedAt = new Date(2026, 11, 21, 12, 0);
    const first = saveGameResult(
      { score: 125, targetsCaught: 8, targetsSpawned: 10, accuracy: 80, maxCombo: 5, difficulty: "normal" },
      playedAt,
    );
    const second = saveGameResult(
      { score: 40, targetsCaught: 3, targetsSpawned: 8, accuracy: 38, maxCombo: 2, difficulty: "easy" },
      new Date(playedAt.getTime() + 60_000),
    );

    assert.equal(first.totalPracticePoints, 125);
    assert.equal(second.totalPracticePoints, 165);
    assert.equal(second.bestScore, 125);
    assert.equal(second.gamesPlayed, 2);
    assert.equal(second.games.length, 2);
  } finally {
    if (originalWindow) {
      Object.defineProperty(globalThis, "window", originalWindow);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
  }
});
