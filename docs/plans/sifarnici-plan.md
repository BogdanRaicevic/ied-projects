# Šifarnici — plan

One admin screen to add, rename and delete lookup values: radno mesto, tip
firme, delatnost, mesto, tip seminara, veličina firme, stanje firme.
Page `/sifarnici/:entity`. Open work only. Delete an item when it ships.

## Records hold the lookup `_id`

Each lookup moves from names to `_id` refs first
([lookups-object-id-plan.md](lookups-object-id-plan.md)); radno mesto is done.
Then rename touches only the lookup row; delete still moves every record to
the zamena or the fallback.

## Decided

- Edit and delete never orphan records: the change is applied to every record
  that uses the value.
- Each entity has one **fallback value**: cannot be renamed or deleted,
  searchable like any value. Radno mesto: "nema" (`RADNO_MESTO_FALLBACK`,
  already the zaposleni default). Protected by name, no flag, no migration.
  Tip firme, delatnost, veličina, stanje: a new "nema" row; the migration moves
  empty values to it, and "remove" writes it.
- No unique index; the service rejects names that exist in another case.
- No usage counts: edit and delete dialogs show a plain warning that the
  change applies to every zaposleni and saved pretraga using the value.
- **Edit (rename):** confirm → only the lookup row is renamed.
  Renaming to an existing name → 409, use delete with zamena instead.
- **Delete:** dialog shows the warning and forces a choice, no default:
  - "Zameni sa…": every record moves to the chosen entry, then the row is
    deleted (swap / merge).
  - "Ukloni iz svih zapisa": every record moves to the fallback row, then the
    row is deleted.
- BE: one `replaceEverywhere(oldId, newId)` used by swap and remove.
  Updates records first, the lookup last. No transactions: order and
  idempotency make a failed run safe to repeat.
- BE shape per entity: `POST /`, `PUT /:id`,
  `DELETE /:id?zamenaId=` (omitted = fallback; unknown keys → 400). Existing GETs stay.
- Each entity copies the radno mesto files; finished entities are not refactored
  onto shared code.
- One PR per entity, each branched from `main` after the previous one merges.
- Tip seminara is stored by ObjectId (`seminar.tipSeminara`,
  `pretrage.tipoviSeminara`): rename touches only the lookup. It gets a "nema"
  row like tip firme: seminari without a tip (missing, null, blank, deleted id)
  migrate to it, "remove" and unknown ids on seminar writes store it.
- Mesto is on hold: ObjectId + hierarchy, needs its own plan.

## Open questions

- Saved pretrage on "remove": built as replace with fallback (filter stays
  narrow). Confirm, or drop the value instead (filter gets wider)?
- Shared `ConfirmDialog` + app-wide snackbar now (ui.md "not decided")?
- Log bulk changes in the audit log?
- Who may edit: any signed-in user, or a Clerk role?

## Steps

### Open from the radno mesto PR

- [ ] Remove the Mesta tab (on hold)

### PR: tip firme (on `feat/tip-firme-object-id`)

Used on `firma.tip_firme` and `pretrage.tipoviFirme`, both `_id` now. Copies
the radno mesto files; radno mesto stays untouched.

- [x] ied-shared: `TipFirmeSchema`, strict `DeleteTipFirmeQuerySchema` (`zamenaId` is `zObjectId`)
- [x] BE: create, rename, delete with zamena or "nema" on `/api/tip-firme`
      (`POST /`, `PUT /:id`, `DELETE /:id?zamenaId=`); tests: swap and remove reach
      firme and pretrage, rename touches only the row, "nema" is protected
- [x] FE: tip firme tab: table, add/rename dialog, delete dialog; delete refreshes
      tipovi firmi, firme, pretrage and seminari (the firma report shows the name)
- [x] Manual check: add, rename, delete with zamena and with "nema"

### PR: delatnost (on `feat/delatnost-object-id`)

`firma.delatnost`, `pretrage.delatnosti`: names today, ids after the migration
([lookups-object-id-plan.md](lookups-object-id-plan.md)). Then copy the tip firme
Šifarnici files; tip firme stays untouched.

- [x] BE: create, rename, delete with zamena or "nema" on `/api/delatnost`
- [x] FE: delatnosti tab: table, add/rename dialog, delete dialog; rename refreshes
      delatnosti and seminari (the report prints the name), delete also firme and pretrage
- [ ] Manual check: add, rename, delete with zamena and with "nema"

### PR: veličina firme

`firma.velicina_firme`, `pretrage.velicineFirme`. Model requires
`ID_velicina_firme`, nothing reads it: make it optional in the same PR.

### PR: stanje firme

`firma.stanje_firme`, `pretrage.stanjaFirme`. Service has no sort today; add
it. Firma schema caps it at 50 characters: use `max(50)` in its schema.

### PR: tip seminara (on `feat/sifarnici-tip-seminara`)

`seminar.tipSeminara`, `pretrage.tipoviSeminara`, both ObjectId already.
Copies the tip firme files; tip firme stays untouched.

- [x] Migration `202612201300_tip_seminara_nema.ts`: "nema" row; missing, null,
      blank or deleted id on seminari → "nema"
- [x] BE: `POST /`, `PUT /:id`, `DELETE /:id?zamenaId=` (omitted = "nema"),
      keep `/all-tip-seminara`; duplicate (any case) → 409, "nema" protected;
      unknown id or empty on seminar writes → "nema" (`resolveTipSeminaraId`)
- [x] FE: tip seminara tab: table, add/rename dialog, delete dialog; rename
      refreshes tipovi seminara (screens map id → name from it), delete also
      seminari, firme and pretrage
- [x] Manual check: add, rename, delete with zamena and with "nema"

### Later

- [ ] Mesto (ObjectId + hierarchy)
