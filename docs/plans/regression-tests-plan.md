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
- [ ] 1e docx — `docx.service.test.ts`
  - fc29132d `"../x"` template rejected
  - 4ea714d1 & co. all 4 TipRacuna render, no `undefined`, mesto and poreska osnovica present
- [ ] 1f query builders — `tests/queryBuilders/`
  - fae4b3b2 racun/seminar/audit `$regex` escaped
  - c986538e `datumDo` → `$lt` next day
- [ ] 1g shared schemas — `ied-shared/tests/types/`
  - 4ab3e1bf `rokZaUplatu: null` rejected
  - avansni `datumUplateAvansa: null` → "Datum uplate avansa je obavezan"
  - d8259246 `ExtendedSearchRacunZod` pageSize 0/101, object `imeFirme`
  - e210098c empty PIB; 631843af 5000-char komentar; 46abb93f ISO `last_contacted`
  - 42285bea `PrijavaSchema` defaults

## 2. Extract, then test (one PR each)

- [ ] cbb8a84b, 3cd4b6be v1 invoice math out of `useRacunCalculations.ts` — BE rules covered in 1d and FE drift fails the save with "Calculation mismatch"; drop?
- [ ] 1963e0d6, 2c25dd46 CSV builders out of `SaveDataButton.tsx` → `ied-fe/src/utils/exportCsv.ts`
- [ ] f72f3fbd `readDefaultStopaPdv` out of `StavkeSection.tsx`: null → 20, 0 → 0
- [ ] 969ef107 Sentry options builder out of `instrument.ts`

## 3. Route harness (needs approval: `supertest`, split `app.ts` / `server.ts`)

- [ ] d005f5b7, 07469ed5, 573ad8d0 every `/api/*` → 401 without Clerk user
- [ ] 7aa35062, d2f2a857 CORS: unknown Origin gets no allow-origin header
- [ ] 90f3caef, c986538e missing seminar → 404, duplicate prijava → 409
- [ ] 72913301 ZodError → 400, not sent to Sentry
- [ ] 66a294c9 `DELETE /remove-email` with `{email}`

## Later (needs Playwright)

bdcace21 NumberField typing, afdaeec8 stale firma after suppression change,
e08aff8b double save, 8cef76fd duplicate firma, 581e0397 stale v1 invoice store,
Clerk token bugs.

## Decided

- Negated radno mesto = "firm has a non-Developer zaposleni" (current behavior, 793f76ec).
- Scope for now: step 1 only.
