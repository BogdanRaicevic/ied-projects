# Tech debt

Known problems we decided not to fix right away. Add an item when you find one
outside your task; delete it in the PR that fixes it.

Each item: what happens, how likely it is, and the fix.

## Fix when possible

- **Seminar edit accepts `prijave` and ignores them.** `updateSeminar` drops the list
  with `omit`, so nobody is lost today, but `POST /api/seminari/update/:id` still takes it.
  Fix in one PR: `UpdateSeminarSchema = SeminarSchema.omit({ prijave: true })` for the route
  and service, and don't send `prijave` from `SeminarForm`.
  Warning: changing only the schema and removing the `omit` deletes everyone from the
  seminar, because `prepareSeminarData` turns a missing list into an empty one.
- **Editing a comment in an outdated tab overwrites newer lines.** The firma and zaposleni
  forms send `komentar` only when it was edited, but then they send all of it, so a PRIJAVA
  line or a colleague's line added since the form loaded is lost. Fix if it happens in
  practice: send the loaded comment too, answer 409 when the saved one differs, and ask the
  user to reload.
- **Text typed while a firma save is running is lost.** `reset(savedCompany)` in `FirmaForm`
  replaces it with the saved version. Rare, the save takes a fraction of a second. Fix:
  disable the fields while saving.
- **The mailing switch can show the old email's status.** Rare: type a new email in the firma
  form, don't save, then save a zaposleni. The switch is right again when the email field
  loses focus, and the backend works out the status itself. Fix: when `e_mail` is unsaved,
  put `mailing_status` back after the `reset` in `FirmaForm`.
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

- [ ] **"Not found" has three answers.** Missing zaposleni, prijava or seminar gives `200 null`
  (update, delete), `204` (delete zaposleni) or `500` (update seminar, create prijava). Reproduced.
  Fix: service returns `null`, route sends 404.
- [x] **Expected refusals are 500s:** transferring someone who has left the company, deleting a
  transferred prijava, and a broken CSV upload. Fix: 409, 409 and 400.
- [ ] **A malformed id in the URL is a 500** and a Sentry issue. Zod covers bodies, not URLs.
  Reproduced. Fix: one `createRouter()` that runs `zObjectId.parse` through `router.param`;
  tested, gives 400 on every router.
- [ ] **Ids in some bodies are plain `z.string()`:** `firma_id` and `zaposleni_id` in `PrijavaSchema`,
  `tipSeminara` in both seminar searches. A bad value is a 500. Fix: `zObjectId`.
- [ ] **`ExtendedSearchSeminarZod` has no limits** and coerces a body. `pageSize: 0` returns every
  seminar, `pageIndex: -1` is a 500. Fix: the same page fields as the other searches.
- [ ] **Errors are sent as text, `{ message }` or `{ error }`.** Fix: always `{ message }`.

### 4. Less code, same behaviour

Prototyped on a scratch copy: all 226 backend tests pass, and 47 of 51 search and export runs plus
all 12 report runs match the old code on local data. The other runs are the name-filter fixes above.

- [ ] **`seminar.service.ts`, 695 → about 460 lines.** The report loads all 23279 companies with
  three lookups to show 50. Load names, page, then load details for that page: about 400 → 100 ms.
  `transformPrijavaToDb` and `prepareSeminarData` go away, Mongoose casts ids itself. No `any` left.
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
  and router before veličina and stanje firme become the fifth and sixth copy.
- [ ] **Indexes are not needed yet.** `firmas` and `seminari` have none besides `_id`, but the slowest
  lookup takes about 55 ms. Remove the "add indexes" TODO; revisit if a query passes 300 ms.

## Optional improvements

- **"Komentar" on Pretrage searches only the company's comment.** In local data 421 companies
  have "račun" only in a zaposleni's comment, so they are not found. Fix: also match
  `zaposleni.komentar`, and decide which zaposleni the export then includes.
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
