import Phaser from "../node_modules/phaser/dist/phaser.esm.js";
import GameController from "./GameController.js";
import GameUI from "./GameUI.js";

const TILE_COLORS = Object.freeze({
  red: 0xf47977,
  orange: 0xf3a665,
  yellow: 0xf4d976,
  green: 0x7dcb95,
  blue: 0x70b8e9,
  purple: 0xb79bef,
});

const RESULT_MESSAGES = Object.freeze({
  active: "",
  victory: "You win! The board is one color.",
  defeat: "Out of moves. Try a new board!",
});

/** Draws the board in Phaser and presents the game through native controls. */
export default class ColorFloodScene extends Phaser.Scene {
  #gameplay;
  #tiles;
  #controls;
  #palette;
  #remainingMoves;
  #result;
  #restart;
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
    this.#result = document.getElementById("result");
    this.#restart = document.getElementById("restart");
    this.#returnToMenu = document.getElementById("return-to-menu");

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.#releaseSession, this);
    new GameUI(new GameController(difficulty), this);

    this.#returnToMenu.disabled = false;
    this.#returnToMenu.onclick = () => {
      this.#disableControls();
      this.scene.start("MenuScene");
    };

    this.#gameplay.hidden = false;
    this.scale.getParentBounds();
    this.scale.refresh();
    document.getElementById("gameplay-title").focus();
  }

  #disableControls() {
    this.#controls.disabled = true;
    this.#restart.disabled = true;
    this.#returnToMenu.disabled = true;
  }

  #releaseSession() {
    this.#gameplay.hidden = true;
    this.#disableControls();
    this.#restart.onclick = null;
    this.#returnToMenu.onclick = null;
    for (const button of this.#colorButtons.values()) {
      button.onclick = null;
    }
    this.#palette.replaceChildren();
    this.#colorButtons.clear();
    this.#result.textContent = "";
    delete this.#result.dataset.state;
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

      button.onclick = () => onColorSelected(color);
      button.setAttribute("aria-pressed", String(color === this.#currentColor));
    }
  }

  renderRemainingMoves(remainingMoves) {
    this.#remainingMoves.textContent = remainingMoves;
  }

  renderResult(gameState) {
    const message = RESULT_MESSAGES[gameState];
    if (this.#result.textContent !== message) {
      this.#result.textContent = message;
    }
    this.#result.dataset.state = gameState;
    this.#controls.disabled = gameState !== "active";
  }

  renderRestartControl(onRestart) {
    this.#restart.disabled = false;
    this.#restart.onclick = onRestart;
  }
}
