# 01 — Lexora front branch status (ML-06 and ML-11)

**Role:** technical source of truth. **Audience:** reviewers deciding which branch to integrate and what must change before sign-off. **Evidence:** read-only audits of four branches, the 15-task rubric, and the global `AGENTS.md`. No branch, index, worktree or source file was modified to produce this report.

`main` (`363579e`) and `develop` (`363579e`) are the same untouched commit and own no product feature: only create-next-app scaffold and a `useState` demo (`main:src/app/page.tsx:6,23-27,30-37`; `src/app/Componente.tsx:3`; `src/app/prueba.ts:1-5`). `ramaValentin` (`05c2cbf`) owns the baseline shell — login form, mock login endpoint, cookie-presence guard, shared primitives and generic loading/error/empty states (`src/components/LoginForm.tsx:24-25,31-40`; `src/proxy.ts:4,7,10-16`; `src/components/ui/{Button,Input,EmptyState}.tsx`) — but has zero unique commits because its tip is reachable from `feat/ui-studio-palette`. `feat/ui-studio-palette` (`bf0003f`) owns 11 style/identity commits only (palette tokens, icons, two-column login, responsive brand panel) and no unique functional commit. No task is COMPLETE on any branch and no test file or E2E configuration exists anywhere. For a user, this means private screens cannot be trusted or demonstrated end to end; for the team, integration is a design decision, not a merge command.

**Report scope.** Only ML-06 (shell UI and login) and ML-11 (cases and documents in the UI) are analysed: they are the only tasks with non-zero evidence on any branch. The other 13 tasks are `NO APLICA` under the rubric rule (0% on every audited branch): ML-02, ML-03, ML-04, ML-05, ML-07, ML-08, ML-09, ML-10, ML-12, ML-13, ML-14, ML-15, ML-16. Ten of them (ML-02/03/04/05/09/10/12/13/15/16) are backend, content, isolation-test or deployment work with no frontend surface. ML-07, ML-08 and ML-14 are frontend tasks with zero evidence in these trees, so `NO APLICA` means "no evidence to score", not "irrelevant to the project".

## Quick path

1. Take `feat/ui-studio-palette` as the UI base (it is a descendant of `ramaValentin`) and converge the duplicated auth code into one `src/features/auth/` slice plus `backend/auth/`; keep the visual work, not two copies of the login logic.
2. Settle the invisible contracts first: one signed, expiring session; one edge-safe guard; one pinned `POST /api/auth/login`; environment-only configuration.
3. Build ML-11 as API-backed vertical slices with four explicit states and a validated presigned-upload flow; add Playwright specs and a defect register.
4. Integrate into `develop` only when the Done criteria checklist verifies on the merged tree.

## Evidence and scoring contract

| Item | Rule |
| --- | --- |
| Formula | `(PASS + 0.5 * PARTIAL) / total checks` per task |
| COMPLETE | Every check PASS with at least one check; no task reaches this state on any branch |
| Scope counted | 2 tasks: ML-06 (8 checks) and ML-11 (8 checks); 13 tasks `NO APLICA` |
| Governing rules | Global `AGENTS.md` at `/home/valentinofarias/.config/opencode/AGENTS.md`; no project-local `AGENTS.md` exists in this repository |
| Method | Read-only `git show` evidence. Current checkout is `feat/ui-studio-palette`; pre-existing untracked `src/proxys.ts` was not read; no `.env` or secret value was opened |
| Verification reality | No test file, no E2E runner and no E2E config on any branch |

## Score matrix

Percentages. Columns: `main` | `develop` | `ramaValentin` | `feat/ui-studio-palette`.

| Task / group | main | develop | ramaValentin | feat/ui-studio-palette |
| --- | ---: | ---: | ---: | ---: |
| ML-06 — Shell UI + Login | 6.25 | 12.50 | 81.25 | 81.25 |
| ML-11 — Cases + documents in UI | 0 | 0 | 6.25 | 6.25 |
| ML-07, ML-08, ML-14 — frontend, 0% evidence (`NO APLICA`) | 0 | 0 | 0 | 0 |
| ML-02, ML-03, ML-04, ML-05, ML-09, ML-10, ML-12, ML-13, ML-15, ML-16 — no frontend surface (`NO APLICA`) | 0 | 0 | 0 | 0 |
| **Branch average over non-`NO APLICA` tasks** | **6.25% (1 task)** | **12.50% (1 task)** | **43.75% (2 tasks)** | **43.75% (2 tasks)** |

No task is COMPLETE on any branch. Scores were harmonised by applying the same PARTIAL verdict to ML-06/C2 and C6 on both branches because the evidence is identical; both branches now score the same on ML-06.

