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

1. Radno mesto Šifarnici PR (merged).
2. Radno mesto to `_id`.
3. Tip firme, delatnost, veličina firme, stanje firme: one PR each, copying 2.
4. Tip seminara: only the delete-with-zamena part (it's already `_id`).
5. Mesto: reads switch to id only, done together with the mesto hierarchy work (see below).

## Progress

- [x] Radno mesto on `feat/radno-mesto-object-id`: migration `9ab47642`, BE `34250750`, FE `83d0aeaf`
  - [x] Malformed id on writes → 400 (`zObjectId` in `ZaposleniSchema` and `ParametriPretrageSchema`)
  - [x] Unknown id on zaposleni writes (form opened before a delete) → stored as the fallback
        (`resolveRadnoMestoId`); unknown ids in saved pretrage are harmless, left as is
  - [x] Old browser state: `loadFromStorage` drops stored filters that fail `ParametriPretrageSchema`
  - [x] Migration names the fallback row exactly "nema" (BE finds it by exact name)
  - [x] Manual check on a migrated local DB: Šifarnici rename and delete, zaposleni table, search
- [ ] Tip firme on `feat/tip-firme-object-id`
  - [x] Migration `202612201200_tip_firme_to_object_id.ts`: empty or missing → new row "nema"
  - [x] BE: ids in model, search, saved pretrage, seminar firma search; unknown id or "" on
        firma writes → "nema" (`resolveTipFirmeId`); seminar report shows the name;
        `GET /api/tip-firme` returns `{ _id, tip_firme }`
  - [x] FE: firma form, both search forms and the firma table use ids; table shows "—" for a
        missing id
  - [ ] Manual check on a migrated local DB
- [ ] Delatnost on `feat/delatnost-object-id`
  - [x] Migration `202612201400_delatnost_to_object_id.ts` (tip firme copy): empty or missing → "nema"
  - [x] BE: ids in model, search, saved pretrage, seminar firma search; unknown id or "" on
        firma writes → "nema"; seminar report shows the name; `GET /api/delatnost`
        returns `{ _id, delatnost }`
  - [x] FE: firma form and both search forms use ids (the firma table has no delatnost column)
- [ ] Mesto on `fix/mesta-cleanup`
  - [x] Migration `202612201500_mesta_merge_duplicates.ts`: case duplicates merge, blank rows deleted
  - [x] Reads by id only: no populate in `firma.service`; `FirmaSchema.mesto` is an id, "" or null;
        "" or unknown id on writes → null (`resolveMestoId`); invoice prefills look the name up
- [ ] Mesto Šifarnici on `feat/mesta-sifarnik` (decided: no "nema" row; name unique under the
      same parent; parent ranks above child; delete with children → 409; "Grad, Selo" names
      stay; regions and Srbija are added by hand)
  - [x] BE: POST, PUT, DELETE `/api/mesto` (`?zamenaId=`; without it firme lose the mesto)
  - [x] FE: tree table, dialog with parent picker, delete dialog
  - [ ] Manual check on a migrated local DB
- [ ] Veličina firme
- [ ] Stanje firme

## How to repeat (radno mesto and tip firme are the reference)

- Read the radno mesto commits above first; copy their shape. Firma-level lookups copy tip
  firme: migration `fc718865`, BE `a13bb22d`, FE `a3a0da35`, Šifarnici BE `1a309d4c`,
  Šifarnici FE `65db2454`, review fixes `9edeac7b`.
- Šifarnici: copy the radno mesto service, routes, table and dialogs for the new lookup.
  Never move finished lookups onto shared code in the same PR.
- Also switch the seminar firma search (`FirmaSeminarSearchParamsSchema`, `buildFirmaQuery`
  in `seminar.service.ts`) and its report, which prints the name (populate it there).
- Migration: a blank lookup row (`"  "`) is a duplicate to delete; kept, it captures firme
  with an empty value instead of the fallback. Put one in the scratch fixtures.
- Delete: compare the zamena with `_id.equals()`, not strings: `zObjectId` accepts uppercase.
- FE mutations that move or rename records: `invalidateQueries({ queryKey, refetchType: "all" })`;
  `refetchOnMount` is off, so cached firma pages and seminar reports stay stale otherwise.
  Rename also refreshes `seminarKeys.all` when the seminar report prints the name.
- `GET /api/<lookup>` may keep its path; it returns `{ _id, <field> }[]`.
- Firma-level lookups (`tip_firme`, `delatnost`, `velicina_firme`, `stanje_firme`) sit on
  `firma` itself, not in `zaposleni[]`: plain `updateMany`, no `arrayFilters`.
- Firma-level lookups: an empty or missing value migrates to a fallback row "nema" (created
  if missing), like radno mesto. Delete with "remove" also writes "nema".
- Migration: verify with a scratch script on mongodb-memory-server (resolve it from
  `ied-be`), messy fixtures, run twice, compare. The migrator has no tests.
- Test fixture `ied-be/tests/fixtures/staticTestData.json`: map names to the fixture's own
  lookup `_id`s, then `biome format --write` the file so only those values change.
- Tests that create firme with literal names need ids (`new Types.ObjectId()` consts).
- `biome check --write` on `ied-be` rewrites `tests/utils/sertifikatFileName.test.ts` and
  `validateRequestBody.test.ts`: revert those, they are not part of the change.
- FE tables showing a name for an id: material-react-table caches cell values per row, so
  rebuild `data` when the lookup list changes (see `ZaposleniTable.tsx`).
- FE multi-selects over `{ _id, name }`: `MultiSelectAutocomplete`; single select: MUI
  `Autocomplete` like mesto in `FirmaForm`.
- Remove the names-only GET endpoint and its FE hook once nothing uses it.
- Never run the app against an unmigrated DB: saving writes ids into string data.
- Every id is validated with `zObjectId` (`ied-shared/src/types/objectId.zod.ts`,
  `z.hex().length(24)`): Zod field → 400, never a hand-written `isValid` check in a service.
- Search params: switch the field in `ParametriPretrageSchema` to `z.array(zObjectId)`; that
  alone makes the BE reject stale names and the FE reset stale stored filters.
- Writes of the lookup field: `zObjectId.or(z.literal(""))`; the service maps "" and unknown ids
  to the fallback, like `resolveRadnoMestoId`.
- Migration: after merging rows, set the fallback row's name to exactly the fallback name.
- Boolean-only checks: `schema.validate(x)`, not `safeParse(x).success`.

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
- [ ] BE delete: move ids to the zamena or the fallback, then delete the row; unknown id on writes → fallback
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
- Firma-level lookups get a "nema" row too; empty values migrate to it (one kind of empty).
- Names with no lookup row get a row; case/space variants merge into one.
- Reads return the id only; the FE maps id → name (no `populate`).
- Not fixed, by decision (CodeRabbit on PR #1350 raises them every time): no unique index, so
  concurrent create/rename can duplicate a name; no transactions, so overlapping deletes or a
  firma save during a delete can leave a dangling id; saved pretrage may keep deleted ids;
  any signed-in user may edit (open in sifarnici-plan.md); the migration is one-way, so an
  app rollback needs a DB restore. CodeQL "query from user-controlled sources" on lookup
  services is a false positive (Zod-checked strings): dismiss it.

## Follow-ups

- Radno mesto: same two bugs as tip firme had: delete compares zamena as strings, and its
  mutations invalidate without `refetchType: "all"`.
- `MultiSelectAutocomplete` hides selected ids that are no longer in the options, but the
  search still sends them (a deleted lookup stays as an invisible filter).

## Deploy

- The migration, BE and FE go out together; each server DB runs the migration before deploy (like izdavači).
