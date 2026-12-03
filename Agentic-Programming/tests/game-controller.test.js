import assert from "node:assert/strict";
import test from "node:test";
import Board from "../src/Board.js";
import GameController from "../src/GameController.js";

function createController(defaultColor = "blue", overrides = {}) {
  const originalRandom = Math.random;
  let generatedTiles = 0;

  Math.random = () => {
    const row = Math.floor(generatedTiles / Board.COLUMNS);
    const column = generatedTiles % Board.COLUMNS;
    generatedTiles += 1;
    const color = overrides[`${row},${column}`] ?? defaultColor;
    return (Board.COLORS.indexOf(color) + 0.5) / Board.COLORS.length;
  };

  try {
    return new GameController();
  } finally {
    Math.random = originalRandom;
  }
}

test("GameController starts active with a valid board and 25 moves", () => {
  const controller = createController();
  const board = controller.getBoard();

  assert.equal(controller.getGameState(), "active");
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
  assert.equal(board.ROWS, 14);
  assert.equal(board.COLUMNS, 14);
  assert.equal(board.getTile(0, 0).getColor(), "blue");
  assert.equal(typeof board.getTile(0, 0).setColor, "undefined");
});

test("getBoard exposes read-only queries rather than mutable tiles", () => {
  const controller = createController("red");
  const boardView = controller.getBoard();
  const tileView = boardView.getTile(0, 0);

  assert.equal(Object.isFrozen(boardView), true);
  assert.equal(Object.isFrozen(tileView), true);
  assert.equal(typeof tileView.setColor, "undefined");
  assert.throws(() => tileView.setColor("blue"), TypeError);
  assert.equal(tileView.getColor(), "red");
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
});

for (const [label, color] of [
  ["missing", undefined],
  ["null", null],
  ["number", 42],
  ["object", {}],
  ["array", []],
  ["unsupported", "not-a-color"],
]) {
  test(`invalid ${label} selections do not change controller state`, () => {
    const controller = createController("red", { "0,0": "blue" });
    const board = controller.getBoard();
    const beforeBoardColor = board.getTile(0, 0).getColor();

    assert.equal(controller.selectColor(color), false);
    assert.equal(board.getTile(0, 0).getColor(), beforeBoardColor);
    assert.equal(controller.getRemainingMoves(), 25);
    assert.deepEqual(controller.getMoveHistory(), []);
    assert.equal(controller.getGameState(), "active");
  });
}

test("selecting the current top-left color is a no-op", () => {
  const controller = createController("red", { "0,0": "blue" });

  assert.equal(controller.selectColor("blue"), false);
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
});

test("a valid different color flood-fills and records exactly one move", () => {
  const controller = createController("blue", {
    "0,0": "red",
    "0,1": "red",
    "1,0": "red",
    "5,5": "red",
  });
  const board = controller.getBoard();

  assert.equal(controller.selectColor("green"), true);
  assert.equal(controller.getRemainingMoves(), 24);
  assert.deepEqual(controller.getMoveHistory(), ["green"]);
  assert.equal(board.getTile(0, 0).getColor(), "green");
  assert.equal(board.getTile(0, 1).getColor(), "green");
  assert.equal(board.getTile(1, 0).getColor(), "green");
  assert.equal(board.getTile(5, 5).getColor(), "red");
});

test("uniform board after a valid selection is victory, including on move 25", () => {
  const controller = createController("blue", { "0,0": "red" });
  assert.equal(controller.selectColor("blue"), true);
  assert.equal(controller.getGameState(), "victory");

  const finalMoveController = createController("blue", {
    "0,0": "red",
    "13,13": "green",
  });
  for (let move = 1; move <= 24; move += 1) {
    assert.equal(
      finalMoveController.selectColor(move % 2 === 1 ? "blue" : "red"),
      true,
    );
  }
  assert.equal(finalMoveController.getRemainingMoves(), 1);
  assert.equal(finalMoveController.selectColor("green"), true);
  assert.equal(finalMoveController.getRemainingMoves(), 0);
  assert.equal(finalMoveController.getGameState(), "victory");
});

test("zero moves on an incomplete board is defeat", () => {
  const controller = createController("blue", {
    "0,0": "red",
    "13,13": "yellow",
  });

  for (let move = 1; move <= 25; move += 1) {
    assert.equal(controller.selectColor(move % 2 === 1 ? "blue" : "red"), true);
  }

  assert.equal(controller.getRemainingMoves(), 0);
  assert.equal(controller.getBoard().isUniform(), false);
  assert.equal(controller.getGameState(), "defeat");
});

test("selections after victory or defeat do not change state", () => {
  const victoryController = createController("blue", { "0,0": "red" });
  assert.equal(victoryController.selectColor("blue"), true);
  const victoryHistory = victoryController.getMoveHistory();
  assert.equal(victoryController.selectColor("red"), false);
  assert.deepEqual(victoryController.getMoveHistory(), victoryHistory);
  assert.equal(victoryController.getRemainingMoves(), 24);

  const defeatController = createController("blue", {
    "0,0": "red",
    "13,13": "yellow",
  });
  for (let move = 1; move <= 25; move += 1) {
    defeatController.selectColor(move % 2 === 1 ? "blue" : "red");
  }
  const defeatHistory = defeatController.getMoveHistory();
  const defeatColor = defeatController.getBoard().getTile(0, 0).getColor();
  assert.equal(defeatController.selectColor("green"), false);
  assert.equal(
    defeatController.getBoard().getTile(0, 0).getColor(),
    defeatColor,
  );
  assert.deepEqual(defeatController.getMoveHistory(), defeatHistory);
  assert.equal(defeatController.getRemainingMoves(), 0);
});

test("restart creates a fresh active game after victory", () => {
  const controller = createController("blue", { "0,0": "red" });
  const oldBoard = controller.getBoard();
  assert.equal(controller.selectColor("blue"), true);

  controller.restart();

  assert.notEqual(controller.getBoard(), oldBoard);
  assert.equal(controller.getGameState(), "active");
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
});

test("restart creates a fresh active game after defeat", () => {
  const controller = createController("blue", {
    "0,0": "red",
    "13,13": "yellow",
  });
  for (let move = 1; move <= 25; move += 1) {
    controller.selectColor(move % 2 === 1 ? "blue" : "red");
  }
  assert.equal(controller.getGameState(), "defeat");
  const oldBoard = controller.getBoard();

  controller.restart();

  assert.notEqual(controller.getBoard(), oldBoard);
  assert.equal(controller.getGameState(), "active");
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
});
