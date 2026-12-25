import { pickBy } from "es-toolkit";

// What an edit sends: an unchanged field would overwrite a colleague's newer value.
export const changedFields = <T extends object>(
  data: T,
  dirtyFields: Partial<Record<keyof T, unknown>>,
) => pickBy(data, (_value, key) => Boolean(dirtyFields[key as keyof T]));
