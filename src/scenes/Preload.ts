import Phaser from "phaser";
import { MUSIC_FILES, SFX_KEYS } from "../audio";
import { debug, type SceneKey } from "../debug";
import { isTouchOnly } from "../globalKeys";
import { FONT_UI, HEX, textStyle } from "../ui/theme";

const SHEETS: readonly [string, number, number][] = [
  ["boss_ex_idle", 201, 224],
  ["portraits", 88, 88],
  ["globe_santa", 84, 84],
  ["lock", 15, 18],
  ["soul", 13, 16],
];

const IMAGES = [
  "title_logo",
  "gift_spot",
  "home_tree",
  "battle_bg",
  "boss_cloak",
  "globe_broken",
  "santa_free",
  "bullet_cane",
  "bullet_flake",
  "bullet_gift",
  "bullet_label",
  "bullet_ornament",
] as const;

const SCENE_NAMES: Readonly<Record<SceneKey, string>> = {
  title: "Title",
  intro: "Intro",
  battle: "Battle",
  fakedeath: "FakeDeath",
  ending: "Ending",
};

export class Preload extends Phaser.Scene {
  constructor() {
    super("Preload");
  }

  preload(): void {
    const bar = this.add.rectangle(120, 240, 0, 12, 0xffffff).setOrigin(0, 0.5);
    this.add.rectangle(320, 240, 404, 18).setStrokeStyle(2, 0xffffff);
    const label = this.add
      .text(320, 210, "LOADING 0%", textStyle(12, HEX.white, FONT_UI))
      .setOrigin(0.5);
    this.load.on("progress", (p: number) => {
      bar.setSize(400 * p, 12);
      label.setText(`LOADING ${String(Math.floor(p * 100))}%`);
    });
    this.load.setPath("assets/");
    for (const [key, frameWidth, frameHeight] of SHEETS) {
      this.load.spritesheet(key, `img/${key}.png`, { frameWidth, frameHeight });
    }
    for (const key of IMAGES) this.load.image(key, `img/${key}.png`);
    for (const key of SFX_KEYS) this.load.audio(key, `audio/sfx/${key}.wav`);
    this.load.setPath("");
    for (const [key, url] of Object.entries(MUSIC_FILES)) this.load.audio(key, url);
  }

  create(): void {
    const g = this.make.graphics({}, false).fillStyle(0xffffff).fillRect(0, 0, 2, 2);
    g.generateTexture("px", 2, 2);
    g.destroy();
    if (isTouchOnly()) {
      this.scene.start("NeedKeyboard");
      return;
    }
    const target = debug().scene;
    this.scene.start(target ? SCENE_NAMES[target] : "Title");
  }
}
