import "@fontsource/pixelify-sans/latin-400.css";
import "@fontsource/press-start-2p/latin-400.css";
import Phaser from "phaser";
import { Boot } from "./scenes/Boot";
import { Preload } from "./scenes/Preload";
import { Title } from "./scenes/Title";
import { Battle } from "./scenes/Battle";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 640,
  height: 480,
  backgroundColor: "#000000",
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Boot, Preload, Title, Battle],
});
