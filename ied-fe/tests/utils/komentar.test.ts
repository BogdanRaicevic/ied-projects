import { describe, expect, it } from "vitest";
import { keepAddedLines } from "../../src/utils/komentar";

describe("keepAddedLines", () => {
  it("puts lines the server added under the typed text", () => {
    expect(keepAddedLines("old, typed", "old", "old\nPRIJAVA")).toBe(
      "old, typed\nPRIJAVA",
    );
    expect(keepAddedLines("typed", "", "\nPRIJAVA")).toBe("typed\nPRIJAVA");
  });

  it("keeps the typed text when nothing was added", () => {
    expect(keepAddedLines("typed", "old", "old")).toBe("typed");
    expect(keepAddedLines("typed", "old", "rewritten")).toBe("typed");
  });
});
