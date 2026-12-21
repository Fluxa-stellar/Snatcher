"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gamepad2,
  LockKeyhole,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { DIFFICULTY_LABELS, ROUND_DURATION_SECONDS } from "@/game-engine/config/gameConfig";
import type {
  Difficulty,
  GameControls,
  GameResult,
  GameSnapshot,
  GameStatus,
} from "@/game-engine/types/game.types";
import { readPlayerRecords, saveGameResult } from "@/services/playerRecords";

const EMPTY_SNAPSHOT: GameSnapshot = {
  score: 0,
  secondsLeft: ROUND_DURATION_SECONDS,
  combo: 0,
  multiplier: 1,
  targetsCaught: 0,
  targetsSpawned: 0,
  maxCombo: 0,
  bonusActive: false,
};

const DIFFICULTIES: Difficulty[] = ["easy", "normal", "hard"];

export function GameExperience() {
  const gameHost = useRef<HTMLDivElement>(null);
  const controls = useRef<GameControls | null>(null);
  const bestScoreValue = useRef(0);
  const soundPreference = useRef(false);
  const musicPreference = useRef(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [status, setStatus] = useState<GameStatus>("ready");
  const [snapshot, setSnapshot] = useState<GameSnapshot>(EMPTY_SNAPSHOT);
  const [result, setResult] = useState<GameResult | null>(null);
  const [bestScore, setBestScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [roundId, setRoundId] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [storageNotice, setStorageNotice] = useState("");

  useEffect(() => {
    try {
      const records = readPlayerRecords();
      bestScoreValue.current = records.bestScore;
      setBestScore(records.bestScore);
    } catch (error) {
      setStorageNotice(
        error instanceof Error
          ? error.message
          : "Player records could not be read from this browser.",
      );
    }
  }, []);

  useEffect(() => {
    if (roundId === 0 || !gameHost.current) {
      return;
    }

    let disposed = false;
    let gameInstance: import("phaser").Game | null = null;

    import("@/game-engine/createGame")
      .then(({ createGame }) => {
        if (disposed || !gameHost.current) {
          return;
        }

        gameInstance = createGame({
          parent: gameHost.current,
          settings: { difficulty, durationSeconds: ROUND_DURATION_SECONDS },
          callbacks: {
            onReady: (gameControls) => {
              controls.current = gameControls;
              gameControls.setSoundEnabled(soundPreference.current);
              gameControls.setMusicEnabled(musicPreference.current);
            },
            onStatus: setStatus,
            onSnapshot: setSnapshot,
            onFinished: (gameResult) => {
              setResult(gameResult);
              try {
                const records = saveGameResult(gameResult);
                bestScoreValue.current = records.bestScore;
                setBestScore(records.bestScore);
                setStorageNotice("");
              } catch (error) {
                const currentBest = Math.max(bestScoreValue.current, gameResult.score);
                bestScoreValue.current = currentBest;
                setBestScore(currentBest);
                setStorageNotice(
                  error instanceof Error
                    ? `This round could not be saved on this browser: ${error.message}`
                    : "This round could not be saved on this browser.",
                );
              }
            },
          },
        });
      })
      .catch((error: unknown) => {
        if (!disposed) {
          console.error("Could not load the Phaser game.", error);
          setErrorMessage("The game could not start. Please reload and try again.");
          setStatus("ready");
          setRoundId(0);
        }
      });

    return () => {
      disposed = true;
      gameInstance?.destroy(true);
      controls.current = null;
    };
  }, [roundId, difficulty]);

  const startRound = useCallback(() => {
    setSnapshot(EMPTY_SNAPSHOT);
    setResult(null);
    setErrorMessage("");
    setStorageNotice("");
    setStatus("countdown");
    setRoundId((current) => current + 1);
  }, []);

  const toggleSound = useCallback(() => {
    const next = !soundPreference.current;
    soundPreference.current = next;
    setSoundEnabled(next);
    controls.current?.setSoundEnabled(next);
  }, []);

  const toggleMusic = useCallback(() => {
    const next = !musicPreference.current;
    musicPreference.current = next;
    setMusicEnabled(next);
    controls.current?.setMusicEnabled(next);
  }, []);

  const isPlaying = status === "playing";
  const isPaused = status === "paused";
  const isFinished = status === "finished";
  const showGame = roundId > 0;

  return (
    <main className="game-page page-width">
      <div className="game-page-heading">
        <div>
          <Link className="game-back-link" href="/dashboard">
            <ArrowLeft aria-hidden="true" size={15} />
            Dashboard
          </Link>
          <p className="section-kicker">The arcade is open</p>
          <h1>Token Snatcher</h1>
          <p className="game-page-description">
            Keep your eyes on all five holes. Tap the good tokens, dodge the grumpy ones, and chase your combo.
          </p>
        </div>
        <div className="game-best-pill">
          <Trophy aria-hidden="true" size={17} />
          <span>
            Personal best <strong>{bestScore.toLocaleString()}</strong>
          </span>
        </div>
      </div>
      {storageNotice && (
        <p className="game-storage-notice game-storage-notice-visible" role="status">
          {storageNotice}
        </p>
      )}

      {status === "ready" && (
        <section className="game-ready-panel" aria-label="Game setup">
          <div className="game-setup-columns">
            <div className="game-setup-block">
              <span className="game-setup-label">Choose your mode</span>
              <div className="game-mode-options">
                <div aria-current="true" className="game-mode-option game-mode-selected">
                  <span className="game-mode-icon"><Gamepad2 size={19} /></span>
                  <span><strong>Free play</strong><small>Practice and beat your best</small></span>
                  <Check aria-hidden="true" className="mode-check" size={17} />
                </div>
                <div aria-disabled="true" className="game-mode-option game-mode-locked">
                  <span className="game-mode-icon"><LockKeyhole size={18} /></span>
                  <span><strong>Ranked play</strong><small>Available with verified accounts later</small></span>
                </div>
              </div>
            </div>
            <div className="game-setup-block">
              <span className="game-setup-label">Pick a difficulty</span>
              <div aria-label="Difficulty" className="difficulty-options" role="group">
                {DIFFICULTIES.map((option) => (
                  <button
                    aria-pressed={difficulty === option}
                    className={`difficulty-option difficulty-${option}${difficulty === option ? " difficulty-selected" : ""}`}
                    key={option}
                    onClick={() => setDifficulty(option)}
                    type="button"
                  >
                    {DIFFICULTY_LABELS[option]}
                    <small>
                      {option === "easy" ? "Take your time" : option === "normal" ? "A fair challenge" : "Quick hands"}
                    </small>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="game-token-guide">
            <span className="token-guide-item"><i className="token-dot token-dot-regular" /> +10 points</span>
            <span className="token-guide-item"><i className="token-dot token-dot-golden" /> Golden +30</span>
            <span className="token-guide-item"><i className="token-dot token-dot-penalty" /> Avoid −20</span>
            <span className="token-guide-item"><i className="token-dot token-dot-bonus" /> Bonus boost</span>
          </div>

          <div className="game-ready-footer">
            <p><Sparkles aria-hidden="true" size={15} /> 30 seconds · practice points only · no wallet needed</p>
            <button className="button button-primary game-start-button" onClick={startRound} type="button">
              <Play aria-hidden="true" size={17} fill="currentColor" />
              Start a round
            </button>
          </div>
        </section>
      )}

      {errorMessage && <p className="game-error" role="alert">{errorMessage}</p>}

      {showGame && (
        <section aria-label="Arcade game" className="live-game">
          <div className="game-hud">
            <div className="hud-stat">
              <span className="hud-label">Score</span>
              <strong className="hud-score" aria-live="polite">{snapshot.score.toLocaleString()}</strong>
            </div>
            <div className={`hud-timer${snapshot.secondsLeft <= 8 ? " hud-timer-urgent" : ""}`}>
              <span className="hud-label">Time left</span>
              <strong aria-live="off">{`00:${String(snapshot.secondsLeft).padStart(2, "0")}`}</strong>
            </div>
            <div className={`hud-combo${snapshot.combo >= 5 ? " hud-combo-active" : ""}`}>
              <span className="hud-label">Combo</span>
              <strong>
                {snapshot.bonusActive
                  ? `2× bonus${snapshot.combo > 0 ? ` · ${snapshot.combo}` : ""}`
                  : snapshot.combo > 0
                    ? `×${snapshot.multiplier} · ${snapshot.combo}`
                    : "—"}
              </strong>
            </div>
          </div>

          <div className="game-canvas-frame">
            <div aria-label="Token Snatcher Phaser game board" className="phaser-game-host" ref={gameHost} />
            {isPaused && (
              <div className="game-state-overlay">
                <div className="game-overlay-card">
                  <span className="overlay-sparkle"><Pause size={21} /></span>
                  <h2>Taking a breather?</h2>
                  <p>Your timer is paused. Jump back in when you’re ready.</p>
                  <button className="button button-primary" onClick={() => controls.current?.resumeRound()} type="button">
                    <Play aria-hidden="true" size={16} fill="currentColor" /> Resume round
                  </button>
                </div>
              </div>
            )}
            {status === "countdown" && (
              <span aria-live="polite" className="visually-hidden">Get ready. The round is starting.</span>
            )}
          </div>

          <div className="game-controls-bar">
            <div className="game-controls-left">
              {isPlaying && (
                <button className="game-control-button" onClick={() => controls.current?.pauseRound()} type="button">
                  <Pause aria-hidden="true" size={16} /> Pause
                </button>
              )}
              {status === "countdown" && <span className="game-status-copy">Get ready…</span>}
              {isPaused && <span className="game-status-copy">Round paused</span>}
              {isFinished && <span className="game-status-copy">Round complete</span>}
            </div>
            <div className="game-controls-right">
              <button
                aria-pressed={soundEnabled}
                className="game-control-button game-control-toggle"
                onClick={toggleSound}
                type="button"
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                Sound {soundEnabled ? "on" : "off"}
              </button>
              <button
                aria-pressed={musicEnabled}
                className="game-control-button game-control-toggle"
                onClick={toggleMusic}
                type="button"
              >
                <Music2 size={16} />
                Music {musicEnabled ? "on" : "off"}
              </button>
            </div>
          </div>

          {isFinished && result && (
            <section aria-labelledby="game-result-title" className="game-result-card">
              <div className="result-heading">
                <span className="result-trophy"><Trophy aria-hidden="true" size={22} /></span>
                <div>
                  <p className="section-kicker">Nice catching</p>
                  <h2 id="game-result-title">Your round, wrapped up.</h2>
                </div>
              </div>
              <div className="result-score">
                <span>Final score</span>
                <strong>{result.score.toLocaleString()}</strong>
                {result.score >= bestScore && result.score > 0 && <em>New personal best!</em>}
              </div>
              <div className="result-stats">
                <div><strong>{result.targetsCaught}</strong><span>tokens caught</span></div>
                <div><strong>{result.accuracy}%</strong><span>accuracy</span></div>
                <div><strong>{result.maxCombo}×</strong><span>best combo</span></div>
                <div><strong>{DIFFICULTY_LABELS[result.difficulty]}</strong><span>difficulty</span></div>
              </div>
              <p className="result-disclaimer">
                This score adds to local, non-redeemable practice points on this device. No account or blockchain reward was issued.
              </p>
              <div className="result-actions">
                <button className="button button-primary" onClick={startRound} type="button">
                  <RotateCcw aria-hidden="true" size={16} /> Play again
                </button>
                <Link className="button button-secondary" href="/leaderboard">
                  Leaderboard preview <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </div>
            </section>
          )}
        </section>
      )}
    </main>
  );
}
