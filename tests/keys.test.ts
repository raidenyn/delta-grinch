import { describe, expect, it } from "vitest";
import { toKey } from "../src/ui/keys";

describe("toKey (physical keys, any layout)", () => {
  it("maps Z/X/P by code even when the layout types Cyrillic letters", () => {
    expect(toKey({ code: "KeyZ", key: "я" })).toBe("confirm");
    expect(toKey({ code: "KeyX", key: "ч" })).toBe("back");
    expect(toKey({ code: "KeyP", key: "з" })).toBe("pause");
  });
  it("reads digits from the top row and the numpad", () => {
    expect(toKey({ code: "Digit7", key: "7" })).toBe("digit7");
    expect(toKey({ code: "Numpad3", key: "3" })).toBe("digit3");
  });
  it("ignores other keys", () => {
    expect(toKey({ code: "KeyQ", key: "q" })).toBe("other");
  });
});
