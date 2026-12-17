import { WRONG_DAMAGE } from "../config";
import type { Question, QuizTier } from "../types";

/**
 * Picks a question of `tier`. Never-seen questions first (random); if every one was
 * seen, the least recently seen. `seen` is ordered oldest → newest.
 */
export function pickQuestion(
  pool: readonly Question[],
  tier: QuizTier,
  seen: readonly string[],
  rng: () => number = Math.random,
): Question {
  const ofTier = pool.filter((q) => q.tier === tier);
  if (ofTier.length === 0) throw new Error(`No questions for tier ${String(tier)}`);
  const fresh = ofTier.filter((q) => !seen.includes(q.id));
  if (fresh.length > 0) return fresh[Math.floor(rng() * fresh.length)] ?? (fresh[0] as Question);
  return leastRecentlySeen(ofTier, seen);
}

function leastRecentlySeen(ofTier: readonly Question[], seen: readonly string[]): Question {
  const sorted = [...ofTier].sort((a, b) => seen.indexOf(a.id) - seen.indexOf(b.id));
  return sorted[0] as Question;
}

/** Moves `id` to the newest end of the seen list. */
export function markSeen(seen: readonly string[], id: string): string[] {
  return [...seen.filter((s) => s !== id), id];
}

/** Whole number typed by the player, or null if it isn't one. */
export function parseAnswer(input: string): number | null {
  const t = input.trim();
  return /^-?\d{1,7}$/.test(t) ? Number(t) : null;
}

export function checkAnswer(q: Question, input: string): boolean {
  return parseAnswer(input) === q.answer;
}

export function wrongDamage(tier: QuizTier): number {
  return WRONG_DAMAGE[tier];
}

/** Minimal Storage shape so tests can pass a fake. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadSeen(store: KeyValueStore | undefined, key: string): string[] {
  try {
    const raw = store?.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function saveSeen(
  store: KeyValueStore | undefined,
  key: string,
  seen: readonly string[],
): void {
  try {
    store?.setItem(key, JSON.stringify(seen));
  } catch {
    // Storage can be blocked (private mode, sandboxed frame): the game works without it.
  }
}
