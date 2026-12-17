import type Phaser from "phaser";
import type { Speaker } from "./types";

export const SFX_KEYS = [
  "menu_move",
  "menu_select",
  "hit",
  "crit",
  "slash",
  "hurt",
  "heal",
  "lock_open",
  "wrong",
  "dust",
  "resurrect",
  "soul_break",
  "glass_break",
  "heart_grow",
  "stamp",
  "blip_narrator",
  "blip_grinch",
  "blip_grinch_1",
  "blip_grinch_2",
  "blip_grinch_3",
  "blip_santa",
  "blip_santa_1",
  "blip_santa_2",
  "blip_santa_3",
] as const;

export type SfxKey = (typeof SFX_KEYS)[number];

const VOLUME = { sfx: 0.8, blip: 0.4 } as const;

export function sfx(scene: Phaser.Scene, key: SfxKey): void {
  scene.sound.play(key, { volume: VOLUME.sfx });
}

const BLIPS: Readonly<Record<Speaker, readonly SfxKey[]>> = {
  narrator: ["blip_narrator"],
  grinch: ["blip_grinch", "blip_grinch_1", "blip_grinch_2", "blip_grinch_3"],
  santa: ["blip_santa", "blip_santa_1", "blip_santa_2", "blip_santa_3"],
};

export function blip(scene: Phaser.Scene, speaker: Speaker): void {
  const list = BLIPS[speaker];
  const key = list[Math.floor(Math.random() * list.length)] ?? "blip_narrator";
  scene.sound.play(key, { volume: VOLUME.blip });
}