## Branch status

### `main` — `363579e`

**Currently has**

- 19 tracked paths: config, five public SVGs, and `src/app/{Componente.tsx,favicon.ico,globals.css,layout.tsx,page.tsx,prueba.ts}`. The tree has no `app/login`, `app/api`, `components/`, `ui/`, `features/`, `hooks/`, `types/`, `e2e/` or `docs/`.
- `src/app/page.tsx:6` exports `Home` as a function declaration; `:23-27` is starter copy; `:30-37` is a `useState` toggle with the invalid utility `rouded` at `:30`; `:39-40` toggles visibility. Demo data lives in `src/app/Componente.tsx:3` and `src/app/prueba.ts:1-5`.
- `src/app/layout.tsx:1-3,20-26` renders only `children`, with base utilities at `:24,26`; `src/app/globals.css:1` imports Tailwind; `tsconfig.json:7` sets `strict: true`.
- `package.json:5-9` has only `dev/build/start/lint`; `:11-15` declares Next and React only. `pnpm-lock.yaml:1604,1612` mentions `@playwright/test` only as an optional peer. `README.md:8-14` suggests npm/yarn/bun.

**Missing to finish ML-06 and ML-11**

- [ ] ML-06/C1: a login route beside `src/app/page.tsx:6` (tree-wide search for `login` returned nothing).
- [ ] ML-06/C2: layout header/sidebar with `next/link` anchors to `/` and `/login` and a role/session conditional (`src/app/layout.tsx:20-26`).
- [ ] ML-06/C3: `POST` to one canonical login path with `type="email"`, `type="password"`, paired labels and `required` (`src/app/page.tsx:30-37` has none).
- [ ] ML-06/C4: visible error branch plus `router.push`/`redirect` (`src/app/page.tsx:31-34` only toggles a demo).
- [ ] ML-06/C5: a guard that reads a session cookie and redirects to `/login` (no `middleware.ts`/`proxy.ts` in the tree).
- [ ] ML-06/C6: Button, Input, Table, Card and Dialog primitives (no shared component folder exists).
- [ ] ML-06/C7: loading, error and empty branches (`src/app/page.tsx:39-40` is a visibility toggle).
- [ ] ML-06/C8: responsive prefixes inside a layout or shared component; they only appear in the page at `src/app/page.tsx:12,21,61,63,78`.
- [ ] ML-11/C1–C8: no cases route, `[id]` detail, case form, upload, presigned flow, document list or members panel.

**Risk**

- **CRITICAL** — what happens: the branch is the untouched base while sibling branches hold all feature evidence → why it matters: choosing `main` as the integration base discards ML-06 work and hides that no epic is closed → how it is fixed: keep `main` as the final target and integrate the converge-once plan from Quick path after the contracts are settled → how to verify it closed: `git ls-tree -r --name-only main` lists the feature slices and the Done criteria pass on that commit.
- **WARNING** — what happens: `src/app/page.tsx:30` ships an invalid Tailwind class and `README.md:8-14` contradicts the pnpm-only rule → why it matters: visual drift and foreign lockfiles appear before any feature work starts → how it is fixed: remove the template class when replacing the page and rewrite `README.md` with pnpm-only commands → how to verify it closed: `git grep -n -E 'rouded|npm run|yarn |bun ' main -- src README.md` returns nothing.

### `develop` — `363579e`

**Currently has**

- The byte-identical tracked tree of `main` (`git diff develop main` is empty; zero unique commits; `develop` is an ancestor of `ramaValentin` and `feat/ui-studio-palette`).
- `tsconfig.json:7` strict mode and `src/app/globals.css:1` Tailwind; `src/app/page.tsx:6-89` demo with `sm:`/`md:` prefixes at `:12,21,61,63,78`; `src/app/layout.tsx:20-28` renders `children` only.
- `package.json:5-9` four scripts, `:11-25` Next/React/Tailwind/tooling only; `README.md:1-36` is stock create-next-app text.

**Missing to finish ML-06 and ML-11**

- [ ] The full ML-06/C1–C8 and ML-11/C1–C8 lists from `main`; only C1 and C8 are PARTIAL, nothing is PASS.
- [ ] Integration history: no commit on `develop` combines two features, so branch scores cannot be added to produce a release score.

**Risk**

- **CRITICAL** — what happens: `develop` is identical to `main` and has no integration history → why it matters: there is no place where login and cases have been verified together, so a green score on another branch does not transfer → how it is fixed: make `develop` the integration target only after one auth implementation, one canonical endpoint and one set of feature slices exist → how to verify it closed: a merge commit on `develop` contains those slices and the full two-task rubric is re-scored against it.
- **WARNING** — what happens: `package.json:5-9` defines no test script and `:11-25` no test dependency → why it matters: the integrated tree would still have no regression net for the guard or future upload flow → how it is fixed: add the Playwright config, specs and `test:e2e` before integration sign-off → how to verify it closed: `pnpm test:e2e` exits 0 and the spec files are listed by `git ls-tree`.

