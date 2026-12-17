import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../src/config";
import {
  checkAnswer,
  loadSeen,
  markSeen,
  parseAnswer,
  pickQuestion,
  saveSeen,
  wrongDamage,
} from "../src/logic/questions";
import type { Question } from "../src/types";

describe("question bank", () => {
  it("has 15/15/20/15 questions with unique ids and positive whole answers", () => {
    const count = (t: number) => QUESTIONS.filter((q) => q.tier === t).length;
    expect([count(1), count(2), count(3), count(4)]).toEqual([15, 15, 20, 15]);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(65);
    for (const q of QUESTIONS) expect(Number.isInteger(q.answer) && q.answer > 0).toBe(true);
  });
});

describe("pickQuestion", () => {
  it("never repeats while fresh questions remain", () => {
    let seen: string[] = [];
    for (let i = 0; i < 15; i++) {
      const q = pickQuestion(QUESTIONS, 1, seen);
      expect(seen).not.toContain(q.id);
      expect(q.tier).toBe(1);
      seen = markSeen(seen, q.id);
    }
  });

  it("when all are seen, picks the least recently seen", () => {
    const pool: Question[] = [
      { id: "a", tier: 2, text: "", answer: 1 },
      { id: "b", tier: 2, text: "", answer: 1 },
    ];
    expect(pickQuestion(pool, 2, ["b", "a"]).id).toBe("b");
    expect(pickQuestion(pool, 2, markSeen(["b", "a"], "b")).id).toBe("a");
  });
});

describe("answers", () => {
  const q: Question = { id: "x", tier: 3, text: "", answer: 26 };
  it("accepts the number with spaces, rejects junk", () => {
    expect(checkAnswer(q, " 26 ")).toBe(true);
    expect(checkAnswer(q, "27")).toBe(false);
    expect(parseAnswer("")).toBeNull();
    expect(parseAnswer("2a")).toBeNull();
  });
  it("wrong-answer damage by tier", () => {
    expect([1, 2, 3, 4].map((t) => wrongDamage(t as 1 | 2 | 3 | 4))).toEqual([5, 5, 5, 5]);
  });
});

describe("seen store", () => {
  it("round-trips and survives bad data or a throwing store", () => {
    const data = new Map<string, string>();
    const store = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    };
    saveSeen(store, "k", ["T1-01"]);
    expect(loadSeen(store, "k")).toEqual(["T1-01"]);
    data.set("k", "{oops");
    expect(loadSeen(store, "k")).toEqual([]);
    const broken = {
      getItem: () => {
        throw new Error("x");
      },
      setItem: () => {
        throw new Error("x");
      },
    };
    expect(loadSeen(broken, "k")).toEqual([]);
    expect(() => {
      saveSeen(broken, "k", []);
    }).not.toThrow();
  });
});
