import Phaser from "phaser";
import { playMusic, sfx } from "../audio";
import { END_CARD, GIFT_SPOT, MANIFEST, RIDDLES } from "../config";
import { DialogueBox } from "../ui/DialogueBox";
import { onKeys, type Key } from "../ui/keys";
import { COLORS, FONT_UI, HEX, LAYOUT, textStyle } from "../ui/theme";

/** Spare → heart grows three sizes → globe shatters → manifest → emergency drop → end card. */
export class Ending extends Phaser.Scene {
  private dialogue!: DialogueBox;
  private onConfirm: (() => void) | null = null;

  constructor() {
    super("Ending");
  }

  create(): void {
    this.onConfirm = null;
    this.cameras.main.fadeIn(600, 255, 255, 255);
    playMusic(this, "music_ending");
    this.dialogue = new DialogueBox(this);
    this.dialogue.setVisible(false);
    onKeys(this, (k) => {
      this.onKey(k);
    });
    void this.play();
  }

  private onKey(k: Key): void {
    if (this.dialogue.handleKey(k)) return;
    if (k === "confirm") this.onConfirm?.();
  }

  private async play(): Promise<void> {
    const boss = this.add.image(LAYOUT.boss.x, LAYOUT.boss.y, "boss_ex_idle", 0);
    await this.heartGrows();
    await this.globeShatters();
    this.dialogue.setVisible(true);
    await this.dialogue.say([
      {
        speaker: "grinch",
        mood: "blushing",
        text: "Fine. FINE. The gifts are safe. I'm... sorry. Merry Christmas, kid.",
      },
    ]);
    this.dialogue.setVisible(false).clear();
    this.tweens.add({ targets: boss, alpha: 0, duration: 600 });
    await this.wait(700);
    this.children.removeAll(true);
    await this.manifest();
    await this.waitConfirm(this.goldButton());
    await this.riddle();
    await this.waitConfirm(
      this.add.text(320, 450, "Z: continue", textStyle(14, HEX.gray)).setOrigin(0.5),
    );
    this.endCard();
  }

  private async heartGrows(): Promise<void> {
    const heart = this.add.image(LAYOUT.boss.x - 4, LAYOUT.boss.y - 20, "soul", 0).setDepth(5);
    for (const scale of [2, 3.5, 5]) {
      sfx(this, "heart_grow");
      await this.tweenP({ targets: heart, scale, duration: 300, ease: "Back.out" });
      await this.wait(450);
    }
    await this.tweenP({ targets: heart, alpha: 0, duration: 400 });
  }

  private async globeShatters(): Promise<void> {
    const { x, y } = LAYOUT.globe;
    const globe = this.add.image(x, y, "globe_santa", 0);
    await this.tweenP({ targets: globe, x: x + 3, duration: 40, yoyo: true, repeat: 5 });
    sfx(this, "glass_break");
    globe.setTexture("globe_broken");
    const shards = this.add.particles(x, y, "px", {
      speed: { min: 80, max: 220 },
      gravityY: 300,
      lifespan: 900,
      scale: { start: 2, end: 1 },
      tint: [0xbfe9ff, 0xffffff],
      emitting: false,
    });
    shards.explode(40);
    const santa = this.add.image(x, y, "santa_free");
    await this.tweenP({ targets: santa, y: y + 40, x: x - 40, duration: 500, ease: "Quad.out" });
  }

  private async manifest(): Promise<void> {
    sfx(this, "stamp");
    this.cameras.main.shake(150, 0.01);
    const g = this.add.graphics();
    g.lineStyle(4, COLORS.green).strokeRect(40, 60, 560, 220);
    for (const [i, line] of MANIFEST.entries()) {
      await this.typeLine(60, 90 + i * 36, line);
    }
    await this.wait(300);
    const stamp = this.add
      .text(500, 110, "SAFE &\nSOUND", textStyle(18, HEX.red, FONT_UI))
      .setOrigin(0.5)
      .setAngle(-12)
      .setScale(3)
      .setAlpha(0);
    sfx(this, "stamp");
    await this.tweenP({ targets: stamp, scale: 1, alpha: 1, duration: 220, ease: "Quad.in" });
    this.cameras.main.shake(150, 0.01);
  }

  private async typeLine(x: number, y: number, line: string): Promise<void> {
    const t = this.add.text(x, y, "", textStyle(12, HEX.green, FONT_UI));
    for (let i = 1; i <= line.length; i++) {
      t.setText(line.slice(0, i));
      if (i % 3 === 0) sfx(this, "blip_narrator");
      await this.wait(25);
    }
  }

  private goldButton(): Phaser.GameObjects.Text {
    const b = this.add
      .text(320, 330, "[CLAIM EMERGENCY DROP]", textStyle(16, "#ffd700", FONT_UI))
      .setOrigin(0.5);
    this.tweens.add({ targets: b, scale: 1.06, duration: 500, yoyo: true, repeat: -1 });
    return b;
  }

  private async riddle(): Promise<void> {
    sfx(this, "menu_select");
    this.children.removeAll(true);
    this.add
      .text(320, 70, "EMERGENCY DROP LOCATED", textStyle(16, "#ffd700", FONT_UI))
      .setOrigin(0.5);
    for (const [i, line] of RIDDLES[GIFT_SPOT].entries()) {
      const t = this.add
        .text(320, 150 + i * 40, line, textStyle(22))
        .setOrigin(0.5)
        .setAlpha(0);
      await this.tweenP({ targets: t, alpha: 1, duration: 500 });
      await this.wait(500);
    }
  }

  private endCard(): void {
    this.children.removeAll(true);
    this.add.text(320, 150, END_CARD.title, textStyle(32, HEX.white, FONT_UI)).setOrigin(0.5);
    this.add
      .text(320, 230, END_CARD.line, textStyle(20))
      .setOrigin(0.5)
      .setWordWrapWidth(520)
      .setAlign("center");
    this.add.text(320, 330, END_CARD.credits, textStyle(18, HEX.gray)).setOrigin(0.5);
  }

  private waitConfirm(prompt: Phaser.GameObjects.Text): Promise<void> {
    return new Promise((resolve) => {
      this.onConfirm = () => {
        this.onConfirm = null;
        prompt.destroy();
        resolve();
      };
    });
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
