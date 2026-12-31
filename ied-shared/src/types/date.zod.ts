import { z } from "zod";

// JSON and query strings carry dates as strings; date pickers hold a Date, or
// null when cleared. z.coerce.date() alone turns null into 1970-01-01 and
// passes, so null and "" are treated as "no value" before coercing.
const emptyToUndefined = (value: Date | string | null | undefined) =>
  value === null || value === "" ? undefined : value;

export const zDate = (message?: string) =>
  z.preprocess(
    emptyToUndefined,
    z.coerce.date<Date | string | undefined>(message),
  );

// For a date that a user types and saves: "15.01.26" is the year 0026. 1900 is
// also where the date picker turns red. Not for reading saved records: one old
// bad date would break the whole list.
export const zTypedDate = (message?: string) =>
  zDate(message).refine((date) => date.getFullYear() >= 1900, {
    message: "Unesite godinu sa 4 cifre",
  });

export const zOptionalDate = () =>
  z.preprocess(
    emptyToUndefined,
    z.coerce.date<Date | string | undefined>().optional(),
  );
