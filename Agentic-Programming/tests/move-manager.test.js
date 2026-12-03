import assert from "node:assert/strict";
import test from "node:test";
import MoveManager from "../src/MoveManager.js";

test("MoveManager starts with 25 moves and empty history", () => {
  const manager = new MoveManager();

  assert.equal(manager.getRemainingMoves(), 25);
  assert.deepEqual(manager.getMoveHistory(), []);
});

test("recordMove records an accepted move and decrements exactly once", () => {
  const manager = new MoveManager();

  assert.equal(manager.recordMove("blue"), true);
  assert.equal(manager.getRemainingMoves(), 24);
  assert.deepEqual(manager.getMoveHistory(), ["blue"]);

  assert.equal(manager.recordMove({ color: "green" }), true);
  assert.equal(manager.getRemainingMoves(), 23);
  assert.deepEqual(manager.getMoveHistory(), ["blue", { color: "green" }]);
});

test("invalid move records do not change remaining moves or history", () => {
  const manager = new MoveManager();

  assert.equal(manager.recordMove(undefined), false);
  assert.equal(manager.recordMove(null), false);
  assert.equal(manager.getRemainingMoves(), 25);
  assert.deepEqual(manager.getMoveHistory(), []);
});

test("history length stays consistent with remaining moves", () => {
  const manager = new MoveManager();

  for (let moveNumber = 1; moveNumber <= 25; moveNumber += 1) {
    assert.equal(manager.recordMove(`move-${moveNumber}`), true);
    assert.equal(
      manager.getMoveHistory().length + manager.getRemainingMoves(),
      25,
    );
  }

  assert.equal(manager.recordMove("extra-move"), false);
  assert.equal(manager.getRemainingMoves(), 0);
  assert.equal(manager.getMoveHistory().length, 25);
});

test("getMoveHistory returns a snapshot", () => {
  const manager = new MoveManager();
  manager.recordMove("red");

  const history = manager.getMoveHistory();
  history.pop();

  assert.deepEqual(manager.getMoveHistory(), ["red"]);
  assert.equal(manager.getRemainingMoves(), 24);
});

test("reset restores 25 moves and clears history", () => {
  const manager = new MoveManager();
  manager.recordMove("yellow");
  manager.recordMove("purple");

  manager.reset();

  assert.equal(manager.getRemainingMoves(), 25);
  assert.deepEqual(manager.getMoveHistory(), []);
});
