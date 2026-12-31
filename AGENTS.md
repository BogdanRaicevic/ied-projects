# IED Monorepo — Agent Instructions

Internal CRM for an education company (and its sister brands): companies
(firme) and their employees, seminar registrations, invoices and attendance
certificates. Domain language is **Serbian** — read
[docs/domain-glossary.md](docs/domain-glossary.md) before touching business
logic.

## Workspaces

| Path | What | Stack |
|---|---|---|
| `ied-be/` | REST API | Express 5, Mongoose 9, Clerk, Sentry, Zod, Puppeteer, Handlebars |
| `ied-fe/` | SPA | React, Vite, MUI, Clerk, TanStack Query, react-hook-form, Zustand |
| `ied-shared/` | Zod schemas, constants, invoice calculators | Zod (consumed as **TS source**, no build step) |
| `mongo-migrator/` | One-way MongoDB data migrations | Mongoose, tsx |

pnpm workspaces + Turborepo, Node version in `.nvmrc`.

## Commands

Run from the repo root unless noted.

```sh
pnpm install
pnpm dev                       # BE (:8000) + FE (vite) in watch mode
pnpm typecheck                 # all workspaces
pnpm lint:error                # Biome, errors only — this is what CI runs
pnpm test:run                  # vitest (ied-be needs mongodb-memory-server)
pnpm -F ied-be test:run tests/services/firma.service.test.ts   # one file (no `--`)
pnpm -F <workspace> biome:check   # format + lint + organize imports (writes)
pnpm fallow dead-code          # unused files/exports/deps
pnpm fallow                    # + duplication and complexity
pnpm -F mongo-migrator dev     # HUMANS ONLY: runs migrations against MONGO_URI
```

**Before you say a change is done:** `pnpm typecheck && pnpm lint:error` and
the tests of the workspace you touched must pass. If you changed `ied-shared`,
that means FE and BE too — they import its source directly. If a check fails
for a reason unrelated to your change, say so; don't silence it. CI runs
build, lint and test on every PR to `main`.

## Where things go

- **Shared shape of an entity** (request body, form values) → Zod schema in
  `ied-shared/src/types/<entity>.zod.ts`, exported from `ied-shared/src/index.ts`.
  BE validates with it, FE forms resolve with it. Never redefine it locally.
  Dates: `zDate()` / `zOptionalDate()` (`date.zod.ts`), `zTypedDate()` for one
  a user types and saves, never bare
  `z.coerce.date()` — it turns `null` into 1970-01-01. Numbers typed in a
  form: plain `z.number()` + `Form/NumberField` — `z.coerce.number()` turns
  an empty field into 0. Coerce only query params, and declare the input:
  `z.coerce.number<number | string>()`. Forms with a resolver:
  `useForm<z.input<typeof S>, unknown, z.output<typeof S>>` — no casts.
  A form holds only the fields it edits; an edit sends only the changed ones.
- **BE endpoint** → `routes/<x>.routes.ts` (HTTP only: validate, call service,
  respond) → `services/<x>.service.ts` (business logic + DB) →
  `models/<x>.model.ts`. Complex filters go in `queryBuilders/`.
- **FE server data** → `api/<x>.api.ts` (axios call) → `hooks/<x>/use<X>Queries.ts`
  / `use<X>Mutations.ts` (TanStack Query) → component. Components must not
  call `api/*` directly (some old ones do).
- **DB data change** → new file `mongo-migrator/src/migrations/YYYYMMDDHHmm_snake_name.ts`
  exporting `up(db)`. There is no `down` and no transaction: a migration that
  fails halfway is re-run from the start next time, so make it safe to re-run.
  Never edit a migration that has already run in production — add a new one.
  Never change data directly (shell, MCP, scripts) — only through a migration.
  Indexes are declared in the model and Mongoose creates them at startup;
  dropping one needs a migration.

- **UI** → read [docs/ui.md](docs/ui.md) before building or changing a screen.

Details: [docs/backend.md](docs/backend.md), [docs/frontend.md](docs/frontend.md),
[docs/testing.md](docs/testing.md), [docs/architecture.md](docs/architecture.md).

## How to work in this repo

- **Ponytail, ultra level, on every coding task** — read and follow the
  `ponytail` skill before writing or reviewing code.
- **Branch per task, one concern per PR.** For anything bigger than a small
  fix, propose a plan first and wait for approval.
- **Do only what the task asks.** If you spot another problem, add it to
  [docs/tech-debt.md](docs/tech-debt.md) and mention it at the end — don't
  fix it in the same change.
