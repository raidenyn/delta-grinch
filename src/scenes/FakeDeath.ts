import Phaser from "phaser";
import { fadeOutMusic, sfx } from "../audio";
import { SAVE_STORAGE_KEY, SCRIPT } from "../config";
import { browserStorage, writeSave } from "../logic/save";
import { createState, resurrect, type BattleState } from "../logic/state";
import { DialogueBox } from "../ui/DialogueBox";
import { onKeys, type Key } from "../ui/keys";
import { FONT_UI, HEX, LAYOUT, textStyle } from "../ui/theme";

/** Length of music_box.wav (3.6 s) plus a breath, so Santa doesn't talk over the last note. */
const MUSIC_BOX_MS = 3800;

/** Silence, he crumbles into dust, Santa is unimpressed, a lone [RESURRECT] button. */
export class FakeDeath extends Phaser.Scene {
  private s: BattleState = createState();
  private dialogue!: DialogueBox;
  private boss!: Phaser.GameObjects.Image;
  private onConfirm: (() => void) | null = null;

  constructor() {
    super("FakeDeath");
  }

  init(data: { state?: BattleState }): void {
    this.s = data.state ?? createState();
    this.onConfirm = null;
  }

  create(): void {
    fadeOutMusic(this, 0);
    // A reload from here continues in Run 2, as if [RESURRECT] was pressed.
    writeSave(browserStorage(), SAVE_STORAGE_KEY, resurrect(this.s));
    const { x, y } = LAYOUT.boss;
    this.boss = this.add.image(x, y, "boss_ex_idle", 0);
    this.add.sprite(LAYOUT.globe.x, LAYOUT.globe.y, "globe_santa", 0);
    this.dialogue = new DialogueBox(this);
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
    this.boss.setTint(0x888888);
    await this.wait(600);
    await this.dialogue.say(SCRIPT.fakeDeath);
    await this.crumble();
    await this.musicBox();
    await this.dialogue.say(SCRIPT.fakeDeathSanta);
    if (this.s.deaths >= 1) await this.dialogue.say(SCRIPT.santaHint);
    this.dialogue.clear();
    this.dialogue.setVisible(false);
    this.showResurrect();
  }

  private crumble(): Promise<void> {
    sfx(this, "dust");
    const { x, y } = LAYOUT.boss;
    const dust = this.add.particles(x, y, "px", {
      x: { min: -80, max: 80 },
      y: { min: -100, max: 100 },
      speedY: { min: -40, max: -10 },
      speedX: { min: 10, max: 50 },
      lifespan: 1600,
      alpha: { start: 0.9, end: 0 },
      tint: [0xaaaaaa, 0x777777, 0xdddddd],
      quantity: 6,
    });
    this.tweens.add({ targets: this.boss, alpha: 0, duration: 1400 });
    return this.wait(1600).then(() => {
      dust.stop();
    });
  }

  /** Design: silence, then a few soft music-box notes. */
  private async musicBox(): Promise<void> {
    this.dialogue.clear();
    await this.wait(900);
    sfx(this, "music_box");
    await this.wait(MUSIC_BOX_MS);
  }

  private showResurrect(): void {
    const btn = this.add
      .text(320, 320, "[RESURRECT]", textStyle(20, HEX.yellow, FONT_UI))
      .setOrigin(0.5);
    this.tweens.add({ targets: btn, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
    this.onConfirm = () => {
      this.onConfirm = null;
      sfx(this, "resurrect");
      this.cameras.main.flash(400, 255, 255, 255);
      this.time.delayedCall(500, () => this.scene.start("Battle", { state: resurrect(this.s) }));
    };
  }

  private wait(ms: number): Promise<void> {
    return new Promise((r) => this.time.delayedCall(ms, r));
  }
}