### `ramaValentin` — `05c2cbf`

**Currently has**

- Routes and shell: `src/app/page.tsx:6`, `src/app/(auth)/login/page.tsx:3`, `src/app/(app)/layout.tsx:10-11` rendering `Navbar`, with `px-4 py-6 md:px-8 md:py-10` at `:14`; `src/components/Navbar.tsx:3,7-9,24-30` uses `next/link` and `aria-current` for `/casos`, `/documentos`, `/biblioteca`.
- Login flow: `src/components/LoginForm.tsx:14` prevents default submit; `:24-25` posts to `/api/v1/auth/login`; `:31-33` navigates with `router.push("/casos")`; `:36-40` sets an error state rendered with `role="alert"` at `:63`; `:53,55,60,61` carry typed, required credentials. Label/input ids are bound at `src/components/ui/Input.tsx:18,23`.
- Guard: `src/proxy.ts:4,7` reads `lexora_session`, `:10-12` redirects unauthenticated requests, `:14-16` redirects authenticated `/login` traffic, `:18` allows through, `:21-22` defines the matcher.
- Primitives and states: `src/components/ui/{Button,Input,EmptyState}.tsx:8,9,6` are function declarations; `src/app/(app)/loading.tsx:3` uses `role="status"`, `src/app/(app)/error.tsx:14` uses `role="alert"`.
- Mock backend: `src/app/api/v1/auth/login/route.ts:9-36` holds all login logic; `:30-34` sets `httpOnly` and `sameSite: lax` but no `secure`/`maxAge`; `src/mocks/users.json:1-15` holds plaintext passwords.
- Zero unique commits: every reachable commit also sits on `feat/ui-studio-palette`.

**Missing to finish ML-06 and ML-11**

- [ ] ML-06/C2: `/` and `/login` anchors and a session/role conditional in `src/components/Navbar.tsx:6-10,20-32`; only `isActive` is checked.
- [ ] ML-06/C3: the pinned literal `/api/auth/login` instead of `/api/v1/auth/login` (`src/components/LoginForm.tsx:24-25`).
- [ ] ML-06/C6: Table, Card and Dialog files beside `src/components/ui/{Button,Input,EmptyState}.tsx`.
- [ ] ML-11/C1–C3, C5–C8: `src/app/(app)/biblioteca/page.tsx:1-12`, `casos/page.tsx:1-12` and `documentos/page.tsx:1-12` are static headings plus `EmptyState`; no fetch, detail route, form, upload or membership call.
- [ ] ML-11/C4: the populated-list branch and a case/document-specific API error message are absent; only the PARTIAL generic states above exist.

**Risk**

- **CRITICAL** — what happens: `src/proxy.ts:4,7` checks only that a cookie named `lexora_session` exists while the login route sets the fixed value `"mock-session"` without expiry (`src/app/api/v1/auth/login/route.ts:30-34`) → why it matters: any visitor can create that cookie in DevTools and unlock every private route → how it is fixed: validate a signed, expiring session from `backend/auth/services/session.service.ts` through an edge-safe module at `src/features/auth/infrastructure/proxy-session.ts`, and add `secure`/`maxAge` plus a logout handler → how to verify it closed: a request to `/casos` with `Cookie: lexora_session=anything` redirects to `/login`, and a valid login returns `HttpOnly; Secure; SameSite=Lax; Max-Age`.
- **WARNING** — what happens: the form posts to `/api/v1/auth/login` (`src/components/LoginForm.tsx:24-25`) while the rubric pins `/api/auth/login` → why it matters: a teammate following the contract builds a second, unused endpoint → how it is fixed: pin one path in `src/features/auth/types/auth-endpoints.ts` and move the Route Handler to `src/app/api/auth/login/route.ts` → how to verify it closed: `git grep -n 'auth/login' ramaValentin -- src` shows one path and the login spec passes.
- **SUGGESTION** — what happens: `src/components/ui/EmptyState.tsx:8` uses the invalid class `rounded-2x1` → why it matters: the intended border radius silently disappears → how it is fixed: correct the class in the shared primitive at `src/shared/components/ui/empty-state/empty-state.tsx` → how to verify it closed: `git grep -n 'rounded-2x1' ramaValentin -- src` returns nothing and the computed radius is non-zero.

