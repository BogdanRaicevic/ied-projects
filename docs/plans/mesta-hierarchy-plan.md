# Mesta hierarchy — plan

Selecting "Beograd" in Pretrage picks Beograd and every mesto under it
(Mladenovac, Obrenovac…); any of them can then be unticked. Admins add/edit/remove mesta and set their parent.
Open work only. Delete an item when it ships.

## Decided

- `tip`: `"drzava" | "region" | "grad" | "mesto"`. Example tree:
  Srbija (drzava) → Beogradski region (region) → Beograd (grad) → Mladenovac (mesto).
- `postanski_broj` optional (drzava/region have none).
- Seed: "Novi Sad, Petrovaradin" → parent "Novi Sad" (tip grad, created if
  missing). Names without a comma (Obrenovac) get no parent; admins set it.
- The FE sends every picked id ("Beograd without Obrenovac" = Beograd + its
  other mesta); the BE matches them exactly, no expansion. A mesto added under
  Beograd later is not in old saved pretrage.
- Chip per picked group: "Beograd 53", or "Beograd 33/53" when part of it.
- Negation (`NEGACIJA.mesto`) excludes exactly the picked ids.
- Same pattern later for radna mesta / delatnosti (separate plan; they are
  stored as strings on firma/zaposleni today).

## Steps

- [x] `ied-shared`: `MESTO_TIP` constant, mesto Zod schema with `tip`, `parent`.
- [x] BE model: `parent`, `tip`, optional `postanski_broj`.
- [x] Migration: seed `tip` and `parent` from existing names (re-runnable).
- [x] FE `HierarchyPicker`: MUI Autocomplete, list virtualized with
  `@tanstack/react-virtual`, behind `VITE_FF_HIERARCHY_PICKER` as "Mesta (novo)".
- [ ] Try it with real data; then delete the old mesta picker and the flag.
- [ ] BE CRUD routes for mesta (POST/PATCH/DELETE), guarded by admin check.
- [ ] FE admin page for mesta (table + form with parent picker and tip).
