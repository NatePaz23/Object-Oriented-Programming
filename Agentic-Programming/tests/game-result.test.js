import assert from "node:assert/strict";
import test from "node:test";
import Board from "../src/Board.js";
import { DIFFICULTIES } from "../src/DifficultySettings.js";
import GameController from "../src/GameController.js";
import GameResultPopup from "../src/GameResultPopup.js";
import GameUI from "../src/GameUI.js";

function createController(t, preset, lastTile = "blue") {
  const tileCount = preset.rows * preset.columns;
  let generatedTiles = 0;
  t.mock.method(Math, "random", () => {
    const index = generatedTiles % tileCount;
    generatedTiles += 1;
    const color = index === 0 ? "red" : index === tileCount - 1 ? lastTile : "blue";
    return (Board.COLORS.indexOf(color) + 0.5) / Board.COLORS.length;
  });
  return new GameController(preset);
}

function spendMoves(controller, count) {
  for (let move = 0; move < count; move += 1) {
    assert.equal(controller.selectColor(move % 2 === 0 ? "orange" : "purple"), true);
  }
}

test("victory summary reports the difficulty and counts only accepted moves", (t) => {
  const controller = createController(t, DIFFICULTIES.easy);
  assert.equal(controller.getResultSummary(), null);
  assert.equal(controller.selectColor("red"), false);
  assert.equal(controller.selectColor("invalid"), false);
  assert.equal(controller.selectColor("green"), true);
  assert.equal(controller.selectColor("green"), false);
  assert.equal(controller.getResultSummary(), null);
  assert.equal(controller.selectColor("blue"), true);

  const summary = controller.getResultSummary();
  assert.deepEqual(summary, {
    outcome: "victory",
    difficulty: "Easy",
    movesUsed: 2,
    movesRemaining: 18,
  });
  assert.equal(Object.isFrozen(summary), true);
  assert.equal(controller.selectColor("purple"), false);
  assert.deepEqual(controller.getResultSummary(), summary);
  controller.restart();
  assert.equal(controller.getResultSummary(), null);
  assert.equal(controller.getRemainingMoves(), 20);
  assert.deepEqual(controller.getMoveHistory(), []);
});

test("defeat summary shows the full allowance used and no remaining moves", (t) => {
  const controller = createController(t, DIFFICULTIES.normal, "yellow");
  spendMoves(controller, 25);
  assert.deepEqual(controller.getResultSummary(), {
    outcome: "defeat",
    difficulty: "Normal",
    movesUsed: 25,
    movesRemaining: 0,
  });
  assert.equal(controller.selectColor("blue"), false);
  controller.restart();
  assert.equal(controller.getResultSummary(), null);
  assert.equal(controller.getRemainingMoves(), 25);
  assert.deepEqual(controller.getMoveHistory(), []);
});

test("the final Hard move yields victory with the full allowance used", (t) => {
  const controller = createController(t, DIFFICULTIES.hard);
  spendMoves(controller, 29);
  assert.equal(controller.getRemainingMoves(), 1);
  assert.equal(controller.getResultSummary(), null);
  assert.equal(controller.selectColor("blue"), true);
  assert.deepEqual(controller.getResultSummary(), {
    outcome: "victory",
    difficulty: "Hard",
    movesUsed: 30,
    movesRemaining: 0,
  });
});

test("GameUI passes the terminal summary through the view and clears it after restart", (t) => {
  const controller = createController(t, DIFFICULTIES.hard);
  const results = [];
  let chooseColor;
  let restart;
  const view = {
    renderBoard() {},
    renderColorControls(_colors, onColorSelected) { chooseColor = onColorSelected; },
    renderRemainingMoves() {},
    renderResult(state, summary) {
      assert.equal(typeof restart, "function");
      results.push([state, summary]);
    },
    renderRestartControl(onRestart) { restart = onRestart; },
  };

  new GameUI(controller, view);
  assert.deepEqual(results.at(-1), ["active", null]);
  assert.equal(chooseColor("blue"), true);
  assert.deepEqual(results.at(-1), ["victory", {
    outcome: "victory",
    difficulty: "Hard",
    movesUsed: 1,
    movesRemaining: 29,
  }]);
  restart();
  assert.deepEqual(results.at(-1), ["active", null]);
});

test("repeated modal presentation keeps the original callbacks and clears them on dismissal", () => {
  const fieldNames = [
    "result-title", "result-difficulty", "result-moves-used", "result-moves-remaining",
    "play-again", "result-main-menu",
  ];
  const fields = Object.fromEntries(fieldNames.map((name) => [name, {
    textContent: "", onclick: null,
  }]));
  const dialog = {
    open: false,
    dataset: {},
    querySelector(selector) { return fields[selector.slice(1)]; },
    showModal() { this.open = true; },
    close() { this.open = false; },
  };
  const popup = new GameResultPopup(dialog);
  const actions = [];
  const victory = { outcome: "victory", difficulty: "Easy", movesUsed: 1, movesRemaining: 19 };
  const defeat = { outcome: "defeat", difficulty: "Hard", movesUsed: 30, movesRemaining: 0 };
  const playAgain = fields["play-again"];
  const mainMenu = fields["result-main-menu"];

  popup.show(victory, () => actions.push("play"), () => actions.push("menu"));
  const firstAction = playAgain.onclick;
  popup.show(defeat, () => actions.push("stale"), () => actions.push("stale"));

  assert.equal(dialog.open, true);
  assert.equal(dialog.dataset.state, "victory");
  assert.equal(fields["result-title"].textContent, "Victory");
  assert.equal(fields["result-difficulty"].textContent, "Easy");
  assert.equal(playAgain.onclick, firstAction);
  playAgain.onclick();
  assert.deepEqual(actions, ["play"]);
  assert.equal(dialog.open, false);
  assert.equal(dialog.dataset.state, undefined);
  assert.equal(playAgain.onclick, null);
  assert.equal(mainMenu.onclick, null);
  assert.equal(dialog.oncancel, null);
  assert.equal(dialog.onkeydown, null);

  popup.show(defeat, () => actions.push("play"), () => actions.push("menu"));
  assert.equal(dialog.dataset.state, "defeat");
  assert.equal(fields["result-title"].textContent, "Defeat");
  assert.equal(String(fields["result-moves-used"].textContent), "30");
  assert.equal(String(fields["result-moves-remaining"].textContent), "0");
  mainMenu.onclick();
  assert.deepEqual(actions, ["play", "menu"]);
  assert.equal(dialog.open, false);
  assert.equal(fields["result-title"].textContent, "");
});
