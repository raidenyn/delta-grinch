import Phaser from "phaser";

const SFX = ["menu_move", "menu_select", "blip_grinch"] as const;

export class Preload extends Phaser.Scene {
  constructor() {
    super("Preload");
  }

  preload(): void {
    const bar = this.add.rectangle(120, 240, 0, 12, 0xffffff).setOrigin(0, 0.5);
    this.add.rectangle(320, 240, 404, 18).setStrokeStyle(2, 0xffffff);
    this.load.on("progress", (p: number) => bar.setSize(400 * p, 12));
    this.load.setPath("assets/");
    this.load.image("title_logo", "img/title_logo.png");
    this.load.spritesheet("boss_ex_idle", "img/boss_ex_idle.png", {
      frameWidth: 201,
      frameHeight: 224,
    });
    for (const key of SFX) this.load.audio(key, `audio/sfx/${key}.wav`);
  }

  create(): void {
    this.scene.start("Title");
  }
}
