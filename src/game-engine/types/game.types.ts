export type Difficulty = "easy" | "normal" | "hard";

export type TokenKind = "regular" | "golden" | "penalty" | "bonus";

export type GameStatus = "ready" | "countdown" | "playing" | "paused" | "finished";

export type GameSettings = {
  difficulty: Difficulty;
  durationSeconds: number;
};

export type GameSnapshot = {
  score: number;
  secondsLeft: number;
  combo: number;
  multiplier: number;
  targetsCaught: number;
  targetsSpawned: number;
  maxCombo: number;
  bonusActive: boolean;
};

export type GameResult = {
  score: number;
  targetsCaught: number;
  targetsSpawned: number;
  accuracy: number;
  maxCombo: number;
  difficulty: Difficulty;
};

export type GameControls = {
  pauseRound: () => void;
  resumeRound: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setMusicEnabled: (enabled: boolean) => void;
};

export type GameCallbacks = {
  onReady: (controls: GameControls) => void;
  onStatus: (status: GameStatus) => void;
  onSnapshot: (snapshot: GameSnapshot) => void;
  onFinished: (result: GameResult) => void;
};
