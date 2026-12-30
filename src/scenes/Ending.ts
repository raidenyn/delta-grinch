import Phaser from "phaser";
import { playMusic, sfx } from "../audio";
import {
  END_CARD,
  GIFT_PHOTO,
  GIFT_SPOT,
  HOME_PHOTO,
  LOCK_COUNT,
  MANIFEST,
  PLAYER_NAME,
  REPORT,
  RIDDLES,
} from "../config";
import { reportCard } from "../logic/report";
import { createState, exPlusState, type BattleState } from "../logic/state";
import { DialogueBox } from "../ui/DialogueBox";
import { onKeys, type Key } from "../ui/keys";
import { COLORS, FONT_UI, HEX, LAYOUT, textStyle } from "../ui/theme";

/** Manifest box: line height shrinks for long gift lists so the gold button stays on screen. */
const MANIFEST_BOX = { x: 40, y: 40, maxH: 330 } as const;

function manifestLayout(lines: number): { lineH: number; boxH: number } {
  const lineH = Math.min(36, Math.floor((MANIFEST_BOX.maxH - 30) / Math.max(lines, 1)));
  return { lineH, boxH: lineH * lines + 30 };
}

/** Spare → heart grows three sizes → globe shatters → manifest → emergency drop → end card. */
export class Ending extends Phaser.Scene {
  private dialogue!: DialogueBox;
  private onConfirm: (() => void) | null = null;
  private s: BattleState = createState();

  constructor() {
    super("Ending");
  }

  init(data: { state?: BattleState }): void {
    this.s = data.state ?? { ...createState(2), locksOpen: LOCK_COUNT };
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
        text: `Fine. FINE. The gifts are safe. I'm... sorry. Happy New Year, ${PLAYER_NAME}.`,
      },
    ]);
    this.dialogue.setVisible(false).clear();
    this.tweens.add({ targets: boss, alpha: 0, duration: 600 });
    await this.wait(700);
    this.children.removeAll(true);
    await this.manifest();
    await this.waitConfirm(this.prompt("Z: continue"));
    await this.homeTree();
    await this.waitConfirm(this.goldButton());
    await this.riddle();
    await this.waitConfirm(this.prompt("Z: continue"));
    await this.giftPhoto();
    await this.waitConfirm(this.prompt("Z: continue"));
    this.endCard();
    await this.waitConfirm(this.prompt("Z: continue"));
    this.report();
    await this.waitConfirm(this.prompt(REPORT.again));
    this.playAgain();
  }

  private prompt(text: string): Phaser.GameObjects.Text {
    return this.add.text(320, 450, text, textStyle(14, HEX.gray)).setOrigin(0.5);
  }

  /** Naughty/Nice report card: locks, mistakes, knock-outs, and a special line for 6/6 clean. */
  private report(): void {
    sfx(this, "stamp");
    this.children.removeAll(true);
    const card = reportCard(this.s);
    this.add.text(320, 60, REPORT.title, textStyle(16, "#ffd700", FONT_UI)).setOrigin(0.5);
    const g = this.add.graphics();
    g.lineStyle(3, COLORS.white).strokeRect(70, 95, 500, 210);
    for (const [i, [label, value]] of card.rows.entries()) {
      const y = 125 + i * 42;
      this.add.text(100, y, label, textStyle(22));
      this.add.text(540, y, value, textStyle(22, HEX.yellow)).setOrigin(1, 0);
    }
    this.add
      .text(320, 360, card.verdict, textStyle(20, card.perfect ? "#ffd700" : HEX.white))
      .setOrigin(0.5)
      .setWordWrapWidth(540)
      .setAlign("center");
    if (card.perfect) this.cameras.main.flash(500, 255, 215, 0);
  }

  private playAgain(): void {
    sfx(this, "menu_select");
    this.cameras.main.fadeOut(500);
    this.cameras.main.once("camerafadeoutcomplete", () =>
      this.scene.start("Battle", { state: exPlusState() }),
    );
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
    const { lineH, boxH } = manifestLayout(MANIFEST.length);
    const g = this.add.graphics();
    g.lineStyle(4, COLORS.green).strokeRect(MANIFEST_BOX.x, MANIFEST_BOX.y, 560, boxH);
    for (const [i, line] of MANIFEST.entries()) {
      await this.typeLine(60, MANIFEST_BOX.y + 22 + i * lineH, line);
    }
    await this.wait(300);
    const stamp = this.add
      .text(500, 120, "SAFE &\nSOUND", textStyle(18, HEX.red, FONT_UI))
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
      .text(HOME_PHOTO.textX, 405, "[CLAIM EMERGENCY DROP]", textStyle(16, "#ffd700", FONT_UI))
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

  /** The real gifts under the tree at home in Bangkok (pixel art), waiting for her. */
  private async homeTree(): Promise<void> {
    sfx(this, "menu_select");
    this.children.removeAll(true);
    const img = this.add.image(140, 240, "home_tree").setScale(2).setAlpha(0);
    this.add
      .graphics()
      .lineStyle(4, COLORS.white)
      .strokeRect(
        img.x - img.displayWidth / 2 - 4,
        img.y - img.displayHeight / 2 - 4,
        img.displayWidth + 8,
        img.displayHeight + 8,
      );
    await this.tweenP({ targets: img, alpha: 1, duration: 600 });
    const x = HOME_PHOTO.textX;
    this.add.text(x, 70, HOME_PHOTO.title, textStyle(14, "#ffd700", FONT_UI)).setOrigin(0.5);
    let y = 120;
    for (const line of HOME_PHOTO.lines) {
      const t = this.add
        .text(x, y, line, textStyle(20))
        .setOrigin(0.5, 0)
        .setWordWrapWidth(330)
        .setAlign("center")
        .setAlpha(0);
      await this.tweenP({ targets: t, alpha: 1, duration: 400 });
      await this.wait(350);
      y += t.height + 22;
    }
  }

  /** The real hiding place as pixel art, with the gift box framed and blinking. */
  private async giftPhoto(): Promise<void> {
    sfx(this, "menu_select");
    this.children.removeAll(true);
    const scale = 2;
    const img = this.add.image(320, 228, "gift_spot").setScale(scale).setAlpha(0);
    const left = img.x - img.displayWidth / 2;
    const top = img.y - img.displayHeight / 2;
    this.add
      .graphics()
      .lineStyle(4, COLORS.white)
      .strokeRect(left - 4, top - 4, img.displayWidth + 8, img.displayHeight + 8);
    this.add.text(320, 26, GIFT_PHOTO.title, textStyle(14, "#ffd700", FONT_UI)).setOrigin(0.5);
    await this.tweenP({ targets: img, alpha: 1, duration: 600 });
    const { x, y, w, h } = GIFT_PHOTO.gift;
    const box = this.add
      .rectangle(
        left + (x + w / 2) * scale,
        top + (y + h / 2) * scale,
        w * scale + 8,
        h * scale + 8,
      )
      .setStrokeStyle(3, COLORS.yellow);
    sfx(this, "heart_grow");
    this.tweens.add({ targets: box, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    this.add.text(320, 422, GIFT_PHOTO.caption, textStyle(20)).setOrigin(0.5);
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
