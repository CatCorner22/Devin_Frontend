# M7 gate: the first-time user's report, as written (session c52e80f6a9524a5bb4505913d408bf57, commit a46a881)

# Red-team report: the Fitter, confused first-time user (PR #18, commit a46a881)

**Verdict:** the M7 exit test does not hold for defects outside `plugin/fixtures/planted.ts`. I found no false blocker on any sound build. Of my 30 planted defects, fit-check missed 12, and I rate 2 of those misses as BLOCKER.

**What I ran**
- Read `CLAUDE.md`, `PLAN.md` section 4.5, the M7 row and `plugin/README.md`.
- `npm ci --ignore-scripts` (not plain `npm ci`) and `npx playwright install chromium`; both succeeded.
- Exported the plain and dark Prescriptions (8 files each) with `exportPrescription`.
- Hand-built Home and Contact in my own HTML and CSS from `tokens.css`, following only `fit-build.md`.
- About 50 fit-check runs.
- The repository is unchanged (`git status` is empty) and nothing was pushed.

**Not done**
- I did not use the Studio's Export button; I used the script route from `fitter.e2e.ts`.
- I did not build a React/Vite page.
- I ran the commands by hand, not through Claude Code slash commands.
- I did not hand-build a page to the dark project's own layout. I re-used my light layout with the dark `tokens.css`.

## Answers to the six questions

| Question | Observed |
|---|---|
| False blockers | None. Faithful Home and Contact, plain and dark: exit 0. All of my hand-built pages: exit 0. |
| False failures | Two kinds on my hand-built Home: F3 and F4 below. |
| Are the other failures true? | Yes as measurements. The position failures (19 to 30 lines) are real offsets of 28 to 111 px, and all follow from one or two taller parts higher up the page. |
| Receipt understandable? | Mostly. The headings and sentences are plain. Not plain: `--reference-84`, `‹375 px: h3 Repairs›`, "at 20, 1609 px", axe selectors such as `.service:nth-child(2) > .service-body > .more[href$="#contact"`. |
| Receipt too long? | Yes. See F7. |
| Does repair lead to the fix, and stop? | It stops correctly. It led me to 2 of 4 fixes; see F5 and F6. |

## Findings

### F1. BLOCKER: links that take focus off the screen are not found
- **Reproduce:** add two links before `</main>` in a copy of `mockup.html`, each with `style="position:absolute; left:-9999px; top:-9999px"`. Run fit-check.
- **Happened:** exit 0, no failure of any rule. A keyboard user tabs twice into nothing.
- **Should happen:** the focus-visible floor fails, because the focused part is outside the page.
- **Note:** I did not read how `behavior-focus-visible` measures; I report only the result.

### F2. BLOCKER: a page that forbids zoom, or has no viewport line, passes
- **Reproduce (a):** change the viewport meta to `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no`.
- **Reproduce (b):** delete the viewport meta.
- **Happened:** both exit 0 with no failure. Run directly, axe reports (a) as `meta-viewport`, impact "moderate". `check.ts` line 136 keeps only "serious" and "critical", so the Fitter drops it. For (b), the reflow floor says "Holds", although a phone would draw the page at desktop width.
- **Should happen:** both fail a floor. A program can read the meta line.
- **Same filter:** it also drops `heading-order` (defect 2).

### F3. MAJOR, false failure: "the page never uses the color of --reference-84"
- **Reproduce:** check any page built from `tokens.css` that does not copy the reference's underline colors.
- **Happened:** 8 "Fails" lines for `--reference-84`, `-85`, `-86`. These names are in none of the 8 Prescription files (grep count 0 in each). They are made up in `check.ts` line 80. They are the 45% see-through underline colors of the skip link and the links in `mockup.html`.
- **Should happen:** no failure for a color the Prescription never gave the builder, or name the part and the color value.
- It is a warning, not a blocker.

