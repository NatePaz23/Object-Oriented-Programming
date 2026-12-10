import Phaser from "../node_modules/phaser/dist/phaser.esm.js";

/** Presents the title and instructions, and starts a new gameplay scene. */
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super("MenuScene");
  }

  create() {
    const menu = document.getElementById("menu");
    const titleScreen = document.getElementById("menu-title-screen");
    const instructions = document.getElementById("instructions-screen");
    const start = document.getElementById("start-game");
    const howToPlay = document.getElementById("how-to-play");
    const back = document.getElementById("back-to-menu");

    const showInstructions = (open) => {
      titleScreen.hidden = open;
      instructions.hidden = !open;
      start.disabled = open;
      howToPlay.disabled = open;
      back.disabled = !open;
    };

    start.onclick = () => {
      start.disabled = true;
      howToPlay.disabled = true;
      this.scene.start("ColorFloodScene");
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
      start.disabled = true;
      howToPlay.disabled = true;
      back.disabled = true;
      start.onclick = null;
      howToPlay.onclick = null;
      back.onclick = null;
    });

    showInstructions(false);
    menu.hidden = false;
    document.getElementById("menu-title").focus();
  }
}
