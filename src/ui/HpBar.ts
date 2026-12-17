import Phaser from "phaser";
import { PLAYER } from "../config";
import { COLORS, FONT_UI, LAYOUT, textStyle } from "./theme";

const PX_PER_HP = 3;

/** "YOU  LV 12  HP [bar] 20 / 20" under the box. */
export class HpBar {
  private readonly bar: Phaser.GameObjects.Graphics;
  private readonly value: Phaser.GameObjects.Text;
  private readonly barX: number;

  constructor(scene: Phaser.Scene) {
    const y = LAYOUT.hpY;
    scene.add.text(40, y, "YOU   LV 12", textStyle(12, "#ffffff", FONT_UI)).setOrigin(0, 0.5);
    scene.add.text(250, y, "HP", textStyle(10, "#ffffff", FONT_UI)).setOrigin(0, 0.5);
    this.barX = 280;
    this.bar = scene.add.graphics();
    this.value = scene.add.text(
      this.barX + PLAYER.maxHp * PX_PER_HP + 14,
      y,
      "",
      textStyle(12, "#ffffff", FONT_UI),
    );
    this.value.setOrigin(0, 0.5);
    this.set(PLAYER.maxHp);
  }

  set(hp: number): void {
    const y = LAYOUT.hpY - 9;
    this.bar
      .clear()
      .fillStyle(COLORS.red)
      .fillRect(this.barX, y, PLAYER.maxHp * PX_PER_HP, 18);
    this.bar.fillStyle(COLORS.yellow).fillRect(this.barX, y, hp * PX_PER_HP, 18);
    this.value.setText(`${String(hp)} / ${String(PLAYER.maxHp)}`);
  }
}
