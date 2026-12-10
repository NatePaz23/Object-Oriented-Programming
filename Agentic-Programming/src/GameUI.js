/**
 * Presents a GameController through a small, Phaser-like scene adapter.
 *
 * The adapter must provide:
 * - renderBoard(board)
 * - renderColorControls(colors, onColorSelected)
 * - renderRemainingMoves(remainingMoves)
 * - renderResult(gameState, summary)
 * - renderRestartControl(onRestart)
 *
 * The adapter owns presentation. GameUI only forwards input to the controller
 * and refreshes the values displayed by the adapter.
 */
class GameUI {
  #controller;
  #scene;

  constructor(controller, scene) {
    if (!controller || typeof controller.getBoard !== "function") {
      throw new TypeError("GameUI requires a GameController");
    }

    if (!scene || typeof scene.renderBoard !== "function") {
      throw new TypeError("GameUI requires a scene adapter");
    }

    this.#controller = controller;
    this.#scene = scene;
    this.render();
  }

  /** Render the current controller state through the scene adapter. */
  render() {
    const board = this.#controller.getBoard();

    this.#scene.renderBoard(board);
    this.#scene.renderColorControls(
      [...board.COLORS],
      (color) => this.handleColorSelection(color),
    );
    this.#scene.renderRemainingMoves(this.#controller.getRemainingMoves());
    this.#scene.renderRestartControl(() => this.handleRestart());
    this.#scene.renderResult(
      this.#controller.getGameState(),
      this.#controller.getResultSummary?.() ?? null,
    );
  }

  /** Forward a color selection to the controller and refresh the display. */
  handleColorSelection(color) {
    const accepted = this.#controller.selectColor(color);
    this.render();
    return accepted;
  }

  /** Forward restart input to the controller and refresh the display. */
  handleRestart() {
    this.#controller.restart();
    this.render();
  }
}

export { GameUI };
export default GameUI;
