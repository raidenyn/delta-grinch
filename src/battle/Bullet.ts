import Phaser from "phaser";
import type { Rect } from "./Soul";

export interface BulletSpec {
  readonly texture: string;
  readonly x: number;
  readonly y: number;
  readonly vx?: number;
  readonly vy?: number;
  /** Bounce off the box walls. */
  readonly bounce?: boolean;
  /** Sideways sine sway amplitude (px) for drifting flakes. */
  readonly sway?: number;
  /** Steer toward the soul at this speed (px/s). */
  readonly homing?: number;
  readonly rotate?: number;
  readonly angle?: number;
  /** Blink harmlessly this long before moving and hurting. */
  readonly telegraphMs?: number;
  readonly lifeMs?: number;
}

export class Bullet {
  readonly sprite: Phaser.GameObjects.Image;
  readonly radius: number;
  private vx: number;
  private vy: number;
  private age = 0;
  dead = false;

  constructor(
    scene: Phaser.Scene,
    private readonly spec: BulletSpec,
  ) {
    this.sprite = scene.add
      .image(spec.x, spec.y, spec.texture)
      .setDepth(10)
      .setAngle(spec.angle ?? 0);
    this.radius = Math.min(this.sprite.width, this.sprite.height) / 2 - 1;
    this.vx = spec.vx ?? 0;
    this.vy = spec.vy ?? 0;
  }

  get armed(): boolean {
    return this.age >= (this.spec.telegraphMs ?? 0);
  }

  update(dtMs: number, box: Rect, target: { x: number; y: number }): void {
    this.age += dtMs;
    if (!this.armed) {
      this.sprite.setAlpha(Math.floor(this.age / 80) % 2 ? 0.25 : 0.9);
      return;
    }
    this.sprite.setAlpha(1);
    this.steer(dtMs, target);
    this.step(dtMs);
    if (this.spec.bounce) this.bounceIn(box);
    this.dead = this.isGone(box);
  }

  private steer(dtMs: number, t: { x: number; y: number }): void {
    const speed = this.spec.homing;
    if (!speed) return;
    const a = Math.atan2(t.y - this.sprite.y, t.x - this.sprite.x);
    const k = Math.min(1, dtMs / 600);
    this.vx += (Math.cos(a) * speed - this.vx) * k;
    this.vy += (Math.sin(a) * speed - this.vy) * k;
  }

  private step(dtMs: number): void {
    const s = dtMs / 1000;
    const sway = this.spec.sway ? Math.cos(this.age / 250) * this.spec.sway * s * 4 : 0;
    this.sprite.x += this.vx * s + sway;
    this.sprite.y += this.vy * s;
    this.sprite.angle += (this.spec.rotate ?? 0) * s;
  }

  private bounceIn(box: Rect): void {
    const r = this.radius;
    const sp = this.sprite;
    if (sp.x < box.x + r || sp.x > box.x + box.w - r) this.vx = -this.vx;
    if (sp.y < box.y + r || sp.y > box.y + box.h - r) this.vy = -this.vy;
    sp.x = Phaser.Math.Clamp(sp.x, box.x + r, box.x + box.w - r);
    sp.y = Phaser.Math.Clamp(sp.y, box.y + r, box.y + box.h - r);
  }

  private isGone(box: Rect): boolean {
    if (this.spec.lifeMs !== undefined && this.age > this.spec.lifeMs) return true;
    const m = 40;
    const { x, y } = this.sprite;
    return x < box.x - m || x > box.x + box.w + m || y < box.y - m || y > box.y + box.h + m;
  }

  hits(x: number, y: number, r: number): boolean {
    if (!this.armed) return false;
    return Phaser.Math.Distance.Between(x, y, this.sprite.x, this.sprite.y) < r + this.radius;
  }

  destroy(): void {
    this.sprite.destroy();
  }
}
