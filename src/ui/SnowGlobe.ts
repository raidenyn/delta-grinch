import Phaser from "phaser";
import { LOCK_COUNT } from "../config";
import { FONT_UI, HEX, LAYOUT, textStyle } from "./theme";

/** Santa's snowglobe with the six padlocks (the Mercy meter) and the neon sign. */
export class SnowGlobe {
  private readonly globe: Phaser.GameObjects.Sprite;
  private readonly locks: Phaser.GameObjects.Image[];

  constructor(scene: Phaser.Scene) {
    const { x, y } = LAYOUT.globe;
    this.globe = scene.add.sprite(x, y, "globe_santa", 0);
    if (!scene.anims.exists("santa_knock")) {
      scene.anims.create({
        key: "santa_knock",
        frames: scene.anims.generateFrameNumbers("globe_santa", {
          frames: [0, 1, 0, 1, 0, 0, 0, 0],
        }),
        frameRate: 4,
        repeat: -1,
      });
    }
    this.globe.play("santa_knock");
    scene.tweens.add({
      targets: this.globe,
      y: y - 4,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    this.locks = Array.from({ length: LOCK_COUNT }, (_, i) =>
      scene.add.image(x - 45 + i * 18, y + 54, "lock", 0),
    );
    scene.add.text(x, y + 76, "SLEIGH REDIRECTED", textStyle(8, HEX.red, FONT_UI)).setOrigin(0.5);
    scene.add.text(x, y + 88, "-> BANGKOK", textStyle(8, HEX.red, FONT_UI)).setOrigin(0.5);
  }

  setOpen(count: number): void {
    this.locks.forEach((l, i) => {
      const open = i < count;
      l.setFrame(open ? 1 : 0).setAlpha(open ? 1 : 0.55);
    });
  }

  /** The next lock glows before it flies off. */
  glow(i: number): void {
    const l = this.locks[i];
    if (!l) return;
    l.setTint(0xffff00);
    l.scene.time.delayedCall(400, () => l.clearTint());
  }

  lockPosition(i: number): { x: number; y: number } {
    const l = this.locks[i];
    return { x: l?.x ?? 0, y: l?.y ?? 0 };
  }
}
