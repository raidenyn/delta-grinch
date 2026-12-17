import Phaser from "phaser";
import type { Key } from "../ui/keys";
import { COLORS } from "../ui/theme";
import type { Rect } from "./Soul";

export interface FightResult {
  readonly hit: boolean;
  readonly crit: boolean;
}

const SWEEP_MS = 1500;
/** Half-width of the CRIT zone in px (generous on purpose). */
const CRIT_HALF = 16;

/** Timing bar inside the box: a cursor slides across, Z stops it. Center = CRIT. */
export class FightBar {
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly cursor: Phaser.GameObjects.Rectangle;
  private tween: Phaser.Tweens.Tween | null = null;
  private resolve: ((r: FightResult) => void) | null = null;
  private center = 0;

  constructor(private readonly scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(5);
    this.cursor = scene.add.rectangle(0, 0, 6, 10, COLORS.white).setDepth(6).setVisible(false);
  }

  run(box: Rect): Promise<FightResult> {
    this.drawTarget(box);
    this.center = box.x + box.w / 2;
    this.cursor
      .setPosition(box.x + 14, box.y + box.h / 2)
      .setSize(6, box.h - 24)
      .setVisible(true);
    this.cursor.setOrigin(0.5);
    this.tween = this.scene.tweens.add({
      targets: this.cursor,
      x: box.x + box.w - 14,
      duration: SWEEP_MS,
      onComplete: () => {
        this.stop(false);
      },
    });
    return new Promise((r) => (this.resolve = r));
  }

  handleKey(k: Key): boolean {
    if (!this.resolve || k !== "confirm") return false;
    this.stop(true);
    return true;
  }

  private stop(pressed: boolean): void {
    const r = this.resolve;
    if (!r) return;
    this.resolve = null;
    this.tween?.stop();
    const crit = pressed && Math.abs(this.cursor.x - this.center) <= CRIT_HALF;
    this.scene.tweens.add({ targets: this.cursor, alpha: 0, duration: 80, yoyo: true, repeat: 2 });
    this.scene.time.delayedCall(500, () => {
      this.clear();
      r({ hit: pressed, crit });
    });
  }

  clear(): void {
    this.g.clear();
    this.cursor.setVisible(false).setAlpha(1);
  }

  private drawTarget(box: Rect): void {
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;
    const half = box.w / 2 - 20;
    this.g.clear();
    for (let i = 0; i <= 12; i++) {
      const dx = (half * i) / 12;
      const h = (box.h - 30) * (1 - (i / 13) * 0.8);
      this.g.lineStyle(2, i % 2 ? 0x008833 : COLORS.green, 0.9);
      this.g.lineBetween(cx - dx, cy - h / 2, cx - dx, cy + h / 2);
      this.g.lineBetween(cx + dx, cy - h / 2, cx + dx, cy + h / 2);
    }
    this.g
      .fillStyle(COLORS.yellow, 0.85)
      .fillRect(cx - CRIT_HALF, cy - (box.h - 30) / 2, CRIT_HALF * 2, box.h - 30);
  }
}

/** White slash strokes across the boss (3 for a CRIT). */
export function slashEffect(
  scene: Phaser.Scene,
  x: number,
  y: number,
  crit: boolean,
): Promise<void> {
  const strokes = crit ? 3 : 1;
  return new Promise((resolve) => {
    for (let i = 0; i < strokes; i++) {
      scene.time.delayedCall(i * 90, () => {
        drawStroke(scene, x + (i - 1) * 14, y);
      });
    }
    scene.time.delayedCall(strokes * 90 + 200, resolve);
  });
}

function drawStroke(scene: Phaser.Scene, x: number, y: number): void {
  const g = scene.add.graphics().setDepth(30);
  const p = { t: 0 };
  scene.tweens.add({
    targets: p,
    t: 1,
    duration: 150,
    onUpdate: () => {
      g.clear().lineStyle(5, COLORS.white);
      g.lineBetween(x - 50, y - 60, x - 50 + 100 * p.t, y - 60 + 120 * p.t);
    },
    onComplete: () => {
      scene.tweens.add({
        targets: g,
        alpha: 0,
        duration: 150,
        onComplete: () => {
          g.destroy();
        },
      });
    },
  });
}
