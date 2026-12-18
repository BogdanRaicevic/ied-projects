# Mesta hijerarhija — plan

Selecting "Beograd" in Pretrage finds firme in Beograd and in every mesto under
it (Mladenovac, Obrenovac…). Admins add/edit/remove mesta and set their parent.
Open work only. Delete an item when it ships.

## Decided

- `tip`: `"drzava" | "region" | "grad" | "mesto"`. Example tree:
  Srbija (drzava) → Beogradski region (region) → Beograd (grad) → Mladenovac (mesto).
- `postanski_broj` optional (drzava/region have none).
- Saved pretrage keep only the selected ids; children are resolved on every
  search, so mesta added later are included automatically.
- The BE does the expansion; the FE sends only what the user selected.
- Negation (`NEGACIJA.mesto`) excludes the whole subtree.
- Same pattern later for radna mesta / delatnosti (separate plan; they are
  stored as strings on firma/zaposleni today).

## Steps

- [ ] `ied-shared`: `MESTO_TIP` constant, mesto Zod schema with `tip`, `parent`.
- [ ] BE model: `parent`, `tip`, optional `postanski_broj`, index on `parent`.
- [ ] Migration: seed `tip` and `parent` from existing names (re-runnable).
- [ ] BE: `expandMesta(ids)` → ids + all descendants; used in `firmaQueryBuilder`.
- [ ] FE Pretrage autocomplete: group by parent, chip "Beograd (+12)".
- [ ] BE CRUD routes for mesta (POST/PATCH/DELETE), guarded by admin check.
- [ ] FE admin page for mesta (table + form with parent picker and tip).
