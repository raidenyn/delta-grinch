import { describe, expect, it } from "vitest";
import { parseDebug } from "../src/debug";

describe("parseDebug", () => {
  it("reads query params", () => {
    expect(parseDebug("?scene=battle&run=2&locks=4&god=1&tier=4", "", true)).toEqual({
      scene: "battle",
      run: 2,
      locks: 4,
      god: true,
      tier: 4,
      ex: false,
    });
  });
  it("reads the hash form", () => {
    expect(parseDebug("", "#ending", true).scene).toBe("ending");
    expect(parseDebug("", "#battle-ex", true).ex).toBe(true);
    expect(parseDebug("", "#battle-run2-locks5-god", true)).toMatchObject({
      scene: "battle",
      run: 2,
      locks: 5,
      god: true,
    });
  });
  it("ignores bad values and does nothing when not allowed", () => {
    expect(parseDebug("?scene=nope&run=7&locks=9", "", true)).toMatchObject({
      scene: null,
      run: null,
      locks: null,
    });
    expect(parseDebug("?scene=battle", "", false).scene).toBeNull();
  });
});
