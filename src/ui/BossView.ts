import Phaser from "phaser";
import { BOSS } from "../config";
import { COLORS, FONT_UI, HEX, LAYOUT, textStyle } from "./theme";

/** The boss sprite: idle breathing + bob, hit reactions, damage numbers, HP bar. */
export class BossView {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly hpBar: Phaser.GameObjects.Graphics;

  constructor(private readonly scene: Phaser.Scene) {
    const { x, y } = LAYOUT.boss;
    if (!scene.anims.exists("boss_idle")) {
      scene.anims.create({
        key: "boss_idle",
        frames: scene.anims.generateFrameNumbers("boss_ex_idle"),
        frameRate: 3,
        repeat: -1,
      });
    }
    this.sprite = scene.add.sprite(x, y, "boss_ex_idle", 0).play("boss_idle");
    scene.tweens.add({
      targets: this.sprite,
      y: y - 3,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    this.hpBar = scene.add.graphics().setVisible(false);
  }

  /** Shake + white flash + damage number + HP bar drain. */
  hit(damage: number, crit: boolean, hpBefore: number, hpAfter: number): Promise<void> {
    this.sprite.setTintFill(COLORS.white);
    this.scene.time.delayedCall(80, () => this.sprite.clearTint());
    this.scene.tweens.add({
      targets: this.sprite,
      x: this.sprite.x + 6,
      duration: 50,
      yoyo: true,
      repeat: 3,
    });
    if (crit) this.scene.cameras.main.shake(200, 0.01);
    this.popNumber(damage, crit);
    return this.drainBar(hpBefore, hpAfter);
  }

  private popNumber(damage: number, crit: boolean): void {
    const { x } = LAYOUT.boss;
    const t = this.scene.add
      .text(
        x,
        60,
        `${crit ? "CRIT! " : ""}${String(damage)}`,
        textStyle(18, crit ? HEX.yellow : HEX.red, FONT_UI),
      )
      .setOrigin(0.5);
    this.scene.tweens.add({ targets: t, y: 40, duration: 200, yoyo: true, ease: "Quad.out" });
    this.scene.tweens.add({
      targets: t,
      alpha: 0,
      delay: 900,
      duration: 300,
      onComplete: () => {
        t.destroy();
      },
    });
  }

  private drainBar(from: number, to: number): Promise<void> {
    const w = 160;
    const x0 = LAYOUT.boss.x - w / 2;
    const draw = (hp: number): void => {
      this.hpBar.clear().fillStyle(0x404040).fillRect(x0, 20, w, 10);
      this.hpBar.fillStyle(COLORS.green).fillRect(x0, 20, (w * hp) / BOSS.maxHp, 10);
    };
    this.hpBar.setVisible(true);
    const v = { hp: from };
    draw(from);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: v,
        hp: to,
        duration: 400,
        delay: 200,
        onUpdate: () => {
          draw(v.hp);
        },
        onComplete: () => {
          this.scene.time.delayedCall(500, () => {
            this.hpBar.setVisible(false);
            resolve();
          });
        },
      });
    });
  }
}
