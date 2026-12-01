# The Fitter

The Fitter is the second half of Refraction. The Studio is the eye exam: it writes the Prescription. The Fitter is the
fitting: it has Claude build one screen from the Prescription, then measures the screen and has it repaired.

| Command | What it does |
|---|---|
| `/fit-build` | Claude reads the Prescription and builds one screen. |
| `/fit-check` | A program draws the build and the reference page at 375, 768 and 1280 pixels wide and measures the build. |
| `/fit-repair` | Claude repairs what was measured, smallest thing first. The budget is three rounds. |

## What `/fit-check` measures

- **The Prescription itself.** It must be exactly what the Studio wrote, or nothing is measured against it.
- **Token fit.** Every color, typeface and corner radius of the build is one of the design's, or one the reference page draws.
- **Reference fit.** The build has the headings, landmarks, buttons, fields and links of the reference, in the same order and about the same places.
- **The kit's page checks**: reading comfort, behavior, states, craft rules, and signs of a page made without care.
- **The axe scanner**: no serious or critical fault.

## The honest receipt

Every receipt keeps three things apart: what a program **measured**, what the model **judged** (the program writes
"nothing" there), and what **a person must still check**. A receipt never says that a page meets a standard.

## What can go wrong

- The check runs from this repository, because it loads the Studio's code and font files to prove the Prescription is unchanged.
- It uses one browser (the pinned Chromium). Another browser may draw the page differently.
- A typeface that the computer does not have is drawn as a fallback; the receipt lists the typeface rule as not measured.
- The walks with the keyboard through a window over the page, a row of tabs and the Tab order are not run yet; the receipt lists them as not measured where they apply.
- A blocker is a floor that fails. A page with no blocker can still have faults that only a person finds.
- The check measures inside the page it is checking. A build whose own script is written to deceive the check (for example, one that hides a fault while it is measured) can get a receipt that is better than the page. The check is for a build your own tools made, not for a stranger's page.
- A check counts as a repair round only when the build changed since the check before it. A check of another build, or a check with nothing left to repair, starts the count again.
- The build's page can reach only its own address. A build that needs another address to draw (a remote picture, an API on another port) is drawn without it.
