import Phaser from "phaser";

export class Title extends Phaser.Scene {
  constructor() {
    super("Title");
  }

  create(): void {
    this.anims.create({
      key: "boss_idle",
      frames: this.anims.generateFrameNumbers("boss_ex_idle"),
      frameRate: 3,
      repeat: -1,
    });
    this.add.sprite(320, 200, "boss_ex_idle").play("boss_idle").setAlpha(0.5);
    this.add.image(320, 90, "title_logo");
    const prompt = this.add
      .text(320, 400, "PRESS Z TO START", { fontFamily: '"Press Start 2P"', fontSize: "16px" })
      .setOrigin(0.5);
    this.add
      .text(320, 455, "Z = confirm · X = back · arrows = move", {
        fontFamily: '"Pixelify Sans"',
        fontSize: "16px",
        color: "#aaaaaa",
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    this.input.keyboard?.on("keydown-Z", () => this.sound.play("menu_select"));
    this.input.on("pointerdown", () => this.sound.play("menu_move"));
  }
}
