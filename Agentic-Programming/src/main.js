import Phaser from "../node_modules/phaser/dist/phaser.esm.js";
import ColorFloodScene from "./ColorFloodScene.js";
import MenuScene from "./MenuScene.js";

new Phaser.Game({
  type: Phaser.CANVAS,
  backgroundColor: "#191b26",
  audio: { noAudio: true },
  scale: {
    parent: "board",
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 504,
    height: 504,
  },
  scene: [MenuScene, ColorFloodScene],
});
