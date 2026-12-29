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
  "music_box",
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

const VOLUME = { sfx: 0.8, blip: 0.4, music: 0.5 } as const;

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

export type MusicKey = "music_run1" | "music_run2" | "music_ending";
/** Tracks present in src/assets/music/ (run1.mp3, run2.mp3, ending.mp3). Missing ones play as silence. */
const FOUND = import.meta.glob<string>("./assets/music/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

export const MUSIC_FILES: Readonly<Partial<Record<MusicKey, string>>> = Object.fromEntries(
  Object.entries(FOUND).map(([path, url]) => [`music_${path.replace(/^.*\/|\.mp3$/g, "")}`, url]),
);

type Music = ReturnType<Phaser.Scene["sound"]["add"]>;
let currentMusic: Music | null = null;
let currentKey: MusicKey | null = null;

/** Loops a track (crossfading from the current one). Silently skips a track that isn't loaded. */
export function playMusic(scene: Phaser.Scene, key: MusicKey, loop = true): void {
  if (currentKey === key && currentMusic?.isPlaying) return;
  fadeOutMusic(scene, 600);
  if (!scene.cache.audio.exists(key)) return;
  const music = scene.sound.add(key, { loop, volume: 0 });
  music.play();
  scene.tweens.add({ targets: music, volume: VOLUME.music, duration: 600 });
  currentMusic = music;
  currentKey = key;
}

export function fadeOutMusic(scene: Phaser.Scene, ms: number): void {
  const old = currentMusic;
  currentMusic = null;
  currentKey = null;
  if (!old) return;
  if (ms <= 0) {
    old.destroy();
    return;
  }
  scene.tweens.add({
    targets: old,
    volume: 0,
    duration: ms,
    onComplete: () => {
      old.destroy();
    },
  });
}

export function setMusicRate(rate: number): void {
  if (currentMusic && "setRate" in currentMusic)
    (currentMusic as Phaser.Sound.WebAudioSound).setRate(rate);
}
