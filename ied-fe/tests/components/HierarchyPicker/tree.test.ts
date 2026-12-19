import { describe, expect, it } from "vitest";
import {
  buildTree,
  chipNodes,
  type HierarchyItem,
  searchRows,
  selectionOf,
  toggle,
  visibleRows,
} from "../../../src/components/HierarchyPicker/tree";

const item = (id: string, parentId: string | null = null): HierarchyItem => ({
  id,
  label: id,
  parentId,
});

const tree = buildTree([
  item("Srbija"),
  item("Novi Sad", "Srbija"),
  item("Beograd", "Srbija"),
  item("Obrenovac", "Beograd"),
  item("Mladenovac", "Beograd"),
  item("Velika Krsna", "Mladenovac"),
  item("Čačak", "Srbija"),
  item("Đurđevo", "Srbija"),
]);
const ids = (rows: { id: string }[]) => rows.map((r) => r.id);
const node = (id: string) => {
  const c = tree.byId.get(id);
  if (!c) throw new Error(`No node ${id}`);
  return c;
};

describe("buildTree", () => {
  it("sorts siblings alphabetically and counts nodes at every depth", () => {
    expect(ids(node("Srbija").children)).toEqual([
      "Beograd",
      "Čačak",
      "Đurđevo",
      "Novi Sad",
    ]);
    expect(node("Srbija").descendantCount).toBe(7);
    expect(node("Beograd").descendantCount).toBe(3);
    expect(node("Velika Krsna").ancestors).toEqual([
      "Srbija",
      "Beograd",
      "Mladenovac",
    ]);
  });

  it("treats a node whose parent is missing as a root", () => {
    expect(ids(buildTree([item("A", "obrisan")]).roots)).toEqual(["A"]);
  });

  it("keeps every node of a parent loop instead of dropping or hanging", () => {
    const loop = buildTree([item("A", "B"), item("B", "A")]);
    expect(ids(visibleRows(loop, (c) => c.id === "A"))).toEqual(["A", "B"]);
  });
});

describe("visibleRows", () => {
  it("shows children only under open nodes", () => {
    expect(ids(visibleRows(tree, (c) => c.id === "Srbija"))).toEqual([
      "Srbija",
      "Beograd",
      "Čačak",
      "Đurđevo",
      "Novi Sad",
    ]);
  });
});

describe("searchRows", () => {
  it("matches without diacritics or case, at any depth, in tree order", () => {
    expect(ids(searchRows(tree, "CACAK"))).toEqual(["Čačak"]);
    expect(ids(searchRows(tree, "durdevo"))).toEqual(["Đurđevo"]);
    expect(ids(searchRows(tree, "ovac"))).toEqual(["Mladenovac", "Obrenovac"]);
  });
});

const BEOGRAD_ALL = ["Beograd", "Obrenovac", "Mladenovac", "Velika Krsna"];

describe("selectionOf", () => {
  const selection = selectionOf(tree, [
    "Beograd",
    "Mladenovac",
    "Velika Krsna",
  ]);

  it("counts picked ids in a subtree and marks full, partial and empty nodes", () => {
    expect(selection.count(node("Beograd"))).toBe(3);
    expect(selection.state(node("Beograd"))).toBe("partial");
    expect(selection.state(node("Mladenovac"))).toBe("checked");
    expect(selection.state(node("Srbija"))).toBe("partial");
    expect(selection.state(node("Obrenovac"))).toBe("none");
  });
});

describe("toggle", () => {
  it("picking a parent picks it and everything under it", () => {
    expect(toggle(tree, ["Novi Sad"], "Beograd").sort()).toEqual(
      ["Novi Sad", ...BEOGRAD_ALL].sort(),
    );
  });

  it("unpicking one child keeps the parent and its other children", () => {
    expect(toggle(tree, BEOGRAD_ALL, "Obrenovac")).toEqual([
      "Beograd",
      "Mladenovac",
      "Velika Krsna",
    ]);
  });

  it("unpicking a child drops its own children too", () => {
    expect(toggle(tree, BEOGRAD_ALL, "Mladenovac")).toEqual([
      "Beograd",
      "Obrenovac",
    ]);
  });

  it("a partly picked parent gets fully picked, a fully picked one cleared", () => {
    expect(toggle(tree, ["Beograd", "Obrenovac"], "Beograd").sort()).toEqual(
      [...BEOGRAD_ALL].sort(),
    );
    expect(toggle(tree, BEOGRAD_ALL, "Beograd")).toEqual([]);
  });
});

describe("chipNodes", () => {
  it("shows one chip per picked node whose parent isn't picked", () => {
    expect(
      ids(chipNodes(tree, ["Beograd", "Mladenovac", "Velika Krsna", "Čačak"])),
    ).toEqual(["Beograd", "Čačak"]);
    expect(ids(chipNodes(tree, ["Mladenovac", "Velika Krsna"]))).toEqual([
      "Mladenovac",
    ]);
  });
});
