# Tech debt

Known problems we decided not to fix right away. Add an item when you find one
outside your task; delete it in the PR that fixes it.

Each item: what happens, how likely it is, and the fix.

## Fix when possible

- **Editing a comment in an outdated tab overwrites newer lines.** The firma and zaposleni
  forms send `komentar` only when it was edited, but then they send all of it, so a PRIJAVA
  line or a colleague's change made since the form loaded is lost. Fix if it happens in
  practice: send the loaded comment too, answer 409 when the saved one differs, and ask the
  user to reload.
- **Text typed while a firma save is running is lost.** `reset(savedCompany)` in `FirmaForm`
  replaces it with the saved version. Rare, the save takes a fraction of a second. Fix:
  `inert={isSubmitting}` on the form, as in `SeminarForm`.
- **The Firme table on Pretrage sorts and filters only the page on screen.** The rows come
  one page at a time, so a name on another page is not found. It also stays old after a firma
  is edited in another browser tab. Fix: same as in `ZaposleniPretrageTable` and
  `useZaposleniPretraga` (`enableSorting` and `enableFilters` off, `refetchOnWindowFocus` on).
- **A comma in a firma name breaks the CSV exports on Seminari.** `SeminariTableActionCell` joins the
  values without quotes, so the rest of that row moves one column over. Fix: build the file with
  `utils/exportCsv.ts`.
- **Seminar dates are shown as `2026-12-22`** in `SeminariTable` and `SeminarForm`, not `22.12.2026` as
  `docs/ui.md` says. Fix: `formatDatumi` in the table, `format="dd.MM.yyyy"` in the form.
- **PRIJAVA lines are found by text.** `removePrijavaComment` looks for the person's name
  and the seminar name. If either was renamed, the line stays. If the person was registered
  for two seminars with the same name (17 cases in local data), both lines are removed.
  Fix: match the registration date too, or keep the registration id with the line.

## Backend cleanup (review of 2026-12-23)

Do these in order, one PR each. "Reproduced" = a throwaway test or request showed it.
Frequencies are from the local copy of the data. Invoices v1 and the audit log were left out
on purpose: both get replaced.

### 1. Wrong results staff can see

- [x] **The report's amount came from the oldest invoice when a company had several.** Nothing on
  screen showed it, so `ukupnaNaknada` and its invoice lookup were deleted.
- [x] **Paging can repeat or skip rows.** Search sorts by `naziv_firme` only (419 names are shared
  by 1266 companies) and seminars by `datumi` only. Reproduced on local data; MongoDB does not promise an
  order for equal values. Fix: add `_id: 1` to both sorts.

### 2. Failures nobody hears about, and Sentry

- [x] **A failed nightly backup creates no Sentry issue.** `cron.ts` only writes `console.error`,
  which becomes a log line. Fix: `Sentry.captureException(error)` in that `catch`.
- [x] **If MongoDB is down at startup, the server stays up but serves nothing.** `initServer`
  swallows the error, prints "Server is up", and the cron jobs keep the process alive, so pm2
  sees it as healthy. Reproduced. Fix: remove the `try`/`catch` and `.catch`, so it exits and pm2
  restarts it.
- [ ] **Personal data reaches Sentry.** `beforeSend` redacts only error events. Emails from
  `GET /check-status?email=` are stored in traces, and production traces every request.
  `console.*` arguments go to Sentry Logs: up to 20 emails in `listmonk.service.ts`. Reproduced. Fix: `dataCollection.urlQueryParams: false`,
  and log ids or counts only.
- [x] **19 `catch` blocks in services log the error and rethrow it.** Each failure is logged twice,
  because `errorWrapper` logs it again. Fix: delete the blocks.

### 3. Same situation, different answer

- [x] **"Not found" has three answers.** Missing zaposleni, prijava or seminar gives `200 null`
  (update, delete), `204` (delete zaposleni) or `500` (update seminar, create prijava). Reproduced.
  Fixed: the service throws `ExpectedError(404)`.
- [x] **Expected refusals are 500s:** transferring someone who has left the company, deleting a
  transferred prijava, and a broken CSV upload. Fix: 409, 409 and 400.
- [ ] **Ids in some bodies are plain `z.string()`:** `firma_id` and `zaposleni_id` in `PrijavaSchema`,
  `tipSeminara` in both seminar searches. A bad value is a 500. Fix: `zObjectId`.
- [ ] **`ExtendedSearchSeminarZod` has no limits** and coerces a body. `pageSize: 0` returns every
  seminar, `pageIndex: -1` is a 500. Fix: the same page fields as the other searches.
- [x] **Errors are sent as text, `{ message }` or `{ error }`.** Fixed, except in the invoices v1 routes.

### 4. Less code, same behaviour