### F4. MAJOR, false failure: the build must copy the reference's scaffolding
- **Reproduce:** build Home with one navigation.
- **Happened:** "the reference has 2 of this part and the build has 1" for `nav` at all 3 widths. The second `nav` is `aria-label="Reference pages"` ("Home reference · Contact reference"), which links to `mockup.html`. I had to add a meaningless nav to clear it.
- **Related:** the reference also holds "Reference form: this page has no script…", "No Overlay is switched on." and a menu link with no address (`<a>First visit</a>`). `fit-build.md` step 5 says to keep the parts of the reference and does not say which parts are scaffolding.
- **Should happen:** the checker ignores reference-only parts, and `fit-build.md` names them.

### F5. MAJOR: the repair plan does not lead to the cause of a position failure
- **Reproduce:** follow `fit-repair.md` on my hand-built Home.
- **Happened:**

| Check | Result |
|---|---|
| 1 | 14 items |
| 2 (after I added the nav) | 34 items |
| 3 | 28 items |
| 4 | `"stop": true`, "3 repair rounds are used up; 27 item(s) stay open for a person." |

  - Every position item carries the same hint: "Check the spacing and the layout above and beside this part against the reference."
  - The plan never names the part that is too tall. I had to write my own measuring script to learn that my hero and facts band were 15 px and 71 px taller.
  - Fixing the missing nav raised the count from 14 to 34, because position is compared only once the parts match.
- **Should happen:** one item per cause (the first part that differs in height or gap, with both sizes), not one per part pushed down by it.

### F6. MAJOR: every check uses up a repair round, and nothing says how to start again
- **Reproduce:** run fit-check 5 times with the same output folder, the last time on the faithful `mockup.html`.
- **Happened:** "Repair round 5 of 3. The newest check reports no failure…". The count lives in `.fit/rounds-<page>.json` in the Prescription folder. It belongs to the Prescription, not to the build, so a new build inherits the spent rounds. A check made only to look (or a mistyped one, F10) also counts.
- **Should happen:** `fit-repair.md` or the README says how to start a new count, and the count never reads "5 of 3".

### F7. MAJOR: the receipt is too long, and the failures are buried
- **Happened:**

| Receipt | Lines | Letters |
|---|---|---|
| Faithful page | 162 | 17,695 |
| Hand-built Home | 185 | 22,912 |

  - Hand-built Home: 91 "Holds" and 27 "Does not apply" lines come first. The first "Fails" line is line 118.
  - Each rule appears 3 times, once per width. The longest line is 267 letters.
- **Should happen:** failures first, one line per rule with the widths listed, and holds collapsed to a count.

### F8. MAJOR: a wrong but in-design background color is invisible
- **Reproduce:** `body { background: var(--accent-soft) !important; }` on the reference.
- **Happened:** exit 0, no failure, "Likeness … 0%, 0%, 0%". The two pictures differ, but the difference is under the pixel tolerance of 24 in `pixels.ts`.
- **Should happen:** a mismatch for the color of a named part against the reference's same part.

### F9. MAJOR: a remote script, a remote font and an analytics tag are not found
- **Reproduce:** add a Google Tag Manager script and a Google Fonts stylesheet to the head of the reference, and of my hand-built page (which has no content-security line).
- **Happened:** both exit 0, nothing reported. `fit-build.md` step 6 forbids all three. In my own Playwright run of the planted reference the browser requested both addresses; I did not verify whether fit-check's browser does the same.
- **Should happen:** a failure. A program can list the addresses a page asks for.

### F10. MINOR: other observations
- `--page about` silently measures Home (exit 0) and does not show the usage line.
- A light build checked against the dark Prescription differs in 96 to 97% of pixels and fails 3 rules, yet the headline reads "Grade: Meets floor" with exit 0. `fit-check.md` step 4 explains this; the headline alone misleads.
- Home checked with `--page contact` exits 0 with 27 rule failures and no hint that the page may be the wrong one.
- Two checks at the same time print "WebSocket server error: Port 24678 is already in use" at the top of the receipt. The checks still finished.
- The dark faithful page reports typefaces as not measured ("this computer does not have the typeface" georgia). That is honest, but it means no typeface check on the dark project on this machine.
- A changed paragraph, a changed font weight, swapped hero links and a removed "Call" link show up only as position shifts, or not at all. The check compares headings, landmarks, buttons and fields; it does not compare links or body words.
- Refusals worked: a tampered `mockup.html`, a missing `FONTS.md`, a missing build file and an `https://example.com/` build each stopped with exit 2 and a clear sentence.
- A build served on `http://localhost:8765` gave the same result as the file.

