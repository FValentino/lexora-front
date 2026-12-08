# 13 — Lexora backend branch status (ML-02 to ML-09)

**Role:** technical source of truth. **Audience:** reviewers deciding what to integrate and in what order. **Evidence:** read-only branch audits, the 15-task rubric, the global `AGENTS.md` audit, and report 12. No repository file, branch, index or worktree was modified.

**Scope:** ML-02 through ML-09 only. ML-10 through ML-16 are out of scope and are not scored here. ML-12 (tests) is out of scope but remains a release blocker referenced by earlier docs.

The branches are three ownership islands, not a release candidate. `main` and `develop` are the same untouched commit (`30b16be`) with four scaffold files, so they own no feature work. `ramaMartin` (`9939075`) owns the database/auth foundation, user management and the model catalog up to ML-04. `feat/ML-05-busqueda-fuentes` (`484c088`, then `9110960`) inherits all of that and uniquely owns sources, source associations, zero-result logging and URL normalization. `feat/casos-y-membresias` (`fe8f2d2`, forked from `eee2dda`) owns the ML-09 case endpoints and a direct-`pg` stack, but lacks ML-04 and breaks cookie authentication. No task is COMPLETE on any branch: the highest task score is 75.00% (ML-04), and the best-of merge ceiling across these eight tasks is 33.85%. For a user this means login, library and cases cannot be demonstrated end to end; for the team it means integration is a design decision, not a merge command.

## Quick path

1. Pin `feat/ML-05-busqueda-fuentes` as the integration base: it contains `ramaMartin`, including ML-04; do not start from `feat/casos-y-membresias` because it forks before ML-04.
2. Port ML-09 onto that base using the canonical `case_members` schema and shared authentication; do not merge the cases branch as-is.
3. Settle the invisible contracts first: one `DataSource`, reversible migrations, Session Pooler for the app, central authorization and DTO/mappers at the API boundary.
4. Then close ML-02..ML-05 and ML-09, followed by ML-06..ML-08 against one pinned login path; sign off only with the Done criteria checklist below.

## Scoring contract

| Item | Rule |
| --- | --- |
| Formula | `(PASS + 0.5 * PARTIAL) / total checks` per task |
| COMPLETE | Every check PASS; no task reaches this state on any branch |
| Scope counted here | 8 tasks: ML-02, ML-03, ML-04, ML-05, ML-06, ML-07, ML-08, ML-09 |
| Verification reality | No test files and no `app/` directory exist on any of the five branches |

## Score matrix — ML-02 to ML-09

Values are percentages. Columns: `main` | `develop` | `ramaMartin` | `feat/ML-05-busqueda-fuentes` | `feat/casos-y-membresias`.

| Task | main | develop | ramaMartin | feat/ML-05-busqueda-fuentes | feat/casos-y-membresias |
| --- | ---: | ---: | ---: | ---: | ---: |
| ML-02 | 0 | 0 | 37.50 | 37.50 | 43.75 |
| ML-03 | 0 | 0 | 56.25 | 50.00 | 31.25 |
| ML-04 | 0 | 0 | 75.00 | 75.00 | 0 |
| ML-05 | 0 | 0 | 43.75 | 62.50 | 6.25 |
| ML-06 | 0 | 0 | 0 | 0 | 0 |
| ML-07 | 0 | 0 | 0 | 0 | 0 |
| ML-08 | 0 | 0 | 0 | 0 | 0 |
| ML-09 | 0 | 0 | 16.67 | 16.70 | 33.33 |
| **Subset average (8 tasks)** | **0.00** | **0.00** | **28.65** | **30.21** | **14.32** |
| **Backend-only subset (ML-02/03/04/05/09)** | **0.00** | **0.00** | **45.83** | **48.34** | **22.92** |

Best-of merge ceiling across the eight tasks: **33.85%**. Picking the best branch per task and stacking them does not produce a release; shared contracts must be unified first.

## Branch status

### `main` — `30b16be`

**Currently has**