### `feat/ui-studio-palette` — `bf0003f`

**Currently has**

- Every `ramaValentin` file plus 11 unique style/identity commits: palette tokens at `src/app/globals.css:3-12`, icons at `src/components/icons.tsx:15-47`, a two-column login with brand panel at `src/app/(auth)/login/page.tsx:6-25,28-37` (`lg:grid-cols-2`, `md:px-12`, `lg:text-5xl` at `:6-7,14,28`), navbar logo and palette at `src/components/Navbar.tsx:18,19,32`, and accent tokens at `src/components/ui/{Button,Input}.tsx:19,22`. The empty-state class is corrected to `rounded-2xl` at `src/components/ui/EmptyState.tsx:9`.
- The same login flow and guard evidence: `src/components/LoginForm.tsx:25-26,32-41,51-71`; `src/proxy.ts:4,7,10-11,18,22`.
- No unique functional commit: ML-06 is 81.25% and ML-11 is 6.25%; ML-07/08/14 remain at 0%.

**Missing to finish ML-06 and ML-11**

- [ ] ML-06/C2 and C6: role/session-aware navigation with `/` and `/login` anchors, plus Table, Card and Dialog primitives (`src/components/Navbar.tsx:7-11`, `src/components/ui/EmptyState.tsx:9` in the current tree).
- [ ] ML-06/C3: the pinned literal `/api/auth/login` (`src/components/LoginForm.tsx:25-26`).
- [ ] ML-11/C1–C3, C5–C8: `src/app/(app)/biblioteca/page.tsx:4-15`, `casos/page.tsx:4-14`, `documentos/page.tsx:4-14` remain static; no API client, upload or members panel.
- [ ] ML-11/C4: only generic loading at `src/app/(app)/loading.tsx:1-4`, generic error at `src/app/(app)/error.tsx:10-17` and static empties at the three pages; no populated branch.
- [ ] A single auth implementation: handler, proxy and form logic are duplicated from `ramaValentin`.

**Risk**

- **CRITICAL** — what happens: `src/app/api/v1/auth/login/route.ts:30-34` and `src/proxy.ts:4,7` are byte-identical copies of the `ramaValentin` code, including the fixed cookie value → why it matters: every security fix must be applied twice and the two UI approaches drift → how it is fixed: converge the palette work onto one tree and keep one `src/features/auth/`, one `src/app/api/auth/login/route.ts` and one `src/proxy.ts`, with styling injected through shared primitives → how to verify it closed: the target tree contains exactly one handler, one guard and one login form.
- **WARNING** — what happens: C2 and C6 remain PARTIAL on both UI branches: `src/components/Navbar.tsx:7-11` has no role/session gating and `src/components/ui/{Button,Input,EmptyState}.tsx` has no Table, Card or Dialog → why it matters: navigation cannot hide links from non-admins and new screens will reinvent those controls → how it is fixed: consume a typed session in a role-aware navbar at `src/features/navigation/components/navbar.tsx` and add function-declared Table, Card and Dialog in `src/shared/components/ui/` → how to verify it closed: E2E asserts an admin-only link is hidden for members, and all five primitives exist and are imported by feature screens.
- **WARNING** — what happens: the brand panel and static empties are counted as UI states (`src/app/(auth)/login/page.tsx:6-25`; `src/app/(app)/biblioteca/page.tsx:9` says `La biblioteca está vacía`) → why it matters: users see "empty" when the API has data or has failed → how it is fixed: add data hooks returning `{ status, data, error }` and four explicit branches per screen → how to verify it closed: E2E intercepts 200, zero-result and 500 responses and asserts a distinct message for each.

## ML-06 — shell UI and login, in depth

A reusable layout that wraps every route (root layout), a client-side form and a request guard make up this task. The guard is the door check: it should verify who issued the wristband (the session cookie), not merely that the visitor has a pocket.

**What exists**

| Check | Best current evidence | Verdicts (main / develop / ramaValentin / palette) |
| --- | --- | --- |
| C1 routes | `ramaValentin:src/app/page.tsx:6`; `src/app/(auth)/login/page.tsx:3` | PARTIAL / PARTIAL / PASS / PASS |
| C2 role-aware nav | `ramaValentin:src/components/Navbar.tsx:3,7-9,24-30` links only to three private routes | FAIL / FAIL / PARTIAL / PARTIAL |
| C3 login form | `ramaValentin:src/components/LoginForm.tsx:53,55,60,61`; `src/components/ui/Input.tsx:18,23` | FAIL / FAIL / PARTIAL / PARTIAL |
| C4 two branches | `ramaValentin:src/components/LoginForm.tsx:31-40,63` | FAIL / FAIL / PASS / PASS |
| C5 guard | `ramaValentin:src/proxy.ts:4,7,10-16,21-22` (presence-only check) | FAIL / FAIL / PASS / PASS |
| C6 primitives | `ramaValentin:src/components/ui/{Button,Input,EmptyState}.tsx:8,9,6` | FAIL / FAIL / PARTIAL / PARTIAL |
| C7 explicit states | `ramaValentin:src/app/(app)/{loading,error}.tsx:3,14`; `src/components/ui/EmptyState.tsx:10,16` | FAIL / FAIL / PASS / PASS |
| C8 responsive Tailwind | `ramaValentin:src/app/(app)/layout.tsx:14`; `src/app/(auth)/login/page.tsx:6` in palette | FAIL / PARTIAL / PASS / PASS |

