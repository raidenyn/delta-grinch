import type { BattleState } from "./state";
import type { ItemId } from "../types";

/** Minimal storage interface (window.localStorage in the game, a fake in tests). */
export interface KeyValue {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const ITEM_IDS: readonly ItemId[] = ["noodles", "pizza", "waffle"];
const NUM_FIELDS = [
  "playerHp",
  "bossHp",
  "hits",
  "deaths",
  "locksOpen",
  "mercyStreak",
  "wrongOnLock",
  "wrongTotal",
  "soulBreaks",
] as const;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

function validNumbers(o: Record<string, unknown>): boolean {
  return NUM_FIELDS.every((k) => {
    const v = o[k];
    return typeof v === "number" && Number.isInteger(v) && v >= 0;
  });
}

function validShape(o: Record<string, unknown>): boolean {
  const items = o.itemsLeft;
  return (
    (o.mode === "normal" || o.mode === "explus") &&
    (o.run === 1 || o.run === 2) &&
    typeof o.foughtBeforeLock === "boolean" &&
    Array.isArray(items) &&
    items.every((i) => ITEM_IDS.includes(i as ItemId))
  );
}

/** Parses a saved battle; anything unexpected (old version, hand-edited) gives null. */
export function parseSave(json: string | null): BattleState | null {
  if (!json) return null;
  try {
    const o: unknown = JSON.parse(json);
    if (!isRecord(o) || !validNumbers(o) || !validShape(o)) return null;
    return o as unknown as BattleState;
  } catch {
    return null;
  }
}

export function loadSave(store: KeyValue | undefined, key: string): BattleState | null {
  try {
    return parseSave(store?.getItem(key) ?? null);
  } catch {
    return null;
  }
}

export function writeSave(store: KeyValue | undefined, key: string, s: BattleState | null): void {
  try {
    if (s) store?.setItem(key, JSON.stringify(s));
    else store?.removeItem(key);
  } catch {
    // Private mode or storage full: the game still works, just without Continue.
  }
}

export function loadFlag(store: KeyValue | undefined, key: string): boolean {
  try {
    return store?.getItem(key) === "1";
  } catch {
    return false;
  }
}

export function writeFlag(store: KeyValue | undefined, key: string): void {
  try {
    store?.setItem(key, "1");
  } catch {
    // ignore, see writeSave
  }
}

/** window.localStorage, or undefined where it is blocked (private mode, sandboxed frame, tests). */
export function browserStorage(): KeyValue | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}
