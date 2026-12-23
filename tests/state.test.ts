import { describe, expect, it } from "vitest";
import { BOSS, EX_PLUS, PLAYER } from "../src/config";
import {
  applyFightHit,
  createState,
  damagePlayer,
  isBossDown,
  lockFailed,
  lockSolved,
  resurrect,
  revivePlayer,
  useItem,
} from "../src/logic/state";

describe("boss damage", () => {
  it("survives 4 CRITs at 30 HP and goes down on the 5th hit", () => {
    let s = createState(2);
    for (let i = 0; i < 4; i++) s = applyFightHit(s, true);
    expect(s.bossHp).toBe(30);
    expect(isBossDown(s)).toBe(false);
    s = applyFightHit(s, false);
    expect(isBossDown(s)).toBe(true);
  });

  it("5 normal hits = 250 HP knockout in run 1", () => {
    let s = createState(1);
    for (let i = 0; i < 5; i++) s = applyFightHit(s, false);
    expect(s.bossHp).toBe(0);
    expect(s.hits).toBe(BOSS.hitsToKill);
  });

  it("a hit resets the mercy streak and marks fought-before-lock", () => {
    const s = applyFightHit({ ...createState(2), mercyStreak: 3 }, false);
    expect(s.mercyStreak).toBe(0);
    expect(s.foughtBeforeLock).toBe(true);
  });
});

describe("resurrect", () => {
  it("restarts in run 2 with full HP and items, keeps opened locks, one more death", () => {
    let s = applyFightHit(createState(1), true);
    s = { ...useItem(damagePlayer(s, 15), "pizza"), locksOpen: 3 };
    const r = resurrect(s);
    expect(r).toEqual({ ...createState(2), deaths: 1, locksOpen: 3 });
  });
});

describe("player HP", () => {
  it("never drops below 0; reviving restarts the fight with all locks shut", () => {
    const s = damagePlayer({ ...createState(2), locksOpen: 4, wrongOnLock: 1, deaths: 1 }, 99);
    expect(s.playerHp).toBe(0);
    expect(revivePlayer(s)).toEqual({ ...createState(2), deaths: 1, soulBreaks: 1 });
  });

  it("items heal up to max and are used once", () => {
    let s = damagePlayer(createState(), 5);
    s = useItem(s, "pizza");
    expect(s.playerHp).toBe(PLAYER.maxHp);
    expect(s.itemsLeft).toEqual(["noodles", "waffle"]);
    expect(useItem(s, "pizza")).toBe(s);
  });
});

describe("locks", () => {
  it("solving opens the lock and clears misses", () => {
    const s = lockSolved({ ...createState(2), wrongOnLock: 2, foughtBeforeLock: true });
    expect(s.locksOpen).toBe(1);
    expect(s.wrongOnLock).toBe(0);
    expect(s.foughtBeforeLock).toBe(false);
  });

  it("failing costs HP and counts a miss, lock stays shut", () => {
    const s = lockFailed(createState(2), 4);
    expect(s.playerHp).toBe(PLAYER.maxHp - 4);
    expect(s.wrongOnLock).toBe(1);
    expect(s.locksOpen).toBe(0);
  });
});

describe("report stats and EX+", () => {
  it("wrong answers and soul breaks survive fake deaths and restarts", () => {
    let s = lockFailed(lockFailed(createState(1), 5), 5);
    s = revivePlayer(damagePlayer(s, 99));
    s = resurrect(s);
    expect(s.wrongTotal).toBe(2);
    expect(s.soulBreaks).toBe(1);
    expect(s.deaths).toBe(1);
  });

  it("EX+ boss has more HP and takes one more hit, and EX+ is kept after resurrect", () => {
    let s = createState(1, 0, { mode: "explus", wrongTotal: 0, soulBreaks: 0 });
    expect(s.bossHp).toBe(EX_PLUS.bossMaxHp);
    for (let i = 0; i < BOSS.hitsToKill; i++) s = applyFightHit(s, false);
    expect(s.bossHp).toBeGreaterThan(0);
    s = applyFightHit(s, false);
    expect(s.bossHp).toBe(0);
    expect(resurrect(s).mode).toBe("explus");
  });
});