**What is missing**

- A signed session with expiry, a logout path and server-side verification behind the proxy.
- Role-aware navigation containing `/` and `/login`, and Table/Card/Dialog primitives.
- One canonical `POST /api/auth/login`; the current form uses `/api/v1/auth/login`.
- Real data-driven states; the current loading/error/empty files are route-level placeholders.

**Observable closure checklist**

- [ ] C1: both routes exist as function-declared components and are reachable by URL.
- [ ] C2: the layout renders a nav with `next/link` to `/` and `/login` and hides at least one link for non-admins.
- [ ] C3: the form posts to the pinned path with paired label/input ids, `type="email"`, `type="password"` and `required`.
- [ ] C4: a 401 renders `role="alert"`/`aria-live`; a 200 calls `router.push` to an application route.
- [ ] C5: a forged cookie redirects to `/login`; a valid session passes the guard.
- [ ] C6: Button, Input, Table, Card and Dialog are function-declared shared primitives.
- [ ] C7: loading, error and empty branches are conditional on request state, not static copy.
- [ ] C8: layout and shared components combine base utilities with `sm:`/`md:`/`lg:` prefixes in one class string.

## ML-11 — cases and documents in the UI, in depth

This task needs API-backed screens plus an upload flow. A presigned URL is like a single-use loading-pass: the backend authorises the visitor, the storage gate reads the pass, and the browser never holds the master key.

**What exists**

| Check | Best current evidence | Verdicts (main / develop / ramaValentin / palette) |
| --- | --- | --- |
| C1 case list | None; `ramaValentin:src/app/(app)/casos/page.tsx:1-12` is static | FAIL / FAIL / FAIL / FAIL |
| C2 case detail + documents | None; `src/app/(app)/documentos/page.tsx:1-12` is static | FAIL / FAIL / FAIL / FAIL |
| C3 create/edit forms | None | FAIL / FAIL / FAIL / FAIL |
| C4 four states | `ramaValentin:src/app/(app)/loading.tsx:3`, `error.tsx:14`, `casos/page.tsx:7` | FAIL / FAIL / PARTIAL / PARTIAL |
| C5 validated upload | None; no `accept` or size constant | FAIL / FAIL / FAIL / FAIL |
| C6 presigned PUT + confirm | None; no `PUT`, progress or retry | FAIL / FAIL / FAIL / FAIL |
| C7 download + permission-gated delete | None | FAIL / FAIL / FAIL / FAIL |
| C8 owner-only members panel | None; no `owner`/`member` conditional | FAIL / FAIL / FAIL / FAIL |

**What is missing**

- API-backed list and `[id]` detail routes for cases and documents, with a not-found/error branch for unauthorized ids.
- Create/edit forms with success and error feedback, and four explicit states per screen.
- A reusable upload component with type allowlist and max-size constant, presigned `PUT`, confirm call, progress, completion, failure and retry.
- Presigned download, conditional delete with list refresh, owner-only members panel, add/revoke behind a confirmation modal, role badge and mapped API errors.

**Observable closure checklist**

- [ ] C1: the cases route renders API response data, not a local catalog.
- [ ] C2: `[id]` renders case and document data from the API and a not-found/error branch for unauthorized ids.
- [ ] C3: create/edit call the API and render success and error messages from the response.
- [ ] C4: loading, empty, populated and API-error branches are separately assertable.
- [ ] C5: an `accept` allowlist and a max-size constant reject invalid files before a presigned request.
- [ ] C6: `fetch(url, { method: 'PUT', body: file })` is followed by a confirm call, with progress, completion, failure and retry controls.
- [ ] C7: download requests a presigned URL; delete is role-gated and refreshes the list.
- [ ] C8: members panel, add/revoke, confirmation modal, owner/member badge and mapped errors are owner-gated.

## Decisions that change the integration

