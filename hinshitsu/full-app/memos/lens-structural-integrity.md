identifier: devin-5210c59f4b24488ca97f78591f0423d9

Stage: plan. Commit read: 939b4437. All checks below were `grep`, `ls` and `git` reads; I ran no `npm` script.

## What breaks

1. **The kit is wired into core and the Studio; the plan says it is wired to nothing.** `packages/core/src/catalog/craftFloors.ts:1` imports `CATALOG_ENTRIES` from `@refraction/kit`, and `FLOORS` (line 8) is a filter of it. `apps/studio/src/Brief.tsx:2` imports `placeholderIn` from the kit. `FRAMEWORK.md:31` says the consumer is "(nothing yet)"; `CONNECTIONS.md:20` has 1 kit edge, to the browser tests. Breaks for the WU-1 AUDITORS: the floors of C6 and C7 are owned by WU-3 (`FRAMEWORK.md:50`), audited last. Reproduce: `grep -rn "@refraction/kit" packages/core apps/studio/src`.
2. **C8 names a control that does not exist.** No source file holds "Back to the sample"; the button is "Restore sample content" (`apps/studio/src/Brief.tsx:104`). Breaks for the adversarial AUDITOR. Reproduce: `grep -rn "Back to the sample" apps/studio/src` returns nothing.
3. **C9's `grep` test fails as written.** `innerHTML` appears in `packages/kit/test/kit.test.ts:110` and `packages/core/test/catalog.test.ts:420,430`, inside the tests that forbid it. Reproduce: `grep -rln innerHTML apps packages`.
4. **C10's test does not reach "no browser API".** `.dependency-cruiser.cjs` rule `core-stays-pure` forbids only `apps/`, `plugin/`, React and `@fontsource`; `eslint.config.js:23` restricts only `DOMParser` by name. Breaks for the framework-drift AUDITOR: `npm run boundaries` passing proves the React half only.
5. **The DELIVERABLE's commit has 3 values and no superseding DECISION.** E-4 says e700cb1, E-7 (D-1) says 8b0932a, E-17 corrects only E-14, and E-18 adds c26051c. The tree at 939b4437 outside `hinshitsu/` differs from e700cb1 in 2 files (`git diff --stat e700cb1 939b4437 -- . ':!hinshitsu'`), so E-4's "490 files" stands but its commit does not.
6. **WU-3's content differs between 3 places.** `FRAMEWORK.md:41` includes `phase0/**` and "root records"; `FRAMEWORK.md:50` and E-7 omit `phase0`, `WAYPOINTS.md`, `README.md` and `THIRD_PARTY_NOTICES.md`; C11 tests `WAYPOINTS.md` and `README.md`. Breaks for the WU-3 AUDITORS: scope is undecidable.
7. **C11 omits the 2 records that hold the false kit claim.** `CLAUDE.md:70` and `packages/kit/README.md:7` say the kit is not connected; `CLAUDE.md` also lists `plugin/` and `docs/sources/`, and neither exists (`ls`).

## What to cut

- The contract row `FRAMEWORK.md:31` as written, and the "(D58)" reason in it.
- `phase0/**` from `FRAMEWORK.md:41`, or add it to line 50; not both states.

## What to add

- Edges in `CONNECTIONS.md`: kit → catalog (Catalog entries, floors, rule IDs), kit → Studio (`placeholderIn`), `docs/reference` → validate-exports (`scripts/validate-exports.mjs:9,41`), `packages/core/test` fixtures → validate-exports (lines 57, 85).
- A node for saving (`apps/studio/src/store.ts`, `platform.ts`), which C8 rests on and the graph hides inside "apps/studio/src".
- To C6: the join it depends on, that a Catalog floor's `rule.id` equals a kit finding's `ruleId` (`apps/studio/e2e/skin-floor-cases.ts:14,33`), and which floors count as "machine-checkable"; I found no field that marks one.
- To C10: an `evidence/` `grep` for browser globals in `packages/core/src`.
- To C11: `CLAUDE.md`, `packages/kit/README.md`, `THIRD_PARTY_NOTICES.md` (G10 names it; CI checks it at `ci.yml:36`, `npm run check` does not).
- To C9: scope the `grep` to `src` folders.

## The 1 change this lens insists on

Redraw the kit's edges and re-cut the WORK UNITS to match: audit `packages/kit` with or before `packages/core` (move it into WU-1, or run WU-3's kit part first). As planned, WU-1 is audited on floors whose source no AUDITOR has yet read (point 1).

## Checked and found sound

- 8 files: `EXPORT_PATHS` in `packages/core/src/exporters/types.ts:6` matches C7 and `CLAUDE.md`.
- `exportPrescription` (`exporters/index.ts:17`), `validateBundle` (`validate.ts:13`), `htmlProblems` (`checks.ts:18`), `kit.e2e.ts` and `ExportPrescription.tsx` exist as named.
- Every script the CRITERIA name exists in `package.json`: `check`, `e2e`, `audit:deps`, `build:page`, `validate:exports`, `boundaries`.
- No `.skip`, `.only`, `.todo` or `.fixme` call in `apps`, `packages` or `scripts` (C2).
- The session count adds to 40 in both E-4 and G7.
- `DECISIONS.md` ends at D87; `PLAN.md:161-164` lists M7 to M12 as C13 says.
- The 600-character limit of G2 is in `apps/studio/src/Brief.tsx:23`.
