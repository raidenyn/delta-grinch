import { BOSS, ITEMS, LOCK_COUNT, PLAYER } from "../config";
import type { ItemId } from "../types";

export interface BattleState {
  readonly run: 1 | 2;
  readonly playerHp: number;
  readonly bossHp: number;
  readonly hits: number;
  /** How many times he has "died" (fake deaths). */
  readonly deaths: number;
  readonly locksOpen: number;
  readonly itemsLeft: readonly ItemId[];
  /** MERCY turns since the last FIGHT hit. */
  readonly mercyStreak: number;
  /** A FIGHT hit landed since the last lock attempt. */
  readonly foughtBeforeLock: boolean;
  /** Wrong answers on the current (next unopened) lock. */
  readonly wrongOnLock: number;
}

export const ALL_ITEMS: readonly ItemId[] = ["noodles", "pizza", "waffle"];

export function createState(run: 1 | 2 = 1, deaths = 0): BattleState {
  return {
    run,
    playerHp: PLAYER.maxHp,
    bossHp: BOSS.maxHp,
    hits: 0,
    deaths,
    locksOpen: 0,
    itemsLeft: ALL_ITEMS,
    mercyStreak: 0,
    foughtBeforeLock: false,
    wrongOnLock: 0,
  };
}

export function fightDamage(crit: boolean): number {
  return crit ? BOSS.critDamage : BOSS.fightDamage;
}

export function applyFightHit(s: BattleState, crit: boolean): BattleState {
  const hits = s.hits + 1;
  const bossHp = hits >= BOSS.hitsToKill ? 0 : Math.max(0, s.bossHp - fightDamage(crit));
  return { ...s, hits, bossHp, mercyStreak: 0, foughtBeforeLock: true };
}

export function isBossDown(s: BattleState): boolean {
  return s.bossHp <= 0;
}

/** After a fake death: back to full HP and items in Run 2; opened locks are kept. */
export function resurrect(s: BattleState): BattleState {
  return { ...createState(2, s.deaths + 1), locksOpen: s.locksOpen };
}

export function damagePlayer(s: BattleState, amount: number): BattleState {
  return { ...s, playerHp: Math.max(0, s.playerHp - amount) };
}

export function isPlayerDown(s: BattleState): boolean {
  return s.playerHp <= 0;
}

/**
 * Soul break: a fresh start of the fight (Raiden, 2026-12-17): full HP, all items, boss
 * HP back to full, every lock shut again. Only the run and fake-death count are kept.
 */
export function revivePlayer(s: BattleState): BattleState {
  return createState(s.run, s.deaths);
}

export function useItem(s: BattleState, item: ItemId): BattleState {
  if (!s.itemsLeft.includes(item)) return s;
  return {
    ...s,
    playerHp: Math.min(PLAYER.maxHp, s.playerHp + ITEMS[item].heal),
    itemsLeft: s.itemsLeft.filter((i) => i !== item),
  };
}

export function registerMercy(s: BattleState): BattleState {
  return { ...s, mercyStreak: s.mercyStreak + 1 };
}

export function allLocksOpen(s: BattleState): boolean {
  return s.locksOpen >= LOCK_COUNT;
}

export function lockSolved(s: BattleState): BattleState {
  return { ...s, locksOpen: s.locksOpen + 1, wrongOnLock: 0, foughtBeforeLock: false };
}

export function lockFailed(s: BattleState, damage: number): BattleState {
  return {
    ...damagePlayer(s, damage),
    wrongOnLock: s.wrongOnLock + 1,
    foughtBeforeLock: false,
  };
}
