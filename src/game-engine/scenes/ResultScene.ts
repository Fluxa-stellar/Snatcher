import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "../config/gameConfig";
import type { GameResult } from "../types/game.types";

export class ResultScene extends Phaser.Scene {
  constructor() {
    super({ key: "ResultScene" });
  }

  create(result: GameResult): void {
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x35256c,
    );
    this.add
      .text(GAME_WIDTH / 2, 170, "ROUND COMPLETE!", {
        color: "#fff2ad",
        fontFamily: "Arial, sans-serif",
        fontSize: "30px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 258, result.score.toLocaleString(), {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "66px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(
        GAME_WIDTH / 2,
        320,
        `${result.targetsCaught} catches   ·   ${result.accuracy}% accuracy   ·   best combo ${result.maxCombo}`,
        {
          color: "#e5ddff",
          fontFamily: "Arial, sans-serif",
          fontSize: "19px",
        },
      )
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 407, "PRACTICE SCORE · NOT A BLOCKCHAIN REWARD", {
        color: "#b9a8f4",
        fontFamily: "Arial, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.add
      .text(GAME_WIDTH / 2, 492, "Play again when you're ready", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "17px",
      })
      .setOrigin(0.5);
  }
}
