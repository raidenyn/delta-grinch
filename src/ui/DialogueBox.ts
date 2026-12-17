import Phaser from "phaser";
import { blip } from "../audio";
import type { Line, Mood } from "../types";
import type { Key } from "./keys";
import { COLORS, LAYOUT, textStyle } from "./theme";

const MOOD_FRAME: Readonly<Record<Mood, number>> = { smug: 0, sweating: 1, angry: 2, blushing: 3 };
const CHAR_MS = 33;
const PAD = 16;

/** White-bordered box with typewriter text, portrait and voice blips. Z advances, X skips. */
export class DialogueBox {
  private readonly frame: Phaser.GameObjects.Graphics;
  private readonly portrait: Phaser.GameObjects.Image;
  private readonly text: Phaser.GameObjects.Text;
  private full = "";
  private shown = 0;
  private timer: Phaser.Time.TimerEvent | null = null;
  private resolveLine: (() => void) | null = null;
  private onTyped: () => void = () => undefined;

  constructor(private readonly scene: Phaser.Scene) {
    const { x, y, w, h } = LAYOUT.box;
    this.frame = scene.add.graphics();
    this.drawFrame(x, y, w, h);
    this.portrait = scene.add.image(x + PAD + 44, y + h / 2, "portraits", 0).setVisible(false);
    this.text = scene.add.text(x + PAD, y + PAD, "", textStyle(22)).setLineSpacing(4);
  }

  drawFrame(x: number, y: number, w: number, h: number): void {
    this.frame.clear().fillStyle(COLORS.black).fillRect(x, y, w, h);
    this.frame.lineStyle(4, COLORS.white).strokeRect(x, y, w, h);
  }

  setVisible(v: boolean): this {
    this.frame.setVisible(v);
    this.text.setVisible(v);
    this.portrait.setVisible(v && this.portrait.visible);
    return this;
  }

  clear(): void {
    this.timer?.remove();
    this.text.setText("");
    this.portrait.setVisible(false);
  }

  /** Types each line; resolves after the player confirms the last one. */
  async say(lines: readonly Line[]): Promise<void> {
    for (const line of lines) await this.typeLine(line);
  }

  /** Types a line and resolves when it's fully shown (no confirm needed). */
  show(line: Line): Promise<void> {
    return new Promise((resolve) => {
      this.start(line, () => {
        resolve();
      });
      this.resolveLine = null;
    });
  }

  handleKey(k: Key): boolean {
    if (k === "back") return this.skip();
    if (k !== "confirm" || this.shown < this.full.length || !this.resolveLine) return false;
    const done = this.resolveLine;
    this.resolveLine = null;
    done();
    return true;
  }

  private typeLine(line: Line): Promise<void> {
    return new Promise((resolve) => {
      this.start(line, () => undefined);
      this.resolveLine = resolve;
    });
  }

  private start(line: Line, onTyped: () => void): void {
    this.clear();
    this.setPortrait(line);
    this.full = line.speaker === "narrator" ? `* ${line.text}` : line.text;
    this.shown = 0;
    this.onTyped = onTyped;
    this.timer = this.scene.time.addEvent({
      delay: CHAR_MS,
      repeat: this.full.length - 1,
      callback: () => {
        this.typeNext(line);
      },
    });
  }

  private typeNext(line: Line): void {
    this.shown += 1;
    this.text.setText(this.full.slice(0, this.shown));
    const ch = this.full.charAt(this.shown - 1);
    if (this.shown % 2 === 0 && /[A-Za-z0-9]/.test(ch)) blip(this.scene, line.speaker);
    if (this.shown >= this.full.length) this.onTyped();
  }

  private skip(): boolean {
    if (this.shown >= this.full.length) return false;
    this.timer?.remove();
    this.shown = this.full.length;
    this.text.setText(this.full);
    this.onTyped();
    return true;
  }

  private setPortrait(line: Line): void {
    const { x, w } = LAYOUT.box;
    const withPortrait = line.speaker !== "narrator";
    if (line.speaker === "grinch")
      this.portrait.setTexture("portraits", MOOD_FRAME[line.mood ?? "smug"]);
    if (line.speaker === "santa") this.portrait.setTexture("santa_free").setScale(1.4);
    if (line.speaker === "grinch") this.portrait.setScale(1);
    this.portrait.setVisible(withPortrait);
    const textX = withPortrait ? x + PAD + 88 + PAD : x + PAD;
    this.text.setX(textX).setWordWrapWidth(x + w - PAD - textX);
  }
}
