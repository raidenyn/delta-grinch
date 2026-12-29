import Phaser from "phaser";
import { sfx } from "../audio";
import { COLORS, FONT_UI, HEX, LAYOUT, textStyle } from "./theme";

type Step = Omit<Phaser.Types.Tweens.TweenBuilderConfig, "targets">;

export interface BossLook {
  readonly maxHp: number;
  /** After [RESURRECT]: one extra crooked strip of tape and a slightly faded tint. */
  readonly patched: boolean;
}

/** Packing-tape strip relative to the sprite centre (design: "one extra crooked strip"). */
const TAPE = { dx: -6, dy: 4, w: 78, h: 13, angle: -28, color: 0xc9a066, edge: 0x8a6a3a } as const;
const PATCHED_TINT = 0xe8e4d2;

/** The boss sprite: idle breathing + bob, hit reactions, damage numbers, HP bar. */
export class BossView {
  readonly sprite: Phaser.GameObjects.Sprite;
  private readonly hpBar: Phaser.GameObjects.Graphics;
  private move: Phaser.Tweens.TweenChain | null = null;
  private readonly baseTint: number | null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly look: BossLook,
  ) {
    const { x, y } = LAYOUT.boss;
    if (!scene.anims.exists("boss_idle")) {
      scene.anims.create({
        key: "boss_idle",
        frames: scene.anims.generateFrameNumbers("boss_ex_idle"),
        frameRate: 3,
        repeat: -1,
      });
    }
    this.sprite = scene.add.sprite(x, y, "boss_ex_idle", 0).play("boss_idle");
    scene.tweens.add({
      targets: this.sprite,
      y: y - 3,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    this.hpBar = scene.add.graphics().setVisible(false);
    this.baseTint = look.patched ? PATCHED_TINT : null;
    this.restoreTint();
    if (look.patched) this.addTape();
  }

  private restoreTint(): void {
    if (this.baseTint === null) this.sprite.clearTint();
    else this.sprite.setTint(this.baseTint);
  }

  /** A crooked strip of packing tape that follows the sprite (bob, swings, lunges). */
  private addTape(): void {
    const tape = this.scene.add
      .rectangle(0, 0, TAPE.w, TAPE.h, TAPE.color, 0.95)
      .setStrokeStyle(1, TAPE.edge);
    const sync = (): void => {
      const s = this.sprite;
      const rad = Phaser.Math.DegToRad(s.angle);
      const ox = TAPE.dx * s.scaleX;
      const oy = TAPE.dy * s.scaleY;
      tape
        .setPosition(
          s.x + ox * Math.cos(rad) - oy * Math.sin(rad),
          s.y + ox * Math.sin(rad) + oy * Math.cos(rad),
        )
        .setAngle(TAPE.angle + s.angle)
        .setScale(s.scaleX, s.scaleY)
        .setAlpha(s.alpha)
        .setVisible(s.visible);
    };
    sync();
    this.scene.events.on(Phaser.Scenes.Events.POST_UPDATE, sync);
    this.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, sync);
    });
  }

  /** Big attack: lean back with red eyes, lunge at the box with afterimages, recover. */
  attack(): Promise<void> {
    const x = LAYOUT.boss.x;
    this.sprite.setTint(0xff7070);
    return new Promise((resolve) => {
      this.play(
        [
          { angle: -9, scaleX: 1.06, scaleY: 0.93, x: x - 12, duration: 380, ease: "Quad.out" },
          {
            angle: 7,
            scaleX: 1.18,
            scaleY: 1.18,
            x: x + 14,
            duration: 110,
            ease: "Quad.in",
            onStart: () => {
              this.lungeEffects(3);
            },
          },
          { angle: 0, scaleX: 1, scaleY: 1, x, duration: 320, delay: 120, ease: "Sine.inOut" },
        ],
        () => {
          this.restoreTint();
          resolve();
        },
      );
    });
  }

  /** Quick swing for each candy-cane slash during a wave. */
  swing(): void {
    const x = LAYOUT.boss.x;
    this.play([
      { angle: -6, x: x - 6, duration: 140, ease: "Quad.out" },
      {
        angle: 6,
        x: x + 8,
        duration: 80,
        ease: "Quad.in",
        onStart: () => {
          this.ghost();
        },
      },
      { angle: 0, x, duration: 200, ease: "Sine.out" },
    ]);
  }

  private play(steps: Step[], done?: () => void): void {
    this.move?.stop();
    this.move = this.scene.tweens.chain({
      targets: this.sprite,
      tweens: steps.map((st) => ({ ...st, targets: this.sprite })),
      onComplete: () => {
        this.move = null;
        done?.();
      },
    });
  }

  private lungeEffects(ghosts: number): void {
    sfx(this.scene, "slash");
    this.scene.cameras.main.shake(180, 0.008);
    for (let i = 0; i < ghosts; i++) {
      this.scene.time.delayedCall(i * 40, () => {
        this.ghost();
      });
    }
  }

  /** A fading red copy of the boss, left behind by a fast move. */
  private ghost(): void {
    const g = this.scene.add
      .image(this.sprite.x, this.sprite.y, this.sprite.texture.key, this.sprite.frame.name)
      .setScale(this.sprite.scaleX, this.sprite.scaleY)
      .setAngle(this.sprite.angle)
      .setTintFill(COLORS.red)
      .setAlpha(0.45)
      .setDepth(this.sprite.depth - 1);
    this.scene.tweens.add({
      targets: g,
      alpha: 0,
      duration: 260,
      onComplete: () => {
        g.destroy();
      },
    });
  }

  /** Shake + white flash + damage number + HP bar drain. */
  hit(damage: number, crit: boolean, hpBefore: number, hpAfter: number): Promise<void> {
    this.sprite.setTintFill(COLORS.white);
    this.scene.time.delayedCall(80, () => {
      this.restoreTint();
    });
    this.scene.tweens.add({
      targets: this.sprite,
      x: this.sprite.x + 6,
      duration: 50,
      yoyo: true,
      repeat: 3,
    });
    if (crit) this.scene.cameras.main.shake(200, 0.01);
    this.popNumber(damage, crit);
    return this.drainBar(hpBefore, hpAfter);
  }

  private popNumber(damage: number, crit: boolean): void {
    const { x } = LAYOUT.boss;
    const t = this.scene.add
      .text(
        x,
        60,
        `${crit ? "CRIT! " : ""}${String(damage)}`,
        textStyle(18, crit ? HEX.yellow : HEX.red, FONT_UI),
      )
      .setOrigin(0.5);
    this.scene.tweens.add({ targets: t, y: 40, duration: 200, yoyo: true, ease: "Quad.out" });
    this.scene.tweens.add({
      targets: t,
      alpha: 0,
      delay: 900,
      duration: 300,
      onComplete: () => {
        t.destroy();
      },
    });
  }

  private drainBar(from: number, to: number): Promise<void> {
    const w = 160;
    const x0 = LAYOUT.boss.x - w / 2;
    const draw = (hp: number): void => {
      this.hpBar.clear().fillStyle(0x404040).fillRect(x0, 20, w, 10);
      this.hpBar.fillStyle(COLORS.green).fillRect(x0, 20, (w * hp) / this.look.maxHp, 10);
    };
    this.hpBar.setVisible(true);
    const v = { hp: from };
    draw(from);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: v,
        hp: to,
        duration: 400,
        delay: 200,
        onUpdate: () => {
          draw(v.hp);
        },
        onComplete: () => {
          this.scene.time.delayedCall(500, () => {
            this.hpBar.setVisible(false);
            resolve();
          });
        },
      });
    });
  }
}
