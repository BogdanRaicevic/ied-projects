import { ClerkOfflineError } from "@clerk/react/errors";
import { MutationObserver } from "@tanstack/react-query";
import { AxiosError, type AxiosResponse } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { queryClient } from "../src/queryClient";
import { useMessageStore } from "../src/store/message.store";

const run = (mutationFn: () => Promise<unknown>, successMessage?: string) =>
  new MutationObserver(queryClient, {
    mutationFn,
    meta: successMessage ? { successMessage } : undefined,
  })
    .mutate()
    .catch(() => {});

const failWith = (status: number, data: unknown) => () =>
  Promise.reject(
    new AxiosError("Request failed", undefined, undefined, undefined, {
      status,
      data,
    } as AxiosResponse),
  );

const lastMessage = () => useMessageStore.getState().messages.at(-1);

const OFFLINE =
  "Server nije dostupan. Proverite internet vezu i pokušajte ponovo.";
const GENERIC = "Došlo je do greške. Pokušajte ponovo.";

describe("message after a mutation", () => {
  beforeEach(() => useMessageStore.setState({ messages: [] }));
  afterEach(() => vi.restoreAllMocks());

  it("shows the default or the mutation's own success text", async () => {
    await run(async () => "ok");
    expect(lastMessage()).toMatchObject({
      severity: "success",
      text: "Uspešno sačuvano.",
    });

    await run(async () => "ok", "Uspešno obrisano.");
    expect(lastMessage()?.text).toBe("Uspešno obrisano.");
  });

  it.each([
    [
      "the BE message below 500",
      failWith(409, { message: "Već postoji" }),
      "Već postoji",
    ],
    [
      "a general text for a 500",
      failWith(500, { message: "Internal server error" }),
      GENERIC,
    ],
    [
      "a general text for an HTML error page",
      failWith(413, "<html></html>"),
      GENERIC,
    ],
    [
      "that the server can't be reached",
      () => Promise.reject(new AxiosError("Network Error")),
      OFFLINE,
    ],
    [
      "the same when Clerk gives no token offline",
      () => Promise.reject(new ClerkOfflineError("offline")),
      OFFLINE,
    ],
  ])("shows %s", async (_name, mutationFn, text) => {
    await run(mutationFn);
    expect(lastMessage()).toMatchObject({
      severity: "error",
      text,
    });
  });

  it("logs a bug in our own code and shows a general text", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const bug = new TypeError("x is undefined");
    await run(() => Promise.reject(bug));
    expect(log).toHaveBeenCalledWith(bug);
    expect(lastMessage()?.text).toBe(GENERIC);
  });

  it("keeps an error on screen when the next action succeeds", async () => {
    await run(failWith(409, { message: "Već postoji" }));
    await run(async () => "ok");
    expect(useMessageStore.getState().messages.map(({ text }) => text)).toEqual(
      ["Već postoji", "Uspešno sačuvano."],
    );
  });
});

describe("message after a failed load", () => {
  beforeEach(() => {
    queryClient.clear();
    useMessageStore.setState({ messages: [] });
  });

  const load = (name: string, queryFn: () => Promise<unknown>) =>
    queryClient.fetchQuery({ queryKey: [name], queryFn }).catch(() => {});

  it("shows one message when several lists fail together", async () => {
    await Promise.all(
      ["mesta", "firme"].map((n) => load(n, failWith(500, {}))),
    );
    expect(useMessageStore.getState().messages).toMatchObject([
      { severity: "error", text: "Učitavanje podataka nije uspelo." },
    ]);
  });

  it("leaves a missing record to its page", async () => {
    await load("firma", failWith(404, { message: "Firma nije pronađena." }));
    expect(useMessageStore.getState().messages).toEqual([]);
  });
});
