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
- **Saving the company or zaposleni form saves the whole comment.** The form sends the
  comment it loaded earlier, so a line a colleague added in the meantime is lost. Fix: send
  `komentar` only when it was edited.
- **PRIJAVA lines are found by text.** `removePrijavaComment` looks for the person's name
  and the seminar name. If either was renamed, the line stays. If the person was registered
  for two seminars with the same name (17 cases in local data), both lines are removed.
  Fix: match the registration date too, or keep the registration id with the line.

## Backend cleanup (review of 2026-12-23)

Do these in order, one PR each. "Reproduced" = a throwaway test or request showed it.
Frequencies are from the local copy of the data. Invoices v1 and the audit log were left out
on purpose: both get replaced.

### 1. Wrong results staff can see

- [ ] **"Radno mesto" on the company/seminar report does nothing.** The form offers it,
  `buildFirmaQuery` skips it. Reproduced. Fix: reuse `createFirmaQuery` there and delete
  `buildFirmaQuery`.
- [ ] **Search without č, ć, š, ž, đ must work everywhere.** Typing "Cacak" should find "Čačak".
  Today only the zaposleni name search (`matchDiacritics`) and the mesto picker do it.
  - Backend, still missing: company name and komentar on Pretrage; seminar name, location and
    predavac; company name, seminar name and predavac on the company/seminar report. Fix: one
    `contains(text)` helper in `utils.ts` that includes `matchDiacritics`, used by every text filter
    (emails and numbers don't need it). Invoice search gets it with v2.
  - Frontend: MUI `Autocomplete` ignores accents by default but not đ. Reuse `normalize` from
    `HierarchyPicker/tree.ts` in its filter, and check the search box in the tables.
  - Decide one rule for a typed "ć": the name search finds only "ć", the mesto picker also "c" and "č".
- [ ] **14 people can't be found by name.** Their č/ć/š/ž is stored as two characters (letter +
  accent), so it never matches a typed one. Fix: a migration that runs `normalize("NFC")` on names.
- [ ] **Deleting or transferring a prijava can erase a colleague's comment line.**
  `removePrijavaComment` reads the comment, edits it in JS and writes it all back. Reproduced;
  rare, needs two people in the same second. Fix: `$replaceAll` inside the database, sharing
  the update in `komentar.service.ts`.
- [ ] **The report's amount is picked at random when a company has several invoices for a seminar.**
  First document found wins; 67 of 1780 company+seminar pairs have invoices with different
  amounts. Reproduced. Needs a decision: newest invoice, or konacni before predracun? A konacni
  amount already has the avans deducted, so it understates the total.
- [ ] **Paging can repeat or skip rows.** Search sorts by `naziv_firme` only (419 names are shared
  by 1266 companies) and seminars by `datumi` only. Not reproduced; MongoDB does not promise an
  order for equal values. Fix: add `_id: 1` to both sorts.

### 2. Failures nobody hears about, and Sentry

- [ ] **A failed nightly backup creates no Sentry issue.** `cron.ts` only writes `console.error`,
  which becomes a log line. Fix: `Sentry.captureException(error)` in that `catch`.
- [ ] **If MongoDB is down at startup, the server stays up but serves nothing.** `initServer`
  swallows the error, prints "Server is up", and the cron jobs keep the process alive, so pm2
  sees it as healthy. Reproduced. Fix: remove the `try`/`catch` and `.catch`, so it exits and pm2
  restarts it.
- [ ] **Personal data reaches Sentry.** `beforeSend` redacts only error events. Emails from
  `GET /check-status?email=` are stored in traces, and production traces every request.
  `console.*` arguments go to Sentry Logs: up to 20 emails in `listmonk.service.ts`. Reproduced. Fix: `dataCollection.urlQueryParams: false`,
  and log ids or counts only.
- [ ] **19 `catch` blocks in services log the error and rethrow it.** Each failure is logged twice,
  because `errorWrapper` logs it again. Fix: delete the blocks.

### 3. Same situation, different answer

- [ ] **"Not found" has three answers.** Missing zaposleni, prijava or seminar gives `200 null`
  (update, delete), `204` (delete zaposleni) or `500` (update seminar, create prijava). Reproduced.
  Fix: service returns `null`, route sends 404.
- [ ] **Expected refusals are 500s:** transferring someone who has left the company, deleting a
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
- [ ] **`firmaQueryBuilder.ts`, 268 → about 185 lines.** One
  `contains(text)` helper replaces the repeated `$regex` + `escapeRegex` + `$options`.
- [ ] **`pretrage.service.ts`, 75 → about 20 lines.** The schema already casts every field that is
  copied by hand.
- [ ] **Model types are written by hand next to the schema and disagree with it.** `Zaposleni` lists
  `fax`, `kontaktiran_puta` and `ucesce_na_seminarima`, which the schema doesn't have; optional
  fields are typed as always present. Fix: `InferSchemaType`. Not prototyped; expect type errors
  where a missing value was hidden.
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
