import type { Model, QueryFilter, Types } from "mongoose";

type WithParent = { parent?: Types.ObjectId | null };
type Row = WithParent & { _id: Types.ObjectId };

// The parent must exist, and must not be the row or sit under it: that would
// make a loop. Lookup tables are small, so the whole chain is read at once.
export const parentFits = async <T extends WithParent>(
  model: Model<T>,
  id: string | undefined,
  parent: string | null | undefined,
): Promise<boolean> => {
  if (!parent) return true;
  const parents = new Map(
    (await model.find({}, { parent: 1 }).lean<Row[]>()).map((r) => [
      String(r._id),
      r.parent ? String(r.parent) : null,
    ]),
  );
  const start = parent.toLowerCase();
  if (!parents.has(start)) return false;
  const seen = new Set<string>();
  for (let cur: string | null = start; cur && !seen.has(cur); ) {
    if (cur === id?.toLowerCase()) return false;
    seen.add(cur);
    cur = parents.get(cur) ?? null;
  }
  return true;
};

export const hasChildren = async <T extends WithParent>(
  model: Model<T>,
  id: Types.ObjectId,
): Promise<boolean> =>
  Boolean(await model.exists({ parent: id } as QueryFilter<T>));
