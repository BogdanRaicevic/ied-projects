# Šifarnici — plan

One admin screen to add, rename and delete lookup values: radno mesto, tip
firme, delatnost, mesto, tip seminara, veličina firme, stanje firme.
Page `/sifarnici/:entity`. Open work only. Delete an item when it ships.

## Why edit and delete are dangerous

Most lookups are copied **as strings** into the records that use them:
`firma.zaposleni[].radno_mesto`, `firma.delatnost / stanje_firme / tip_firme /
velicina_firme`, `pretrage.radnaMesta[]`. Only `mesto` is an ObjectId ref (and
hierarchical). Renaming or deleting only the lookup leaves orphan strings, and
those records drop out of every search.

## Decided

- Edit and delete never orphan records: the change is applied to every record
  that uses the value.
- Each entity has one **fallback value**: cannot be renamed or deleted,
  searchable like any value. Radno mesto: "nema" (`RADNO_MESTO_FALLBACK`,
  already the zaposleni default). Protected by name, no flag, no migration.
- No unique index; the service rejects names that exist in another case.
- No usage counts: edit and delete dialogs show a plain warning that the
  change applies to every zaposleni and saved pretraga using the value.
- **Edit (rename):** confirm → lookup renamed and every record updated.
  Renaming to an existing name → 409, use delete with zamena instead.
- **Delete:** dialog shows the warning and forces a choice, no default:
  - "Zameni sa…": every record moves to the chosen entry, then the row is
    deleted (swap / merge).
  - "Ukloni iz svih zapisa": every record moves to the fallback row, then the
    row is deleted.
- BE: one `replaceEverywhere(old, new)` used by rename, swap and remove.
  Updates records first, the lookup last. No transactions: order and
  idempotency make a failed run safe to repeat.
- BE shape per entity: `POST /`, `PUT /:id`,
  `DELETE /:id?id=` (query `id` = replacement). Existing GETs stay.
- Build radno mesto fully first; extract shared table and dialogs when the 2nd
  entity lands.
- One PR per entity, each branched from `main` after the previous one merges.
- Tip seminara is stored by ObjectId (`seminar.tipSeminara`,
  `pretrage.tipoviSeminara`): rename touches only the lookup; delete still
  needs zamena or remove, or seminari point at a missing id.
- Mesto is on hold: ObjectId + hierarchy, needs its own plan.

## Open questions

- Fallback for tip firme, delatnost, veličina, stanje: firms without a value
  today have the field empty, not "nema". On "remove": write "nema" (searchable,
  but two kinds of empty) or unset the field (one kind of empty, not
  searchable until search supports "empty")?
- Saved pretrage on "remove": built as replace with fallback (filter stays
  narrow). Confirm, or drop the value instead (filter gets wider)?
- Shared `ConfirmDialog` + app-wide snackbar now (ui.md "not decided")?
- Log bulk changes in the audit log?
- Who may edit: any signed-in user, or a Clerk role?

## Steps

### PR: radno mesto (`feat/sifarnici`, ready)

- [x] Nav item "Šifarnici" + page with a placeholder per entity
- [x] Radno mesto: ied-shared schema (`trim().min(1).max(100)`)
- [x] Radno mesto: BE create / rename / delete + tests
- [x] Radno mesto: FE table, add and rename dialog
- [x] Radno mesto: FE delete dialog (zamena or fallback)
- [ ] Remove the Mesta tab (on hold)
- [ ] Try add, rename, swap and remove once in the app, then merge

### PR: shared pieces + tip firme

Used on `firma.tip_firme` and `pretrage.tipoviFirme`.
- [ ] ied-shared: `TipFirmeSchema` like `RadnoMestoSchema`; one shared delete
  query schema `{ id?: string }` (the replacement), radno mesto's
  `radnoMestoId` renamed to `id`
- [ ] BE: one lookup service factory: model, field name, fallback, and how to
  replace a value in firme and pretrage. Radno mesto moves onto it, its tests
  stay green unchanged.
- [ ] BE: one router factory with the same POST / PUT / DELETE and error map;
  keep `GET /` (names) for current callers, add `GET /all` with `_id`
- [ ] BE tests for tip firme: rename and swap reach firma and pretrage
- [ ] FE: `LookupTable`, `LookupDialog`, `LookupDeleteDialog` taking a config
  (label, api path, field, fallback, query keys); radno mesto moves onto them
- [ ] FE: tip firme tab uses them

### PR: delatnost

`firma.delatnost`, `pretrage.delatnosti`. Schema, factory config, one test, tab.

### PR: veličina firme

`firma.velicina_firme`, `pretrage.velicineFirme`. Model requires
`ID_velicina_firme`, nothing reads it: make it optional in the same PR.

### PR: stanje firme

`firma.stanje_firme`, `pretrage.stanjaFirme`. Service has no sort today; add
it. Firma schema caps it at 50 characters: use `max(50)` in its schema.

### PR: tip seminara

`seminar.tipSeminara` (optional), `pretrage.tipoviSeminara`, both ObjectId.
BE CRUD exists (`/create`, `/update/:id`, `/delete/:id`), unique index exists.
- [ ] BE: delete today just removes the row and leaves seminari pointing at a
  missing id. Add zamena: move seminari and pretrage to the new id. Remove:
  unset `tipSeminara` on seminari, pull the id from pretrage (no fallback row
  needed, the field is optional). Tests for both.
- [ ] BE: rename stays as is (no cascade, records hold the id); duplicate → 409
  instead of a Mongo error 500
- [ ] BE: move routes to the shared shape (`POST /`, `PUT /:id`,
  `DELETE /:id?id=`), keep `/all-tip-seminara` for current callers
- [ ] FE: tab uses the shared table and dialogs; rename warning not needed,
  delete dialog the same

### Later

- [ ] Mesto (ObjectId + hierarchy)
