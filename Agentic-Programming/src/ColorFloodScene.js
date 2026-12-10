import Phaser from "../node_modules/phaser/dist/phaser.esm.js";
import GameController from "./GameController.js";
import GameResultPopup from "./GameResultPopup.js";
import GameUI from "./GameUI.js";

const TILE_COLORS = Object.freeze({
  red: 0xf47977,
  orange: 0xf3a665,
  yellow: 0xf4d976,
  green: 0x7dcb95,
  blue: 0x70b8e9,
  purple: 0xb79bef,
});

/** Draws the board in Phaser and presents the game through native controls. */
export default class ColorFloodScene extends Phaser.Scene {
  #gameplay;
  #tiles;
  #controls;
  #palette;
  #remainingMoves;
  #resultPopup;
  #restart;
  #restartGame;
  #returnToMenu;
  #currentColor;
  #colorButtons = new Map();

  constructor() {
    super("ColorFloodScene");
  }

  create({ difficulty } = {}) {
    this.#gameplay = document.getElementById("gameplay");
    this.#tiles = this.add.graphics();
    this.#controls = document.getElementById("color-controls");
    this.#palette = document.getElementById("color-buttons");
    this.#remainingMoves = document.getElementById("remaining-moves");
    this.#resultPopup = new GameResultPopup(document.getElementById("result"));
    this.#restart = document.getElementById("restart");
    this.#returnToMenu = document.getElementById("return-to-menu");

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.#releaseSession, this);
    new GameUI(new GameController(difficulty), this);

    this.#returnToMenu.onclick = () => {
      if (!this.#returnToMenu.disabled) {
        this.#openMenu();
      }
    };

    this.#gameplay.hidden = false;
    this.scale.getParentBounds();
    this.scale.refresh();
    document.getElementById("gameplay-title").focus();
  }

  #setGameplayInputEnabled(enabled) {
    this.#gameplay.inert = !enabled;
    this.#controls.disabled = !enabled;
    this.#restart.disabled = !enabled;
    this.#returnToMenu.disabled = !enabled;
  }

  #openMenu() {
    this.#setGameplayInputEnabled(false);
    this.scene.start("MenuScene");
  }

  #releaseSession() {
    this.#gameplay.hidden = true;
    this.#setGameplayInputEnabled(false);
    this.#resultPopup.dismiss();
    this.#restart.onclick = null;
    this.#restartGame = undefined;
    this.#returnToMenu.onclick = null;
    for (const button of this.#colorButtons.values()) {
      button.onclick = null;
    }
    this.#palette.replaceChildren();
    this.#colorButtons.clear();
    this.#tiles = undefined;
  }

  renderBoard(board) {
    const cellSize = Math.min(
      this.scale.width / board.COLUMNS,
      this.scale.height / board.ROWS,
    );
    const left = (this.scale.width - board.COLUMNS * cellSize) / 2;
    const top = (this.scale.height - board.ROWS * cellSize) / 2;
    const tileSize = cellSize - 4;

    this.#currentColor = board.getTile(0, 0).getColor();
    this.#tiles.clear();

    for (let row = 0; row < board.ROWS; row += 1) {
      for (let column = 0; column < board.COLUMNS; column += 1) {
        const tile = board.getTile(row, column);
        const x = left + column * cellSize + 2;
        const y = top + row * cellSize + 2;

        this.#tiles.fillStyle(TILE_COLORS[tile.getColor()]);
        this.#tiles.fillRoundedRect(x, y, tileSize, tileSize, 4);

        // The outline marks the fixed origin of the flooded region.
        if (row === 0 && column === 0) {
          this.#tiles.lineStyle(2, 0x191b26);
          this.#tiles.strokeRoundedRect(x + 3, y + 3, tileSize - 6, tileSize - 6, 2);
        }
      }
    }
  }

  renderColorControls(colors, onColorSelected) {
    for (const color of colors) {
      let button = this.#colorButtons.get(color);

      if (!button) {
        button = document.createElement("button");
        button.type = "button";
        button.className = "color-button";
        button.textContent = color;
        button.style.setProperty("--swatch", `#${TILE_COLORS[color].toString(16)}`);
        this.#palette.append(button);
        this.#colorButtons.set(color, button);
      }

      button.onclick = () => !this.#controls.disabled && onColorSelected(color);
      button.setAttribute("aria-pressed", String(color === this.#currentColor));
    }
  }

  renderRemainingMoves(remainingMoves) {
    this.#remainingMoves.textContent = remainingMoves;
  }

  renderResult(gameState, summary) {
    const active = gameState === "active";
    this.#setGameplayInputEnabled(active);

    if (active) {
      this.#resultPopup.dismiss();
      return;
    }

    this.#resultPopup.show(summary, () => {
      this.#restartGame();
      document.getElementById("gameplay-title").focus();
    }, () => this.#openMenu());
  }

  renderRestartControl(onRestart) {
    this.#restartGame = onRestart;
    this.#restart.onclick = () => !this.#restart.disabled && onRestart();
  }
}
