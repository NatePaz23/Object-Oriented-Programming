/** Immutable presets shared by the menu and game logic. */
export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({ name: "Easy", rows: 8, columns: 8, startingMoves: 20 }),
  normal: Object.freeze({ name: "Normal", rows: 14, columns: 14, startingMoves: 25 }),
  hard: Object.freeze({ name: "Hard", rows: 18, columns: 18, startingMoves: 30 }),
});

export const DEFAULT_DIFFICULTY = DIFFICULTIES.normal;
