# FRAMEWORK — full app (Refraction at pull request 17)

Form of section 7. A superseded line is marked `(superseded <date> → <ID>)` and stays. IDs are assigned once.

## 1. CRITERIA

No `CRITERIA` entry exists yet. S4 writes the CRITERIA as `PROPOSED`; S6 freezes them on the USER's quoted approval. Those entries control.

## 2. Architecture decisions

The app's own decisions are D1 to D87 in `DECISIONS.md` at the root of the repository; this run does not copy them. Decisions of this run:

| ID | Decision | Log entry |
|---|---|---|
| D-1 | The DELIVERABLE is the whole app at the head of pull request 17, split into 3 WORK UNITS (part 6). The RUN FOLDER is `hinshitsu/full-app/` on its own branch and git worktree. | E-4, E-7 |

## 3. Naming conventions

- The app's defined terms are the table in `CLAUDE.md` (Step, Option, Decision, Mockup, Template, Catalog, Craft rule, Floor, Prescription, Fit check, Honest receipt, Skin, Overlay, Taste ledger, Waypoint). Each term names 1 concept.
- The run's terms are those of `reference/GLOSSARY.md` (a copy of the plugin's glossary).
- IDs of this run: `E-<n>`, `C<n>`, `G<n>`, `A-<n>`, `D-<n>`, `WU-<n>`, `F-<n>`, `S<n>` (rule 9.5). The app's own decisions keep the form `D<n>` without a hyphen.
- Times are UTC, from `date -u +%FT%TZ`. Unit tests end in `.test.ts`; browser tests end in `.e2e.ts`.

## 4. Contracts

| Provider | Consumer | What is promised |
|---|---|---|
| `packages/core` (Catalog, engine, tokens, templates) | `apps/studio` | Pure functions: project → parameters → CSS tokens → Mockup HTML; no React import and no browser API (`CLAUDE.md` hard rule 4) |
| `packages/core/src/exporters` | `apps/studio/src/ExportPrescription.tsx` | `exportPrescription(project, context)` returns 8 files or a list of errors; `validateBundle` rejects a bundle whose files disagree |
| `packages/core/src/templates/smallBusiness.ts` | Studio preview and the exported `mockup.html` and `contact.html` | The same renderer draws both; pages hold no script |
| `packages/kit` | (nothing yet) | Rules and page checks; not connected to the Studio or the Fitter (D58) |
| `scripts/` | `npm run check`, `npm run e2e`, CI | Size budget, licence notices, dependency audit, export validators, shard list of browser tests |
| `PLAN.md`, `PROGRESS.md`, `DECISIONS.md`, `redteam/FINDINGS.md` | The owner and every later session | What is built, what is decided, what is open; each claim matches the code |

## 5. File ownership

| Path | BUILDER | AUDITORS |
|---|---|---|
| `packages/core/**` | ORCHESTRATOR | the 8 roles of section 13 on WU-1 |
| `apps/studio/**` | ORCHESTRATOR | the 8 roles on WU-2 |
| `packages/kit/**`, `scripts/**`, `.github/**`, root records, `docs/**`, `redteam/**`, `phase0/**` | ORCHESTRATOR | the 8 roles on WU-3 |
| `hinshitsu/full-app/**` | ORCHESTRATOR | final AUDITOR (S10) |

## 6. WORK UNITS

| ID | Content | Status | LENS memo | Swarm reports |
|---|---|---|---|---|
| WU-1 | `packages/core`: Catalog, engine, tokens, templates, exporters, with their tests | pending | `memos/` (S5) | `audits/WU1-*.md` |
| WU-2 | `apps/studio`: the Studio's screens, saving, export downloads, with the browser tests | pending | `memos/` (S5) | `audits/WU2-*.md` |
| WU-3 | `packages/kit`, `scripts`, CI, and the records (`PLAN.md`, `PROGRESS.md`, `DECISIONS.md`, `redteam/`, `docs/`) | pending | `memos/` (S5) | `audits/WU3-*.md` |

## 7. Existing implementations checked

| Looked for | Where | Result |
|---|---|---|
| An earlier Hinshitsu run over the whole app | `ls hinshitsu/` | found only `hinshitsu/kit-repairs/` (the kit repairs of pull request 9); no run over the whole app |
| A findings log | `ls redteam/` | found `redteam/FINDINGS.md`; this run logs its FINDINGS in `AUDIT-LOG.md` and adds a row there for each one repaired |

<!-- from the log: start -->
Rebuilt by `scripts/hinshitsu_log.py state`. Do not edit between the marks.
- Newest CRITERIA entry: E-15 (PROPOSED)
<!-- from the log: end -->
