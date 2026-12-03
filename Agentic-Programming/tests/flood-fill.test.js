import assert from "node:assert/strict";
import test from "node:test";
import Board from "../src/Board.js";
import FloodFill from "../src/FloodFill.js";

function setBoardColor(board, color) {
  for (let row = 0; row < Board.ROWS; row += 1) {
    for (let column = 0; column < Board.COLUMNS; column += 1) {
      board.getTile(row, column).setColor(color);
    }
  }
}

function colorsAt(board, coordinates) {
  return coordinates.map(([row, column]) => board.getTile(row, column).getColor());
}

function setColors(board, color, coordinates) {
  for (const [row, column] of coordinates) {
    board.getTile(row, column).setColor(color);
  }
}

test("FloodFill changes only the orthogonally connected top-left region", () => {
  const board = new Board();
  setBoardColor(board, "blue");

  board.getTile(0, 0).setColor("red");
  board.getTile(0, 1).setColor("red");
  board.getTile(1, 0).setColor("red");
  board.getTile(1, 1).setColor("red");
  board.getTile(5, 5).setColor("red");
  board.getTile(0, 1).setColor("blue");
  board.getTile(1, 0).setColor("blue");

  const changed = new FloodFill(board).fill("green");

  assert.equal(changed, 1);
  assert.equal(board.getTile(0, 0).getColor(), "green");
  assert.equal(board.getTile(1, 1).getColor(), "red");
  assert.equal(board.getTile(5, 5).getColor(), "red");
});

test("FloodFill recolors every tile on a uniform board", () => {
  const board = new Board();
  setBoardColor(board, "red");

  assert.equal(new FloodFill(board).fill("purple"), Board.ROWS * Board.COLUMNS);
  assert.equal(board.isUniform(), true);
  assert.equal(board.getTile(0, 0).getColor(), "purple");
});

test("FloodFill safely ignores invalid inputs and current color", () => {
  const board = new Board();
  setBoardColor(board, "red");
  const floodFill = new FloodFill(board);

  assert.equal(new FloodFill(null).fill("blue"), 0);
  assert.equal(floodFill.fill(null), 0);
  assert.equal(floodFill.fill(""), 0);
  assert.equal(floodFill.fill("red"), 0);
  assert.equal(board.getTile(0, 0).getColor(), "red");
});

test("FloodFill follows horizontal and vertical adjacency from the top-left", () => {
  const board = new Board();
  setBoardColor(board, "blue");
  const connected = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1]];
  setColors(board, "red", connected);

  assert.equal(new FloodFill(board).fill("green"), connected.length);
  assert.deepEqual(colorsAt(board, connected), connected.map(() => "green"));
  assert.equal(board.getTile(1, 1).getColor(), "blue");
  assert.equal(board.getTile(3, 2).getColor(), "blue");
});

test("FloodFill excludes diagonal-only connections", () => {
  const board = new Board();
  setBoardColor(board, "blue");
  setColors(board, "red", [[0, 0], [1, 1]]);

  assert.equal(new FloodFill(board).fill("green"), 1);
  assert.equal(board.getTile(0, 0).getColor(), "green");
  assert.equal(board.getTile(1, 1).getColor(), "red");
});

test("FloodFill preserves disconnected tiles with the starting color", () => {
  const board = new Board();
  setBoardColor(board, "blue");
  setColors(board, "red", [[0, 0], [0, 1], [5, 5], [13, 13]]);

  assert.equal(new FloodFill(board).fill("yellow"), 2);
  assert.equal(board.getTile(0, 0).getColor(), "yellow");
  assert.equal(board.getTile(0, 1).getColor(), "yellow");
  assert.equal(board.getTile(5, 5).getColor(), "red");
  assert.equal(board.getTile(13, 13).getColor(), "red");
});

test("FloodFill handles edges and corners without wrapping", () => {
  const board = new Board();
  setBoardColor(board, "blue");
  setColors(board, "red", [[0, 0], [0, 1], [1, 0], [0, 13], [13, 0], [13, 13]]);

  assert.equal(new FloodFill(board).fill("purple"), 3);
  assert.deepEqual(colorsAt(board, [[0, 0], [0, 1], [1, 0]]), ["purple", "purple", "purple"]);
  assert.deepEqual(colorsAt(board, [[0, 13], [13, 0], [13, 13]]), ["red", "red", "red"]);
});

for (const [label, invalidColor] of [
  ["unsupported colors", "not-a-color"],
  ["missing colors", undefined],
  ["null colors", null],
  ["numeric colors", 42],
  ["object colors", {}],
  ["array colors", []],
]) {
  test(`FloodFill rejects ${label} without mutation`, () => {
    const board = new Board();
    setBoardColor(board, "red");
    const floodFill = new FloodFill(board);
    const before = board.getTile(0, 0).getColor();

    assert.equal(floodFill.fill(invalidColor), 0);
    assert.equal(board.getTile(0, 0).getColor(), before);
  });
}
