import { DEFAULT_DIFFICULTY } from "./DifficultySettings.js";

const INITIAL_MOVES = DEFAULT_DIFFICULTY.startingMoves;

/**
 * Tracks the moves available to the player and the accepted move history.
 * Game-specific rules for deciding whether a move is accepted belong to the
 * caller; this class only records an already accepted move.
 */
class MoveManager {
  #initialMoves;
  #remainingMoves;
  #moveHistory;

  constructor(initialMoves = INITIAL_MOVES) {
    if (!Number.isSafeInteger(initialMoves) || initialMoves < 0) {
      throw new RangeError("Starting moves must be a nonnegative integer");
    }

    this.#initialMoves = initialMoves;
    this.reset();
  }

  /**
   * Record one accepted move.
   *
   * A move record must be provided and a move must remain available. The
   * method returns true when the record was added and false otherwise.
   */
  recordMove(move) {
    if (move === null || move === undefined || this.#remainingMoves === 0) {
      return false;
    }

    this.#moveHistory.push(move);
    this.#remainingMoves -= 1;
    return true;
  }

  getRemainingMoves() {
    return this.#remainingMoves;
  }

  /**
   * Return a snapshot so callers cannot alter the manager's history directly.
   */
  getMoveHistory() {
    return [...this.#moveHistory];
  }

  reset() {
    this.#remainingMoves = this.#initialMoves;
    this.#moveHistory = [];
  }
}

Object.defineProperty(MoveManager, "INITIAL_MOVES", {
  value: INITIAL_MOVES,
  enumerable: true,
});

export { MoveManager };
export default MoveManager;