- Four tracked paths only: `.gitignore`, `package.json`, `pnpm-lock.yaml`, `tsconfig.json`.
- `package.json:5` points `main` at an absent `index.js`; `package.json:7` is an always-failing test stub; `package.json:20-24` declares only TypeScript tooling.
- `tsconfig.json:5-6` expects a missing `./src`; `tsconfig.json:11` sets invalid `target: "blunder"`.
- `.gitignore:20-23` ignores `.env` variants; no connection code reads them.

**Missing to finish ML-02..ML-09**

- [ ] All ML-02 checks: DataSource, migration scripts, UUID extension, users/jurisdictions tables and entities, seeded Corrientes, login, cookie/logout/me, auth middleware and two dev users.
- [ ] All ML-03 checks: password change, user lifecycle, central authorization, visibility on models, case membership, 404 policy and authorization documentation.
- [ ] All ML-04 checks: categories hierarchy, models table, stored `tsvector`, indexes with sample data, model CRUD, category/jurisdiction lists, visibility change and review marking.
- [ ] All ML-05 checks: Spanish FTS, relevance, filters, zero-result log, accent tests, sources/model_sources, source CRUD and associations.
- [ ] All ML-06, ML-07 and ML-08 checks: `app/` pages, layout, login form and guard, shared components, library, detail, editor, DOCX export and states.
- [ ] All ML-09 checks: cases/case_members migrations, owner insertion, case CRUD, membership-filtered list, collaborator routes and owner verification.

**Risk**

- **CRITICAL** — what happens: the branch is a four-file scaffold while sibling branches hold all feature work → why it matters: treating `main` as a merge target without first choosing a base produces a broken application and hides that no epic is closed → how it is fixed: keep `main` as the final target and integrate from `feat/ML-05-busqueda-fuentes` after the contracts in Decisions are settled → how to verify it closed: `git ls-tree -r --name-only main` shows the integrated vertical slices and the Done criteria pass on that commit.
- **WARNING** — what happens: `tsconfig.json:11` sets an invalid target and `package.json:5` references a nonexistent entry point → why it matters: the scaffold cannot compile or run, so any scoring done on this branch is meaningless → how it is fixed: replace the scaffold config during integration with a valid strict TypeScript config and a real entry point → how to verify it closed: `pnpm exec tsc --noEmit` passes and the app starts.

### `develop` — `30b16be`

**Currently has**

- Same tree hash as `main` (`24712c0...`); `git diff develop main` is empty; zero unique commits.
- `package.json:7` test stub, `package.json:20-24` TypeScript-only devDependencies; `pnpm-lock.yaml:1-14` pins toolchain only.
- `tsconfig.json:5,11` missing `src` root and invalid target; `.gitignore:20-24` handles secret hygiene only.

**Missing to finish ML-02..ML-09**

- [ ] The same complete ML-02..ML-09 checklist listed for `main`; no check on this branch has positive evidence.
- [ ] Integration mechanics: merge the chosen feature line here, resolve divergent auth/model/case implementations, then re-run the rubric on the result.

**Risk**

- **CRITICAL** — what happens: `develop` is identical to `main` and has no integration history → why it matters: there is no place where two features have ever been verified together, so branch-level scores cannot be added → how it is fixed: make `develop` the integration branch only after one consistent base and one DB/auth contract exist → how to verify it closed: a merge commit on `develop` contains the chosen slices and the full ML-02..ML-09 rubric is re-scored against it.

### `ramaMartin` — `9939075`

**Currently has**

- `src/config/data-source.ts:9-15` exports one TypeORM `AppDataSource` with `url: env.DATABASE_URL`; `src/config/env.ts:20` is env-driven; `supabase/config.toml:60-62` enables migrations.
- Login at `src/routes/auth.routes.ts:10` with hash verification in `src/services/auth.service.ts:14-25` and 401 at `src/controllers/auth.controller.ts:25`; cookie flags at `src/controllers/auth.controller.ts:10-15`; guard at `src/middlewares/authenticate.ts:5-37`.
- Password change at `src/routes/auth.routes.ts:13` and `src/services/auth.service.ts:79-89`; user routes at `src/routes/users.routes.ts:10-17`; admin guard at `src/middlewares/authorize.ts:3-13`.
- Models table at `supabase/migrations/20261105005853_create_models.sql:2-22`, Spanish vector expressions at `:26-33`, category tree at `src/routes/categories.routes.ts:17` and `src/services/categories.service.ts:27-46`, jurisdictions at `src/routes/jurisdictions.routes.ts:12`, visibility PATCH at `src/routes/models.routes.ts:34`, review fields at `src/services/models.service.ts:295-301`.
- Search primitives `plainto_tsquery('spanish', ...)` at `src/services/models.service.ts:111-121` and `ts_rank` at `:128-140`; case schema at `supabase/migrations/20261102010631_create_cases.sql:1-16` and `20261102010750_create_case_members.sql:1-16`.

