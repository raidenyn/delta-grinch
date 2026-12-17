import "@fontsource/pixelify-sans/latin-400.css";
import "@fontsource/press-start-2p/latin-400.css";
import "@fontsource/vt323/latin-400.css";
import Phaser from "phaser";
import { Boot } from "./scenes/Boot";
import { Preload } from "./scenes/Preload";
import { Title } from "./scenes/Title";
import { Intro } from "./scenes/Intro";
import { Battle } from "./scenes/Battle";
import { FakeDeath } from "./scenes/FakeDeath";
import { Ending } from "./scenes/Ending";
import { NeedKeyboard } from "./scenes/NeedKeyboard";
import { installGlobalKeys } from "./globalKeys";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: 640,
  height: 480,
  backgroundColor: "#000000",
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Boot, Preload, Title, Intro, Battle, FakeDeath, Ending, NeedKeyboard],
});

installGlobalKeys(game);
