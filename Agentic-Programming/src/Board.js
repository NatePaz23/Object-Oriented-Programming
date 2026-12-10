import { DEFAULT_DIFFICULTY } from "./DifficultySettings.js";
import Tile from "./Tile.js";

const { rows: ROWS, columns: COLUMNS } = DEFAULT_DIFFICULTY;
const COLORS = Object.freeze([
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
]);

/**
 * Generates and manages the Color Flood board without depending on Phaser.
 */
class Board {
  #grid;
  #rows;
  #columns;

  constructor(rows = ROWS, columns = COLUMNS) {
    if (
      !Number.isSafeInteger(rows) || rows < 1 ||
      !Number.isSafeInteger(columns) || columns < 1
    ) {
      throw new RangeError("Board dimensions must be positive integers");
    }

    this.#rows = rows;
    this.#columns = columns;
    this.#grid = [];
    this.generateGrid();
  }

  get ROWS() {
    return this.#rows;
  }

  get COLUMNS() {
    return this.#columns;
  }

  generateGrid() {
    this.#grid = Array.from({ length: this.#rows }, (_, row) =>
      Array.from({ length: this.#columns }, (_, column) => {
        const color = COLORS[Math.floor(Math.random() * COLORS.length)];
        return new Tile(row, column, color);
      }),
    );
  }

  getTile(row, column) {
    return this.#grid[row]?.[column];
  }

  isUniform() {
    const firstTile = this.getTile(0, 0);
    if (!firstTile) {
      return true;
    }

    const color = firstTile.getColor();
    return this.#grid.every((row) =>
      row.every((tile) => tile.getColor() === color),
    );
  }

  reset() {
    this.generateGrid();
  }
}

Object.defineProperties(Board, {
  ROWS: { value: ROWS, enumerable: true },
  COLUMNS: { value: COLUMNS, enumerable: true },
  COLORS: { value: COLORS, enumerable: true },
});

export { Board };
export default Board;