**Missing to finish ML-02..ML-09**

- [ ] ML-02: `CREATE EXTENSION` migration, migration generate/run/revert scripts, `users` CREATE TABLE, user→jurisdiction relation, migration docs, pinned `/api/auth/login`, server-side logout invalidation, common dev user and documented credentials.
- [ ] ML-03: deactivate route, exported `canRead`/`canWrite`/`isAdmin`, membership helper with owner/member distinction mounted on case reads, case detail 404 path, authorization documentation.
- [ ] ML-04: stored `tsvector` column, self-relation and cycle checks for categories, sample data, and central authorization on model routes.
- [ ] ML-05: zero-result log, accent/unaccent tests, `model_sources`, source CRUD/routes and source inclusion in model detail.
- [ ] ML-06, ML-07, ML-08: no `app/` pages, login UI, library, editor or DOCX conversion (all checks FAIL).
- [ ] ML-09: owner insertion on create, case CRUD routes, membership-filtered list, add/revoke collaborator routes and server-side owner check.

**Risk**

- **CRITICAL** — what happens: `src/services/case.service.ts:6-12` returns only a boolean and `src/middlewares/verifyCaseMembership.ts:4` is unmounted and would answer 403 → why it matters: case isolation and the required 404 policy are unenforceable, which is the core of ML-03/ML-09 → how it is fixed: move membership checks into `backend/shared/authorization/require-case-member.ts`, distinguish owner from member, mount it on every case route and map denial to 404 → how to verify it closed: integration tests show member/owner success, non-member 404 and no case data in the response.
- **WARNING** — what happens: login is mounted at `/api/v1/auth/login` (`src/routes/auth.routes.ts:10`, `src/app.ts:17`) while the rubric pins `/api/auth/login` → why it matters: the ML-06 login form will call a path that does not exist → how it is fixed: pin one prefix in a shared route contract and expose the pinned path → how to verify it closed: a request to the pinned path returns 200 with valid credentials and the frontend calls the same path.
- **WARNING** — what happens: `src/config/database.ts:8-11` creates a second `pg.Pool` alongside the `DataSource`, and `src/config/data-source.ts:15` declares `migrations: []` → why it matters: two owners of connection lifecycle and an empty migration list make environment behavior unpredictable → how it is fixed: keep one `backend/shared/database/data-source.ts`, register migrations there and remove the second client from application code → how to verify it closed: exactly one `new DataSource`, no `new Pool` outside infrastructure, and up/down migration smoke tests pass.

### `feat/ML-05-busqueda-fuentes` — `9110960`

**Currently has**

- Everything from `ramaMartin` (ancestor `9939075`), including ML-04 and the Spanish FTS query code.
- `src/routes/sources.routes.ts:13-19` source CRUD; `src/controllers/sources.controller.ts:28-96`; URL normalization and advisory-lock duplicate detection at `src/services/sources.service.ts:30-40,132-165,223-257`.
- `src/entities/Source.ts:3-40` and `src/entities/ModelSource.ts:5-22`; migrations `supabase/migrations/20261113124230_create_search_logs.sql:1-7` and `20261113125324_create_model_sources.sql:1-6`.
- `src/services/model-sources.service.ts:46-103` checks existence/permission, rejects duplicates and keeps the source on dissociation (`:105-141`); model detail includes sources at `src/services/models.service.ts:222-248`.
- Zero-result insert at `src/services/models.service.ts:157-169` and `ts_rank` ordering at `:127-139`.

**Missing to finish ML-02..ML-09**

