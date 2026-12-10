/** Presents one modal result and connects its two actions. */
export default class GameResultPopup {
  #dialog;
  #title;
  #difficulty;
  #movesUsed;
  #movesRemaining;
  #playAgain;
  #mainMenu;

  constructor(dialog) {
    this.#dialog = dialog;
    this.#title = dialog.querySelector("#result-title");
    this.#difficulty = dialog.querySelector("#result-difficulty");
    this.#movesUsed = dialog.querySelector("#result-moves-used");
    this.#movesRemaining = dialog.querySelector("#result-moves-remaining");
    this.#playAgain = dialog.querySelector("#play-again");
    this.#mainMenu = dialog.querySelector("#result-main-menu");
  }

  show(summary, onPlayAgain, onMainMenu) {
    if (this.#dialog.open) {
      return;
    }

    this.#dialog.dataset.state = summary.outcome;
    this.#title.textContent = summary.outcome === "victory" ? "Victory" : "Defeat";
    this.#difficulty.textContent = summary.difficulty;
    this.#movesUsed.textContent = summary.movesUsed;
    this.#movesRemaining.textContent = summary.movesRemaining;

    this.#playAgain.onclick = () => {
      this.dismiss();
      onPlayAgain();
    };
    this.#mainMenu.onclick = () => {
      this.dismiss();
      onMainMenu();
    };
    this.#dialog.oncancel = (event) => event.preventDefault();
    this.#dialog.onkeydown = (event) => this.#wrapFocus(event);
    this.#dialog.showModal();
  }

  #wrapFocus(event) {
    if (event.key !== "Tab") {
      return;
    }

    if (event.shiftKey && event.target === this.#playAgain) {
      event.preventDefault();
      this.#mainMenu.focus();
    } else if (!event.shiftKey && event.target === this.#mainMenu) {
      event.preventDefault();
      this.#playAgain.focus();
    }
  }

  dismiss() {
    if (!this.#dialog.open) {
      return;
    }

    this.#playAgain.onclick = null;
    this.#mainMenu.onclick = null;
    this.#dialog.oncancel = null;
    this.#dialog.onkeydown = null;
    this.#dialog.close();
    delete this.#dialog.dataset.state;
    this.#title.textContent = "";
    this.#difficulty.textContent = "";
    this.#movesUsed.textContent = "";
    this.#movesRemaining.textContent = "";
  }
}