| Decision | Reason | Cost if deferred | Observable done criteria |
| --- | --- | --- | --- |
| Use `feat/ui-studio-palette` as the UI base and converge auth into one implementation | It is the only descendant of `ramaValentin` and owns the visual identity; two copies of the guard double every security fix | Drift between two login flows and a fix applied to only one branch | One `src/features/auth/`, one login Route Handler and one `src/proxy.ts` in the target tree |
| Issue a signed, expiring session and verify it in the edge guard | A cookie is a wristband: a guard must recognise the issuer and expiry, not just the presence of a band | Anyone can forge private-route access from DevTools | Forged cookie redirects; expired cookie redirects; logout invalidates the same cookie |
| Pin `POST /api/auth/login` as the single contract | The form and the handler currently disagree on the prefix | A second unused endpoint and a failing login after integration | One `auth/login` path in `git grep` and a passing login spec |
| Introduce `backend/auth/` and feature slices before UI expansion | A Route Handler is a receptionist: it should announce the request and call the specialist, not do the accounting at the desk | Every new screen invents its own validation and data access | Handler parses and maps only; services hold logic; `git ls-tree` shows `src/features/` and `backend/` |
| Add Playwright specs and a defect register before sign-off | No epic can be verified by reading static placeholder pages | ML-06 and ML-11 scores remain unverifiable after merge | `pnpm test:e2e` exits 0 and `docs/defect-register.md` has status per entry |
| Standardise on `pnpm install --frozen-lockfile` | `pnpm-lock.yaml` is the committed source of dependency truth | Contributors create foreign lockfiles and inconsistent installs | README contains no npm/yarn/bun command and frozen-lockfile install succeeds |

## Global AGENTS.md compliance

The governing file is the global `AGENTS.md`, not a repository-local one; none exists here. Legend: **M/D** = `main`/`develop`, **RV** = `ramaValentin`, **UI** = `feat/ui-studio-palette`. Finding IDs link to the exact-shape items below.

| AGENTS rule | Current state per branch | Concrete change and target path | Observable verification |
| --- | --- | --- | --- |
| Forgeable mock session (`:68-76`, session/security intent) | M/D: no auth. RV/UI: fixed `"mock-session"` value, presence-only check | Signed expiring session in `backend/auth/services/session.service.ts`, edge verifier in `src/features/auth/infrastructure/proxy-session.ts`, `src/app/api/auth/logout/route.ts` | Forged and expired cookies redirect to `/login`; valid `Set-Cookie` carries `HttpOnly; Secure; SameSite=Lax; Max-Age` (GF-1) |
| Vertical slices (`:54-66`) | All four: no `features/`, `hooks/`, `utils/` or `types/`; flat `src/components/` on RV/UI | `src/features/{auth,navigation,library,cases,documents}/`, `src/shared/components/ui/` | `git ls-tree` shows feature folders and no domain component directly under `src/components/` (GF-2) |
| Route Handler delegation (`:85-89`) | M/D: no API. RV/UI: `src/app/api/v1/auth/login/route.ts:9-36` parses, checks credentials and sets the cookie | Adapter at `src/app/api/auth/login/route.ts`; logic in `backend/auth/services/login.service.ts`; DTO/mapper in `backend/auth/types/` | `git grep -n 'users.find' -- src/app` is empty; handler only parses, calls a service and maps (GF-3) |
| Strict TypeScript, no `any` (`:91-96`) | All four: `tsconfig.json:7` strict, zero `any`/suppressions; API body asserted without runtime validation | Keep strict mode; add a schema and `LoginBody` DTO in `src/features/auth/types/` | `pnpm exec tsc --noEmit` passes; a malformed POST returns a mapped 400 (GF-4) |
| Max 300 lines (`:50-52`, `:111`) | All four: largest source is 89 lines (`src/app/page.tsx`) | Preserve the cap when adding hooks/services; split by use case | Every `.ts` file is at most 300 lines on the target tree (no finding; preserve) |
| Accessible forms (`:98-104`) | M/D: no form. RV/UI: paired labels, required fields and `role="alert"`, but no field-level error association or `aria-busy` | Optional `error` on `src/shared/components/ui/input/input.tsx`; `aria-invalid`/`aria-describedby`; `aria-busy` on submit in `src/features/auth/components/login-form/login-form.tsx` | axe scan of `/login` reports zero violations after a 401 (GF-5) |
| Mobile-first Tailwind (`:8,98-104`) | RV/UI: `sm:`/`md:`/`lg:` used; `src/app/page.tsx:12` heavy mobile padding; invalid `rouded`/`rounded-2x1` on M/D and RV | Converge tokens in `src/app/globals.css` and shared primitives; reduce base padding | `git grep -E 'rouded|rounded-2x1'` is empty and computed radius/padding match the tokens (GF-6) |
| Env-only configuration (`:68-76`) | All four: zero `process.env`/`NEXT_PUBLIC_*`; mock values and hardcoded relative API path | `backend/shared/config/env.ts` for API base URL and session secret; keep secrets out of the shipped tree | `git grep -n 'process.env' -- backend` finds only the config module; `pnpm build` succeeds with env values (GF-7) |
| pnpm + lockfile (`:24-29`) | All four: `package.json:27` pins pnpm and lockfile is tracked; `README.md:8-14` suggests npm/yarn/bun | Rewrite `README.md` to pnpm-only commands | `git grep -n -E 'npm run|yarn |bun ' -- README.md` is empty (GF-8) |
| Automated tests (`:106-111`, ML-14 contract) | All four: no runner, config, spec or defect register | `playwright.config.ts`, `e2e/{auth,library,cases}.spec.ts`, `docs/defect-register.md` | `pnpm test:e2e` exits 0 in CI (GF-9) |
| Canonical endpoint (`:85-89`) | RV/UI: form uses `/api/v1/auth/login`, rubric pins `/api/auth/login` | `src/features/auth/types/auth-endpoints.ts` and relocated handler | One path in `git grep -n 'auth/login' -- src` (GF-10) |
| Companion docs and comments (`:113-140`) | All four: only stock `README.md`; template comments at `next.config.ts:4`, `eslint.config.mjs:8,10` | `*.md` plus `*.es.md` beside complex login/proxy modules; remove "what" comments | Each complex folder has both documents; no `config options here` string (GF-11) |

