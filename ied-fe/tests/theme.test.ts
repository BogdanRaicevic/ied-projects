import { describe, expect, it } from "vitest";
import { theme } from "../src/theme";

const options = ["Đurđevo", "Čačak", "Niš", "Beograd"];

describe("Autocomplete filter", () => {
  it.each([
    ["durdevo", "Đurđevo"],
    ["cacak", "Čačak"],
    ["ćaćak", "Čačak"],
    ["NIS", "Niš"],
  ])("%s finds %s", (inputValue, expected) => {
    const filterOptions =
      theme.components?.MuiAutocomplete?.defaultProps?.filterOptions;
    expect(
      filterOptions?.(options, { inputValue, getOptionLabel: String }),
    ).toEqual([expected]);
  });
});
