import Phaser from "phaser";
import { sfx } from "../audio";
import type { Key } from "./keys";
import { COLORS, FONT_UI, HEX, LAYOUT, textStyle } from "./theme";

export const BUTTONS = ["FIGHT", "ACT", "ITEM", "MERCY"] as const;
export type ButtonName = (typeof BUTTONS)[number];

const W = 126;
const H = 38;
const GAP = 22;

/** FIGHT / ACT / ITEM / MERCY row. ← → move, Z picks. */
export class ButtonBar {
  private readonly frames: Phaser.GameObjects.Graphics;
  private readonly labels: Phaser.GameObjects.Text[];
  private readonly heart: Phaser.GameObjects.Image;
  private index = 0;
  private active = false;
  private mercyReady = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly onPick: (b: ButtonName) => void,
  ) {
    this.frames = scene.add.graphics();
    this.labels = BUTTONS.map((b, i) =>
      scene.add
        .text(this.cx(i) + 10, LAYOUT.buttonsY, b, textStyle(14, HEX.orange, FONT_UI))
        .setOrigin(0.5),
    );
    this.heart = scene.add.image(0, LAYOUT.buttonsY, "soul", 0);
    this.draw();
  }

  private cx(i: number): number {
    const total = BUTTONS.length * W + (BUTTONS.length - 1) * GAP;
    return (LAYOUT.width - total) / 2 + W / 2 + i * (W + GAP);
  }

  setActive(active: boolean): void {
    this.active = active;
    this.draw();
  }

  /** After all six locks: MERCY glows yellow (his name turned yellow). */
  setMercyReady(ready: boolean): void {
    this.mercyReady = ready;
    this.draw();
  }

  select(b: ButtonName): void {
    this.index = BUTTONS.indexOf(b);
    this.draw();
  }

  handleKey(k: Key): boolean {
    if (!this.active) return false;
    if (k === "left" || k === "right") return this.move(k === "left" ? -1 : 1);
    if (k !== "confirm") return false;
    sfx(this.scene, "menu_select");
    this.onPick(BUTTONS[this.index] ?? "FIGHT");
    return true;
  }

  private move(dir: number): boolean {
    this.index = (this.index + dir + BUTTONS.length) % BUTTONS.length;
    sfx(this.scene, "menu_move");
    this.draw();
    return true;
  }

  private draw(): void {
    this.frames.clear();
    BUTTONS.forEach((_, i) => {
      const on = (this.active && i === this.index) || (this.mercyReady && i === BUTTONS.length - 1);
      this.frames.lineStyle(2, on ? COLORS.yellow : COLORS.orange);
      this.frames.strokeRect(this.cx(i) - W / 2, LAYOUT.buttonsY - H / 2, W, H);
      this.labels[i]?.setColor(on ? HEX.yellow : HEX.orange);
    });
    this.heart.setVisible(this.active).setX(this.cx(this.index) - W / 2 + 16);
  }
}