- **Reviewing a PR:** don't report what `docs/tech-debt.md` already lists,
  unless the PR makes it worse. Say how likely a problem is in daily use.
- **Ask before deciding direction.** New dependency, new pattern or folder,
  changed API shape, changed data model, deleting a feature: stop, propose
  it with a recommendation, and wait. Don't pick silently.
- **Follow the code around you** unless this file says that pattern is a
  known mistake.
- Changing an API response or a shared Zod schema means updating both BE and
  FE in the same change.

## Rules

- Keep domain names in Serbian, matching existing code (`firma`, `zaposleni`,
  `prijava`, `racun`). Don't translate identifiers to English.
- Every search over typed text ignores case and diacritics, in both directions
  ("Cacak" and "Čačak" find each other). BE: `contains(text)`, or
  `searchPattern(text)` inside a bigger regex (`ied-be/src/utils/utils.ts`);
  both escape user input, so never put a raw string in `$regex`. FE:
  `Autocomplete` does it through `src/theme.ts`; elsewhere use `normalize`
  from `HierarchyPicker/tree.ts`.
- Validate every request body with `validateRequestBody(Schema)` and every
  query with `const q = Schema.parse(req.query)` inside the handler (a
  `ZodError` becomes a 400 in `zodErrorHandler` and stays out of Sentry).
  Use the parsed value only — never cast or re-parse `req.query`. Don't pass
  `req.body` straight into Mongoose.
- Errors: services throw a plain `Error` with a message a developer can act
  on — it becomes a **500** and Sentry captures it. A `ZodError` becomes a
  400. For an expected outcome (not found, duplicate), the service throws
  `new ExpectedError(404, "Firma nije pronađena.")` (`utils/expectedError.ts`):
  the user reads that message and Sentry skips it. On a Mongoose query use
  `.orFail(() => new ExpectedError(…))`. Routes don't check for `null`.
- Don't wrap route handlers in `try`/`catch` to call `next(error)`:
  Express 5 already passes thrown errors and rejected promises to the error
  middleware (`zodErrorHandler`, then `errorWrapper`; Sentry captures at the
  throw site). Catch only to recover or to rethrow with context
  (`throw new Error("…", { cause })`); never catch and answer a 500
  yourself — that hides the error from Sentry.
- Services don't catch just to log and rethrow: `errorWrapper` already logs
  every error once. `Sentry.captureException` belongs only where an error is
  swallowed on purpose (a cron job, a best-effort step after the main write).
- `console.*` goes to Sentry Logs unredacted: log ids and counts, never
  records, emails or request bodies.
- An endpoint that names one record answers 404 when it's missing, never
  `200 null`. Every error body is `{ message }`.
- One way to do each thing. Old code that breaks these rules is listed in
  `docs/tech-debt.md`: don't copy it.
- Every `/api/*` route is behind `requireApiAuth` (Clerk). Don't mount
  routes before it in `server.ts`.
- Biome is the only formatter/linter. Run `biome:check` instead of formatting
  by hand.
- Commits follow Conventional Commits (`feat:`, `fix:`, `chore:` …) —
  semantic-release derives versions and `CHANGELOG.md` from them. Never edit
  `CHANGELOG.md` or the root `version` by hand.
- Never read or print `.env` files, by any means (editor, `cat`, `grep`,
  `env`); use `.example.env` to learn variable names. For Codex this line is
  the only protection.
- Invoices exist in two versions: **v1** (`/racuni`, docx templates, persisted)
  is live; **v2** (`/racuni-v2`, behind `VITE_FF_RACUNI_V2`, Handlebars →
  Puppeteer PDF, not persisted yet) is in progress. Plan:
  [docs/plans/racuni-v2-plan.md](docs/plans/racuni-v2-plan.md). New invoice
  work goes into v2 unless asked otherwise.

## Skills

Project skills live in `.agents/skills/` (Claude reads them via symlinks in
`.claude/skills/`), pinned in `skills-lock.json`. Restore on a fresh clone with
`npx skills experimental_install`.

| Skill | Use for |
|---|---|
| `ponytail` | Every coding task (see "How to work") |
| `tanstack-query-best-practices` | Query keys, mutations, invalidation in `ied-fe` |
| `mongodb-schema-design` | Changing Mongoose models / data shape |
| `vercel-react-best-practices` | Re-renders, effects, bundle size in `ied-fe` |

`ied-fe` is a client-only Vite SPA: ignore skill rules about SSR, RSC,
hydration, server actions or Next.js. This file and `docs/` win over a skill
when they disagree — e.g. don't change the existing `QueryClient` defaults in
`queryClient.ts` unless asked.
