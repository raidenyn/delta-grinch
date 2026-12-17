import { describe, expect, it } from "vitest";
import { Deck } from "../src/logic/deck";

describe("Deck (shuffle bag)", () => {
  it("uses every entry once before repeating", () => {
    const d = new Deck();
    for (let round = 0; round < 20; round++) {
      const seen = new Set(Array.from({ length: 5 }, () => d.nextIndex("k", 5)));
      expect(seen.size).toBe(5);
    }
  });
  it("never repeats the same entry twice in a row", () => {
    const d = new Deck();
    let prev = -1;
    for (let n = 0; n < 500; n++) {
      const i = d.nextIndex("k", 3);
      expect(i).not.toBe(prev);
      prev = i;
    }
  });
  it("keeps pools apart by key and handles 1-entry pools", () => {
    const d = new Deck();
    expect(d.nextIndex("one", 1)).toBe(0);
    expect(d.pick("a", ["x"])).toBe("x");
    const pool = ["p", "q"];
    expect(pool).toContain(d.pick("b", pool));
  });
});
