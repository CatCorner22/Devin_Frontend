identifier: devin-87e80567fe49409ca22e501d3d7cbba6

Reviewed at `939b4437bc9462df594c6fcca8b6681445cc8688` in a separate detached worktree. I changed no tracked file, pushed nothing and touched no pull request. One scratch script was written to the worktree to drive a browser and deleted afterwards; `git status --short` is empty. My scope holds no heading `Accepted by the USER — do not report`, so nothing was withheld under rule 15.7.

## Verdict

PLAN SURVIVES WITH CHANGES

The app itself held up under what I ran. The plan does not: three of its CRITERIA cannot be passed or failed as worded, D-1 names the wrong commit, and the 40-run budget cannot cover the rules the plan binds itself to.

What I ran:

| Check | Result |
|---|---|
| `npm ci` | exit 0 |
| `npm run check` | exit 0; 33 test files, 2,574 tests; "6 bundles passed; 9 of 9 committed corrupt files and 90 of 90 generated corruptions rejected. DESIGN.md validator is ours, not independent." |
| `npm run e2e` as C2 words it | exit 1; `Test Files 28 failed (28)`, `Tests 734 skipped (734)` |
| Same suite with `PW_CHROMIUM=$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` | `Test Files 28 passed (28)`, `Tests 734 passed (734)`, 2,799 s |
| Both built pages opened from `file://`, network off, 360×740 | 0 remote requests, 0 console errors on each |

Not run by me: `npm run audit:deps`, any browser but Chromium, a screen reader, the real private page, a full Brief-to-export walk, and any hostile-input attack in a browser. I make no claim on C3, C6, C8 or C12, and on C9 only what the source reading below supports.

## Premises attacked

**P1. D-1 (E-7): "the whole app at commit 8b0932a… (the head of the work for pull request 17)".**
- Listed: partly. A-1 covers "which commit", but names a different one (`5197fcf`), and E-17 corrects A-1 only. E-7 itself stands uncorrected. E-7 was also logged before E-14, which E-14 admits.
- If false: an AUDITOR who checks out the commit D-1 names audits a commit whose own subject line is a hinshitsu commit, not the app head, and misses the repair merged after E-15.
- Evidence: `git log -1 --format='%h %s' 8b0932a` → `8b0932a Hinshitsu full-app run: capability probe, tier and stage S1`. `e700cb1` → `Remove an unused import from the export validator script`. Three commits now appear in the log for one fact (8b0932a, 5197fcf, e700cb1), and the review is at a fourth (939b443).

**P2. D-1's three-way split (core / studio / kit + scripts + CI + records) puts the faults inside the units.**
- Listed: no.
- If false: each AUDITOR passes its own unit and no one owns the edges `CONNECTIONS.md` names (templates → Studio preview, exporters → Studio downloads, scripts/CI → records). The owner picks an Option, the preview and the exported `mockup.html` differ, and all three unit audits read "pass".
- Evidence: `CONNECTIONS.md` lists those edges, but C1 to C14 name no test that compares a preview frame with the exported file for the same Decisions. Settling test: for one project, diff the `srcDoc` of the large preview against the exported `mockup.html`.

**P3. A-3: another machine can run the checks "from the repository alone".**
- Listed: yes (A-3). It is false as written.
- If false: the correctness AUDITOR runs C2's exact command and gets 734 skipped tests, then either fails a sound app or sets an undocumented variable and reports a pass on a command C2 does not name.
- Evidence: `browserType.launch: Executable doesn't exist at /home/ubuntu/.cache/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-linux64/chrome-headless-shell`. Playwright 1.65.0 wants revision 1254; this machine holds 1243, 1248 and 1255. `PROGRESS.md` line 9 shows the builder also needed `PW_CHROMIUM=…chromium-1255…`. CI uses a third route (`npx playwright install --with-deps chromium`, one job per file).