- [ ] ML-02: UUID extension migration, run/revert scripts, migration docs, pinned login path, logout invalidation, common dev user.
- [ ] ML-03: deactivate, central read/write/admin helper, owner/member distinction, mounted case guard, 404 policy, documentation; remove the admin bypass at `src/services/models.service.ts:209`.
- [ ] ML-04: stored `tsvector`, real category self-relation and cycle checks, sample data.
- [ ] ML-05: filters in `search_logs` (`20261113124230_create_search_logs.sql:1-7` has no filters column), accent/unaccent tests, `Source`/`ModelSource` registered in `AppDataSource`, source authorization, `@ManyToMany` relation.
- [ ] ML-06, ML-07, ML-08: no `app/` pages, library UI, editor or DOCX conversion.
- [ ] ML-09: no case routes or controller (`src/app.ts:17-23` mounts no cases router); owner insertion, CRUD, list filter, collaborator routes and verification all missing.

**Risk**

- **CRITICAL** — what happens: `src/entities/Source.ts` and `src/entities/ModelSource.ts` are not registered at `src/config/data-source.ts:14`, and `src/controllers/sources.controller.ts:28-96` has no admin/ownership checks → why it matters: associations may fail at runtime and source listing can expose private sources, which breaks ML-05 and ML-03 → how it is fixed: register both entities in `backend/shared/database/data-source.ts` and route source operations through one authorization helper → how to verify it closed: integration tests show authorized CRUD, 404/403 for unauthorized callers, and sources present in model detail.
- **WARNING** — what happens: the FTS commit `484c088` is whitespace-only in `src/services/models.service.ts` while the real FTS code came from `9939075` → why it matters: commit messages cannot be used as completion evidence; a reviewer may credit work twice → how it is fixed: attribute evidence to paths and lines, not commit titles, in the score matrix → how to verify it closed: each PASS/PARTIAL in the matrix links to a `path:line` in this report.
- **WARNING** — what happens: `src/services/models.service.ts:339` lines and `src/services/sources.service.ts:324` lines exceed the 300-line cap → why it matters: query building, filtering and mutation are mixed in files that are hard to review safely → how it is fixed: split into per-use-case files under `backend/features/models/services/` and `backend/features/sources/services/` → how to verify it closed: every `.ts` file is at or below 300 lines.

### `feat/casos-y-membresias` — `fe8f2d2`

**Currently has**

- `src/config/database.ts:8-11` exports a single `pg.Pool` with `connectionString: env.DATABASE_URL` and `max: 10`; no TypeORM dependency.
- Auth behavior: `src/routes/auth.routes.ts:10`, hash comparison in `src/services/auth.service.ts:8-28`, 401 at `src/controllers/auth.controller.ts:24-31`, cookie flags at `:10-15`, `/me` at `:45-50`, clearCookie at `:62-68`.
- User management at `src/routes/users.routes.ts:10-17`; admin guard at `src/middlewares/authorize.ts:3-13`.
- Case schema at `supabase/migrations/20261102010631_create_cases.sql:1-17` and `20261102010750_create_case_members.sql:1-17`; case routes at `src/routes/cases.routes.ts:5-8`; create/list controllers at `src/controllers/cases.controllers.ts:18-25` and `:43-49`.
- `src/services/case.service.ts:4-17` reads `case_members`; `src/middlewares/verifyCaseMembership.ts:4-23` exists but is not mounted.

**Missing to finish ML-02..ML-09**

- [ ] ML-02: TypeORM `DataSource`, UUID extension, run/revert scripts, `users` CREATE TABLE, migration docs, pinned login path, common dev user.
- [ ] ML-03: models/visibility, central read/write/admin set, owner/member distinction, model and case detail 404 paths, authorization documentation.
- [ ] ML-04: entire catalog: categories, models table, `tsvector`, indexes, CRUD, category/jurisdiction lists, visibility change and review marking — all 8 checks FAIL.
- [ ] ML-05: FTS, relevance, filters, zero-result log, accent tests, `model_sources`, source CRUD and associations; only `sources` table evidence exists (`supabase/migrations/20261031233519_create_sources.sql:1-31`).
- [ ] ML-06, ML-07, ML-08: no `app/` pages, library UI, editor or DOCX conversion.
- [ ] ML-09: owner insertion, case read-by-id/edit/archive, membership-filtered list against `case_members`, add/revoke routes and server-side owner check.

