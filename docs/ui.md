# UI conventions (`ied-fe`)

Users are Serbian-speaking office staff working with large tables of
companies all day. Favour dense, predictable screens over pretty ones.

## Follow these

| Topic | Convention | Example |
|---|---|---|
| Components | MUI only; style with `sx` | everywhere |
| Tables | `material-react-table` (`useMaterialReactTable`) | `Seminari/SeminariTable.tsx` |
| Forms | RHF + zodResolver; multi-section forms like RacunV2 | `RacunV2/` |
| Dialogs | MUI `Dialog`, one component per dialog in `components/Dialogs/` | `Dialogs/PretragaSaveDialog.tsx` |
| Result of an action (save, delete, export) | Shown for every `useMutation` by the app-wide messages: 4 s each, stacked. No own alert or snackbar | `queryClient.ts`, `AppMessage/` |
| Data that didn't load | Shown for every `useQuery` by the same app-wide messages. A list has no own alert; give its table `isLoading` while it has no data, or "no rows" looks like an answer | `queryClient.ts`, `FirmasTable/FirmasTable.tsx` |
| Warnings, a page or a required field that can't work without the data | MUI `<Alert severity=…>` or `helperText` in its place on the screen | `pages/Firma.tsx`, `Seminari/SeminarForm.tsx` |
| A record's page whose record is deleted or has a wrong id | `NotFound` with a link back, chosen by `isNotFound(id, error)` | `pages/Seminar.tsx` |
| Loading | `CircularProgress` (or `Skeleton` for lists) while a query is pending; disable the submit button while a mutation is pending | `pages/Firma.tsx`, `pages/Seminari.tsx` |
| Labels & messages | Serbian, **with** diacritics (`želite`, `obrišete`), sentence case | |
| Dates shown to users | `dd.MM.yyyy` via `formatDatum` / `formatDatumi` (`utils/helpers.ts`), never `format` with a hand-written pattern. A sortable column needs a `sortingFn` on the real date | `Seminari/SeminariTable.tsx` |
| Date pickers | `DatePicker` without `format`: the default is set once, in `main.tsx` | `Seminari/SeminarForm.tsx` |
| Money | `formatMoney` from `ied-shared` | `RacunV2/SummaryPanel.tsx` |
| Number inputs | `Form/NumberField` (`<NumberField {...field} />` in a `Controller`), never `TextField type="number"`; empty is `null`, schema field is plain `z.number()` | `RacunV2/sections/stavke/UslugaStavkaCard.tsx` |

Every screen that loads data needs all three states: loading, error
(shown app-wide, see above), and empty.

## Not decided yet — ask before choosing

These are inconsistent today. Don't invent a new approach and don't spread
one of the existing ones; ask.

- **Delete confirmation** — currently `window.confirm(...)` in 5 places.
  Likely direction: one shared `ConfirmDialog`.
- **Theme** — `src/theme.ts` only sets the shared `Autocomplete` filter; colours
  are hardcoded in places (e.g. `ApplicationNavBar.tsx`).
- **Table defaults** — each table sets its own `enable*` options and there's
  no Serbian localization for material-react-table.

When one of these is decided, move it to the table above.
