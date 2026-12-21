import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, ROUND_DURATION_SECONDS } from "../config/gameConfig";
import type {
  GameCallbacks,
  GameControls,
  GameResult,
  GameSettings,
  GameSnapshot,
  TokenKind,
} from "../types/game.types";
import { AudioSystem } from "../systems/AudioSystem";
import { ComboSystem } from "../systems/ComboSystem";
import { DifficultySystem } from "../systems/DifficultySystem";
import { ScoringSystem } from "../systems/ScoringSystem";
import { SpawnSystem } from "../systems/SpawnSystem";
import { TimerSystem } from "../systems/TimerSystem";

type Hole = {
  x: number;
  y: number;
};

type ActiveTarget = {
  kind: TokenKind;
  container: Phaser.GameObjects.Container;
  timeout: Phaser.Time.TimerEvent;
};

const HOLES: Hole[] = [
  { x: 210, y: 250 },
  { x: 480, y: 250 },
  { x: 750, y: 250 },
  { x: 345, y: 440 },
  { x: 615, y: 440 },
];

const TOKEN_COLORS: Record<TokenKind, number> = {
  regular: 0x9a7aff,
  golden: 0xffd64f,
  penalty: 0xff647d,
  bonus: 0x58d49b,
};

export class GameScene extends Phaser.Scene implements GameControls {
  private readonly scoring = new ScoringSystem();
  private readonly combo = new ComboSystem();
  private readonly spawnSystem = new SpawnSystem();
  private readonly audio = new AudioSystem();
  private difficultySystem!: DifficultySystem;
  private timer!: TimerSystem;
  private readonly activeTargets = new Map<number, ActiveTarget>();
  private status: "countdown" | "playing" | "paused" | "finished" = "countdown";
  private countdown = 3;
  private bonusUntil = 0;
  private elapsedMs = 0;
  private targetsCaught = 0;
  private targetsSpawned = 0;
  private lastReportedSecond = ROUND_DURATION_SECONDS;

  constructor(
    private readonly settings: GameSettings,
    private readonly callbacks: GameCallbacks,
  ) {
    super({ key: "GameScene" });
  }

  create(): void {
    this.difficultySystem = new DifficultySystem(this.settings.difficulty);
    this.timer = new TimerSystem(this.settings.durationSeconds);
    this.lastReportedSecond = this.settings.durationSeconds;
    this.drawBoard();
    this.game.canvas.tabIndex = 0;
    this.game.canvas.setAttribute(
      "aria-label",
      "Five-hole Token Snatcher game. Tap or click tokens, or press number keys 1 through 5.",
    );
    this.callbacks.onReady(this);
    this.callbacks.onStatus("countdown");
    this.publishSnapshot();
    this.startKeyboardControls();
    this.showCountdown();
  }

  update(_time: number, delta: number): void {
    if (this.status !== "playing") {
      return;
    }

    this.elapsedMs += delta;
    const time = this.timer.advance(delta);

    if (time.secondChanged) {
      this.publishSnapshot();
    }
    if (time.finished) {
      this.finishRound();
    }
  }

  pauseRound(): void {
    if (this.status !== "playing") {
      return;
    }
    this.status = "paused";
    this.callbacks.onStatus("paused");
    this.scene.pause();
  }

  resumeRound(): void {
    if (this.status !== "paused") {
      return;
    }
    this.status = "playing";
    this.callbacks.onStatus("playing");
    this.scene.resume();
  }

  setSoundEnabled(enabled: boolean): void {
    this.audio.setSoundEnabled(enabled);
  }

  setMusicEnabled(enabled: boolean): void {
    this.audio.setMusicEnabled(enabled);
  }

