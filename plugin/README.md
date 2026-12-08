# The Fitter

The Fitter is the second half of Refraction. The Studio is the eye exam: it writes the Prescription. The Fitter is the
fitting: it has Claude build one screen from the Prescription, then measures the screen and has it repaired.

| Command | What it does |
|---|---|
| `/fit-build` | Claude reads the Prescription and builds one screen. |
| `/fit-check` | A program draws the build and the reference page at 375, 768 and 1280 pixels wide and measures the build. |
| `/fit-repair` | Claude repairs what was measured, smallest thing first. The budget is three rounds. |
| `/fit-compare` | A program measures two builds of one screen, one made from the Prescription and one made without it, and hides which is which until you have judged them. |
| `/fit-judge` | Hands out a judging sheet of 42 criteria that a person marks from 0 to 3 with evidence, and counts a filled sheet. It measures nothing; an open blocker overrides the count. |

## What `/fit-check` measures

- **The Prescription itself.** It must be exactly what the Studio wrote, or nothing is measured against it.
- **Token fit.** Every color, typeface and corner radius of the build is one of the design's, or one the reference page draws.
- **Reference fit.** The build has the page title, headings, landmarks, buttons, fields and links of the reference, in the same order, in about the same places, with the same colors, backgrounds and weights of letters. A part that is too tall is reported once, where the difference begins, with both heights. The reference page's own navigation between the two reference pages is not part of the design and is ignored.
- **The kit's page checks**: reading comfort, behavior, states, craft rules, and signs of a page made without care.
- **The axe scanner**: a serious or critical fault is a blocker; a moderate or minor fault is reported and is not a blocker.
- **Three floors of the Fitter's own**: every part that takes the keyboard focus is on the page; the viewport line is there and allows zoom; the page asks for nothing from another address (a remote script, typeface, style sheet, picture or analytics tag).

## The honest receipt

Every receipt keeps three things apart under headings in capitals: what a program **measured** (MEASURED BY A PROGRAM,
and beside it NOT MEASURED), what the model **judged** (JUDGED BY THE MODEL; the program writes "Nothing" there), and what
**a person** answered or **must still check** (ANSWERED BY A PERSON, A PERSON MUST STILL CHECK). The receipt lists the
failures first, each once with its widths; `receipt-<page>-full.txt` holds one line for each rule at each width. A receipt never says that a page meets a standard.

## What can go wrong

- The check runs from this repository, because it loads the Studio's code and font files to prove the Prescription is unchanged.
- It uses one browser (the pinned Chromium). Another browser may draw the page differently.
- A typeface that the computer does not have is drawn as a fallback; the receipt lists the typeface rule as not measured.
- The walks with the keyboard through a window over the page, a row of tabs and the Tab order are not run yet; the receipt lists them as not measured where they apply.
- The focus check measures where a part lies once the browser has brought it into view, not whether anything of it is drawn. A part clipped by a closed part around it (M7-AR-17), clipped to 1 px, or fully see-through (M7-R2-N7) passes; a person finds that on the keyboard walk.
- A floor that the check cannot measure (for example inside a shadow root) is listed as not measured and the page is "Not graded", but the command still exits with 0 (M7-R2-N6).
- A build that starts a shared worker gets a blocker, because the check cannot see what the worker asks for (D95).
- The check does not hover or click, so a file the page asks for only then is not seen. It does not compare where links lead.
- A build given as a file must end in `.html` or `.htm`.
- A person who can write the output folder can change the count of repair rounds (M7-R2-N10).
- A blocker is a floor that fails. A page with no blocker can still have faults that only a person finds.
- The check runs its measurements in a room of the browser that the page's own scripts cannot reach, and the browser does not tell the page that a program drives it. A page can still be written to act one way under the check and another way for a visitor (for example by the size of the window or the time); the receipt states this limit. The check is for a build your own tools made, not for a stranger's page.
- A page that never finishes loading, or that takes longer than 60 seconds to measure at one width, gets a receipt that begins "THE CHECK DID NOT FINISH", and the command exits with 1.
- The command writes only plain files into its output folder. It stops before it measures, and writes nothing, when that folder or a file in it is a link to another place, has a second name elsewhere (a hard link), or cannot be written.
- A check counts as a repair round only when the build changed since the check before it. A check of another build, or a check with nothing left to repair, starts the count again.
- The build's page can reach only its own address. A build that needs another address to draw (a remote picture, an API on another port) is drawn without it, and the request is reported as a blocker. A build given as a file is served from its own folder on this computer, so it can read the files beside it and no other.

## The blind comparison (`/fit-compare`)

The question of M8 is whether a Prescription that the Studio wrote makes Claude build a better screen than Claude builds
without it. You answer it; a program cannot. The command only keeps the answer honest.

1. A fresh session builds the control: the same screen from the product facts alone. It never sees the Prescription.
2. `/fit-compare` measures both builds against the same Prescription with `/fit-check`, names them X and Y by chance, and
   writes a sheet of pictures at 375, 768 and 1280 pixels wide. The sheet and the command's output do not say which is which.
3. You answer the sheet's three questions in writing, from the pictures.
4. `--reveal` then prints the key and the measured figures of each build. You then open both builds, use them with the
   keyboard, and note whether your answer changes: you cannot open a build without learning which one it is.

What can go wrong. The control is measured against a design it was never given, so it will differ from the reference page
by construction: its figures say how far a build without the Prescription lands from your design, and not that it is a
worse page. The key file sits unlocked in the output folder; the blindness holds only if nobody opens it early. One pair
of builds is one trial.