**Risk**

- **CRITICAL** — what happens: `src/app.ts:13-20` drops `cookieParser()` while `src/middlewares/authenticate.ts:7` reads `req.cookies?.lexora_session`, and controllers read `req.user?.id` (`:16,41`) while middleware writes `res.locals.userId` (`:33`) → why it matters: every protected route returns 401 and, if bypassed, owner id is undefined → how it is fixed: restore cookie parsing in `backend/shared/middlewares/`, use one typed authenticated context, and have case controllers consume it → how to verify it closed: an integration test logs in, sends the cookie to `/api/cases` and asserts 201 with the authenticated UUID as owner.
- **CRITICAL** — what happens: `src/controllers/cases.controllers.ts:19` inserts `owner_id` and `:46-48` joins `public.case_collaborators`, while the migration defines `created_by` and `case_members` → why it matters: create/list fail at runtime with schema errors; this is silent drift, not a compile error → how it is fixed: delete `src/scripts/init-db-ts`, adopt the migration schema and put SQL in `backend/features/cases/repositories/case-repository.ts` with DTOs in `backend/features/cases/types/` → how to verify it closed: no `owner_id`/`case_collaborators` hits remain and an integration test inserts and lists a case on a clean migrated database.
- **CRITICAL** — what happens: this branch forks from `eee2dda` before ML-04 and rewrites `case.service.ts` to raw `pg` → why it matters: merging it into the chosen base would drop the catalog and reintroduce a second DB stack → how it is fixed: port only the ML-09 use cases onto `feat/ML-05-busqueda-fuentes` and keep the TypeORM/DataSource contract → how to verify it closed: the integrated tree has ML-04 scores of 75.00, ML-05 scores of 62.50 and no direct `pg` import outside infrastructure.

## Decisions that change the integration

| Decision | Reason | Cost if deferred | Observable done criteria |
| --- | --- | --- | --- |
| Use `feat/ML-05-busqueda-fuentes` as the base; port ML-09 from the cases branch | It is a strict superset of `ramaMartin` and owns the highest ML-04/ML-05 evidence | Starting from `feat/casos-y-membresias` discards ML-04 and forces a rewrite of the DB layer | Integrated tree keeps the ML-04 and ML-05 path evidence listed above |
| One connection owner at `backend/shared/database/data-source.ts`; Session Pooler for the app, Direct Connection for migrations | A pooler is a reception desk that reuses a small staff instead of hiring one person per visitor; without that choice, TLS and connection limits are guessed per environment | Work passes locally and fails at deploy or under load | Startup log shows TLS on outside development, pool size from env, one `initialize()` call and one `new DataSource` |
| Migrations become reversible TypeORM migrations in `backend/shared/database/migrations/` | A migration is a labeled recipe for rebuilding a database; a one-way recipe is like a locked door when a release must be undone | Conflicting SQL files replay badly and there is no rollback path | `up` then `down` twice on a clean database succeeds; no duplicate `full_name` or misspelled `jurictions` chain remains |
| Centralize authorization and add DTO/mappers before UI work | One reception desk checking credentials beats a different lock on every door; 404 for private resources avoids confirming existence | Each new endpoint invents its own rule and leaks schema fields | `backend/shared/authorization/` is mounted on all case/model routes; controllers return DTO-only keys |
| Pin `/api/auth/login` before ML-06 | The frontend and backend currently disagree on the prefix | The login button ships calling a nonexistent route | One route contract file and a passing request to the pinned path |

## Cross-branch problems and required fixes

