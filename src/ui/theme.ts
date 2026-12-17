import type Phaser from "phaser";

export const COLORS = {
  white: 0xffffff,
  yellow: 0xffff00,
  orange: 0xff9f1c,
  red: 0xff2a55,
  green: 0x00ff66,
  black: 0x000000,
} as const;

export const HEX = {
  white: "#ffffff",
  yellow: "#ffff00",
  orange: "#ff9f1c",
  red: "#ff2a55",
  green: "#00ff66",
  gray: "#aaaaaa",
} as const;

/** Layout (tech spec §3): boss 0–250, box 250–400, HP 405–425, buttons 430–475. */
export const LAYOUT = {
  width: 640,
  height: 480,
  box: { x: 32, y: 252, w: 576, h: 140 },
  hpY: 412,
  buttonsY: 452,
  boss: { x: 290, y: 130 },
  globe: { x: 548, y: 70 },
} as const;

export const FONT_UI = '"Press Start 2P"';
export const FONT_TEXT = '"Pixelify Sans"';
/** Math questions: big, clear digits. */
export const FONT_MATH = '"VT323"';

export function textStyle(
  size: number,
  color: string = HEX.white,
  family: string = FONT_TEXT,
): Phaser.Types.GameObjects.Text.TextStyle {
  // Text is drawn at 3x and smoothed, so it stays sharp when the 640x480 canvas is scaled up.
  return { fontFamily: family, fontSize: `${String(size)}px`, color, resolution: 3 };
}
