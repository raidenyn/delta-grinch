import type Phaser from "phaser";
import { PAUSE_TEXT } from "../config";
import { FONT_UI, HEX, textStyle } from "./theme";

/** P / Esc pause: freezes the scene's clock, tweens and update loop, and all sound. */
export class PauseOverlay {
  private layer: Phaser.GameObjects.Container | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  get active(): boolean {
    return this.layer !== null;
  }

  toggle(): void {
    if (this.layer) this.resume();
    else this.pause();
  }

  private pause(): void {
    const s = this.scene;
    const bg = s.add.rectangle(0, 0, 640, 480, 0x000000, 0.7).setOrigin(0);
    const title = s.add.text(320, 200, PAUSE_TEXT.title, textStyle(28, HEX.white, FONT_UI));
    const hint = s.add.text(320, 260, PAUSE_TEXT.hint, textStyle(18, HEX.gray));
    title.setOrigin(0.5);
    hint.setOrigin(0.5);
    this.layer = s.add.container(0, 0, [bg, title, hint]).setDepth(1000);
    s.sound.pauseAll();
    s.scene.pause();
  }

  private resume(): void {
    this.layer?.destroy();
    this.layer = null;
    this.scene.sound.resumeAll();
    this.scene.scene.resume();
  }
}
