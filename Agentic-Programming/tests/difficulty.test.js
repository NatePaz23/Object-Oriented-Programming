import assert from "node:assert/strict";
import test from "node:test";
import Board from "../src/Board.js";
import { DEFAULT_DIFFICULTY, DIFFICULTIES } from "../src/DifficultySettings.js";
import GameController from "../src/GameController.js";
import MoveManager from "../src/MoveManager.js";

const palette = ["red", "orange", "yellow", "green", "blue", "purple"];
const expectedPresets = {
  easy: { name: "Easy", rows: 8, columns: 8, startingMoves: 20 },
  normal: { name: "Normal", rows: 14, columns: 14, startingMoves: 25 },
  hard: { name: "Hard", rows: 18, columns: 18, startingMoves: 30 },
};

function withBoardColors(rows, columns, colorAt, generateBoard) {
  const originalRandom = Math.random;
  let generatedTiles = 0;
  Math.random = () => {
    const row = Math.floor(generatedTiles / columns);
    const column = generatedTiles % columns;
    generatedTiles += 1;
    const colorIndex = palette.indexOf(colorAt(row, column));
    assert.notEqual(colorIndex, -1);
    return (colorIndex + 0.5) / palette.length;
  };

  try {
    const result = generateBoard();
    assert.equal(generatedTiles, rows * columns);
    return result;
  } finally {
    Math.random = originalRandom;
  }
}

function fixtureController(difficulty, colorAt) {
  return withBoardColors(difficulty.rows, difficulty.columns, colorAt, () => {
    return new GameController(difficulty);
  });
}

function assertBoardColors(board, rows, columns, colorAt) {
  assert.equal(board.ROWS, rows);
  assert.equal(board.COLUMNS, columns);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const tile = board.getTile(row, column);
      assert.equal(tile.getRow(), row);
      assert.equal(tile.getColumn(), column);
      assert.equal(tile.getColor(), colorAt(row, column), `tile at ${row},${column}`);
    }
    assert.equal(board.getTile(row, columns), undefined);
  }
  assert.equal(board.getTile(rows, 0), undefined);
}

function alternatingColors(numberOfMoves) {
  return Array.from({ length: numberOfMoves }, (_, move) => move % 2 === 0 ? "orange" : "purple");
}

test("the three immutable difficulty settings name Normal as the default", () => {
  assert.deepEqual(DIFFICULTIES, expectedPresets);
  assert.equal(DEFAULT_DIFFICULTY, DIFFICULTIES.normal);
  assert.equal(Object.isFrozen(DIFFICULTIES), true);
  for (const preset of Object.values(DIFFICULTIES)) {
    assert.equal(Object.isFrozen(preset), true);
  }
});

test("omitting difficulty preserves the Normal board and move allowance", () => {
  const controller = new GameController();
  assert.equal(controller.getBoard().ROWS, 14);
  assert.equal(controller.getBoard().COLUMNS, 14);
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
  assert.equal(controller.getGameState(), "active");
});

test("each Board exposes its own read-only dimensions and Hard edge coordinates", () => {
  const easyBoard = new Board(8, 8);
  const hardBoard = new Board(18, 18);
  assert.deepEqual([easyBoard.ROWS, easyBoard.COLUMNS], [8, 8]);
  assert.deepEqual([hardBoard.ROWS, hardBoard.COLUMNS], [18, 18]);
  assert.throws(() => { hardBoard.ROWS = 14; }, TypeError);
  assert.throws(() => { hardBoard.COLUMNS = 14; }, TypeError);
  const corner = hardBoard.getTile(17, 17);
  assert.deepEqual([corner.getRow(), corner.getColumn()], [17, 17]);
  assert.equal(hardBoard.getTile(18, 17), undefined);
  assert.equal(hardBoard.getTile(17, 18), undefined);
  assert.equal(hardBoard.getTile(-1, 0), undefined);
  assert.equal(hardBoard.getTile(0, -1), undefined);
  hardBoard.reset();
  assert.notEqual(hardBoard.getTile(17, 17), corner);
  assert.deepEqual([hardBoard.ROWS, hardBoard.COLUMNS], [18, 18]);
});

test("a zero-budget MoveManager never accepts a move", () => {
  const manager = new MoveManager(0);
  assert.equal(manager.recordMove("blue"), false);
  manager.reset();
  assert.equal(manager.getRemainingMoves(), 0);
  assert.deepEqual(manager.getMoveHistory(), []);
  assert.throws(() => new MoveManager(-1), RangeError);
});

test("a zero-move difficulty is rejected before generating a board", (t) => {
  const random = t.mock.method(Math, "random");
  assert.throws(() => new GameController({ ...DIFFICULTIES.easy, startingMoves: 0 }), RangeError);
  assert.equal(random.mock.callCount(), 0);
});

test("a mutable difficulty object cannot change an existing session on restart", () => {
  const settings = { name: "Test", rows: 2, columns: 4, startingMoves: 3 };
  const origin = (row, column) => row === 0 && column === 0 ? "red" : "blue";
  const controller = fixtureController(settings, origin);
  assert.equal(controller.selectColor("green"), true);
  Object.assign(settings, { rows: 4, columns: 2, startingMoves: 1 });

  withBoardColors(2, 4, origin, () => controller.restart());
  assertBoardColors(controller.getBoard(), 2, 4, origin);
  assert.equal(controller.getRemainingMoves(), 3);
  assert.deepEqual(controller.getMoveHistory(), []);
});

