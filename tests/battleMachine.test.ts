import { describe, expect, it } from "vitest";
import { mercyEvent, nextState } from "../src/logic/battleMachine";

describe("battle machine", () => {
  it("FIGHT → bar → react → wave → menu", () => {
    expect(nextState("MENU", "PICK_FIGHT")).toBe("FIGHT_BAR");
    expect(nextState("FIGHT_BAR", "DONE")).toBe("BOSS_REACT");
    expect(nextState("BOSS_REACT", "DONE")).toBe("WAVE");
    expect(nextState("WAVE", "DONE")).toBe("MENU");
  });

  it("a killing blow goes to BOSS_DOWN", () => {
    expect(nextState("FIGHT_BAR", "BOSS_DEAD")).toBe("BOSS_DOWN");
  });

  it("run 2 MERCY: line → wave → lock → result → menu", () => {
    expect(nextState("MENU", mercyEvent(2, false))).toBe("LOCK_INTRO_LINE");
    expect(nextState("LOCK_INTRO_LINE", "DONE")).toBe("LOCK_WAVE");
    expect(nextState("LOCK_WAVE", "DONE")).toBe("MATH_LOCK");
    expect(nextState("MATH_LOCK", "DONE")).toBe("LOCK_RESULT");
    expect(nextState("LOCK_RESULT", "DONE")).toBe("MENU");
  });

  it("MERCY fails in run 1 and spares once all locks are open", () => {
    expect(nextState("MENU", mercyEvent(1, false))).toBe("MERCY_FAIL_TEXT");
    expect(nextState("MENU", mercyEvent(2, true))).toBe("SPARE");
  });

  it("menus can go back; player death breaks the soul", () => {
    expect(nextState("ACT_MENU", "BACK")).toBe("MENU");
    expect(nextState("ITEM_MENU", "BACK")).toBe("MENU");
    expect(nextState("WAVE", "PLAYER_DEAD")).toBe("SOUL_BREAK");
    expect(nextState("SOUL_BREAK", "DONE")).toBe("MENU");
  });

  it("ignores events that don't apply", () => {
    expect(nextState("MENU", "DONE")).toBeNull();
  });
});
