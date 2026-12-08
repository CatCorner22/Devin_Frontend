# Your first real project, end to end (M8)

This guide takes one real project through both halves of Refraction: the eye exam (the Studio writes the Prescription) and the fitting (the Fitter builds, measures and repairs). At the end you judge the result. That judgment is the exit test of M8, and only you can give it.

## What you need

- A real project: a business name, what it does, and the words for its home page and contact page.
- This repository on your computer, with `npm ci` and `npx playwright install chromium` done.
- Claude Code, started with the Fitter: `claude --plugin-dir plugin` from the repository folder.

## The steps

| # | You do | What happens | What can go wrong |
|---|---|---|---|
| 1 | `npm run dev`, open the Studio, start a project, fill in the Brief with the real words | Every preview shows your own words | Placeholder words left in the Brief end up in the build |
| 2 | Pick an Option at every Step | The Studio records each Decision | A Step you skip keeps its default; the Summary lists which |
| 3 | On Summary, download the Prescription and unpack it into a folder | Eight files | If you edit any file, `/fit-check` refuses the folder. Export again instead |
| 4 | `/fit-build <folder> home` | Claude builds the home page | No model had run this command before your trial. Expect rough edges and write them down |
| 5 | `/fit-check <folder> <build> home` | A program measures the build at 375, 768 and 1280 pixels and prints the receipt | Exit code 0 means no measured floor failed. It does not mean the page meets any standard |
| 6 | `/fit-repair <folder> <build> home`, at most three rounds | Claude repairs what was measured | After three rounds the command stops; what is left is listed |
| 7 | In a **new** Claude session, outside this folder: ask for the same page from the product facts alone | The control build | If that session sees the Prescription, the comparison is void |
| 8 | `/fit-compare <folder> <build> <control> home` | A sheet shows Build X and Build Y; the key stays hidden | Opening the key file or the folders `x` and `y` early ends the blindness |
| 9 | Answer the sheet's three questions in writing, from the pictures | Your judgment, before any figure | A picture cannot show how a page behaves; step 10 covers that |
| 10 | Run the `--reveal` command that step 8 printed; then open both builds, use them with the keyboard, and note whether your answer changes | The key and the measured figures | The control was never given your design, so it differs from the reference by construction |
| 11 | Repeat 4 to 10 for `contact` | | |
| 12 | `/fit-judge new judgment.json`; fill the sheet in an editor while you make three passes over the build (as a newcomer, by keyboard only, and trying to break it); then `/fit-judge score judgment.json` | A score out of 100 from your own 42 marks, the open blockers, and what the sheet still lacks | The score is arithmetic on one person's marks. A blocker you mark S4 overrides it. Many criteria (undo, sessions, settings) do not apply to a two-page site: mark them "n/a" with the reason |

## What to send back

Your written answers, the filled judging sheet, the two receipts, and every place where a step confused you or the tool was wrong. Each becomes a row in `redteam/FINDINGS.md` and is repaired before M8 closes.

## What this trial does not show

- One pair of builds is one trial, not proof that the Prescription helps in general.
- The program measures in Chromium only. The keyboard walk, a screen reader, and other browsers are yours to check.
- Whether the page is good is your judgment; the receipt never says so.
