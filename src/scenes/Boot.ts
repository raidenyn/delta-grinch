import Phaser from "phaser";

export class Boot extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create(): void {
    const fonts = [
      document.fonts.load('16px "Pixelify Sans"'),
      document.fonts.load('16px "Press Start 2P"'),
      document.fonts.load('16px "VT323"'),
    ];
    void Promise.all(fonts).finally(() => this.scene.start("Preload"));
  }
}