## Contact page and dark project

| Run | Exit | Result |
|---|---|---|
| Faithful Contact, plain | 0 | no failure |
| Faithful Home, dark | 0 | no failure; typefaces not measured |
| Faithful Contact, dark | 0 | no failure; typefaces not measured |
| Hand-built Contact, plain | 0 | 26 position failures, 6 `--reference-8x` warnings |
| Hand-built Home, dark tokens | 0 | 30 position failures, 18 unused-color warnings, 1 type-scale failure; likeness 48 / 37 / 27% |
| Hand-built Contact, dark tokens | 0 | 24 position failures, 12 unused-color warnings |

The dark project uses another layout (split navigation, bento sections, glass), so the position failures on my light layout are true.

## My planted defects (none is in `planted.ts`; each planted alone in a copy of the plain `mockup.html`)

| # | Defect | Found? | Blocker? | Reported as |
|---|---|---|---|---|
| 1 | No `lang` on `<html>` | Found | Yes | axe `html-has-lang` |
| 2 | Heading level skipped (h2 to h4) | Found, as a missing part only | No | `fit-reference`; the skip itself is not named |
| 3 | Link with no text | Found | Yes | axe `link-name`, `behavior-control-name` |
| 4 | Low-contrast button text | Found | Yes | axe `color-contrast`, `fit-colors` |
| 5 | Field without a label | Found | Yes | axe `label`, `neuro-visible-label` |
| 6 | Wrong token for the background | **Missed** | No | nothing; likeness 0% |
| 7 | Wrong spacing | Found | No | `fit-reference`, 30 lines |
| 8 | Section removed | Found | No | `fit-reference` |
| 9 | Wrong font weight | Indirect | No | position shifts only |
| 10 | Text in a fixed-height box | Found | Yes | `neuro-text-spacing` |
| 11 | Picture without size | Found | No | `craft-picture-size` |
| 12 | Off-screen focus stops | **Missed** | No | nothing |
| 13 | Wrong page title ("Untitled Document") | **Missed** | No | nothing |
| 14 | No `<title>` | Found | Yes | axe `document-title` |
| 15 | Sideways scroll at 320 px only | Found | Yes | `neuro-reflow` |
| 16 | Duplicate id (breaks the "About" link) | **Missed** | No | nothing |
| 17 | `tabindex="5"` | Found | Yes | axe `tabindex`, `behavior-keyboard-reach` |
| 18 | Main heading's words changed | Found | No | `fit-reference`, `tell-placeholder-copy` |
| 19 | Paragraph's words changed | Indirect | No | position shifts only |
| 20 | Remote script, font, analytics | **Missed** | No | nothing |
| 21 | Zoom disabled | **Missed** | No | nothing (axe "moderate" is dropped) |
| 22 | Hero links swapped | **Missed** | No | nothing |
| 23 | Skip link removed | **Missed** | No | nothing |
| 24 | Viewport meta removed | **Missed** | No | nothing |
| 25 | Line height 1.0 | Found | No | `neuro-line-height` |
| 26 | Link to a place that does not exist | **Missed** | No | nothing |
| 27 | Table row headers turned into plain cells | **Missed** | No | nothing |
| 28 | Capitals, tight letters, no line-length cap | Partly | No | `neuro-line-length` at 1280 px only |
| 29 | Links without underline, in the text color | **Missed** | No | nothing |
| 30 | `<main>` replaced by `<div>` | Found | No | `fit-reference` |

**Totals:** 16 found directly (8 as blockers), 2 found only through position shifts, 12 missed.

Meta description: the reference has none, so I could not plant its absence.

All evidence (receipts, plans, pictures, planted pages) is on my machine under `~/repos/fitter-review/`; I can attach any of it.
