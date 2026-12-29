import {
  EX_PLUS,
  FIGHT_WAVE_TIERS,
  LOCK_COUNT,
  MISSES_PER_TIER_DROP,
  RUN2_MIN_WAVE_TIER,
  TAUNT_AT,
  TIER_TABLE,
} from "../config";
import type { QuizTier, WaveTier } from "../types";
import type { BattleState } from "./state";

export interface LockPlan {
  readonly lockIndex: number;
  readonly tier: QuizTier;
  /** Taunt before the lock (she didn't fight, first try on this lock). */
  readonly taunt: 1 | 2 | null;
  /** "OW! You dented my cardboard" line: she fought right before. */
  readonly cooldown: boolean;
  /** Tier 4 lock: glitchy shrinking box. */
  readonly glitch: boolean;
  /** Last lock at EX tier: finale wave. */
  readonly finale: boolean;
}

function clampTier(n: number): QuizTier {
  return Math.min(4, Math.max(1, n)) as QuizTier;
}

/** Tier for lock `lockIndex` (0-based) given what happened before it. */
export function tierFor(
  lockIndex: number,
  s: Pick<BattleState, "foughtBeforeLock" | "wrongOnLock"> & Partial<Pick<BattleState, "mode">>,
): QuizTier {
  const table = s.mode === "explus" ? EX_PLUS.tierTable : TIER_TABLE;
  const row = table[Math.min(lockIndex, LOCK_COUNT - 1)] ?? [1, 1];
  const base = s.foughtBeforeLock ? row[0] : row[1];
  return clampTier(base - Math.floor(s.wrongOnLock / MISSES_PER_TIER_DROP));
}

export function planLock(s: BattleState): LockPlan {
  const lockIndex = s.locksOpen;
  const tier = tierFor(lockIndex, s);
  const firstTry = s.wrongOnLock === 0;
  const taunt = !s.foughtBeforeLock && firstTry ? (TAUNT_AT[lockIndex] ?? null) : null;
  return {
    lockIndex,
    tier,
    taunt,
    cooldown: s.foughtBeforeLock,
    glitch: tier === 4,
    finale: tier === 4 && lockIndex === LOCK_COUNT - 1,
  };
}

/** Attack tier for an ordinary (non-lock) turn: rises with the FIGHT hits landed. */
export function turnWaveTier(s: Pick<BattleState, "run" | "hits">): WaveTier {
  const last = FIGHT_WAVE_TIERS.length - 1;
  const byHits = FIGHT_WAVE_TIERS[Math.min(Math.max(s.hits, 0), last)] ?? 0;
  const floor = s.run === 2 ? RUN2_MIN_WAVE_TIER : 0;
  return Math.max(byHits, floor) as WaveTier;
}
