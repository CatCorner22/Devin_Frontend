identifier: devin-74acc417a4d8462391ca067614e27649

Method: I read the named files at commit 939b443 and ran `grep` over them. I ran no build, no test and no browser, and I did not open the private page.

## What breaks

1. **R1, the owner: the tested page is not the page the owner opens.** The owner uses the private claude.ai page (`PLAN.md:127`, `PROGRESS.md:303`, `docs/trial-guide.md:13`). C4 and C8 test a local file; every browser test loads `local-test.html` (`apps/studio/e2e/gate-support.ts:4`). The page's own database and file hand-over have no test on the real page (`PROGRESS.md:382`, `:392`; D21). Reproduce: `grep -n "local-test" apps/studio/e2e/*.ts`.
2. **R1: the audited build may never reach the owner.** `WAYPOINTS.md:16` (W9, 2026-11-14) is the last row that names a page version (14); W10 (`:17`) names none, and the export (M6) came later. No CRITERION requires the delivered commit to be published. Reproduce: `grep -n -i "version 1[0-9]" WAYPOINTS.md`.
3. **AUDITOR, then R1: "the file that `npm run build:page` writes" (C4) names 2 files.** `apps/studio/scripts/make-artifact.mjs:23` writes `refraction-studio.html`, a fragment with no `<html>`; `:26` writes `local-test.html`. Reproduce: run the script, `ls apps/studio/dist/artifact`.
4. **R2, the AI coding tool: no CRITERION has R2 do its step.** C7 tests that 8 files agree, not that a tool given only those files can build. G9 (E-11) covers only a damaged file. Reproduce: read C7 against R2 in E-10.
5. **R1 on a phone: C5 tests 360 by 740 "by keyboard alone".** A phone owner taps. Only 1 browser test file uses touch (`grep -c "hasTouch\|isMobile\|\.tap(" apps/studio/e2e/*.ts` gives `brief-landscape.e2e.ts:1`). The export asks for 8 separate downloads "into the same folder" (`apps/studio/src/ExportPrescription.tsx:44`); no test does that on a phone.
6. **R1 and R3: C12 covers only Studio sentences.** R1 also reads `PLAN.md`, `PROGRESS.md` and `DECISIONS.md` (E-10, R1). C11 tests whether they are true, not whether the owner can find the current state. `PROGRESS.md` is 415 lines; its "Where the work is" sits at `:252`.
7. **R1 reading the report: 4 commits are named as the DELIVERABLE.** E-4 (e700cb1), E-7 (8b0932a), E-14 (5197fcf), E-17 (back to e700cb1); my scope names 939b443. `FRAMEWORK.md:15` names none. Reproduce: `grep -n -o "[0-9a-f]\{40\}" AUDIT-LOG.md | sort -u`.

## What to cut

- C4's "from a file" as the proof of the owner's path (point 1); keep it only as the offline proof.
- A-5's "If false: no harm" (E-14): if the owner reads the log, point 7 confuses them.

## What to add

- To C5: a touch walk at 360 by 740, including all 8 downloads (point 5).
- A CRITERION for R2: 1 session given only the 8 files lists what it could not determine (point 4). Cost: 1 session of the 40 (G7).
- To C12: the first screen of `PROGRESS.md` and of the delivery report states the current state and the next act for the owner (point 6).
- To C13: G11's "3 checks the owner can do in 5 minutes" as a tested promise, each check done on the private page, with a pointer to `docs/trial-guide.md` (`PROGRESS.md:283`).
- 1 commit named in the frozen CRITERIA (point 7).

## The 1 change this lens insists on

Bind the audit to the page the owner opens. Reword C4: name `local-test.html` for the offline walk; add that the delivered commit is published to the private page with its version in `WAYPOINTS.md`, or the report states, in its first 3 lines, that the owner's page is older than the audited app and that saving and downloads on the real page are not proven (points 1 to 3).

## Checked and found sound

- Export messages say what happened and what to do (`ExportPrescription.tsx:30-33`).
- The Summary tells the owner where to start (`ExportPrescription.tsx:45`).
- `PRESCRIPTION.md` marks owner text as data and lists checks still required (`packages/core/src/exporters/prescription.ts:8`).
- G1, G2 and G9 (E-11) cover failure messages and bad input for R1.
- The M4 trial has a written guide (`PROGRESS.md:283`); C13 lists it.
