import { DEBUG_ALLOWED } from "./config";
import type { WaveTier } from "./types";

export type SceneKey = "title" | "intro" | "battle" | "fakedeath" | "ending";

export interface DebugOptions {
  readonly scene: SceneKey | null;
  readonly run: 1 | 2 | null;
  readonly locks: number | null;
  readonly god: boolean;
  readonly tier: WaveTier | null;
  /** Start in EX+ mode. */
  readonly ex: boolean;
}

const SCENES: readonly SceneKey[] = ["title", "intro", "battle", "fakedeath", "ending"];
const NONE: DebugOptions = {
  scene: null,
  run: null,
  locks: null,
  god: false,
  tier: null,
  ex: false,
};

/**
 * Reads `?scene=battle&run=2&locks=4&god=1&tier=4`, or the same as a hash for links that
 * can't carry a query: `#battle-run2-locks4-god-tier4` (add `-ex` for EX+).
 */
export function parseDebug(search: string, hash: string, allowed = DEBUG_ALLOWED): DebugOptions {
  if (!allowed) return NONE;
  const p = new URLSearchParams(search);
  for (const token of hash.replace(/^#/, "").split("-")) addHashToken(p, token);
  return {
    scene: pickScene(p.get("scene")),
    run: pickInt(p.get("run"), 1, 2) as 1 | 2 | null,
    locks: pickInt(p.get("locks"), 0, 6),
    god: p.get("god") === "1",
    tier: pickInt(p.get("tier"), 0, 4) as WaveTier | null,
    ex: p.get("ex") === "1",
  };
}

function addHashToken(p: URLSearchParams, token: string): void {
  const m = /^([a-z]+)(\d*)$/.exec(token);
  if (!m) return;
  const [, word = "", num = ""] = m;
  if (SCENES.includes(word as SceneKey)) p.set("scene", word);
  else if (word === "god" || word === "ex") p.set(word, "1");
  else if (num) p.set(word, num);
}

function pickScene(v: string | null): SceneKey | null {
  return SCENES.find((s) => s === v) ?? null;
}

function pickInt(v: string | null, min: number, max: number): number | null {
  if (v === null || !/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n >= min && n <= max ? n : null;
}

let current: DebugOptions | null = null;

/** Debug options for this page load. */
export function debug(): DebugOptions {
  current ??= parseDebug(window.location.search, window.location.hash);
  return current;
}
