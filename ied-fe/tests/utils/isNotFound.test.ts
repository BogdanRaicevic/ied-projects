import { AxiosError, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { isNotFound } from "../../src/utils/isNotFound";

const ID = "64b000000000000000000001";
const failWith = (status: number) =>
  new AxiosError("Request failed", undefined, undefined, undefined, {
    status,
  } as AxiosResponse);

describe("isNotFound", () => {
  it.each([
    ["a deleted record", ID, failWith(404), true],
    ["an id that isn't one", "undefined", null, true],
    ["a record that is still loading or loaded", ID, null, false],
    ["a server error", ID, failWith(500), false],
    ["no connection", ID, new AxiosError("Network Error"), false],
  ])("%s", (_name, id, error, expected) => {
    expect(isNotFound(id, error)).toBe(expected);
  });
});
