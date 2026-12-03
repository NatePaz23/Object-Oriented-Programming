import assert from "node:assert/strict";
import test from "node:test";
import Board from "../src/Board.js";
import Tile from "../src/Tile.js";

const validColors = new Set(Board.COLORS);

test("Board creates a 14 by 14 grid of 196 Tile objects", () => {
  const board = new Board();
  let tileCount = 0;

  for (let row = 0; row < Board.ROWS; row += 1) {
    for (let column = 0; column < Board.COLUMNS; column += 1) {
      const tile = board.getTile(row, column);
      assert.ok(tile instanceof Tile);
      assert.equal(tile.getRow(), row);
      assert.equal(tile.getColumn(), column);
      tileCount += 1;
    }
  }

  assert.equal(Board.ROWS, 14);
  assert.equal(Board.COLUMNS, 14);
  assert.equal(tileCount, 196);
});

test("Board tiles use only the six valid colors", () => {
  const board = new Board();

  for (let row = 0; row < Board.ROWS; row += 1) {
    for (let column = 0; column < Board.COLUMNS; column += 1) {
      assert.ok(validColors.has(board.getTile(row, column).getColor()));
    }
  }
});

test("Tile color can be changed through setColor", () => {
  const tile = new Tile(2, 3, "red");

  tile.setColor("blue");

  assert.equal(tile.getColor(), "blue");
  assert.equal(tile.getRow(), 2);
  assert.equal(tile.getColumn(), 3);
});

test("Board returns undefined for invalid coordinates", () => {
  const board = new Board();

  assert.equal(board.getTile(-1, 0), undefined);
  assert.equal(board.getTile(0, -1), undefined);
  assert.equal(board.getTile(Board.ROWS, 0), undefined);
  assert.equal(board.getTile(0, Board.COLUMNS), undefined);
  assert.equal(board.getTile("invalid", 0), undefined);
  assert.equal(board.getTile(0, null), undefined);
});

test("isUniform identifies uniform and nonuniform boards", () => {
  const board = new Board();

  assert.equal(board.isUniform(), false);

  for (let row = 0; row < Board.ROWS; row += 1) {
    for (let column = 0; column < Board.COLUMNS; column += 1) {
      board.getTile(row, column).setColor("green");
    }
  }

  assert.equal(board.isUniform(), true);

  board.getTile(13, 13).setColor("purple");
  assert.equal(board.isUniform(), false);
});

test("reset regenerates a fresh valid board", () => {
  const board = new Board();
  const originalTile = board.getTile(0, 0);

  board.reset();

  const resetTile = board.getTile(0, 0);
  assert.ok(resetTile instanceof Tile);
  assert.notEqual(resetTile, originalTile);

  for (let row = 0; row < Board.ROWS; row += 1) {
    for (let column = 0; column < Board.COLUMNS; column += 1) {
      assert.ok(validColors.has(board.getTile(row, column).getColor()));
    }
  }
});
