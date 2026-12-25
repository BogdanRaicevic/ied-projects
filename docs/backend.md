# Backend (`ied-be`)

Express 5 + Mongoose, run with `tsx` (no build). Entry: `src/server.ts`,
Sentry init in `src/instrument.ts`, env in `src/utils/envVariables.ts`
(names listed in `.example.env`).

## Layers

| Layer | Responsibility | Must not |
|---|---|---|
| `routes/` | Parse/validate request, call one service, choose status code | Query models, contain business rules |
| `services/` | Business logic, DB access | Know about `req`/`res` |
| `queryBuilders/` | Turn search params into Mongo filters/aggregations | Execute queries |
| `models/` | Mongoose schema + indexes | Contain logic |
| `middleware/` | auth, audit, validation, errors | |

## Adding an endpoint

1. Schema in `ied-shared/src/types/<entity>.zod.ts`, export from `index.ts`.
2. Service function in `services/<entity>.service.ts`. Throw a plain
   `Error` for failures (500, captured by Sentry). For not-found or another
   expected outcome throw an `ExpectedError` with the status and a message for
   the user.
3. Route in `routes/<entity>.routes.ts`:

   ```ts
   router.post(
     "/",
     validateRequestBody(EntitySchema),
     async (req, res) => {
       res.status(201).json(await createEntity(req.body));
     },
   );
   ```

   No `try`/`catch`: Express 5 sends thrown errors and rejected promises to
   the error middleware.

   No `req`/`res` annotations and no `req.body as X`: `validateRequestBody`
   types `req.body` from the schema, and Express types `req.params` from the
   route path.

   Add `createAuditMiddleware(Model)` **before** `validateRequestBody`, as
   existing routes do, if changes must appear in the audit log (it reads the
   id from the raw body/params).
4. Mount it in `server.ts` **after** `requireApiAuth`.
5. Add a service test in `tests/services/`.

Paths and verbs: match the router you're editing. Status codes: 201 create,
200 update, 404 not found.

## Mongo

- Ids in bodies and queries must be `zObjectId` in the Zod schema. Ids in the URL are not checked yet
  (see `tech-debt.md`).
- Schema changes to existing data need a migration in `mongo-migrator`.

## Documents

Puppeteer runs as a lazy singleton browser (`pdf.service.ts`). Templates live
in `src/templates/`. Preview HTML for invoices: `templates/invoices/preview/`.
