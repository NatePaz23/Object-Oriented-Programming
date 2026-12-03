/**
 * Stores the position and current color of one board tile.
 */
class Tile {
  #row;
  #column;
  #color;

  constructor(row, column, color) {
    this.#row = row;
    this.#column = column;
    this.#color = color;
  }

  getRow() {
    return this.#row;
  }

  getColumn() {
    return this.#column;
  }

  getColor() {
    return this.#color;
  }

  setColor(color) {
    this.#color = color;
  }
}

export { Tile };
export default Tile;
