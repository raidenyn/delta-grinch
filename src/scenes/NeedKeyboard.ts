import Phaser from "phaser";
import { FONT_UI, HEX, textStyle } from "../ui/theme";

/** Shown on phones/tablets. */
export class NeedKeyboard extends Phaser.Scene {
  constructor() {
    super("NeedKeyboard");
  }

  create(): void {
    this.add.image(320, 110, "title_logo").setScale(0.8);
    this.add
      .text(320, 250, "THIS BATTLE REQUIRES\nA KEYBOARD.", textStyle(20, HEX.yellow, FONT_UI))
      .setOrigin(0.5)
      .setAlign("center");
    this.add.text(320, 330, "Bring a laptop, hero.", textStyle(24)).setOrigin(0.5);
    this.add
      .text(320, 390, window.location.href.replace(/[?#].*$/, ""), textStyle(18, HEX.gray))
      .setOrigin(0.5);
  }
}