Prototyped on a scratch copy: all 226 backend tests pass, and 47 of 51 search and export runs plus
all 12 report runs match the old code on local data. The other runs are the name-filter fixes above.

- [x] **The firma report loaded all 23280 firme to show 25.** Only 1275 ever had a prijava, so it now
  counts from the seminari first and loads only those firme: about 350 → 50 ms on local data.
- [x] **The firma report lists a firma's seminari from the same day in random order.** They swapped
  places on every reload. Fix: add `"_id.seminar_id": 1` to the `$sort` in `aggregateSeminarsByFirma`.
- [ ] **`seminar.service.ts` has code it doesn't need.** `transformPrijavaToDb` and
  `prepareSeminarData` go away, Mongoose casts ids itself. No `any` left.
- [x] **`firmaQueryBuilder.ts`, 268 → about 185 lines.** One
  helper for the repeated "in or not in, if any are selected" blocks.
- [x] **`pretrage.service.ts`, 75 → about 20 lines.** The schema already casts every field that is
  copied by hand.
- [x] **`Zaposleni` and `FirmaType` disagree with their schemas.** `Zaposleni` lists `fax`,
  `kontaktiran_puta` and `ucesce_na_seminarima`, which the schema doesn't have; optional fields
  are typed as always present. Fix: correct both types by hand.
- [ ] **Small leftovers:** `result || []` on lists that always exist, two copies of `chunkArray`
  (`chunk` is in es-toolkit), `{ zaposleni: 0 }` in the seminar search (no such field),
  `velicinaFirme` and `stanjeFirme` in `NEGACIJA` (nothing reads them), default page sizes repeated
  in services, the outdated "QUICK FIX" comment in `utils.ts`, `isEmailSuppressed` returning a
  reason instead of yes/no.

### 5. Needs a decision

- [ ] **Four lookup services and routes are copies** (radno mesto, tip firme, delatnost, tip
  seminara): about 110 + 56 lines each, differing in names. They have already drifted: radno mesto
  compares `zamenaId` as text, so the same id in upper case deletes the row and leaves its people
  pointing at nothing (reproduced; the app never sends that). Proposal: one `createLookup` service
  and router before veličina and stanje firme become the fifth and sixth copy. It throws
  `ExpectedError` instead of returning names of errors that the route looks up.
- [ ] **Indexes are not needed yet.** `firmas` and `seminari` have none besides `_id`, but the slowest
  lookup takes about 55 ms. Remove the "add indexes" TODO; revisit if a query passes 300 ms.

## Frontend cleanup (review of 2026-12-24)

Do these in order, one PR each. Each item names the rule that would have prevented the bug; the PR
that fixes it also adds that rule to `docs/frontend.md`. "Reproduced" = a throwaway script showed it,
the rest comes from reading the code. Counts are from the local copy of the data. Invoices were left out.

- [x] **1. A firma can't be saved because of its zaposleni.** `FirmaForm` loads and validates the whole
  firma, so 409 firme are refused even when only the phone number changed: 408 have a zaposleni with
  `null` fields, 1 has a bad email. Reproduced. Saving from an old tab also overwrites a colleague's newer
  phone or address, because every field except `komentar` is always sent.
  Rule: a form holds only the fields it edits and sends only the ones that changed.
  Fix: leave `zaposleni` and `last_contacted` out of the form schema, send only the dirty fields.
- [x] **2. The zaposleni and seminar forms send everything too.** `ZaposleniForm` also keeps `radno_mesto`
  in a `useState` next to the form, so the form doesn't know it changed. Same rule.
  Fix: as in 1, and every input that isn't a plain text field goes through `Controller`.
- [x] **3. Pretrage filters live in four places:** the form, `pretragaParameters`, `appliedParameters` and
  `localStorage`. Search Beograd, change the filter to Novi Sad, don't click Pretraži: the table shows
  Beograd, the export gives Novi Sad, "Zapamti pretragu" saves Beograd. Picking a saved pretraga merges it
  into the previous filters, so the 4 of 67 without `imePrezime` keep the old name. Reproduced (the merge).
  Rule: every piece of data has one owner: server data in TanStack Query, typed text in the form,
  applied filters in the store.
  Fix: one copy, `filters` in the store, with `localStorage` as its backup. The Pretraži button is gone,
  because it is what made "typed" and "searched" two different things.
- [x] **4. Failures nobody sees.** The CSV export, saving or deleting a pretraga, the mailing switch and
  deleting a zaposleni only write to the console. The "Uspešno" message in `SeminarForm` is lost when its
  dialog closes. Rule: every failed action shows a message.
  Fix: one app-wide message for every mutation (`queryClient.ts`). Invoices v1 keep their own.