- **CRITICAL** — what happens: `src/scripts/seed-user.ts:4-5` hardcodes `admin@lexora.com` / `LexoraAdmin2026!` and grants platform admin on `ramaMartin`, `feat/ML-05-busqueda-fuentes` and `feat/casos-y-membresias` → why it matters: the credential is in git history and is a predictable admin entry point in any environment running the seed → how it is fixed: move seeding to `backend/shared/database/seeds/admin.seeder.ts`, read `ADMIN_EMAIL`/`ADMIN_PASSWORD` from validated env, refuse to run without them and rotate the exposed secret → how to verify it closed: no branch contains the literal password and the seed fails fast when env vars are absent.
- **CRITICAL** — what happens: `src/controllers/cases.controllers.ts:2,25,28,47,51-52` imports the pool, runs SQL and returns `result.rows` directly, with an `any` index signature at `:5-10` → why it matters: there is no seam for authorization or validation and the API contract becomes the database schema → how it is fixed: controller → `backend/features/cases/services/create-case.use-case.ts` / `list-cases.use-case.ts` → `backend/features/cases/repositories/case-repository.ts`, with `CaseDTO` and `toCaseDTO` in `backend/features/cases/types/` → how to verify it closed: no `pool`/`result.rows` in controllers and a test asserts DTO-only response keys.
- **WARNING** — what happens: `ramaMartin:src/services/models.service.ts:207` and `feat/ML-05-busqueda-fuentes:src/controllers/models.controller.ts:53` pass ORM entities to `res.json`, and only `src/dtos/auth.dto.ts` exists with no mapper → why it matters: renaming a column breaks clients and internal fields can leak → how it is fixed: add `backend/features/models/types/model.dto.ts` + `toModelDTO` and equivalent files under `backend/features/users/types/` and `backend/features/cases/types/` → how to verify it closed: no controller returns an entity or raw row and API tests match the DTO keys.
- **WARNING** — what happens: `src/app.ts:1-5` on the cases branch declares a custom `express` module with `const express: any`, and all functional branches cast secrets with `JWT_SECRET!` → why it matters: `strict: true` is neutralized, so malformed input and missing secrets surface at request time → how it is fixed: install proper typings, define `AuthContext` in `backend/shared/types/` and read secrets only through `backend/shared/config/env.ts` → how to verify it closed: `pnpm exec tsc --noEmit` passes and no `any`/`JWT_SECRET!` patterns remain under `backend/`.
- **WARNING** — what happens: migrations are forward-only loose SQL (`supabase/migrations/20261031170806_create_users_table.sql:16-20` and `20261031171216_update_users_schema.sql:9,21-25` duplicate work; `20261031232424_create_jurisdictions.sql:1-15` creates misspelled `jurictions`), while `src/config/data-source.ts:15` has `migrations: []` → why it matters: a clean database may not reproduce and there is no supported rollback → how it is fixed: squash the chain into reversible TypeORM migrations and keep Supabase SQL as local bootstrap only → how to verify it closed: `supabase db reset` applies one coherent chain and up/down runs twice cleanly.

## Global AGENTS.md compliance

Legend: **M/D** = `main`/`develop`, **RM** = `ramaMartin`, **ML05** = `feat/ML-05-busqueda-fuentes`, **CAS** = `feat/casos-y-membresias`. Each non-conformance above is also recorded with the required severity shape.

`AGENTS.md:32` requires loading the `typeorm-backend-standards` skill for DataSource, entities, repositories, migrations and connection configuration. The registry at `.atl/skill-registry.md:17-31` does not list it; per the registry protocol at `:33-38`, `skill_resolution: none`. No DB skill was loaded for this report, and none was needed because this is read-only documentation.

