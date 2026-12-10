import Board from "./Board.js";

/**
 * Recolors the orthogonally connected region containing the board's top-left
 * tile. The board only needs getTile(row, column) and its current dimensions.
 */
class FloodFill {
  #board;

  constructor(board) {
    this.#board = board;
  }

  /**
   * Recolor the starting region and return the number of changed tiles.
   * Invalid boards, colors, and no-op color selections are handled safely.
   */
  fill(color) {
    const bounds = this.#getBounds();
    if (
      !bounds ||
      typeof color !== "string" ||
      !Board.COLORS.includes(color)
    ) {
      return 0;
    }

    const startingTile = this.#board.getTile(0, 0);
    if (!startingTile || typeof startingTile.getColor !== "function") {
      return 0;
    }

    const startingColor = startingTile.getColor();
    if (startingColor === color) {
      return 0;
    }

    const queue = [[0, 0]];
    const visited = new Set(["0,0"]);
    let changedTiles = 0;

    while (queue.length > 0) {
      const [row, column] = queue.shift();
      const tile = this.#board.getTile(row, column);

      if (!tile || typeof tile.getColor !== "function") {
        continue;
      }

      if (tile.getColor() === startingColor) {
        if (typeof tile.setColor !== "function") {
          return 0;
        }

        tile.setColor(color);
        changedTiles += 1;
        this.#enqueueNeighbors(row, column, bounds, queue, visited);
      }
    }

    return changedTiles;
  }

  #getBounds() {
    const board = this.#board;
    if (!board || typeof board !== "object" || typeof board.getTile !== "function") {
      return undefined;
    }

    const rows = board.ROWS ?? board.constructor?.ROWS;
    const columns = board.COLUMNS ?? board.constructor?.COLUMNS;
    if (!Number.isInteger(rows) || rows < 1 || !Number.isInteger(columns) || columns < 1) {
      return undefined;
    }

    return { rows, columns };
  }

  #enqueueNeighbors(row, column, { rows, columns }, queue, visited) {
    const neighbors = [
      [row - 1, column],
      [row + 1, column],
      [row, column - 1],
      [row, column + 1],
    ];

    for (const [neighborRow, neighborColumn] of neighbors) {
      if (
        neighborRow >= 0 &&
        neighborRow < rows &&
        neighborColumn >= 0 &&
        neighborColumn < columns
      ) {
        const key = `${neighborRow},${neighborColumn}`;
        if (!visited.has(key)) {
          visited.add(key);
          queue.push([neighborRow, neighborColumn]);
        }
      }
    }
  }
}

export { FloodFill };
export default FloodFill;