- [ ] **5. Lists show old data by default.** `refetchOnMount: false` and `refetchOnWindowFocus: false` in
  `App.tsx` stop even invalidated queries from reloading when a page opens again, so each hook works
  around them, and the ones that don't go stale (see "The Firme table on Pretrage" above).
  Rule: data is fresh by default; a query that may be older says so with `staleTime`.
  Fix: remove both `refetchOn…: false` defaults, give lookups a long `staleTime`, delete the workarounds.
  Already done for seminari (`reloadOnReturn`, `getRowId`); delete `reloadOnReturn` here too.
  Only after 1 and 2, so a reload can't touch typed text. To decide: it changes the `QueryClient` defaults.
- [ ] **6. `FirmaForm` builds its fields from `firmaFormMetadata`,** but `tip_firme`, `delatnost`, `mesto`
  and `e_mail` already need special cases. Rule: write form fields out by hand.
  Fix: plain fields as in `SeminarForm`, delete `firmaFormMetadata.tsx` and `schemas/metadata.ts`.
- [ ] **7. `komentar` is one text that people and the system both edit.** About 8 past fixes come from
  this, and so do "Editing a comment in an outdated tab" and "PRIJAVA lines are found by text" above.
  Rule: what several people add to is a list of entries, never one text.
  Fix: entries with text, author, date and registration id; the old text becomes the first entry (22067 of
  23279 firme have one). To decide: data model change, needs its own plan and a migration.

## Optional improvements

- **A malformed id in the URL is a 500** and a Sentry issue, not a 400. Staff never type ids, so it means
  a bug in the frontend (`/firma/undefined`), and Sentry is where we want to hear about it. To decide:
  leave it (recommended until browser errors are reported), or turn Mongoose's `CastError` into a 400 in
  `errorWrapper`, which also hides our own bugs. Rejected: a `createRouter()` with a list of id param
  names, because every new name has to be added by hand.
- **Errors in the browser are not reported.** The backend's Sentry can't see a page crash, a bug while
  building a CSV or a request that never arrived. Fix: `@sentry/react` in `ied-fe`, errors only (no
  tracing or session replay), without personal data. New dependency, own PR.
- **"Komentar" on Pretrage searches only the company's comment.** In local data 421 companies
  have "račun" only in a zaposleni's comment, so they are not found. Fix: also match
  `zaposleni.komentar`, and decide which zaposleni the export then includes.
- **Pretrage forgets whether the Firme or Zaposleni table was open.** After a reload (Chrome drops
  tabs on weak devices) it shows Firme again. Fix: keep `tab` from `pages/Pretrage.tsx` in the store.
- **Two browser tabs with Pretrage share one backup.** After a reload both get the last change made in
  either. Accepted; fix if it bothers anyone: `sessionStorage`, which forgets when the tab closes.
- **A colleague's new seminar shows in the Pretrage dropdown only after a page reload.** The list
  is cached per tab and refreshed only by changes made in that tab. Fix if it bothers anyone:
  give `useGetAllSeminari` a `staleTime` of an hour.
- **"Predstavništvo" and "Predstavnistvo" are two delatnosti,** so filtering by one misses the
  other. Fix: merge them in Šifarnici, no code needed.
- **Model types are written by hand next to the schema.** `InferRawDocTypeFromSchema` would derive
  them, but Mongoose doesn't document it. Wait until it appears in the
  [Mongoose docs](https://mongoosejs.com/docs/typescript/schemas.html).
- **The database still stores fields no model has:** the old `ID_*` numbers, `RB`, `faks`,
  `provereno`, `ucesce_na_seminarima`, `odjava` and others. Fix: a migration that deletes them,
  after a backup. First check the 73 firme (local data) with `odjava: true` that are `SUBSCRIBED`.

## Accepted, rare

- **Two hierarchy edits at the same moment can store a loop or a missing parent.** Two users
  set A under B and B under A together, or one deletes a parent while another adds a child under
  it. Each check passes on the old data, so both saves succeed. A loop shows as roots and blocks
  deleting both rows until one parent is cleared. A missing parent shows as a root. Fix: serialize
  hierarchy writes, or a version check that both writes must pass.
- **Seminar deleted at the same moment someone is transferred to it.** The old registration
  stays locked as "Prebačeno na" with no button to undo it. Fix: a transaction, which needs
  MongoDB to run as a replica set.
- **The database fails between the two writes of a transfer.** The person is registered on
  both seminars. Staff can delete the new registration. Same fix.
- **A → B → C, then seminar B is deleted.** The person can be transferred from A again while
  still registered on C. Fix: refuse to delete a seminar with transferred people.
- **`/create` and `/create-prijava` accept `noShow`, `transferredTo` and `transferredFrom`.**
  The app never sends them. Fix: omit them from the schema those routes use.
- **The transfer list loads at most 100 upcoming seminars,** and the nearest ones would be
  missing. The most at one time so far is 19. Fix: sort by nearest date on the backend.
