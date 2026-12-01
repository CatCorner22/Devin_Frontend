identifier: devin-e6896023f7574d44a67ad42cf5abeaf5

Read at commit `939b443`. I ran `git`, `wc` and `grep` only; I did not run `npm run check`, `npm run e2e` or any other check of the app.

## What breaks

1. **For the owner (sessions and money): the audit has no fixed commit and no green baseline.** The log names 4 commits for the DELIVERABLE: `e700cb1` (E-4, AUDIT-LOG.md:44), `8b0932a` (D-1, :64), `5197fcf` (A-1, :159) and `e700cb1` again (E-17, :197). `git log -1 8b0932a` shows that D-1's commit is the run's own S1 commit, not the app. A later repair, `c26051c`, is already merged, and A-4 is still not verified (:162, :204). Reproduce: `git log --oneline -8`. If the swarm starts on a red or moving commit, every report is void.
2. **For the owner: the 3 WORK UNITS have no order, and the graph requires one.** A repair in core changes the Mockup and the export that the Studio shows (CONNECTIONS.md:12-17), and every repair changes the test counts in the records (CONNECTIONS.md:42). FRAMEWORK.md:48-50 gives no order. If the records are audited before the code repairs end, C11 is checked against counts that then change.
3. **For the framework-drift AUDITOR: C11 cannot pass as written.** It requires "every count" in `PROGRESS.md` to match the audited commit. PROGRESS.md:147 says "293 tests in 11 files"; PROGRESS.md:9 says 29 files and 2,461 tests. Both are true history. The 6 records hold 1,617 lines (`wc -l`).
4. **For the owner: C14 can contradict itself.** It requires every BLOCKER and DEFECT re-audited and the session count held, but the plan buys 1 re-audit per WORK UNIT and 2 in reserve (AUDIT-LOG.md:46). The M6 gate alone produced 24 findings from 3 reviewers (PROGRESS.md:5). A re-audit that fails once uses up the reserve.

## What to cut

- **`packages/kit`, `docs/` and `phase0/` from the 8-role swarm.** No CRITERION tests them. The kit connects to nothing (FRAMEWORK.md:31) and already had its own run (FRAMEWORK.md:56). C11 names 6 records, not `docs/`. `phase0/` is in FRAMEWORK.md:41 but not in :50 or D-1. Together they are about 34,500 of WU-3's lines.
- **WU-3 as 1 unit.** It holds at least 4 components; the glossary allows 1 (GLOSSARY.md:31).
- **Repeat runs of the full browser suite.** One run took 3,155 s (PROGRESS.md:9). C1, C2, C3 and C10's `npm run boundaries` cover the whole repository; run each once, not once per WORK UNIT.
- **Role and unit pairs with no CRITERION behind them.** Examples: language on scripts, recipient experience on core. The CRITERIA name 6 roles. This cut needs the owner's word, because V2 "full" is read as every role (AUDIT-LOG.md:106, :133).
- **`npm run validate:exports` as C7's separate command.** `npm run check` already runs it (package.json:20).

## What to add

- **WU-0, the baseline:** finish the M6 repairs (G12, AUDIT-LOG.md:138), then 1 session runs C1, C2, C3 and C10's commands on a fresh `npm ci`. Record 1 commit SHA in a `DECISION` that supersedes D-1.
- **An order in FRAMEWORK part 6:** WU-0, then WU-1 audit and repair, then WU-2 audit and repair, then the records last.
- **A stop rule for repairs:** state how many re-audit rounds the approved number buys, and that findings past that number go to the owner as a DECISION CARD.
- **C11's scope:** only statements about the current state (the current-milestone section, counts given as present, file names, open items). Dated history is checked only for a contradiction with a later entry.

## The 1 change this lens insists on

Put WU-0 first and make the units strictly serial, with the records last: freeze 1 green commit, audit and repair core, audit the Studio on the repaired core, then audit the records once at the final commit. No S7 session starts before WU-0 passes.

## Checked and found sound

- G12 already orders the M6 repairs before the audit and holds M7 (AUDIT-LOG.md:138).
- The dependency direction core → Studio → browser tests → records is drawn correctly (CONNECTIONS.md:9-22), and the WU-1 and WU-2 boundaries follow it (FRAMEWORK.md:48-49).
- C4 to C9 each name 1 test and 1 role; none needs work outside WU-1 or WU-2.
- No browser test is skipped in source: `grep` for `.skip(`, `.only(`, `.todo(` and `skipIf(` in `apps/studio/e2e` and `packages` returned nothing, so C2's "0 skipped" is reachable.
- The S6 card carries the session number before any later run starts (AUDIT-LOG.md:46).