  private drawBoard(): void {
    const background = this.add.graphics();
    background.fillStyle(0xf4eedc, 1);
    background.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    background.fillStyle(0xe4edcf, 1);
    background.fillRoundedRect(36, 34, GAME_WIDTH - 72, GAME_HEIGHT - 68, 34);
    background.lineStyle(4, 0xcbd8b2, 1);
    background.strokeRoundedRect(36, 34, GAME_WIDTH - 72, GAME_HEIGHT - 68, 34);

    for (let index = 0; index < 24; index += 1) {
      const x = 70 + ((index * 127) % 820);
      const y = 55 + ((index * 79) % 480);
      background.fillStyle(index % 2 === 0 ? 0xfaf8ed : 0xd4e3bf, 0.85);
      background.fillCircle(x, y, index % 3 === 0 ? 4 : 2);
    }

    const title = this.add
      .text(GAME_WIDTH / 2, 75, "READY, SET, SNATCH!", {
        color: "#536c43",
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        letterSpacing: 4,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: title,
      alpha: { from: 0.75, to: 1 },
      duration: 850,
      yoyo: true,
      repeat: -1,
    });

    const holes = this.add.graphics();
    for (const hole of HOLES) {
      holes.fillStyle(0x9a7652, 1);
      holes.fillEllipse(hole.x, hole.y + 8, 151, 79);
      holes.fillStyle(0x432e28, 1);
      holes.fillEllipse(hole.x, hole.y + 2, 132, 59);
      holes.lineStyle(5, 0xc29869, 1);
      holes.strokeEllipse(hole.x, hole.y + 4, 151, 79);
      holes.lineStyle(2, 0xe4c49b, 0.8);
      holes.strokeEllipse(hole.x, hole.y - 1, 136, 60);
    }

    this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 54, "TAP A POPPING TOKEN  ·  1–5 ON YOUR KEYBOARD", {
        color: "#69805a",
        fontFamily: "Arial, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        letterSpacing: 1,
      })
      .setOrigin(0.5);
  }

  private showCountdown(): void {
    const countdownLabel = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT / 2, "", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "86px",
        fontStyle: "bold",
        stroke: "#5032aa",
        strokeThickness: 12,
      })
      .setOrigin(0.5)
      .setDepth(20);

    this.time.addEvent({
      delay: 800,
      repeat: 3,
      callback: () => {
        if (this.countdown > 0) {
          countdownLabel.setText(String(this.countdown));
          this.tweens.add({
            targets: countdownLabel,
            scale: { from: 1.4, to: 1 },
            alpha: { from: 0.5, to: 1 },
            duration: 350,
          });
          this.countdown -= 1;
          return;
        }

        countdownLabel.setText("GO!");
        this.tweens.add({
          targets: countdownLabel,
          alpha: { from: 1, to: 0 },
          scale: { from: 1, to: 1.4 },
          duration: 500,
          onComplete: () => countdownLabel.destroy(),
        });
        this.status = "playing";
        this.callbacks.onStatus("playing");
        this.scheduleSpawn();
      },
    });
  }

  private scheduleSpawn(): void {
    if (this.status !== "playing") {
      return;
    }

    this.time.delayedCall(this.difficultySystem.spawnInterval(this.scoring.score), () => {
      if (this.status !== "playing") {
        return;
      }

      const availableHoles = HOLES.map((_, index) => index).filter(
        (index) => !this.activeTargets.has(index),
      );
      const holeIndex = this.spawnSystem.chooseHole(availableHoles);
      if (holeIndex !== null) {
        this.spawnTarget(holeIndex);
      }
      this.scheduleSpawn();
    });
  }

  private spawnTarget(holeIndex: number): void {
    const hole = HOLES[holeIndex];
    const kind = this.spawnSystem.chooseToken();
    const container = this.createTarget(hole.x, hole.y - 15, kind);
    container.setDepth(5).setScale(0.35).setAlpha(0.2);
    container.setSize(100, 100);
    container.setInteractive({ useHandCursor: true });
    container.on("pointerdown", () => this.catchTarget(holeIndex));
    this.targetsSpawned += 1;

    const timeout = this.time.delayedCall(this.difficultySystem.targetLifetime(), () => {
      if (!this.activeTargets.has(holeIndex)) {
        return;
      }
      this.activeTargets.delete(holeIndex);
      this.combo.miss();
      this.audio.playToken("penalty");
      this.popFeedback(hole.x, hole.y - 78, "MISS!", 0x8c5261);
      this.tweens.add({
        targets: container,
        y: hole.y + 26,
        alpha: 0,
        scale: 0.45,
        duration: 160,
        onComplete: () => container.destroy(),
      });
      this.publishSnapshot();
    });

    this.activeTargets.set(holeIndex, { kind, container, timeout });
    this.tweens.add({
      targets: container,
      y: hole.y - 47,
      alpha: 1,
      scale: 1,
      duration: 145,
      ease: "Back.Out",
    });
    this.publishSnapshot();
  }

  private createTarget(x: number, y: number, kind: TokenKind): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const art = this.add.graphics();
    const color = TOKEN_COLORS[kind];
    art.fillStyle(color, 0.18);
    art.fillCircle(0, 0, 49);

    if (kind === "regular") {
      art.fillStyle(color, 1);
      art.fillCircle(-20, -23, 15);
      art.fillCircle(20, -23, 15);
      art.fillCircle(0, 0, 37);
      art.lineStyle(4, 0xffffff, 1);
      art.strokeCircle(0, 0, 37);
      art.fillStyle(0xffffff, 1);
      art.fillCircle(-12, -3, 7);
      art.fillCircle(12, -3, 7);
      art.fillStyle(0x312542, 1);
      art.fillCircle(-10, -2, 3);
      art.fillCircle(14, -2, 3);
      art.fillStyle(0xff91a5, 1);
      art.fillCircle(-22, 10, 6);
      art.fillCircle(22, 10, 6);
      art.lineStyle(3, 0x49365f, 1);
      art.beginPath();
      art.arc(0, 5, 10, 0.25, Math.PI - 0.25, false);
      art.strokePath();
    } else if (kind === "golden") {
      art.fillStyle(0xb17b0b, 1);
      art.fillCircle(0, 2, 37);
      art.fillStyle(color, 1);
      art.fillCircle(0, -3, 35);
      art.lineStyle(4, 0xfff2aa, 1);
      art.strokeCircle(0, -3, 35);
      art.fillPoints(this.starPoints(0, -4, 10, 24), true);
      art.lineStyle(3, 0xb17b0b, 1);
      art.strokePoints(this.starPoints(0, -4, 10, 24), true);
    } else if (kind === "penalty") {
      const spikes = this.spikePoints(0, 0, 39, 20, 12);
      art.fillStyle(0xbf344f, 1);
      art.fillPoints(spikes, true);
      art.fillStyle(color, 1);
      art.fillCircle(0, 0, 29);
      art.lineStyle(5, 0xffffff, 1);
      art.beginPath();
      art.moveTo(-10, -10);
      art.lineTo(10, 10);
      art.moveTo(10, -10);
      art.lineTo(-10, 10);
      art.strokePath();
    } else {
      art.fillStyle(0x269866, 1);
      art.fillCircle(0, 2, 37);
      art.fillStyle(color, 1);
      art.fillCircle(0, -3, 35);
      art.lineStyle(4, 0xd8ffea, 1);
      art.strokeCircle(0, -3, 35);
      const plus = this.add
        .text(0, -4, "+", {
          color: "#ffffff",
          fontFamily: "Arial, sans-serif",
          fontSize: "48px",
          fontStyle: "bold",
        })
        .setOrigin(0.5);
      container.add([art, plus]);
      return container;
    }

    container.add(art);
    return container;
  }

  private starPoints(
    centerX: number,
    centerY: number,
    innerRadius: number,
    outerRadius: number,
  ): Phaser.Math.Vector2[] {
    return Array.from({ length: 10 }, (_, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI) / 5;
      const radius = index % 2 === 0 ? outerRadius : innerRadius;
      return new Phaser.Math.Vector2(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius,
      );
    });
  }

  private spikePoints(
    centerX: number,
    centerY: number,
    outerRadius: number,
    innerRadius: number,
    spikes: number,
  ): Phaser.Math.Vector2[] {
    return Array.from({ length: spikes * 2 }, (_, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI) / spikes;
      const radius = index % 2 === 0 ? outerRadius : innerRadius;
      return new Phaser.Math.Vector2(
        centerX + Math.cos(angle) * radius,
        centerY + Math.sin(angle) * radius,
      );
    });
  }

  private catchTarget(holeIndex: number): void {
    if (this.status !== "playing") {
      return;
    }

    const target = this.activeTargets.get(holeIndex);
    if (!target) {
      return;
    }

    target.timeout.remove(false);
    this.activeTargets.delete(holeIndex);
    this.audio.playToken(target.kind);

    const hole = HOLES[holeIndex];
    if (target.kind === "penalty") {
      const lostPoints = this.scoring.penalize();
      this.combo.miss();
      this.popFeedback(hole.x, hole.y - 83, `${lostPoints}`, 0xc53e59);
    } else {
      const { multiplier } = this.combo.hit();
      const bonusActive = this.elapsedMs < this.bonusUntil;
      const points = this.scoring.award(target.kind, multiplier, bonusActive);
      this.targetsCaught += 1;
      if (target.kind === "bonus") {
        this.bonusUntil = this.elapsedMs + 5000;
      }
      this.popFeedback(
        hole.x,
        hole.y - 83,
        `+${points}${target.kind === "bonus" ? " · BOOST!" : ""}`,
        TOKEN_COLORS[target.kind],
      );
    }

    this.tweens.add({
      targets: target.container,
      y: hole.y + 22,
      alpha: 0,
      scale: 0.55,
      duration: 135,
      onComplete: () => target.container.destroy(),
    });
    this.publishSnapshot();
  }

  private popFeedback(x: number, y: number, message: string, color: number): void {
    const colorText = `#${color.toString(16).padStart(6, "0")}`;
    const text = this.add
      .text(x, y, message, {
        color: colorText,
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        stroke: "#ffffff",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(12);

    this.tweens.add({
      targets: text,
      y: y - 45,
      alpha: 0,
      duration: 650,
      onComplete: () => text.destroy(),
    });
  }

  private startKeyboardControls(): void {
    this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
      const holeIndex = Number(event.key) - 1;
      if (holeIndex >= 0 && holeIndex < HOLES.length) {
        this.catchTarget(holeIndex);
      }
    });
  }

  private publishSnapshot(): void {
    const snapshot: GameSnapshot = {
      score: this.scoring.score,
      secondsLeft: this.timer?.secondsLeft ?? this.settings.durationSeconds,
      combo: this.combo.combo,
      multiplier: this.combo.multiplier,
      targetsCaught: this.targetsCaught,
      targetsSpawned: this.targetsSpawned,
      maxCombo: this.combo.maxCombo,
      bonusActive: this.elapsedMs < this.bonusUntil,
    };
    this.callbacks.onSnapshot(snapshot);
  }

  private finishRound(): void {
    if (this.status === "finished") {
      return;
    }

    this.status = "finished";
    this.callbacks.onStatus("finished");
    for (const target of this.activeTargets.values()) {
      target.timeout.remove(false);
      target.container.destroy();
    }
    this.activeTargets.clear();
    this.audio.destroy();

    const result: GameResult = {
      score: this.scoring.score,
      targetsCaught: this.targetsCaught,
      targetsSpawned: this.targetsSpawned,
      accuracy:
        this.targetsSpawned === 0
          ? 0
          : Math.round((this.targetsCaught / this.targetsSpawned) * 100),
      maxCombo: this.combo.maxCombo,
      difficulty: this.settings.difficulty,
    };
    this.callbacks.onFinished(result);
    this.scene.start("ResultScene", result);
  }
}
