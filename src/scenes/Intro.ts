import Phaser from "phaser";
import { playMusic, sfx } from "../audio";
import { LAYOUT, FONT_UI, HEX, textStyle } from "../ui/theme";
import { onKeys } from "../ui/keys";

/** Cold open: a cloaked figure drops in, sheds the cloak, title card, the globe lights up. */
export class Intro extends Phaser.Scene {
  private skipped = false;

  constructor() {
    super("Intro");
  }

  create(): void {
    this.skipped = false;
    onKeys(this, (k) => {
      if (k === "back") this.finish();
    });
    void this.play();
  }

  private async play(): Promise<void> {
    const { x, y } = LAYOUT.boss;
    await this.typeDots();
    const cloak = this.add.image(x, -100, "boss_cloak");
    await this.tweenP({ targets: cloak, y: y + 30, duration: 500, ease: "Quad.in" });
    sfx(this, "hit");
    this.cameras.main.shake(250, 0.012);
    await this.wait(900);
    const boss = this.add.sprite(x, y, "boss_ex_idle", 0).setAlpha(0);
    this.cameras.main.flash(300, 255, 255, 255);
    sfx(this, "resurrect");
    this.tweens.add({ targets: cloak, y: y - 60, alpha: 0, duration: 400 });
    await this.tweenP({ targets: boss, alpha: 1, duration: 300 });
    playMusic(this, "music_run1");
    await this.titleCard();
    const globe = this.add.image(LAYOUT.globe.x, LAYOUT.globe.y, "globe_santa", 0).setAlpha(0);
    sfx(this, "lock_open");
    await this.tweenP({ targets: globe, alpha: 1, duration: 600 });
    await this.wait(700);
    this.finish();
  }

  private async typeDots(): Promise<void> {
    const t = this.add.text(320, 240, "", textStyle(28)).setOrigin(0.5);
    for (const s of [".", "..", "...", "...?"]) {
      t.setText(s);
      sfx(this, "blip_grinch");
      await this.wait(350);
    }
    await this.wait(300);
    t.destroy();
  }

  private async titleCard(): Promise<void> {
    const vs = this.add
      .text(320, 300, "VS. THE HOLLOW GRINCH (EX)", textStyle(18, HEX.yellow, FONT_UI))
      .setOrigin(0.5);
    const sub = this.add
      .text(
        320,
        334,
        "Keeper of the Delayed Sleigh - Back From Hallownest",
        textStyle(18, HEX.gray),
      )
      .setOrigin(0.5);
    for (const o of [vs, sub]) o.setScale(0, 1);
    sfx(this, "stamp");
    await this.tweenP({ targets: [vs, sub], scaleX: 1, duration: 250, ease: "Back.out" });
    await this.wait(1600);
    await this.tweenP({ targets: [vs, sub], alpha: 0, duration: 300 });
  }

  private finish(): void {
    if (this.skipped) return;
    this.skipped = true;
    this.scene.start("Battle");
  }

  private tweenP(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => {
      this.tweens.add({
        ...config,
        onComplete: () => {
          resolve();
        },
      });
    });
  }

  private wait(ms: number): Promise<void> {
    return new Promise((r) => this.time.delayedCall(ms, r));
  }
}