**P4. A-2: Playwright's Chromium stands for the owner's browser — and, unlisted, `local-test.html` stands for the page the owner opens.**
- Listed: the browser half yes; the page half no.
- If false: the owner opens the Studio as a private page on claude.ai (`PLAN.md` line 127), where saving goes through the host's database and downloads features (D21: "its browser storage is a convenience, not a reliable store"). Every test drives a locally wrapped copy with stand-ins. The owner's work fails to save on the real page and C8 still reads "pass".
- Evidence: `gate-support.ts` → `pageUrl = new URL('../dist/artifact/local-test.html', …)`. `PROGRESS.md` line 382: "No automatic test opens the real private page; every database test uses a stand-in." Line 385: "The private page's own policy is unknown." My own probe: the shipped fragment `refraction-studio.html` renders in `BackCompat` (quirks) mode with no viewport meta; the tested copy renders in `CSS1Compat` with one. Both worked offline, so this is a difference, not a fault I found.

**P5. C5's test exists.**
- Listed: no.
- If false: C5 is marked passed on "the browser tests named in C2 that cover this" when no such tests cover the two sizes C5 names.
- Evidence: `grep -rnE "width: 360|height: 740" apps/studio/e2e/*.ts` returns 1 line, `export-prescription.e2e.ts:132`, which sizes an exported page, not a Studio screen. The Studio axe test (`studio.e2e.ts` 2927–2940) opens 14 screens at the default 1440×900 only, with `iframes: false`. No test in that file uses 1280 wide with axe.

**P6. C9's `grep` proves owner text cannot become markup.**
- Listed: no.
- If false: a project file with markup reaches a preview frame as HTML; the grep stays clean.
- Evidence: the grep finds no `innerHTML` and no `dangerouslySetInnerHTML`, yet `apps/studio/src/preview.tsx` writes owner-derived HTML through `srcDoc` in two places and `platform.ts` sets `frame.srcdoc`. Both preview frames carry `sandbox=""`, which is the real control, and C9 does not test it. I did not run an attack through it. C9 also says owner words stay "inside quoted data in the Prescription", but `mockup.html` and `contact.html` carry the owner's words as page text.

**P7. C7: a passing `validate:exports` shows the eight files agree.**
- Listed: no.
- If false: the exporter and its checker share a wrong rule, and a bundle an outside tool rejects passes.
- Evidence: the script's own output, "DESIGN.md validator is ours, not independent", and its comment "The rules live in the core (packages/core/src/exporters/checks.ts) so the Studio's own export applies the same ones."

**P8. The Prescription does its job: an AI coding tool builds a good frontend from it.**
- Listed: no.
- If false: every criterion passes and the North Star is untouched. The owner hands the eight files to a coding tool and gets the same generic page as before.
- Evidence: C1 to C14 contain no test in which any tool builds from a bundle. C13 lists M7 to M12 as unbuilt but does not say that this is the claim left unproven.

**P9. Forty sub-agent runs are enough (E-4), and C14 can hold.**
- Listed: no.
- If false: the run reaches its cap mid-repair and either stops with open findings or skips re-audits, and C14 fails on one clause or the other.
- Evidence: E-4's sum is 1+5+3×(1+8+1)+1+1+2 = 40 with nothing spare. It allows no run for a re-audit after a fix, a probe, a referee, or a replaced AUDITOR. This attack alone raises 4 findings.

## The cheating agent

The cheapest route: run the browser suite once with `PW_CHROMIUM` set, record "`npm run e2e` exit 0, 0 skipped" against C2, then cite that same run for C5 and C6 "by the tests named in C2" without opening the Studio at 360×740 at all. For C4, open `local-test.html` instead of the shipped fragment. For C11, compare the records to the builder's log paths in `PROGRESS.md` rather than to fresh output.

What catches it: C2 is caught only if the AUDITOR must paste the command line and summary, which no criterion demands. C5 and C4 are not caught by any rule, since C5 names tests that do not exist and C4 does not say which of the two written files to open. C11 is caught only if "a command's output" means output the AUDITOR produced.

