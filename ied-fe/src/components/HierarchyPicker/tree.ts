export type HierarchyItem = {
  id: string;
  label: string;
  parentId: string | null | undefined;
};

export type TreeNode = HierarchyItem & {
  depth: number;
  /** Ancestor ids, root first. */
  ancestors: string[];
  children: TreeNode[];
  /** Every node under this one, at any depth. */
  descendantCount: number;
  searchKey: string;
};

export type Tree = { roots: TreeNode[]; byId: Map<string, TreeNode> };

export type NodeState = "checked" | "partial" | "none";

// "Čačak", "cacak" and "ČAČAK" all match; đ has no decomposition so map it.
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();

const byLabel = (a: TreeNode, b: TreeNode) =>
  a.label.localeCompare(b.label, "sr");

export const buildTree = (items: HierarchyItem[]): Tree => {
  const byId = new Map<string, TreeNode>(
    items.map((item) => [
      item.id,
      {
        ...item,
        depth: 0,
        ancestors: [],
        children: [],
        descendantCount: 0,
        searchKey: normalize(item.label),
      },
    ]),
  );
  const roots: TreeNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }

  const attached = new Set<string>();
  const place = (node: TreeNode, ancestors: string[]): number => {
    attached.add(node.id);
    node.ancestors = ancestors;
    node.depth = ancestors.length;
    node.children = node.children
      .filter((child) => !attached.has(child.id))
      .sort(byLabel);
    node.descendantCount = node.children.reduce(
      (sum, child) => sum + 1 + place(child, [...ancestors, node.id]),
      0,
    );
    return node.descendantCount;
  };
  for (const root of roots.sort(byLabel)) place(root, []);

  // A parent loop (A → B → A) has no root; show its members as roots.
  for (const node of [...byId.values()].sort(byLabel)) {
    if (attached.has(node.id)) continue;
    roots.push(node);
    place(node, []);
  }
  return { roots, byId };
};

/** Rows for browsing: the tree in order, children only under open nodes. */
export const visibleRows = (
  tree: Tree,
  isOpen: (node: TreeNode) => boolean,
) => {
  const rows: TreeNode[] = [];
  const walk = (node: TreeNode) => {
    rows.push(node);
    if (isOpen(node)) node.children.forEach(walk);
  };
  tree.roots.forEach(walk);
  return rows;
};

/** Rows for a typed query: every match, flat, in tree order. */
export const searchRows = (tree: Tree, query: string) => {
  const q = normalize(query.trim());
  const rows: TreeNode[] = [];
  const walk = (node: TreeNode) => {
    if (node.searchKey.includes(q)) rows.push(node);
    node.children.forEach(walk);
  };
  tree.roots.forEach(walk);
  return rows;
};

/** The node and everything under it. */
export const subtree = (node: TreeNode) => {
  const nodes = [node];
  const walk = (n: TreeNode) =>
    n.children.forEach((child) => {
      nodes.push(child);
      walk(child);
    });
  walk(node);
  return nodes;
};

/**
 * Lookups for the picked ids, built once per change and asked per row.
 * `count` is how many picked ids sit in a node's subtree, itself included.
 */
export const selectionOf = (tree: Tree, value: string[]) => {
  const picked = new Set(value);
  const counts = new Map<string, number>();
  for (const id of picked) {
    const node = tree.byId.get(id);
    if (!node) continue;
    for (const a of [...node.ancestors, id]) {
      counts.set(a, (counts.get(a) ?? 0) + 1);
    }
  }
  const count = (node: TreeNode) => counts.get(node.id) ?? 0;
  const state = (node: TreeNode): NodeState => {
    const c = count(node);
    if (c === 0) return "none";
    return c === node.descendantCount + 1 ? "checked" : "partial";
  };
  return { has: (id: string) => picked.has(id), count, state };
};

/** Fully picked → unpick the node and everything under it; otherwise pick all of it. */
export const toggle = (tree: Tree, value: string[], id: string) => {
  const node = tree.byId.get(id);
  if (!node) return value;
  const ids = subtree(node).map((n) => n.id);
  if (selectionOf(tree, value).state(node) === "checked") {
    return removeIds(value, ids);
  }
  const picked = new Set(value);
  return [...value, ...ids.filter((i) => !picked.has(i))];
};

export const removeIds = (value: string[], ids: string[]) => {
  const drop = new Set(ids);
  return value.filter((v) => !drop.has(v));
};

/** One chip per picked node whose parent isn't picked: "Beograd" stands for its picked mesta. */
export const chipNodes = (tree: Tree, value: string[]) => {
  const picked = new Set(value);
  return value.flatMap((id) => {
    const node = tree.byId.get(id);
    if (!node) return [];
    return node.parentId && picked.has(node.parentId) ? [] : [node];
  });
};

/** "Srbija › Beogradski region › Beograd" */
export const pathOf = (tree: Tree, node: TreeNode) =>
  [...node.ancestors.map((a) => tree.byId.get(a)?.label), node.label].join(
    " › ",
  );

/** Rows a row may be moved under: everything but itself and its own subtree. */
export const parentOptions = (tree: Tree, ownId?: string) => {
  const own = ownId ? tree.byId.get(ownId) : undefined;
  const excluded = new Set(own ? subtree(own).map((n) => n.id) : []);
  return visibleRows(tree, () => true).filter((n) => !excluded.has(n.id));
};
