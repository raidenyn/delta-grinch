import { describe, expect, it } from "vitest";
import { createState } from "../src/logic/state";
import { planLock, tierFor, turnWaveTier } from "../src/logic/tiers";

const fought = { foughtBeforeLock: true, wrongOnLock: 0 };
const calm = { foughtBeforeLock: false, wrongOnLock: 0 };

describe("tierFor (design doc §7 table)", () => {
  it.each([
    [0, 1, 1],
    [1, 1, 1],
    [2, 2, 3],
    [3, 2, 3],
    [4, 3, 4],
    [5, 3, 4],
  ])("lock Q%i: fought → %i, didn't fight → %i", (lock, f, n) => {
    expect(tierFor(lock, fought)).toBe(f);
    expect(tierFor(lock, calm)).toBe(n);
  });

  it("drops one tier after 2 misses on the lock, never below 1", () => {
    expect(tierFor(5, { foughtBeforeLock: false, wrongOnLock: 1 })).toBe(4);
    expect(tierFor(5, { foughtBeforeLock: false, wrongOnLock: 2 })).toBe(3);
    expect(tierFor(5, { foughtBeforeLock: false, wrongOnLock: 4 })).toBe(2);
    expect(tierFor(0, { foughtBeforeLock: false, wrongOnLock: 2 })).toBe(1);
  });
});

describe("planLock", () => {
  it("taunt 1 before Q3 and taunt 2 before Q5 when she didn't fight", () => {
    expect(planLock({ ...createState(2), locksOpen: 2 }).taunt).toBe(1);
    expect(planLock({ ...createState(2), locksOpen: 4 }).taunt).toBe(2);
    expect(planLock({ ...createState(2), locksOpen: 3 }).taunt).toBeNull();
  });

  it("no taunt after fighting; cooldown line instead", () => {
    const p = planLock({ ...createState(2), locksOpen: 2, foughtBeforeLock: true });
    expect(p.taunt).toBeNull();
    expect(p.cooldown).toBe(true);
    expect(p.tier).toBe(2);
  });

  it("no repeated taunt on a retry", () => {
    expect(planLock({ ...createState(2), locksOpen: 2, wrongOnLock: 1 }).taunt).toBeNull();
  });

  it("glitch at tier 4, finale on the last EX lock", () => {
    const q5 = planLock({ ...createState(2), locksOpen: 4 });
    expect(q5.glitch).toBe(true);
    expect(q5.finale).toBe(false);
    expect(planLock({ ...createState(2), locksOpen: 5 }).finale).toBe(true);
  });
});

describe("turnWaveTier (FIGHT path gets harder)", () => {
  it.each([
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 2],
    [4, 3],
    [9, 3],
  ])("Run 1 after %i hits → tier %i", (hits, tier) => {
    expect(turnWaveTier({ run: 1, hits })).toBe(tier);
  });
  it("Run 2 never drops below tier 1 and never reaches EX tier 4", () => {
    expect(turnWaveTier({ run: 2, hits: 0 })).toBe(1);
    expect(turnWaveTier({ run: 2, hits: 4 })).toBe(3);
  });
});

describe("EX+ tiers", () => {
  it("reaches T4 from lock 3 when she doesn't fight", () => {
    const ex = { mode: "explus" as const, foughtBeforeLock: false, wrongOnLock: 0 };
    expect(tierFor(0, ex)).toBe(2);
    expect(tierFor(2, ex)).toBe(4);
    expect(tierFor(2, calm)).toBe(3);
  });
});
