import { describe, expect, it } from "vitest";
import { changedFields } from "../../src/utils/form";

describe("changedFields", () => {
  const data = { ime: "Ana", telefon: "", komentar: "old" };

  it("keeps only the changed fields, also a cleared one", () => {
    expect(changedFields(data, { telefon: true, komentar: false })).toEqual({
      telefon: "",
    });
  });

  it("is empty when nothing changed", () => {
    expect(changedFields(data, {})).toEqual({});
  });
});
