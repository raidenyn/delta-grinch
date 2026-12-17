import Phaser from "phaser";
import { sfx } from "../audio";
import type { Question } from "../types";
import type { DialogueBox } from "./DialogueBox";
import { digitOf, type Key } from "./keys";
import type { SnowGlobe } from "./SnowGlobe";
import { FONT_UI, HEX, LAYOUT, textStyle } from "./theme";

const MAX_DIGITS = 6;

/** A padlock flies into the box, the question types out, she types a number + Enter. */
export class MathLock {
  private readonly answer: Phaser.GameObjects.Text;
  private lock: Phaser.GameObjects.Image | null = null;
  private typed = "";
  private resolve: ((s: string) => void) | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly dialogue: DialogueBox,
    private readonly globe: SnowGlobe,
  ) {
    this.answer = scene.add
      .text(0, 0, "", textStyle(16, HEX.yellow, FONT_UI))
      .setDepth(8)
      .setVisible(false);
  }

  async ask(q: Question, lockIndex: number): Promise<string> {
    await this.dialogue.morph({ ...LAYOUT.box, y: LAYOUT.box.y - 20, h: LAYOUT.box.h + 20 }, 200);
    await this.flyLockIn(lockIndex);
    this.dialogue.rightPad = 48;
    await this.dialogue.show({ speaker: "narrator", text: q.text, style: "math" });
    this.typed = "";
    const answer = new Promise<string>((r) => (this.resolve = r));
    this.renderAnswer();
    return answer;
  }

  handleKey(k: Key): boolean {
    if (!this.resolve) return false;
    const d = digitOf(k);
    if (d !== null) return this.addDigit(d);
    if (k === "backspace") return this.removeDigit();
    if (k === "confirm" && this.typed.length > 0) return this.submit();
    return true;
  }

  private addDigit(d: string): boolean {
    if (this.typed.length >= MAX_DIGITS) return true;
    this.typed += d;
    sfx(this.scene, "menu_move");
    this.renderAnswer();
    this.scene.tweens.add({ targets: this.answer, scale: 1.08, duration: 50, yoyo: true });
    return true;
  }

  private removeDigit(): boolean {
    this.typed = this.typed.slice(0, -1);
    this.renderAnswer();
    return true;
  }

  private submit(): boolean {
    const r = this.resolve;
    this.resolve = null;
    r?.(this.typed);
    return true;
  }

  private renderAnswer(): void {
    const { x, y, h } = this.dialogue.rect;
    const cursor = this.resolve || this.typed === "" ? "_" : "";
    this.answer
      .setPosition(x + 24, y + h - 32)
      .setText(`ANSWER: ${this.typed}${cursor}`)
      .setVisible(true);
  }

  private flyLockIn(lockIndex: number): Promise<void> {
    const from = this.globe.lockPosition(lockIndex);
    const { x, y, w } = this.dialogue.rect;
    this.lock?.destroy();
    this.lock = this.scene.add.image(from.x, from.y, "lock", 0).setDepth(9);
    this.globe.glow(lockIndex);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this.lock,
        x: x + w - 34,
        y: y + 34,
        scale: 2.5,
        duration: 500,
        ease: "Quad.inOut",
        onComplete: () => {
          resolve();
        },
      });
    });
  }

  /** Correct: the lock shakes, pops open with sparkles and flies back to the globe. */
  async open(lockIndex: number): Promise<void> {
    const lock = this.lock;
    if (!lock) return;
    sfx(this.scene, "lock_open");
    lock.setFrame(1);
    this.sparkle(lock.x, lock.y);
    await this.tweenP({ targets: lock, scale: 3.4, duration: 150, yoyo: true });
    const to = this.globe.lockPosition(lockIndex);
    await this.tweenP({
      targets: lock,
      x: to.x,
      y: to.y,
      scale: 1,
      duration: 450,
      ease: "Quad.in",
    });
    await this.cleanup();
  }

  /** Wrong: answer crumbles, box shakes. */
  async fail(): Promise<void> {
    sfx(this.scene, "wrong");
    this.answer.setColor(HEX.red);
    this.scene.cameras.main.shake(250, 0.008);
    this.dialogue.flashRed();
    await this.tweenP({ targets: this.answer, alpha: 0, y: this.answer.y + 12, duration: 500 });
    await this.cleanup();
  }

  private cleanup(): Promise<void> {
    this.dialogue.rightPad = 0;
    this.lock?.destroy();
    this.lock = null;
    this.answer.setVisible(false).setAlpha(1).setColor(HEX.yellow);
    return this.dialogue.morph(LAYOUT.box, 200);
  }

  private sparkle(x: number, y: number): void {
    const p = this.scene.add.particles(x, y, "px", {
      speed: { min: 60, max: 160 },
      lifespan: 500,
      scale: { start: 2, end: 0 },
      tint: [0xffff00, 0xffffff],
      emitting: false,
    });
    p.setDepth(12).explode(24);
    this.scene.time.delayedCall(700, () => {
      p.destroy();
    });
  }

  private tweenP(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => {
      this.scene.tweens.add({
        ...config,
        onComplete: () => {
          resolve();
        },
      });
    });
  }
}
