import { describe, expect, it } from "vitest";
import { LOCK_COUNT } from "../src/config";
import { reportCard } from "../src/logic/report";
import {
  loadFlag,
  loadSave,
  parseSave,
  writeFlag,
  writeSave,
  type KeyValue,
} from "../src/logic/save";
import { createState } from "../src/logic/state";

function memory(): KeyValue {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
}

describe("save / continue", () => {
  it("round-trips a battle state and clears it", () => {
    const store = memory();
    const s = { ...createState(2, 1), locksOpen: 3, wrongTotal: 2 };
    writeSave(store, "k", s);
    expect(loadSave(store, "k")).toEqual(s);
    writeSave(store, "k", null);
    expect(loadSave(store, "k")).toBeNull();
  });

  it("rejects broken or old saves", () => {
    expect(parseSave("{oops")).toBeNull();
    expect(parseSave(JSON.stringify({ run: 3 }))).toBeNull();
    const old: Record<string, unknown> = { ...createState() };
    delete old.mode;
    expect(parseSave(JSON.stringify(old))).toBeNull();
    expect(parseSave(JSON.stringify({ ...createState(), itemsLeft: ["cake"] }))).toBeNull();
  });

  it("works without storage", () => {
    expect(loadSave(undefined, "k")).toBeNull();
    expect(loadFlag(undefined, "f")).toBe(false);
    const store = memory();
    writeFlag(store, "f");
    expect(loadFlag(store, "f")).toBe(true);
  });
});

describe("report card", () => {
  it("gives the special line only for 6/6 with no wrong answers", () => {
    const perfect = reportCard({ locksOpen: LOCK_COUNT, wrongTotal: 0, soulBreaks: 1, deaths: 1 });
    expect(perfect.perfect).toBe(true);
    expect(perfect.rows[0]).toEqual(["Locks opened", "6/6"]);
    expect(
      reportCard({ locksOpen: LOCK_COUNT, wrongTotal: 1, soulBreaks: 0, deaths: 0 }).perfect,
    ).toBe(false);
    expect(
      reportCard({ locksOpen: LOCK_COUNT, wrongTotal: 5, soulBreaks: 2, deaths: 0 }).verdict,
    ).toContain("chaos");
  });
});