for (const [key, { name, rows, columns, startingMoves }] of Object.entries(expectedPresets)) {
  const preset = DIFFICULTIES[key];

  test(`${name} creates ${rows * columns} tiles using the six shared colors`, () => {
    const colorAt = (row, column) => palette[(row * columns + column) % palette.length];
    const controller = fixtureController(preset, colorAt);
    const board = controller.getBoard();
    assert.deepEqual(board.COLORS, palette);
    assertBoardColors(board, rows, columns, colorAt);
    assert.equal(Object.isFrozen(board), true);
    assert.equal(board.getTile(rows - 1, columns - 1).setColor, undefined);
    assert.equal(controller.getRemainingMoves(), startingMoves);
    assert.deepEqual(controller.getMoveHistory(), []);
    assert.equal(controller.getGameState(), "active");
  });

  test(`${name} MoveManager resets its budget and stops at zero`, () => {
    const manager = new MoveManager(startingMoves);
    const moves = alternatingColors(startingMoves);
    assert.equal(manager.getRemainingMoves(), startingMoves);
    for (const [index, color] of moves.entries()) {
      assert.equal(manager.recordMove(color), true);
      assert.equal(manager.getRemainingMoves(), startingMoves - index - 1);
    }
    assert.equal(manager.recordMove("blue"), false);
    assert.equal(manager.getRemainingMoves(), 0);
    assert.deepEqual(manager.getMoveHistory(), moves);
    manager.reset();
    assert.equal(manager.getRemainingMoves(), startingMoves);
    assert.deepEqual(manager.getMoveHistory(), []);
  });

  test(`${name} fills connected edges and excludes diagonal and disconnected tiles`, () => {
    const connected = (row, column) => column === 0 || row === rows - 1 || (row === 0 && column === 1);
    const originalColor = (row, column) => {
      const diagonalOnly = row === 1 && column === 2;
      const disconnected = row === rows - 3 && column === columns - 3;
      return connected(row, column) || diagonalOnly || disconnected ? "red" : "blue";
    };
    const controller = fixtureController(preset, originalColor);
    const board = controller.getBoard();

    for (const color of ["red", "unsupported", undefined, null, 42]) {
      assert.equal(controller.selectColor(color), false);
    }
    assertBoardColors(board, rows, columns, originalColor);
    assert.equal(controller.getRemainingMoves(), startingMoves);
    assert.deepEqual(controller.getMoveHistory(), []);

    assert.equal(controller.selectColor("green"), true);
    assertBoardColors(board, rows, columns, (row, column) => {
      return connected(row, column) ? "green" : originalColor(row, column);
    });
    assert.equal(controller.getRemainingMoves(), startingMoves - 1);
    assert.deepEqual(controller.getMoveHistory(), ["green"]);
    assert.equal(controller.getGameState(), "active");
  });

  test(`${name} recognizes victory on its final available move`, () => {
    const origin = (row, column) => row === 0 && column === 0 ? "red" : "blue";
    const controller = fixtureController(preset, origin);
    const moves = alternatingColors(startingMoves - 1);
    for (const color of moves) {
      assert.equal(controller.selectColor(color), true);
      assert.equal(controller.getGameState(), "active");
    }
    assert.equal(controller.getRemainingMoves(), 1);
    assert.equal(controller.selectColor("blue"), true);
    assert.equal(controller.getRemainingMoves(), 0);
    assert.equal(controller.getGameState(), "victory");
    assertBoardColors(controller.getBoard(), rows, columns, () => "blue");
    assert.equal(controller.selectColor("green"), false);
    assert.deepEqual(controller.getMoveHistory(), [...moves, "blue"]);
  });

  test(`${name} restarts at the same difficulty after a move and after defeat`, () => {
    const origin = (row, column) => row === 0 && column === 0 ? "red" : "blue";
    const controller = fixtureController(preset, origin);
    assert.equal(controller.selectColor("green"), true);
    const firstBoard = controller.getBoard();

    withBoardColors(rows, columns, origin, () => controller.restart());
    assert.notEqual(controller.getBoard(), firstBoard);
    assert.equal(controller.getRemainingMoves(), startingMoves);
    assert.equal(controller.getGameState(), "active");
    assert.deepEqual(controller.getMoveHistory(), []);
    assertBoardColors(controller.getBoard(), rows, columns, origin);

    const moves = alternatingColors(startingMoves);
    for (const [index, color] of moves.entries()) {
      assert.equal(controller.selectColor(color), true);
      assert.equal(controller.getRemainingMoves(), startingMoves - index - 1);
    }
    const defeatedBoard = controller.getBoard();
    assert.equal(defeatedBoard.isUniform(), false);
    assert.equal(controller.getGameState(), "defeat");
    assert.equal(controller.selectColor("blue"), false);
    assert.equal(controller.getRemainingMoves(), 0);
    assert.deepEqual(controller.getMoveHistory(), moves);

    const regeneratedColor = (row, column) => origin(row, column) === "red" ? "green" : "yellow";
    withBoardColors(rows, columns, regeneratedColor, () => controller.restart());
    assert.notEqual(controller.getBoard(), defeatedBoard);
    assertBoardColors(controller.getBoard(), rows, columns, regeneratedColor);
    assert.equal(controller.getRemainingMoves(), startingMoves);
    assert.deepEqual(controller.getMoveHistory(), []);
    assert.equal(controller.getGameState(), "active");
  });
}
