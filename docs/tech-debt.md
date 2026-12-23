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
- **The company page saves whole comments from the browser.** The company form and the
  "kontakt" dialog (`FirmaForm.tsx`) send the comment they loaded earlier, so a line a
  colleague added in the meantime is lost. Fix: the kontakt dialog sends only its new line
  and the backend appends it, as `addPrijavaComment` does; the form sends `komentar` only
  when it was edited.
- **PRIJAVA lines are found by text.** `removePrijavaComment` looks for the person's name
  and the seminar name. If either was renamed, the line stays. If the person was registered
  for two seminars with the same name (17 cases in local data), both lines are removed.
  Fix: match the registration date too, or keep the registration id with the line.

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
