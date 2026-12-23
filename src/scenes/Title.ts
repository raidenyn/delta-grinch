import Phaser from "phaser";
import { CLEARED_STORAGE_KEY, SAVE_STORAGE_KEY, TITLE_MENU } from "../config";
import { loadFlag, loadSave, writeSave, type KeyValue } from "../logic/save";
import { exPlusState } from "../logic/state";
import { onKeys, type Key } from "../ui/keys";
import { FONT_UI, FONT_TEXT, HEX, textStyle } from "../ui/theme";

interface Option {
  readonly label: string;
  readonly start: () => void;
}

function storage(): KeyValue | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/** Title: CONTINUE (if there is a save) and NEW GAME (EX+ once she has beaten the game). */
export class Title extends Phaser.Scene {
  private options: Option[] = [];
  private labels: Phaser.GameObjects.Text[] = [];
  private index = 0;
  private leaving = false;

  constructor() {
    super("Title");
  }

  create(): void {
    this.leaving = false;
    this.index = 0;
    if (!this.anims.exists("boss_idle"))
      this.anims.create({
        key: "boss_idle",
        frames: this.anims.generateFrameNumbers("boss_ex_idle"),
        frameRate: 3,
        repeat: -1,
      });
    this.add.sprite(320, 200, "boss_ex_idle").play("boss_idle").setAlpha(0.5);
    this.add.image(320, 90, "title_logo");
    this.options = this.buildOptions();
    this.drawMenu();
    this.add
      .text(320, 455, "Z = confirm · X = back · arrows = move · P = pause", {
        fontFamily: FONT_TEXT,
        fontSize: "16px",
        color: "#aaaaaa",
      })
      .setOrigin(0.5);
    onKeys(this, (k) => {
      this.onKey(k);
    });
  }

  private buildOptions(): Option[] {
    const store = storage();
    const save = loadSave(store, SAVE_STORAGE_KEY);
    const cleared = loadFlag(store, CLEARED_STORAGE_KEY);
    const options: Option[] = [];
    if (save)
      options.push({
        label: TITLE_MENU.continue,
        start: () => {
          this.go("Battle", { state: save, resumed: true });
        },
      });
    options.push({
      label: cleared ? TITLE_MENU.newGameExPlus : TITLE_MENU.newGame,
      start: () => {
        writeSave(store, SAVE_STORAGE_KEY, null);
        if (cleared) this.go("Battle", { state: exPlusState() });
        else this.go("Intro");
      },
    });
    if (cleared) {
      this.add
        .text(320, 160, TITLE_MENU.exPlusBadge, textStyle(12, HEX.yellow, FONT_UI))
        .setOrigin(0.5);
    }
    return options;
  }

  private drawMenu(): void {
    const top = 400 - (this.options.length - 1) * 18;
    this.labels = this.options.map((o, i) =>
      this.add.text(320, top + i * 36, o.label, textStyle(16, HEX.white, FONT_UI)).setOrigin(0.5),
    );
    this.highlight();
  }

  private highlight(): void {
    this.labels.forEach((t, i) => {
      const on = i === this.index;
      t.setColor(on ? HEX.yellow : HEX.white).setText(
        on ? `> ${this.options[i]?.label ?? ""} <` : (this.options[i]?.label ?? ""),
      );
    });
  }

  private onKey(k: Key): void {
    if (this.leaving) return;
    if (k === "up" || k === "down") {
      const n = this.options.length;
      this.index = (this.index + (k === "up" ? n - 1 : 1)) % n;
      this.sound.play("menu_move");
      this.highlight();
    } else if (k === "confirm") {
      this.options[this.index]?.start();
    }
  }

  private go(scene: string, data?: object): void {
    this.leaving = true;
    this.sound.play("menu_select");
    this.cameras.main.fadeOut(400);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(scene, data));
  }
}
