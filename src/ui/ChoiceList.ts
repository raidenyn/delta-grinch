import Phaser from "phaser";
import { sfx } from "../audio";
import type { Key } from "./keys";
import { HEX, LAYOUT, textStyle } from "./theme";

export interface Choice {
  readonly label: string;
  readonly color?: string;
}

const COL_W = 260;
const ROW_H = 34;

/** Two-column "* option" list inside the dialogue box. Resolves with an index, or null on X. */
export class ChoiceList {
  private readonly texts: Phaser.GameObjects.Text[] = [];
  private readonly heart: Phaser.GameObjects.Image;
  private readonly hint: Phaser.GameObjects.Text;
  private choices: readonly Choice[] = [];
  private index = 0;
  private resolve: ((i: number | null) => void) | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    this.heart = scene.add.image(0, 0, "soul", 0).setVisible(false);
    const { x, y, w, h } = LAYOUT.box;
    this.hint = scene.add
      .text(x + w - 12, y + h - 10, "Z: choose   X: back", textStyle(16, HEX.gray))
      .setOrigin(1, 1)
      .setVisible(false);
  }

  open(choices: readonly Choice[]): Promise<number | null> {
    this.close();
    this.choices = choices;
    this.index = 0;
    choices.forEach((c, i) => {
      const { x, y } = this.pos(i);
      this.texts.push(
        this.scene.add
          .text(x, y, `* ${c.label}`, textStyle(22, c.color ?? HEX.white))
          .setOrigin(0, 0.5),
      );
    });
    this.place();
    this.hint.setVisible(true);
    return new Promise((r) => (this.resolve = r));
  }

  close(): void {
    for (const t of this.texts) t.destroy();
    this.texts.length = 0;
    this.heart.setVisible(false);
    this.hint.setVisible(false);
    this.resolve = null;
  }

  handleKey(k: Key): boolean {
    if (!this.resolve) return false;
    if (k === "confirm" || k === "back") return this.finish(k === "confirm" ? this.index : null);
    const step = { left: -1, right: 1, up: -2, down: 2 }[k as string];
    if (step === undefined) return false;
    const next = this.index + step;
    if (next < 0 || next >= this.choices.length) return true;
    this.index = next;
    sfx(this.scene, "menu_move");
    this.place();
    return true;
  }

  private finish(result: number | null): boolean {
    const r = this.resolve;
    sfx(this.scene, result === null ? "menu_move" : "menu_select");
    this.close();
    r?.(result);
    return true;
  }

  private pos(i: number): { x: number; y: number } {
    const { x, y } = LAYOUT.box;
    return { x: x + 56 + (i % 2) * COL_W, y: y + 32 + Math.floor(i / 2) * ROW_H };
  }

  private place(): void {
    const { x, y } = this.pos(this.index);
    this.heart.setPosition(x - 20, y).setVisible(true);
  }
}
