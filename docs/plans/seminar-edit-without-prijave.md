# Seminar edit must not accept prijave: plan

Delete this file when it ships.

## Why

The "Izmeni seminar" form loads the seminar with its list of people (`prijave`) and
sends the whole list back on save. If a colleague marked a no-show or registered
someone in the meantime, the old list used to overwrite that.

Data is safe today: `updateSeminar` drops the list with `omit(..., ["prijave"])`.
But the fix is in the wrong place. `POST /api/seminari/update/:id` still accepts
`prijave` and silently ignores it, so the next developer will expect it to be saved.

## Rule

Editing a seminar changes only its details. People change only through their own
actions: register, delete, no-show, transfer.

## What to change

Do all of it in one PR.

- [ ] `ied-shared`: add `UpdateSeminarSchema = SeminarSchema.omit({ prijave: true })`
  and its type.
- [ ] Route `/update/:id`: validate with `UpdateSeminarSchema`.
- [ ] `updateSeminar`: take the new type and resolve only `tipSeminara`. Remove the
  `omit` and its comment.
- [ ] `createSeminar`: convert `prijave` here, then delete `prepareSeminarData`
  (it returns `any`).
- [ ] `SeminarForm` and `updateSeminar` in `seminari.api.ts`: don't send `prijave`
  when editing.
- [ ] `seminar.service.updateSeminar.test.ts`: keep "keeps a no-show and a prijava
  added after the edit form was opened". It must still pass.

## Watch out

**Changing only the schema deletes everyone from the seminar.** `prepareSeminarData`
turns a missing list into an empty one (`prijave || []`), and the edit would save
that. Without the `omit`, the service must change together with the schema.

Old browser tabs that still send `prijave` are fine: Zod strips unknown fields.