### Compliance findings

- **CRITICAL (GF-1)** — what happens: `ramaValentin:src/proxy.ts:4,7` and the identical UI copy check only cookie presence while `src/app/api/v1/auth/login/route.ts:30-34` sets a fixed value with no `secure` or `maxAge` → why it matters: the guard is a doorman who counts pockets instead of checking the venue's stamp, so anyone can enter private routes → how it is fixed: validate a signed expiring session in `backend/auth/services/session.service.ts`, consume it from `src/features/auth/infrastructure/proxy-session.ts`, add `secure`/`maxAge` and a logout handler → how to verify it closed: forged, expired and logged-out cookies all redirect to `/login`; valid login returns all four cookie attributes.
- **WARNING (GF-2)** — what happens: no `features/`, `hooks/`, `utils/` or `types/` folder exists on any branch; `ramaValentin:src/components/LoginForm.tsx:4-7` mixes auth with shared UI → why it matters: feature boundaries are invisible, so auth changes leak into shared primitives and DTOs have no home → how it is fixed: move domain code to `src/features/<feature>/{components,hooks,types}/` and keep only reusable primitives in `src/shared/components/ui/` → how to verify it closed: `git ls-tree` shows those folders and no domain component directly under `src/components/`.
- **WARNING (GF-3)** — what happens: `ramaValentin:src/app/api/v1/auth/login/route.ts:9-36` owns parsing, credential comparison, response building and cookie creation → why it matters: the Route Handler acts as both receptionist and accountant, so there is no testable seam or DTO boundary → how it is fixed: keep request parsing and response mapping in `src/app/api/auth/login/route.ts`; delegate to `backend/auth/services/login.service.ts` with types and mapper in `backend/auth/types/` → how to verify it closed: no `users.find` under `src/app` and the handler contains one service call.
- **SUGGESTION (GF-4)** — what happens: strict mode is clean but `src/app/api/v1/auth/login/route.ts:10` asserts the body shape without runtime validation → why it matters: malformed JSON becomes an unhandled 500 instead of a typed 400 → how it is fixed: add a schema and `LoginBody` DTO in `src/features/auth/types/` → how to verify it closed: `pnpm exec tsc --noEmit` passes and a malformed POST returns a mapped 400.
- **WARNING (GF-5)** — what happens: `ramaValentin:src/components/ui/Input.tsx:18-27` wires labels and `required` but exposes no `error`, `aria-invalid` or `aria-describedby`; the alert sits outside the input and the submit button has no `aria-busy` → why it matters: screen-reader users hear that login failed but not which field needs correction → how it is fixed: pass an optional error into the shared input, bind an error id and set `aria-busy` on submit in `src/features/auth/components/login-form/login-form.tsx` → how to verify it closed: axe reports zero violations on `/login` after a 401.
- **SUGGESTION (GF-6)** — what happens: `src/app/page.tsx:12` uses heavy base padding and invalid utilities ship on `main`/`develop` (`rouded` at `:30`) and `ramaValentin` (`src/components/ui/EmptyState.tsx:8` `rounded-2x1`) → why it matters: mobile spacing and radius drift between branches → how it is fixed: converge tokens in `src/app/globals.css` and use valid classes in shared primitives → how to verify it closed: no invalid class remains and computed mobile spacing matches the token set.
- **SUGGESTION (GF-7)** — what happens: no branch references `process.env` or `NEXT_PUBLIC_*`; the client hardcodes a relative path → why it matters: once the API leaves this app there is no configured base URL or session secret → how it is fixed: centralise both in `backend/shared/config/env.ts` and fail fast when absent → how to verify it closed: the config module is the only `process.env` reader and `pnpm build` succeeds with env values supplied.
- **WARNING (GF-8)** — what happens: `README.md:8-14` offers npm/yarn/bun while `package.json:27` pins pnpm and `pnpm-lock.yaml` is tracked → why it matters: contributors generate foreign lockfiles and divergent dependency trees → how it is fixed: rewrite `README.md` with `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm lint`, `pnpm test:e2e` only → how to verify it closed: no foreign command string remains and frozen-lockfile install is clean.
- **WARNING (GF-9)** — what happens: `package.json:5-10` has no test script, `:11-26` no runner, and no `e2e/`, `*.spec.*` or `playwright.config.*` exists → why it matters: a lint script is not a regression net for the guard, upload or export flows → how it is fixed: add `playwright.config.ts`, `e2e/{auth,library,cases}.spec.ts` and `docs/defect-register.md` → how to verify it closed: `pnpm test:e2e` exits 0 in CI and specs are listed by `git ls-tree`.
- **WARNING (GF-10)** — what happens: `ramaValentin:src/components/LoginForm.tsx:24-25` posts to `/api/v1/auth/login` while the rubric pins `/api/auth/login` → why it matters: the UI works internally but fails the contract and invites a duplicate endpoint → how it is fixed: declare the path once in `src/features/auth/types/auth-endpoints.ts` and move the handler → how to verify it closed: one `auth/login` path in `git grep` and the login spec passes.
- **SUGGESTION (GF-11)** — what happens: only stock `README.md` exists and template comments remain at `next.config.ts:4` and `eslint.config.mjs:8,10` → why it matters: the "why" behind redirect rules and error branches is lost → how it is fixed: add `login-form.md` and `proxy.md` with `.es.md` counterparts beside complex modules and delete "what" comments → how to verify it closed: each complex folder has both documents and no `config options here` string remains.

