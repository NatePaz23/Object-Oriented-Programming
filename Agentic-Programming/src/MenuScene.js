import Phaser from "../node_modules/phaser/dist/phaser.esm.js";
import { DEFAULT_DIFFICULTY, DIFFICULTIES } from "./DifficultySettings.js";

/** Presents the title and instructions, and starts a new gameplay scene. */
export default class MenuScene extends Phaser.Scene {
  #selectedDifficulty = DEFAULT_DIFFICULTY;

  constructor() {
    super("MenuScene");
  }

  create() {
    const menu = document.getElementById("menu");
    const titleScreen = document.getElementById("menu-title-screen");
    const instructions = document.getElementById("instructions-screen");
    const difficulty = document.getElementById("difficulty");
    const difficultyDetails = document.getElementById("difficulty-details");
    const start = document.getElementById("start-game");
    const howToPlay = document.getElementById("how-to-play");
    const back = document.getElementById("back-to-menu");

    const showInstructions = (open) => {
      titleScreen.hidden = open;
      instructions.hidden = !open;
      difficulty.disabled = open;
      start.disabled = open;
      howToPlay.disabled = open;
      back.disabled = !open;
    };

    difficulty.replaceChildren(...Object.entries(DIFFICULTIES).map(([key, preset]) => {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = preset.name;
      option.selected = preset === this.#selectedDifficulty;
      return option;
    }));

    const showDifficultyDetails = () => {
      const { rows, columns, startingMoves } = this.#selectedDifficulty;
      difficultyDetails.textContent = `${rows} × ${columns} board · ${startingMoves} moves`;
    };

    difficulty.onchange = () => {
      this.#selectedDifficulty = DIFFICULTIES[difficulty.value] ?? DEFAULT_DIFFICULTY;
      showDifficultyDetails();
    };
    showDifficultyDetails();

    start.onclick = () => {
      difficulty.disabled = true;
      start.disabled = true;
      howToPlay.disabled = true;
      this.scene.start("ColorFloodScene", { difficulty: this.#selectedDifficulty });
    };

    howToPlay.onclick = () => {
      showInstructions(true);
      document.getElementById("instructions-title").focus();
    };

    back.onclick = () => {
      showInstructions(false);
      howToPlay.focus();
    };

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      menu.hidden = true;
      difficulty.disabled = true;
      start.disabled = true;
      howToPlay.disabled = true;
      back.disabled = true;
      difficulty.onchange = null;
      start.onclick = null;
      howToPlay.onclick = null;
      back.onclick = null;
    });

    showInstructions(false);
    menu.hidden = false;
    document.getElementById("menu-title").focus();
  }
}
