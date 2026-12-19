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
- Each entity has one **fallback row** (e.g. "Nije navedeno"), flagged
  `sistemski: true`: cannot be renamed or deleted, searchable like any value.
- Before edit or delete the FE asks `GET /:id/usage` →
  `{ zaposleni: 1240, firme: 830, pretrage: 3 }` and shows it in the dialog.
- **Edit (rename):** "Promena će se primeniti na 1240 zaposlenih i 3 sačuvane
  pretrage." Confirm → lookup renamed and every record updated. Renaming to an
  existing name → 409, use delete with zamena instead.
- **Delete:** dialog shows the counts and forces a choice, no default:
  - "Zameni sa…": every record moves to the chosen entry, then the row is
    deleted (swap / merge).
  - "Ukloni iz svih zapisa": every record moves to the fallback row, then the
    row is deleted.
  - Unused entry (all counts 0): plain confirm.
- BE: one `replaceEverywhere(old, new)` used by rename, swap and remove.
  Updates records first, the lookup last. No transactions: order and
  idempotency make a failed run safe to repeat.
- BE shape per entity: `GET /`, `GET /:id/usage`, `POST /`, `PUT /:id`,
  `DELETE /:id` (body `{ zamenaId?: string }`). Existing GETs stay.
- Build radno mesto fully first; extract shared table and dialogs when the 2nd
  entity lands. Mesto last, with its own plan (ObjectId + hierarchy).

## Open questions

- Fallback label: reuse "nema" for radno mesto, or "Nije navedeno" everywhere?
- Saved pretrage on "remove": replace with fallback (filter stays narrow) or
  drop the value (filter gets wider)?
- Shared `ConfirmDialog` + app-wide snackbar now (ui.md "not decided")?
- Log bulk changes in the audit log?
- Who may edit: any signed-in user, or a Clerk role?

## Steps

- [x] Nav item "Šifarnici" + page with a placeholder per entity
- [ ] Radno mesto: ied-shared schema (`trim().min(1).max(100)`)
- [ ] Radno mesto: migration — trim + merge duplicates, fallback row, unique index
- [ ] Radno mesto: BE usage / create / rename / delete + tests
- [ ] Radno mesto: FE table, edit and delete dialogs
- [ ] Tip firme, delatnost, veličina, stanje (same string pattern)
- [ ] Tip seminara (BE CRUD exists)
- [ ] Mesto
