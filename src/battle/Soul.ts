import Phaser from "phaser";
import { PLAYER } from "../config";

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}

/** The player's heart (a red ornament). Arrow keys move it inside the box. */
export class Soul {
  readonly sprite: Phaser.GameObjects.Image;
  readonly radius = 5;
  private invulnUntil = 0;
  private readonly cursors: Phaser.Types.Input.Keyboard.CursorKeys | undefined;

  constructor(private readonly scene: Phaser.Scene) {
    this.sprite = scene.add.image(0, 0, "soul", 0).setVisible(false).setDepth(20);
    this.cursors = scene.input.keyboard?.createCursorKeys();
  }

  get x(): number {
    return this.sprite.x;
  }

  get y(): number {
    return this.sprite.y;
  }

  show(x: number, y: number): void {
    this.sprite.setPosition(x, y).setVisible(true).setAlpha(1).setFrame(0);
  }

  hide(): void {
    this.sprite.setVisible(false);
  }

  move(dtMs: number, box: Rect): void {
    const c = this.cursors;
    if (!c) return;
    const step = (PLAYER.speed * dtMs) / 1000;
    const dx = Number(c.right.isDown) - Number(c.left.isDown);
    const dy = Number(c.down.isDown) - Number(c.up.isDown);
    const m = 8;
    const x = Phaser.Math.Clamp(this.sprite.x + dx * step, box.x + m, box.x + box.w - m);
    const y = Phaser.Math.Clamp(this.sprite.y + dy * step, box.y + m, box.y + box.h - m);
    this.sprite.setPosition(x, y);
  }

  canBeHit(now: number): boolean {
    return now >= this.invulnUntil;
  }

  /** Flash white and blink for the invulnerability window. */
  hurt(now: number): void {
    this.invulnUntil = now + PLAYER.invulnMs;
    this.sprite.setFrame(1);
    this.scene.time.delayedCall(120, () => this.sprite.setFrame(0));
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 4,
    });
  }
}
