import Tile from "./Tile.js";

const ROWS = 14;
const COLUMNS = 14;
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

  constructor() {
    this.#grid = [];
    this.generateGrid();
  }

  generateGrid() {
    this.#grid = Array.from({ length: ROWS }, (_, row) =>
      Array.from({ length: COLUMNS }, (_, column) => {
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
