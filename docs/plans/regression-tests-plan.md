# Regression tests for past fixes — plan

One test per still-relevant `fix` commit, in the cheapest layer that catches it.
Each test must fail with the fix reverted. Open work only: tick per commit,
delete an item when it's merged.

## 1. Tests only (`test/regression-be-shared`)

- [x] 1a search/export filters — `firma.service.search.test.ts`, `firma.service.export.test.ts`
  - a18ab898 `seminari` + `tipoviSeminara` → intersection
  - 793f76ec negated radno mesto in search → firms with a non-Developer
  - 343ee25b export with `seminari` → only attendees
  - 2314ee8a export with negated seminar → non-attendees, not empty
  - 69b9e304 export with negated radno mesto → no Developers
  - c69bbbb5 missing prezime → `"Ime"`
- [x] 1b writes — `firma.service.test.ts`, `seminar.service.updateSeminar.test.ts`, `seminar.service.deletePrijava.test.ts`
  - 60f4fbe2, 2b49f812 prijave ids stored as ObjectId
  - 700add5e partial `updateZaposleni` keeps other fields and `_id`
  - 5cdb4342 `$unset` in `updateFirmaById` body is ignored
  - 576f634b `firmaKomentar` goes to `firma.komentar` only
  - db619856 `deletePrijava` on a legacy firm without `created_at`
  - 385b1a1c, 26d2d410 seminar without tip; clearing tip stores null
- [x] 1c pretrage on real Mongo — `pretrage.service.test.ts`
  - 1d740341, ab150889, 70eb4c3f save → load keeps every field
  - 52e1d1fc save with `id` updates, no duplicate
  - 0cbe4740 delete removes
- [x] 1d racuni v1 — `racuni.service.test.ts`
  - 90467a47 same poziv na broj across tipRacuna
  - 95b857df `datumOd` filters on `created_at`, newest first
  - 67d1b1bb counter never repeats a number
  - cbb8a84b, 3cd4b6be totals per tipRacuna (BE `calculateRacunFields` via `saveRacun`)
- [x] 1e query builders — `seminar.service.searchSeminars.test.ts`
  - fae4b3b2 seminar `$regex` escaped
  - c986538e `datumDo` → `$lt` next day
- [x] 1f shared schemas — `ied-shared/tests/types/`
  - 4ab3e1bf `rokZaUplatu: null` rejected
  - avansni `datumUplateAvansa: null` → "Datum uplate avansa je obavezan"
  - e210098c empty PIB; 631843af 5000-char komentar; 46abb93f ISO `last_contacted`
  - 42285bea `PrijavaSchema` defaults

## 2. Extract, then test (one PR each)

- [x] 1963e0d6, 2c25dd46 CSV builders out of `SaveDataButton.tsx` → `ied-fe/src/utils/exportCsv.ts`
- [ ] f72f3fbd `readDefaultStopaPdv` out of `StavkeSection.tsx`: null → 20, 0 → 0
- [ ] 969ef107 Sentry options builder out of `instrument.ts`

## 3. App wiring (open: needs the Express app loadable in a test; `app.ts` split rejected)

- [ ] d005f5b7, 07469ed5, 573ad8d0 every mounted `/api/*` router → 401 without Clerk user
- [ ] 72913301 handler order: ZodError → 400 before Sentry's handler (unit part done in `errorWrapper.test.ts`)

## Later (needs Playwright)

bdcace21 NumberField typing, afdaeec8 stale firma after suppression change,
e08aff8b double save, 8cef76fd duplicate firma,
Clerk token bugs.

## Decided

- Negated radno mesto = "firm has a non-Developer zaposleni" (current behavior, 793f76ec).
- Scope for now: step 1 only.
- Racuni v1 (docx, `racuni.service`, `useRacunCalculations`) is out of scope: it gets replaced by v2.
- Audit log is out of scope: it gets reworked.
- 404/409 (90f3caef): covered by service `null` tests; route mapping not worth a harness.
- remove-email (66a294c9): covered by typecheck since `validateRequestBody` types `req.body`.
- CORS (7aa35062, d2f2a857): a server setup check in `docs/architecture.md`, not a test.
