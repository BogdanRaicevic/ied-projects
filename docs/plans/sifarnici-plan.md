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
  `DELETE /:id?radnoMestoId=`. Existing GETs stay.
- Build radno mesto fully first; extract shared table and dialogs when the 2nd
  entity lands. Mesto last, with its own plan (ObjectId + hierarchy).

## Open questions

- Fallback label: reuse "nema" for radno mesto, or "Nije navedeno" everywhere?
- Saved pretrage on "remove": built as replace with fallback (filter stays
  narrow). Confirm, or drop the value instead (filter gets wider)?
- Shared `ConfirmDialog` + app-wide snackbar now (ui.md "not decided")?
- Log bulk changes in the audit log?
- Who may edit: any signed-in user, or a Clerk role?

## Steps

- [x] Nav item "Šifarnici" + page with a placeholder per entity
- [x] Radno mesto: ied-shared schema (`trim().min(1).max(100)`)
- [x] Radno mesto: BE create / rename / delete + tests
- [x] Radno mesto: FE table, add and rename dialog
- [ ] Radno mesto: FE delete dialog (zamena or fallback)
- [ ] Tip firme, delatnost, veličina, stanje (same string pattern)
- [ ] Tip seminara (BE CRUD exists)
- [ ] Mesto
