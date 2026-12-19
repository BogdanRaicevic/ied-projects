# Šifarnici: store lookups by `_id`, not by name

## Why

- Today 5 lookups are copied as strings: `zaposleni[].radno_mesto`,
  `firma.tip_firme / delatnost / velicina_firme / stanje_firme`, and
  `pretrage.radnaMesta / tipoviFirme / delatnosti / velicineFirme / stanjaFirme`.
- Rename must rewrite every record, so it races with other writes and stale forms (PR review).
- With `_id`: rename = 1 row update, no cascade. Only delete still moves records.
- `mesto` and `tip seminara` already use ObjectId refs: same pattern.

## Example (radno mesto)

- Before: `zaposleni.radno_mesto: "Direktor"`, pretraga `radnaMesta: ["Direktor"]`.
- After: `zaposleni.radno_mesto: ObjectId("…a1")`, pretraga `radnaMesta: [ObjectId("…a1")]`.
- Rename "Direktor" → "Generalni direktor": only the lookup row changes.

## Order: one PR per lookup, radno mesto first

1. Current PR ships as-is (create, rename with cascade, delete with zamena).
2. Radno mesto to `_id` (builds the shared pieces).
3. Tip firme, delatnost, veličina firme, stanje firme: one PR each, copying 2.
4. Tip seminara: only the delete-with-zamena part (it's already `_id`).
5. Mesto: reads switch to id only, done together with the mesto hierarchy work (see below).

## Per lookup

- [ ] Migration `YYYYMMDDHHmm_<lookup>_to_object_id.ts`, safe to re-run:
  - create a lookup row for every name in the data that has none (old free-form text)
  - match names case-insensitively, trimmed; map them to `_id`
  - empty or missing value → fallback row id
  - rewrite firma and pretrage fields; skip values that are already ObjectIds
- [ ] Mongoose: `{ type: Schema.Types.ObjectId, ref: "<Lookup>" }`
- [ ] ied-shared Zod: the field becomes an id string; the FE sends ids
- [ ] BE search: `$in` / `$nin` on ids, cast with `Types.ObjectId`
- [ ] BE reads return the id only, no `populate` (decided: every lookup works this way)
- [ ] Exports or seminar prijave that print the name (`seminar.service.ts:248`): look it up there
- [ ] BE delete: move ids to the zamena or the fallback, then delete the row; reject an unknown id on writes (400)
- [ ] BE rename: drop `replaceEverywhere`; only the row changes
- [ ] FE: selects use `{ _id, name }`; tables map id → name from the cached lookup list, "—" if missing
- [ ] Tests: migration on fixture data, search by id, rename without cascade, delete with zamena

## Later: mesto reads by id only

- Today `firma.mesto` is populated as `{ _id, naziv_mesto, postanski_broj }`
  (`firma.service.ts` `findFirmaById` and `search`), and the form sends that object back.
- Change: return and accept the id only; `FirmaSchema.mesto` → `z.string().optional()`.
- FE: the firma table and `FirmaForm` map id → name with `useGetMesta()`, "—" if missing.
- The seminar report (`seminar.service.ts:193`) builds the name in the BE: keep its populate or look it up there.
- Check first: how many mesta production has (the FE loads them all to show names).

## Decided

- Fallback stays protected by name ("nema"): each server DB has its own `_id`.
- Names with no lookup row get a row; case/space variants merge into one.
- Reads return the id only; the FE maps id → name (no `populate`).

## Deploy

- The migration, BE and FE go out together; each server DB runs the migration before deploy (like izdavači).
