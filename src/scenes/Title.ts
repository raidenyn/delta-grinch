import Phaser from "phaser";

export class Title extends Phaser.Scene {
  constructor() {
    super("Title");
  }

  create(): void {
    if (!this.anims.exists("boss_idle"))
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
    const start = (): void => {
      this.sound.play("menu_select");
      this.cameras.main.fadeOut(400);
      this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Battle"));
    };
    this.input.keyboard?.once("keydown-Z", start);
    this.input.keyboard?.once("keydown-ENTER", start);
  }
}