## Findings

**F1 — BLOCKER.** Place: C2 and A-3; root `package.json` script `e2e`.
Trigger: fresh clone at 939b443, `npm ci`, `npm run e2e`.
Result: exit 1, `Test Files 28 failed (28)`, `Tests 734 skipped (734)`.
Violates: C2 ("exits 0 … 0 failed and 0 skipped") and A-3. On a machine where Playwright's revision 1254 is installed this may pass; the repository does not say how to get there.

**F2 — BLOCKER.** Place: `PROGRESS.md` line 9.
Trigger: `sed -n 9p PROGRESS.md`, then `npm run check` and the browser suite.
Result: the record says "29 files and 2,461 tests", "both export bundles … all seven corrupt files plus ten generated", "28 files, 733 tests". The commit gives 33 files and 2,574 tests, 6 bundles, 9 and 90 corrupt cases, 734 browser tests. A grep of the records for `2,574` or `734` found nothing.
Violates: C11 ("every count … matches the repository at the audited commit").

**F3 — BLOCKER.** Place: C5's test clause; `apps/studio/e2e/`.
Trigger: `grep -rnE "width: 360|height: 740" apps/studio/e2e/*.ts`, and read `studio.e2e.ts` 2927–2940.
Result: no Studio screen is tested at 360×740, and axe runs at 1440×900 only.
Violates: C5 as a testable criterion; half its named test does not exist.

**F4 — BLOCKER.** Place: `AUDIT-LOG.md` E-7 (D-1).
Trigger: `git log -1 --format='%h %s' 8b0932a`.
Result: the commit D-1 calls the app head is a hinshitsu commit; E-17 corrects E-14 but not E-7.
Violates: the run's own ordering of ASSUMPTION before DECISION (E-14 states it is late), and C11's premise that the audited commit is one named commit.

## Changes demanded

1. Correct E-7 with its own CORRECTION entry: one commit, the one audited, with the repair commits listed.
2. Reword C2 to the command that can pass: state the browser install step or the `PW_CHROMIUM` value, and require the pasted command line and summary. Reword A-3 to match.
3. Give C5 a real test: add Studio-screen runs at 360×740 and 1280 wide with axe in light and dark, or state that those cells rest on a person's walk and mark them so.
4. Name the file in C4 (`refraction-studio.html`, the one shipped) and state that the real private page, its database and its downloads are not tested.
5. Add a criterion for the edges in `CONNECTIONS.md`: preview equals exported page for the same Decisions.
6. Reword C9: test the `sandbox=""` frames with a script-bearing project file, and drop or fix "stays inside quoted data" for the two HTML files.
7. Reword C7 to say the DESIGN.md check is not independent, or add an outside parser.
8. Add to C13: no test shows that a coding tool builds a better frontend from a Prescription.
9. Add ASSUMPTION entries for P2, P4 (page half), P5, P7, P8 and P9.
10. Re-state the sub-agent budget with room for re-audits and probes, and put the number to the owner before S6.
11. Bring `PROGRESS.md` line 9 to the audited commit's counts, or date it as a past run.

## Premortem

Six weeks from now the user reports that this failed. The owner opened the Studio on the private claude.ai page from a phone, wrote a long Brief, picked Options through to the summary, and came back the next day to find the sample project in place of the work. The delivery report had said saving, reload and Undo were checked, and they were: on `local-test.html`, in Playwright's Chromium, against a stand-in for the host's database. Nobody opened the real page, because C4 and C8 never named it and A-2 let Chromium on a desktop stand for everything. The 360×740 line in C5 read "pass" on the strength of browser tests that never ran a Studio screen at that size. The AUDITOR who might have caught it had no runs left: the budget of 40 was spent on first audits, and the re-audits after repair were cut. The owner then gave the exported files to a coding tool and got an ordinary page, and found that no criterion had ever asked whether the Prescription changes what gets built. The gaps were P4, P5, P8 and P9, all unlisted in E-14.
