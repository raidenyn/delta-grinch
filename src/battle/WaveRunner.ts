import Phaser from "phaser";
import { WAVES } from "../config";
import type { WaveTier } from "../types";
import { Bullet, type BulletSpec } from "./Bullet";
import type { Rect, Soul } from "./Soul";
import { PATTERNS, type WaveOptions } from "./patterns";

export interface WaveApi {
  readonly box: () => Rect;
  readonly soul: Soul;
  readonly rng: () => number;
  spawn(spec: BulletSpec): void;
  /** Call fn every `ms` until the wave ends (first call after `delay`). */
  every(ms: number, fn: (i: number) => void, delay?: number): void;
  after(ms: number, fn: () => void): void;
  shrinkTo(w: number, h: number, ms: number): void;
  glitch(on: boolean): void;
  /** The boss swings (visual only), for slash attacks. */
  strike(): void;
}

export interface WaveHost {
  readonly scene: Phaser.Scene;
  readonly soul: Soul;
  box(): Rect;
  morphBox(to: Rect, ms: number): Promise<void>;
  glitch(on: boolean): void;
  /** Called on a hit; return true if the player is out of HP. */
  onHit(damage: number): boolean;
  /** The boss swings at the box (visual only). */
  onStrike(): void;
}

export type WaveResult = "done" | "dead";

/** Runs one dodge wave: spawns a pattern, moves bullets, checks hits. */
export class WaveRunner {
  private bullets: Bullet[] = [];
  private timers: Phaser.Time.TimerEvent[] = [];
  private finish: ((r: WaveResult) => void) | null = null;
  private damage = 1;
  private readonly mask: Phaser.GameObjects.Graphics;

  constructor(private readonly host: WaveHost) {
    this.mask = host.scene.make.graphics({}, false);
  }

  get running(): boolean {
    return this.finish !== null;
  }

  run(tier: WaveTier, opts: WaveOptions = {}): Promise<WaveResult> {
    const { seconds, damage } = WAVES[tier];
    this.damage = damage;
    PATTERNS[tier](this.api(), opts);
    this.timers.push(
      this.host.scene.time.delayedCall(seconds * 1000, () => {
        this.end("done");
      }),
    );
    return new Promise((resolve) => (this.finish = resolve));
  }

  update(dtMs: number): void {
    if (!this.finish) return;
    const box = this.host.box();
    this.syncMask(box);
    this.host.soul.move(dtMs, box);
    for (const b of this.bullets) b.update(dtMs, box, this.host.soul);
    this.collide();
    this.sweep();
  }

  private collide(): void {
    const { soul } = this.host;
    const now = this.host.scene.time.now;
    if (!soul.canBeHit(now)) return;
    if (!this.bullets.some((b) => b.hits(soul.x, soul.y, soul.radius))) return;
    soul.hurt(now);
    if (this.host.onHit(this.damage)) this.end("dead");
  }

  private sweep(): void {
    for (const b of this.bullets) if (b.dead) b.destroy();
    this.bullets = this.bullets.filter((b) => !b.dead);
  }

  private syncMask(box: Rect): void {
    this.mask
      .clear()
      .fillStyle(0xffffff)
      .fillRect(box.x + 2, box.y + 2, box.w - 4, box.h - 4);
  }

  private end(result: WaveResult): void {
    const f = this.finish;
    if (!f) return;
    this.finish = null;
    for (const t of this.timers) t.remove();
    this.timers = [];
    for (const b of this.bullets) this.fadeOut(b);
    this.bullets = [];
    this.host.glitch(false);
    f(result);
  }

  private fadeOut(b: Bullet): void {
    this.host.scene.tweens.add({
      targets: b.sprite,
      alpha: 0,
      duration: 200,
      onComplete: () => {
        b.destroy();
      },
    });
  }

  private api(): WaveApi {
    const scene = this.host.scene;
    const mask = this.mask.createGeometryMask();
    return {
      box: () => this.host.box(),
      soul: this.host.soul,
      rng: Math.random,
      spawn: (spec) => {
        const b = new Bullet(scene, spec);
        b.sprite.setMask(mask);
        this.bullets.push(b);
      },
      every: (ms, fn, delay = 0) => {
        let i = 0;
        const t = scene.time.addEvent({
          delay: ms,
          startAt: ms - delay,
          loop: true,
          callback: () => {
            fn(i++);
          },
        });
        this.timers.push(t);
      },
      after: (ms, fn) => {
        this.timers.push(scene.time.delayedCall(ms, fn));
      },
      shrinkTo: (w, h, ms) => {
        const b = this.host.box();
        void this.host.morphBox({ x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h }, ms);
      },
      glitch: (on) => {
        this.host.glitch(on);
      },
      strike: () => {
        this.host.onStrike();
      },
    };
  }
}
