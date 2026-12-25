import { MAILING_STATUS } from "ied-shared";
import { beforeEach, expect, it, vi } from "vitest";
import { usePretragaStore } from "../src/store/pretragaParameters.store";

const storage = vi.hoisted(() => {
  const items = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
    },
  });
  return items;
});

const store = () => usePretragaStore.getState();

beforeEach(() => store().replaceFilters({}));

it("changing one filter keeps the others and goes back to the first page", () => {
  store().setFilter({ imeFirme: "Alfa" });
  store().setPaginationParameters({ pageIndex: 3, pageSize: 50 });
  store().setFilter({ komentar: "račun" });

  expect(store().filters).toMatchObject({
    imeFirme: "Alfa",
    komentar: "račun",
  });
  expect(store().pagination.pageIndex).toBe(0);
});

it("a saved pretraga without a filter clears its previous value", () => {
  store().setFilter({ imePrezime: "Ana" });
  store().replaceFilters({ imeFirme: "Beta" });

  expect(store().filters).toMatchObject({
    imeFirme: "Beta",
    imePrezime: "",
    firmaMailingStatus: [MAILING_STATUS.SUBSCRIBED],
  });
});

const reloadWith = async (saved: string) => {
  store().replaceFilters({});
  storage.set("pretraga", saved);
  await usePretragaStore.persist.rehydrate();
};

it("a reload brings back the filters and the page", async () => {
  store().setFilter({ imeFirme: "Alfa" });
  store().setPaginationParameters({ pageIndex: 3, pageSize: 50 });

  await reloadWith(storage.get("pretraga") ?? "");

  expect(store().filters.imeFirme).toBe("Alfa");
  expect(store().pagination.pageIndex).toBe(3);
});

it("starts over when an older app version saved invalid filters", async () => {
  await reloadWith(
    JSON.stringify({ state: { filters: { radnaMesta: ["Direktor"] } } }),
  );

  expect(store().filters.radnaMesta).toEqual([]);
});
