import Board from "./Board.js";
import { DEFAULT_DIFFICULTY } from "./DifficultySettings.js";
import FloodFill from "./FloodFill.js";
import MoveManager from "./MoveManager.js";

const GAME_STATES = Object.freeze({
  ACTIVE: "active",
  VICTORY: "victory",
  DEFEAT: "defeat",
});

/**
 * Coordinates the board, flood-fill operation, move tracking, and game state.
 * This class contains game rules but no rendering or Phaser dependencies.
 */
class GameController {
  #difficulty;
  #board;
  #floodFill;
  #moveManager;
  #state;
  #boardView;

  constructor(difficulty = DEFAULT_DIFFICULTY) {
    const settings = { ...difficulty };
    if (!Number.isSafeInteger(settings.startingMoves) || settings.startingMoves < 1) {
      throw new RangeError("Game difficulty must allow a positive number of moves");
    }

    this.#difficulty = Object.freeze(settings);
    this.restart();
  }

  /**
   * Attempt to select a new color for the top-left region.
   * Invalid, redundant, and post-game selections are ignored.
   */
  selectColor(color) {
    if (this.#state !== GAME_STATES.ACTIVE || !this.#isSupportedColor(color)) {
      return false;
    }

    const currentColor = this.#board.getTile(0, 0)?.getColor();
    if (currentColor === color) {
      return false;
    }

    const changedTiles = this.#floodFill.fill(color);
    if (changedTiles === 0 || !this.#moveManager.recordMove(color)) {
      return false;
    }

    if (this.#board.isUniform()) {
      this.#state = GAME_STATES.VICTORY;
    } else if (this.#moveManager.getRemainingMoves() === 0) {
      this.#state = GAME_STATES.DEFEAT;
    }

    return true;
  }

  getBoard() {
    return this.#boardView;
  }

  getRemainingMoves() {
    return this.#moveManager.getRemainingMoves();
  }

  getMoveHistory() {
    return this.#moveManager.getMoveHistory();
  }

  getGameState() {
    return this.#state;
  }

  getResult() {
    return this.#state;
  }

  getResultSummary() {
    if (this.#state === GAME_STATES.ACTIVE) {
      return null;
    }

    const { name, startingMoves } = this.#difficulty;
    const movesRemaining = this.getRemainingMoves();
    return Object.freeze({
      outcome: this.#state,
      difficulty: name,
      movesUsed: startingMoves - movesRemaining,
      movesRemaining,
    });
  }

  restart() {
    const { rows, columns, startingMoves } = this.#difficulty;
    this.#board = new Board(rows, columns);
    this.#floodFill = new FloodFill(this.#board);
    this.#moveManager = new MoveManager(startingMoves);
    this.#state = GAME_STATES.ACTIVE;
    this.#boardView = this.#createBoardView();
  }

  #isSupportedColor(color) {
    return typeof color === "string" && Board.COLORS.includes(color);
  }

  #createBoardView() {
    const board = this.#board;
    const view = {
      getTile(row, column) {
        const tile = board.getTile(row, column);
        if (!tile) {
          return undefined;
        }

        return Object.freeze({
          getRow: () => tile.getRow(),
          getColumn: () => tile.getColumn(),
          getColor: () => tile.getColor(),
        });
      },
      isUniform: () => board.isUniform(),
    };

    Object.defineProperties(view, {
      ROWS: { value: board.ROWS, enumerable: true },
      COLUMNS: { value: board.COLUMNS, enumerable: true },
      COLORS: { value: Board.COLORS, enumerable: true },
    });

    return Object.freeze(view);
  }
}

Object.defineProperty(GameController, "GAME_STATES", {
  value: GAME_STATES,
  enumerable: true,
});

export { GameController };
export default GameController;
