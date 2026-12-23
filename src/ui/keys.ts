import type Phaser from "phaser";

/** Normalised key names used by every handler. */
export type Key =
  | "left"
  | "right"
  | "up"
  | "down"
  | "confirm"
  | "back"
  | "backspace"
  | "pause"
  | `digit${number}`
  | "other";

const MAP: Readonly<Record<string, Key>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  z: "confirm",
  Z: "confirm",
  Enter: "confirm",
  x: "back",
  X: "back",
  Shift: "back",
  Escape: "back",
  Backspace: "backspace",
  p: "pause",
  P: "pause",
};

export function toKey(e: KeyboardEvent): Key {
  if (/^\d$/.test(e.key)) return `digit${e.key}` as Key;
  return MAP[e.key] ?? "other";
}

export function digitOf(k: Key): string | null {
  return k.startsWith("digit") ? k.slice(5) : null;
}

/** One DOM keydown listener for the scene's lifetime (ignores auto-repeat). */
export function onKeys(scene: Phaser.Scene, handler: (k: Key, e: KeyboardEvent) => void): void {
  const listener = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    const k = toKey(e);
    if (k !== "other") e.preventDefault();
    handler(k, e);
  };
  window.addEventListener("keydown", listener);
  scene.events.once("shutdown", () => {
    window.removeEventListener("keydown", listener);
  });
}
