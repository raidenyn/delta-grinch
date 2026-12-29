import { BOSS, EX_PLUS, ITEMS, LOCK_COUNT, PLAYER } from "../config";
import type { ItemId } from "../types";

/** "explus" is the harder replay mode unlocked after the first full clear. */
export type Mode = "normal" | "explus";

export interface BattleState {
  readonly mode: Mode;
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
  /** Wrong answers over the whole game (report card). */
  readonly wrongTotal: number;
  /** Times her HP hit 0 (report card). */
  readonly soulBreaks: number;
}

/** What survives a fake death or a soul break. */
export type Carry = Pick<BattleState, "mode" | "wrongTotal" | "soulBreaks">;

const NO_CARRY: Carry = { mode: "normal", wrongTotal: 0, soulBreaks: 0 };

function carry(s: BattleState): Carry {
  return { mode: s.mode, wrongTotal: s.wrongTotal, soulBreaks: s.soulBreaks };
}

export function bossMaxHp(mode: Mode): number {
  return mode === "explus" ? EX_PLUS.bossMaxHp : BOSS.maxHp;
}

export function hitsToKill(mode: Mode): number {
  return mode === "explus" ? EX_PLUS.hitsToKill : BOSS.hitsToKill;
}

export const ALL_ITEMS: readonly ItemId[] = ["noodles", "pizza", "waffle"];

export function createState(run: 1 | 2 = 1, deaths = 0, c: Carry = NO_CARRY): BattleState {
  return {
    ...c,
    run,
    playerHp: PLAYER.maxHp,
    bossHp: bossMaxHp(c.mode),
    hits: 0,
    deaths,
    locksOpen: 0,
    itemsLeft: ALL_ITEMS,
    mercyStreak: 0,
    foughtBeforeLock: false,
    wrongOnLock: 0,
  };
}

/** Fresh EX+ run (after the first clear): skips the intro, harder locks, tougher boss. */
export function exPlusState(): BattleState {
  return createState(1, 0, { mode: "explus", wrongTotal: 0, soulBreaks: 0 });
}

export function fightDamage(crit: boolean): number {
  return crit ? BOSS.critDamage : BOSS.fightDamage;
}

export function applyFightHit(s: BattleState, crit: boolean): BattleState {
  const hits = s.hits + 1;
  const bossHp = hits >= hitsToKill(s.mode) ? 0 : Math.max(0, s.bossHp - fightDamage(crit));
  return { ...s, hits, bossHp, mercyStreak: 0, foughtBeforeLock: true };
}

export function isBossDown(s: BattleState): boolean {
  return s.bossHp <= 0;
}

/** After a fake death: back to full HP and items in Run 2; opened locks are kept. */
export function resurrect(s: BattleState): BattleState {
  return { ...createState(2, s.deaths + 1, carry(s)), locksOpen: s.locksOpen };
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
  return createState(s.run, s.deaths, { ...carry(s), soulBreaks: s.soulBreaks + 1 });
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
    wrongTotal: s.wrongTotal + 1,
    foughtBeforeLock: false,
  };
}