## Next step

Open a work item to converge `feat/ui-studio-palette` and `ramaValentin` on one auth implementation and `backend/auth/` seam, with GF-1 and GF-10 in the same unit of work. Do not merge either branch into `develop` while the guard is presence-only.

## Done criteria

- [ ] Both report files are non-empty, the score matrix matches the verified numbers exactly, and no task is marked COMPLETE.
- [ ] Exactly 13 tasks are marked `NO APLICA`; ML-07, ML-08 and ML-14 carry the scope note "no evidence", not "irrelevant to the project".
- [ ] Branch averages include task counts: main 6.25% (1), develop 12.50% (1), ramaValentin 43.75% (2), palette 43.75% (2).
- [ ] A request with `Cookie: lexora_session=anything` redirects to `/login`; expired and logged-out cookies do the same.
- [ ] Valid login returns `HttpOnly; Secure; SameSite=Lax; Max-Age`; the fixture password is outside the shipped tree.
- [ ] `git grep -n 'auth/login' -- src` shows one canonical path, exercised by a passing login spec.
- [ ] `git ls-tree` shows `src/features/{auth,navigation,library,cases,documents}/` and `backend/auth/`, with no domain component directly under `src/components/`.
- [ ] The login Route Handler only parses the request, calls a `backend/auth/services/` use case and maps a DTO; `git grep -n 'users.find' -- src/app` is empty.
- [ ] Every `.ts` file is at most 300 lines; `pnpm exec tsc --noEmit` passes and no `any` or suppression comment remains.
- [ ] `axe` reports zero violations on `/login` after a 401, and responsive `sm:`/`md:`/`lg:` prefixes appear in layout and shared components with no invalid utility class.
- [ ] `git grep -n 'process.env' -- backend` finds the env config module only; README contains no npm/yarn/bun command and frozen-lockfile install succeeds.
- [ ] `pnpm test:e2e` exits 0 for login→library, search→filters→detail, DOCX download, case→document and share→revoke; `docs/defect-register.md` records status per defect.
- [ ] ML-06/C1–C8 and ML-11/C1–C8 pass on the merged tree, with all four states assertable per case/document screen.
- [ ] Review confirms no repository file, branch, index or worktree was modified to produce this report.
