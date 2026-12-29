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

/**
 * Keyed by KeyboardEvent.code (physical key), so Z/X/P and digits also work with a
 * non-Latin layout (e.g. Russian), where e.key would be "я", "ч", "з".
 */
const MAP: Readonly<Record<string, Key>> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  KeyZ: "confirm",
  Enter: "confirm",
  NumpadEnter: "confirm",
  KeyX: "back",
  ShiftLeft: "back",
  ShiftRight: "back",
  Escape: "back",
  Backspace: "backspace",
  KeyP: "pause",
};

/** Digit0..Digit9 and Numpad0..Numpad9 → "0".."9". */
function digitCode(code: string): string | null {
  const m = /^(?:Digit|Numpad)(\d)$/.exec(code);
  return m?.[1] ?? null;
}

export function toKey(e: Pick<KeyboardEvent, "code" | "key">): Key {
  const d = digitCode(e.code) ?? (/^\d$/.test(e.key) ? e.key : null);
  if (d !== null) return `digit${d}` as Key;
  return MAP[e.code] ?? "other";
}

/** True for the physical Esc key (Esc pauses when no menu uses it as "back"). */
export function isEscape(e: Pick<KeyboardEvent, "code">): boolean {
  return e.code === "Escape";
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
