import assert from "node:assert/strict";
import test from "node:test";
import GameUI from "../src/GameUI.js";

function createController() {
  const board = {
    ROWS: 14,
    COLUMNS: 14,
    COLORS: Object.freeze(["red", "orange", "yellow", "green", "blue", "purple"]),
  };
  const calls = [];
  const controller = {
    state: "active",
    remainingMoves: 25,
    board,
    selectedColors: [],
    restartCount: 0,
    getBoard() {
      return this.board;
    },
    getRemainingMoves() {
      return this.remainingMoves;
    },
    getGameState() {
      return this.state;
    },
    selectColor(color) {
      calls.push(["selectColor", color]);
      this.selectedColors.push(color);
      this.remainingMoves -= 1;
      this.state = color === "purple" ? "victory" : "active";
      return true;
    },
    restart() {
      calls.push(["restart"]);
      this.restartCount += 1;
      this.remainingMoves = 25;
      this.state = "active";
    },
  };

  return { controller, calls };
}

function createScene() {
  const scene = {
    boards: [],
    colorControls: [],
    moveCounts: [],
    results: [],
    restartControls: [],
    renderBoard(board) {
      this.boards.push(board);
    },
    renderColorControls(colors, onColorSelected) {
      this.colorControls.push({ colors, onColorSelected });
    },
    renderRemainingMoves(remainingMoves) {
      this.moveCounts.push(remainingMoves);
    },
    renderResult(result) {
      this.results.push(result);
    },
    renderRestartControl(onRestart) {
      this.restartControls.push(onRestart);
    },
  };

  return scene;
}

test("GameUI renders the board, six color controls, moves, result, and restart control", () => {
  const { controller } = createController();
  const scene = createScene();

  new GameUI(controller, scene);

  assert.deepEqual(scene.boards, [controller.board]);
  assert.deepEqual(scene.colorControls[0].colors, controller.board.COLORS);
  assert.deepEqual(scene.moveCounts, [25]);
  assert.deepEqual(scene.results, ["active"]);
  assert.equal(scene.restartControls.length, 1);
  assert.equal(typeof scene.colorControls[0].onColorSelected, "function");
  assert.equal(typeof scene.restartControls[0], "function");
});

test("color control input is forwarded and refreshes the move display", () => {
  const { controller, calls } = createController();
  const scene = createScene();
  new GameUI(controller, scene);

  const accepted = scene.colorControls[0].onColorSelected("green");

  assert.equal(accepted, true);
  assert.deepEqual(calls, [["selectColor", "green"]]);
  assert.equal(scene.moveCounts.at(-1), 24);
  assert.equal(scene.boards.at(-1), controller.board);
});

test("victory and defeat states are passed to the result presenter", () => {
  const { controller } = createController();
  const scene = createScene();
  new GameUI(controller, scene);

  scene.colorControls[0].onColorSelected("purple");
  assert.equal(scene.results.at(-1), "victory");

  controller.state = "defeat";
  new GameUI(controller, scene);
  assert.equal(scene.results.at(-1), "defeat");
});

test("restart control is wired to GameController.restart and resets the display", () => {
  const { controller, calls } = createController();
  const scene = createScene();
  new GameUI(controller, scene);
  scene.colorControls[0].onColorSelected("red");

  scene.restartControls.at(-1)();

  assert.deepEqual(calls, [["selectColor", "red"], ["restart"]]);
  assert.equal(controller.restartCount, 1);
  assert.equal(scene.moveCounts.at(-1), 25);
  assert.equal(scene.results.at(-1), "active");
});
