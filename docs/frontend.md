# Frontend (`ied-fe`)

React + Vite + MUI (Emotion engine) + TanStack Query + react-hook-form +
Zustand. Env: `VITE_BE_URL`, `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_FF_RACUNI_V2`
(`src/utils/envVariables.ts`).

## Layout

```
src/
  api/            axios calls, one file per resource (shared instance in interceptors/auth.ts)
  hooks/<domain>/ use<X>Queries.ts, use<X>Mutations.ts — TanStack Query
  pages/          route components (thin)
  components/     feature folders (FirmaForm, Seminari, RacunV2, …)
  store/          Zustand stores (client-only state)
  utils/          env, helpers
```

## Data fetching — the target pattern

```
component → hooks/<domain>/use<X>Queries.ts → api/<x>.api.ts → BE
```

- Read data with `useQuery`, write with `useMutation` + `invalidateQueries`.
- Every action is a `useMutation`, also an export: `queryClient.ts` then shows its result. A failed one
  shows the BE's `message`, or a general text for a 500. Components don't show or log errors. For a
  success text other than "Uspešno sačuvano." set `meta: { successMessage }`.
- Do **not** fetch in `useEffect` + `useState`; several older components do
  (PretrageRacuna, Racuni page). Migrate
  them when you touch them.
- Data is fresh by default: every query reloads when its page opens and when the user returns to the
  browser tab. Firme and seminari open in new tabs, so that's how a change made in one shows in the other.
  Don't turn it off in a hook. A list no screen edits (velicine, stanja, brendovi) says so with
  `staleTime: Infinity`.
- A failed load is reported in `queryClient.ts` too, so a hook or component doesn't have to.
- After a save, a plain `invalidateQueries` is enough: a page that isn't open reloads when it opens.
- Query keys come only from the factories in `hooks/queryKeys.ts`; add new
  keys there and reuse them in queries and mutations.

## State: one owner per piece of data

Server data lives in TanStack Query, filters in a Zustand store, typed text in the form that saves
it. Never keep a second copy: Pretrage had its filters in four places, so the export didn't match
the table.

- Filters are not a form. Pretrage has no search button: inputs write to `filters` in
  `store/pretragaParameters.store.ts`, and the tables, the export and "Zapamti pretragu" read it.
  Tables read it through `useSearchFilters`, which waits until typing stops.
  Seminari works the same, but only that page uses its filters, so they are its `useState` and the
  tables get them through `useDebounced`.
- `localStorage` is only the store's backup for a reload (Zustand `persist`). Components don't touch it.

## Forms

react-hook-form + `zodResolver(<Schema from ied-shared>)`. For multi-section
forms follow `components/RacunV2/` (FormProvider + `useFormContext` per
section, defaults in `schema/`) — it's the reference implementation.

**A form holds only the fields it edits and sends only the ones that changed.**

- Schema: leave out what is saved elsewhere. `FirmaFormSchema` has no `zaposleni`,
  so a zaposleni with bad data can't block saving the firma.
- Editing: send `changedFields(data, dirtyFields)` (`utils/form.ts`). Someone who opened the
  firma an hour ago and changes `telefon` must not put the old `adresa` back.
- The BE schema for an edit is `XFormSchema.partial()`, and the form schema has no
  `.default()`: `partial()` fills defaults in, so renaming a seminar would set its
  prices to 0. Defaults belong to the schema for creating.
- Creating: send everything.
- Plain text fields use `register`, every other input `Controller`. A value kept in
  `useState` next to the form never becomes dirty, so it wouldn't be sent.

## Styling

MUI components + `sx`. Use `styled` from `@mui/material/styles` only for
reusable styled primitives (`components/styled/`). No inline `style={{}}` in
new code. `styled-components` is installed but unused.

## Feature flags

`VITE_FF_RACUNI_V2` gates the `/racuni-v2` route and nav item (`App.tsx`,
`Navigation/ApplicationNavBar.tsx`).
