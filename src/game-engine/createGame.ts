import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "./config/gameConfig";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";
import { MenuScene } from "./scenes/MenuScene";
import { PreloadScene } from "./scenes/PreloadScene";
import { ResultScene } from "./scenes/ResultScene";
import type { GameCallbacks, GameSettings } from "./types/game.types";

type CreateGameOptions = {
  parent: HTMLElement;
  settings: GameSettings;
  callbacks: GameCallbacks;
};

export function createGame({ parent, settings, callbacks }: CreateGameOptions): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: "#f4eedc",
    banner: false,
    render: {
      antialias: true,
      roundPixels: true,
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
    },
    scene: [
      new BootScene(),
      new PreloadScene(),
      new MenuScene(),
      new GameScene(settings, callbacks),
      new ResultScene(),
    ],
  });
}