| AGENTS rule | State by branch | Concrete change and target path | Verify closed |
| --- | --- | --- | --- |
| Single exported `DataSource` singleton (`:68-75`) | M/D: none; RM/ML05: one `DataSource` plus a second `pg.Pool` (`src/config/database.ts:8-11`); CAS: zero `DataSource`, one `Pool` | Keep one instance in `backend/shared/database/data-source.ts`, single bootstrap; raw SQL only inside `backend/shared/database/infrastructure/pool.ts` if unavoidable | Exactly one `new DataSource`, zero `new Pool` in app code, one `initialize()` |
| Env-only configuration, no hardcoded credentials (`:76`) | M/D: no code; RM/ML05/CAS: admin password hardcoded at `src/scripts/seed-user.ts:4-5`; CAS also skips required secret validation (`src/config/env.ts:7-11`) | Validate all variables in `backend/shared/config/env.ts`; seed from `backend/shared/database/seeds/admin.seeder.ts` using env; rotate the exposed secret | No credential literal in git; startup fails when required variables are absent |
| No direct `pg` in controllers (`:68-75`, `:85-89`) | M/D: none; RM/ML05: raw SQL confined to search services; CAS: `src/controllers/cases.controllers.ts:25,47` runs `pool.query` | Move SQL to `backend/features/cases/repositories/case-repository.ts`; controllers delegate to `backend/features/cases/services/*` | `git grep 'pool.query\|result.rows' -- backend/features/*/controllers` returns nothing |
| ORM entities confined to persistence (`:60`) | M/D: none; RM/ML05: `src/entities/{Model,User,Category,CaseMember}.ts` at root; CAS: no entities, raw rows | Move entities to `backend/features/<feature>/repositories/` or `infrastructure/`; never return them upward | No `src/entities` root and no entity import in controllers |
| DTOs and mappers co-located with types (`:78-83`) | M/D: none; RM/ML05: only `src/dtos/auth.dto.ts`, no mapper; CAS: raw `result.rows` | Add `model.dto.ts`, `case.dto.ts`, `user.dto.ts` plus `to*DTO` under `backend/features/<feature>/types/`; services return DTOs | API tests assert DTO-only keys; no controller returns an entity or raw row |
| Vertical slices with kebab-case folders (`:41-43`, `:54-64`) | M/D: none; RM/ML05/CAS: flat `src/controllers`, `src/services`, `src/routes`, `src/middlewares` | Introduce `backend/features/<feature>/{controllers,services,repositories,types,infrastructure}`; thin `app/api` adapters delegate to `backend/` | Tree shows `backend/features/...`, no global `src/services` root, no duplicated logic in adapters |
| Max 300 lines per file (`:50-52`, `:111`) | M/D: scaffold only; RM: `src/services/models.service.ts` 304 lines; ML05: `src/services/models.service.ts` 339 and `src/services/sources.service.ts` 324; CAS: no oversized file reported | Split by use case into `backend/features/models/services/*` and `backend/features/sources/services/*` | Every `.ts` file is ≤ 300 lines on every branch |
| Companion `.md` for complex modules (`:113-140`) | M/D: none; RM/ML05/CAS: no tracked `.md` files; `src/services/users.service.ts:113-220` has block comments explaining endpoints | Add `*.md` plus `*.es.md` beside complex use cases; keep code files comment-free except critical "why" | Each complex folder has both documents; no "what" comments in code |

## Next step

Open a work item to port ML-09 from `fe8f2d2` onto `feat/ML-05-busqueda-fuentes`, with the case-schema and auth fixes in the Risk section accepted as part of the same unit of work. Do not merge `feat/casos-y-membresias` directly.

## Done criteria

- [ ] Every figure in the score matrix matches the verified table, and no task is marked COMPLETE on any branch.
- [ ] The integration base is `feat/ML-05-busqueda-fuentes`, and ML-04 and ML-05 evidence remains reachable after the ML-09 port.
- [ ] One `DataSource` is exported from `backend/shared/database/data-source.ts`, initialized once, with TLS and pool size from env; app uses Session Pooler and migrations use Direct Connection.
- [ ] Migrations are reversible TypeORM migrations: up then down twice on a clean database succeeds with no duplicate or misspelled chain.
- [ ] Case code uses `created_by` and `case_members` only; no `owner_id`, `case_collaborators` or `public.cases.collaborators` remains.
- [ ] Cookie parsing, authenticated identity, owner/member checks and the 404 policy come from one shared authorization layer mounted on all case/model routes.
- [ ] `POST /api/auth/login` is the single pinned login path used by backend and frontend.
- [ ] Controllers return DTOs from `backend/features/<feature>/types/`; no ORM entity or raw `result.rows` is returned.
- [ ] All `.ts` files are at or below 300 lines and complex modules have paired `.md` and `.es.md` documents.
- [ ] No hardcoded admin credential remains in any branch and the seed fails fast without env values.
- [ ] The blocking isolation evidence is attached before any release sign-off.
- [ ] Review confirms no repository file, branch, index or worktree was modified to produce this report.
