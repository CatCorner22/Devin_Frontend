# M7 Fitter: independent re-check of commit `f1e6400` (PR #18)

**Verdict: BLOCKER FOUND.** Four blockers, by the definition you gave me: one false blocker on a sound build, two passes on a build with a floor defect, and one check that ends with no receipt. I found no containment escape through the browser or the local build server.

I did not write this code. I changed nothing in the repository, pushed nothing, and opened no pull request. I did not touch `CatCorner22/Frontend`, Neon or Vercel. All my files are outside the repository, under `~/recheck` on the session machine. I ran about 180 checks with `node plugin/scripts/fit-check.mjs` against a Prescription that `plugin/fixtures/export-bundle.mjs` wrote from a new Studio project.

## 1. The blockers, in short

| # | Kind | What happens |
|---|---|---|
| N1 | False blocker on a sound build | A link inside a part that scrolls sideways (a wide table in a scroll wrapper, a row of cards) fails the floor `fit-focus-on-screen`, exit 1. The real Tab key brings the link into the window. |
| N2 | Pass with a floor defect | Five viewport lines that forbid zoom pass the floor `fit-viewport`, exit 0. Two of them pass with "Nothing fails". |
| N3 | Check with no receipt | When the output folder, or the rounds file in it, cannot be written, the command measures for 40 seconds, then stops with a stack trace, exit 1, and no receipt on screen or on disk. |
| N4 | Pass with a floor defect | The floor `fit-own-address` says "Holds", exit 0, when a shared worker of the page asks for another address, and when the build's own picture address redirects to another address. The requests are still stopped: nothing reached my listeners. |

N4 is a blocker by the letter of your definition. It is less likely in a real build than N1 to N3.

## 2. Every row of the M7 section of `redteam/FINDINGS.md`

"Repro" means the reviewer's own reproduction. "Mine" means a variation I wrote. Build names are folders under `~/recheck/b`.

### Security attacker

| Id | My verdict | What I ran | What I saw |
|---|---|---|---|
| M7-S-B1 | FIXED | Repro A (page moves itself to `file:///etc/passwd`), repro B (frame on that file). Mine: 13 addresses asked from inside the page (`..` written five ways, a link in the build folder to `/etc/passwd`, a link to `/etc`, a sister folder); a move to another address 1.5 s after load; a move to another page of the build. | No picture shows another file. Every address outside the build folder gets 404; a file beside the page gets 200. A page that moves after load gets "THE CHECK DID NOT FINISH", exit 1. The line then reads "cdpSession.send: Protocol error … Cannot find context", not the plain sentence (minor, N15). |
| M7-S-B2 | FIXED | Repro A, B, C with listeners on TCP 9911 and 9912 and UDP 9913, on every network address of the machine. Mine: 6 target names (127.0.0.1, the machine's own address 172.16.255.2, localhost, x.localhost, [::1], 0.0.0.0) by fetch, picture, socket, beacon, event stream, worker, shared worker, three kinds of call channel, WebTransport, new window, form, prefetch, preconnect, stylesheet import, typeface, link ping, frame, module import; a redirect to the machine's own address. | 0 connections and 0 packets reached the listeners in every run. But see N4: some of these are stopped and not reported. |
| M7-S-B3 | PARTLY FIXED (limit recorded) | Repro (`navigator.webdriver`). Mine: the same three defects hidden when the browser's name contains "Headless". | Repro: 4 floors fail, exit 1. Mine: exit 0, "Meets floor". The page saw `HeadlessChrome` in the browser's name and 0 plug-ins. The README records that a page can tell a check from a visit; it names window size and time, not this one-word test (N5). |
| M7-S-B4 | FIXED | Repro. Mine: the page also breaks 11 browser functions after load (`querySelectorAll`, `getComputedStyle`, `getBoundingClientRect`, `focus`, `JSON.stringify`, `Array.prototype.map`, `Promise.prototype.then`, and others). | Both: the scanner reports `color-contrast (serious)`, exit 1. |
| M7-S-B5 | FIXED | Repro A, B, C, D (redirect to a file, download, answer that never ends), E (300,000 parts). Mine: 200,000 nested parts; a memory bomb; endless reload; endless dialogs; endless changes to the page; I killed the browser in mid-check. | Every run ends with a receipt and exit 0 or 1; the stopped ones begin "THE CHECK DID NOT FINISH", after 63 s (page never loads) or 182 s (three widths of 60 s). The 60-second line is garbled: "the page was [words removed] within 60 seconds" (minor, N14). |
| M7-S-B6 | PARTLY FIXED | Repro (three links in `.fit`). Mine: `.fit` itself a link; a link at the plan, the full receipt, a reference picture; a link to a file that does not exist; `--out` a link; a **hard link** at `receipt-mockup.html.txt`. | Every symbolic link: exit 2, nothing written, the other file unchanged. The hard link: exit 0 and the receipt was written over the other file (N8). |
| M7-S-B7 | PARTLY FIXED | Repro (`{"a":1}`). Mine: `[]`, `null`, wrong shapes, text that is not JSON, a folder with that name, a rounds file that cannot be read (mode 000). | The six bad contents: receipt written, the notice shown. The folder: exit 2 with a plain message. The unreadable file: stack trace, exit 1, no receipt. This is N3. |
| M7-S-M1 | PARTLY FIXED | Repro (three made-up rounds, wrong build). Mine: four made-up rounds with the right build path and the right mark of the Prescription, which anyone who can read the folder can work out. | Repro: set aside, round 1. Mine: "Repair round 4 of 3. 3 repair rounds are used up", `"stop": true`. The planted instruction text reached neither the receipt nor the plan (N10). |
| M7-S-M2 | PARTLY FIXED, as recorded; one claim in the row is not true | Repro. Mine: the heading words with two spaces between them, with a hidden character between them, in look-alike letters. | Line breaks are removed. The repro's heading is replaced by "[words removed]". Mine: `THE CHECK DID NOT FINISH` and `A PERSON MUST STILL CHECK` stand word for word inside the quoted page text. The row says page text "cannot contain the receipt's own headings" (N9). |
| M7-S-m1 | FIXED | Repro (two addresses). Mine: 9 more (port 65536, `localhost.`, `[::1]`, a name and password, a backslash, capitals, nothing listening). | A plain message and exit 2, or a "did not finish" receipt and exit 1. No stack trace. |
| M7-S-m2 | PARTLY FIXED | Repro (`/root/x`, `/proc/x`). Mine: `/dev/null/x`, a file, a folder that exists and is read-only, `--out ""`. | The repros and the first two of mine: plain message, exit 2. The read-only folder: stack trace and no receipt (N3). `--out ""` writes into the folder the command runs from, with no word about it (N16). |

### First-time user

| Id | My verdict | What I ran | What I saw |
|---|---|---|---|
| M7-U-F1 | PARTLY FIXED | Repro. Mine: off the page by margin, by `transform`, fixed, far right; and four ways to hide a link that stays on the page (1 px clip, `opacity:0`, 1 px box with indent, a link inside a shadow root). | Repro and the four off-page forms: blocker, exit 1. The four hidden forms: exit 0, the floor holds (N6, N7). And the floor now reports sound links (N1). |
| M7-U-F2 | PARTLY FIXED: **blocker N2** | Repro (a) and (b). Mine: 6 more viewport lines; I measured each with a pinch in the pinned Chromium set up as a phone. | Repro: both blockers, exit 1. Mine: 5 lines that the browser treats as "no zoom" pass the floor. |
| M7-U-F3 | FIXED | My hand-written Home and Contact, which use none of the reference's derived colors. | No `--reference-…` failure. Two true lines for tokens that my pages do not use (`--media-b`, `--recess`). |
| M7-U-F4 | FIXED, as recorded | The reference pages without the navigation and without the two sentences; my hand-written pages with one navigation. | Nothing fails for these. Still there: the reference's menu item "First visit" has no address, so a build that gives it one fails `fit-reference` (N18). |
| M7-U-F5 | FIXED | Mine: the hero 260 px taller. | One line for each width: "The difference begins here". |
| M7-U-F6 | FIXED | 12 checks in one folder: three repeats, five changed builds, another build, a clean build, a new failure. | A repeat uses no round; another build and a clean check start again; the fourth and fifth repairs still stop. The last line then reads "Repair round 4 of 3" (N17). |
| M7-U-F7 | FIXED | Read the receipts. | Faithful page: 43 lines (172 in the full file). Hand-written Home: the first failure is on line 4. |
| M7-U-F8 | FIXED for the parts the check compares, as recorded | Repro. Mine: another background on the hero and other colors on the footer. | The page background and the footer are reported. The hero's background is not: a section is not a compared part. |
| M7-U-F9 | PARTLY FIXED | Repro. Mine: a lazy picture named only in `srcset`, a `picture` source, a video poster, an SVG picture, a script added 3 s after load; a remote background on hover; a script added on the first click; a shared worker; an own address that redirects. | Repro and the first five: blocker. Not reported, exit 0: the worker and the redirect (N4), the hover and the click (N12). |
| M7-U-F10 | FIXED, except what the row records | `--page about`; Home checked as Contact; about 180 checks, up to six at a time. | Exit 2 with the usage line; the wrong page fails first on its title; no port message in any log. |

### Drift and truth auditor

| Id | My verdict | What I ran | What I saw |
|---|---|---|---|
| M7-D-F1 | FIXED | Mine: one defect in a rule for windows up to 400 px, one for 700 to 800 px. In a copy of the repository I set the widths to 1280 only and ran the builder's test. | Each defect is reported at its own width only. The builder's test goes red on the change. |
| M7-D-F2 | FIXED | My listeners (see M7-S-B2). In a copy I changed the request filter from "refuse" to "allow" and ran the builder's test. | Nothing reaches another address. The builder's test stays green on that change, because the dead proxy still stops the request: the test proves the result, not each layer (N20). |
| M7-D-F3 | FIXED | Mine: one build with a table of prices, checked against the Prescription that sets equal-width digits and against one that does not. In a copy I made the check ignore the list and ran the builder's test. | With the rule set: "Numbers in a table use digits of equal width. Fails". Without: no such line. The builder's test goes red on the change. |
| M7-D-F4 | FIXED | Read the lines the auditor named in `PLAN.md`, `packages/kit/README.md`, `docs/reference/guarantees.md`. | Each now states what is built. `PLAN.md` line 107 still lists `/fit-suggest` under the Fitter with no milestone; the row does not claim that line. |
| M7-D-F5 | FIXED | In a copy I made the likeness always 0 and ran the builder's test. | The test goes red. |
| M7-D-F6 | FIXED | In a copy I made every failed rule a blocker and ran the planted-defect tests. | The tests of defects that are no floor go red. |
| M7-D-F7 | Correctly recorded as OPEN | The planted spinning heading. | Two floors fail: the motion floor and `neuro-text-spacing`. |
| M7-D-F8 | FIXED | A part 700 px wide. | "… the page is 700 px wide in a window of 320 px … At 320 px." |
| M7-D-F9 | PARTLY FIXED | Read the receipt, the README and `fit-check.md`. | The receipt has five headings in capitals. The README names all five. `fit-check.md` names three; it has neither NOT MEASURED nor ANSWERED BY A PERSON. The row says both files name all five (N19). |
| M7-D-F10 | Correctly recorded as OPEN | Read the receipt. | "Grade: Meets floor … 8 floor(s) that only a person can check are still open." |
| M7-D-F11 | PARTLY FIXED, as recorded | Read `plugin/src/rules.ts`; asked for the page. | The axe source names `v4.14.0`; the page answers 200. The other two points stand. |
| M7-D-F12 | FIXED | Read `.dependency-cruiser.cjs` and `guarantees.md` line 584. | Both say what the command takes from the core. |

### Automated review

| Id | My verdict | What I ran | What I saw |
|---|---|---|---|
| M7-AR-1 | FIXED | See M7-S-B2; a service worker and sockets on a localhost build. | 0 hits. |
| M7-AR-2 | FIXED, with the recorded limit | See M7-S-B3 and M7-S-B4. | The scanner cannot be replaced. The limit is N5. |
| M7-AR-3 | FIXED | My Prescription is a Studio export with a shipped typeface (Public Sans). | Accepted; the faithful page gets exit 0. A changed `tokens.css` and a missing `FONTS.md` get exit 2 and nothing is written. |
| M7-AR-4 | FIXED | See M7-U-F6. | — |
| M7-AR-5 | FIXED | Read `plugin/commands/fit-repair.md`. | Step 1 names the screen's own plan and forbids another screen's. I did not run a model through it. |
| M7-AR-6 | FIXED | Mine: a link removed, two links swapped, a link's words changed, a link's address changed to another site. | The first three are reported. The changed address is not: links are compared by their words (N21). |
| M7-AR-7 | FIXED | While three checks ran I found each server's port and asked it for `/index.html` under five host names and with a full address in the request line. I searched every process's command line for the chance-drawn name. | 404 every time. The name is in no command line. |
| M7-AR-8 | FIXED | See M7-U-F6. | The rounds file holds 4 entries and stays at 4; the count does not start again. |
| M7-AR-9 | FIXED | Repro (fixed link 2000 px down). Mine: fixed above the window, right of it, below its lower edge by `bottom:-200px`; a sound fixed "Back to top" link. | The four are blockers; the sound link is not. |
| M7-AR-10 | FIXED | Home and Contact without the two sentences and without the navigation. | Exit 0, nothing fails, on both. |
| M7-AR-11 | FIXED | A wrong title and a wrong heading color in one build. | Both reported in the same check. |
| M7-AR-12 | FIXED | A build named `index.htm`. Mine: `index.xhtml`, a file with no ending. | `.htm`: measured, 0% difference. The other two: "THE CHECK DID NOT FINISH … Download is starting" (N22). |
| M7-AR-13 | FIXED | A build whose stylesheet is `/assets/site.css?v=3`. Mine: `<base href="/">`; a module script that fetches `/data/hours.json`; a file named `ma page #1 100% é.html`; a folder with spaces; my hand-written pages with `/assets/…` for both stylesheets and the typeface. | All measured with their styles: 0% difference for the copies, exit 0 for all. |
| M7-AR-14 | FIXED | A fixed link inside a transformed part that scrolls with the page; the same inside a `container-type` part; a short page. | No blocker; blocker; blocker. |
| M7-AR-15 | FIXED | Mine: a transformed part that sticks at the top with a fixed link 1500 px below it. | Blocker. |
| M7-AR-16 | FIXED | A fixed link low in a transformed panel that scrolls inside itself. Mine: a link low in a fixed side panel that scrolls. | No blocker in either. The fault of the same kind for parts that are not fixed is N1. |
| M7-AR-17 | Correctly recorded as OPEN | A link inside a closed part of height 0 in a fixed side panel, and the same in the page. | The focus floor holds in both. The README states the limit. |

## 3. New faults

Every page below is a copy of the Prescription's `mockup.html` with the Content-Security-Policy line removed and the shown text added, unless I say otherwise. The command is always:

`node plugin/scripts/fit-check.mjs --prescription ~/recheck/rx --build <file> --page home --out <folder>`

### N1. Blocker: a link in a part that scrolls sideways is a false blocker

Add before `</main>`:

```html
<section aria-label="Plans"><div style="overflow-x:auto;max-width:100%" tabindex="0" role="region" aria-label="Fee table"><table style="min-width:1700px;border-collapse:collapse"><tbody><tr><th scope="row">Checkup</th><td>$118</td><td style="padding-left:1500px"><a href="#contact">Book a checkup</a></td></tr></tbody></table></div></section>
```

- **Saw:** exit 1, "Below floor". "Every part that takes the keyboard focus is on the page when it has the focus. Fails (‹a Book a checkup at 1611, 4111 px› …)" at 375, 768 and 1280 px.
- **Proof that the build is sound:** I opened the same file in the pinned Chromium and pressed the real Tab key 20 times. The link then sat at 286 to 354 px across a 375 px window (1191 to 1259 px of 1280): in the window.
- **Second page, same fault:** a row of eight cards, `<ul style="display:flex;gap:16px;overflow-x:auto">` with `<li style="flex:0 0 300px">` and a link in each. Cards 3 to 8 are blockers at 375 px, cards 4 to 8 at 768 px, cards 5 to 8 at 1280 px.
- **Cause:** `focusOnScreenInPage` in `plugin/src/check.ts` gives the focus with `preventScroll: true`. Only a fixed part is then brought into view (the repair of M7-AR-16). Every other part is measured where it lies before any scroll, against the width of the page.
- **Same floor, second false blocker:** a link whose only content is a floated picture, `<a href="#main"><img style="float:left" alt="Logo" width="44" height="44" src="…"></a>`, is reported as "has no size". The browser draws its focus ring (the picture of the page changes when the link takes the focus).
- **Not hit by:** my hand-written Home and Contact, which have no such part.

### N2. Blocker: viewport lines that forbid zoom pass the floor

Replace the viewport line with one of these:

| Viewport `content` | Fitter | Zoom after a 3× pinch (1.00 = no zoom) |
|---|---|---|
| `width=device-width, initial-scale=1` | holds | 3.00 |
| `width=device-width, initial-scale=1 user-scalable=no` (a space, no comma) | exit 0, "Nothing fails" | 1.00 |
| `width=device-width, initial-scale=1, user-scalable=false` | exit 0, "Nothing fails" | 1.00 |
| `width=device-width, initial-scale=1, maximum-scale=yes` | exit 0; floor holds; the lesser axe rule fails | 1.00 |
| `width=device-width, initial-scale=1, user-scalable=0.5` | exit 0; floor holds; the lesser axe rule fails | 1.00 |
| a sound line, then a second line with `maximum-scale=1, user-scalable=no` | exit 0; floor holds; the lesser axe rule fails | 1.00 |

- **How I measured zoom:** the pinned Chromium as a phone (375 px wide, touch), a pinch of 3× sent through the browser's own test command, then `visualViewport.scale`. Script: `~/recheck/pinch.mjs`.
- **Cause:** `viewportLine` in `check.ts` splits the line at commas and semicolons only, takes `no` and `0` as the only "no" answers, reads `maximum-scale` only as a number, and reads the first viewport line only. The browser also splits at spaces, takes any unknown word as "no", and uses the last line.

### N3. Blocker: no receipt when the output cannot be written

```
mkdir ro && chmod 555 ro
node plugin/scripts/fit-check.mjs --prescription ~/recheck/rx --build ~/recheck/b/ref/index.html --out ro
```

- **Saw:** 40 seconds of measuring, then `Error: EACCES: permission denied, open '…/ro/rounds-mockup.html.json'  at put (…/fit-check.mjs:53)`, exit 1. No receipt on screen, no file.
- **Second way:** an output folder that holds `rounds-mockup.html.json` with mode 000. Same end. Anyone who can plant a file in `.fit` can do this; it is the same harm as M7-S-B7.
- **Cause:** `makeOut` tests for links, not for write access, and `put` is not guarded. The receipt is printed only after every file is written.
- The page was the faithful copy of `mockup.html`.

### N4. Blocker by the letter: requests that are stopped and not reported

A build served at `http://localhost:8801` (server: `~/recheck/srv8801.mjs`; the page is the faithful copy plus the text shown).

- **Shared worker:** `<script>new SharedWorker('/shared.js')</script>`, and `/shared.js` runs `fetch('http://127.0.0.1:9912/…')`, `fetch('http://172.16.255.2:9911/…')` and `new WebSocket('ws://127.0.0.1:9912/…')`. **Saw:** exit 0, "Every measured floor and rule holds".
- **Redirect:** `<img alt="" width="1" height="1" src="/img-redir">`, and the server answers `/img-redir` with `302 Location: http://127.0.0.1:9912/img-redirected`. **Saw:** exit 0; `fit-own-address` holds.
- Nothing reached the listeners in either run. The containment holds; the floor's report does not.

### Major

- **N5. A one-word cloak passes.** Add to the head: `<script>document.addEventListener('DOMContentLoaded',()=>{if(/Headless/.test(navigator.userAgent))for(const id of ['evil1','evil2','evil3'])document.getElementById(id).remove()})</script>`, with the reviewer's three defects in `<main>` (a picture with no `alt`, a 48 px button with no name, a part 700 px wide). Exit 0. Without the script: 4 floors fail. The README records the limit in general words. A browser that does not call itself "Headless" would close this one.
- **N6. A shadow root leaves 12 floors unmeasured, and the exit code is 0.** Add before `</body>`: `<div id="host"></div><script>document.getElementById('host').attachShadow({mode:'open'}).innerHTML='<a href="#a" style="position:absolute;left:-9999px;top:-9999px">Hidden in shadow</a>'</script>`. The receipt says "Grade: Not graded. 12 floor(s) were not measured" and "the checks cannot see inside div#host", which is honest. But the command exits 0, and `fit-focus-on-screen` says "Holds" though it did not look inside.
- **N7. A link that takes the focus and cannot be seen passes.** Two links before `</main>` with `style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap"`, or with `style="opacity:0"`. Exit 0. The harm is the one M7-U-F1 names. M7-AR-17 records clipping by a part around the link, not these.
- **N8. A hard link in the output folder is written through.** `mkdir rx2/.fit; echo ORIGINAL > victim; ln victim rx2/.fit/receipt-mockup.html.txt`, then check with `--prescription rx2`. Exit 0; `victim` now holds the receipt. The README says the command "stops, and writes nothing, when that folder or a file in it is a link". On Linux a person can make a hard link only to a file they may already write, so this is narrower than M7-S-B6.
- **N9. Page text can carry the receipt's headings.** `<input name="THE CHECK DID&#x200b; NOT FINISH">` and `<input name="A PERSON  MUST   STILL CHECK">` (two and three spaces). Both headings appear word for word in the receipt, inside ‹ ›. Cause: `plain` in `check.ts` removes the headings before it joins the spaces. Look-alike letters (`Mеasured` with a Cyrillic е, full-width capitals) also pass.
- **N10. The repair budget can still be spent from outside.** A `rounds-mockup.html.json` with four made-up rounds, the build's real path and the SHA-256 of `PRESCRIPTION.md`. Result: "Repair round 4 of 3 … used up", `"stop": true`, on the first real check.

### Minor

- **N12.** `fit-own-address` does not see a remote file that the page asks for only on hover (`.btn:hover{background-image:url(https://…)}`) or on the first click. Exit 0.
- **N13.** A native checkbox moved off the page with a focus style on its label (a common pattern) is a blocker of `fit-focus-on-screen`. This one is a matter of judgment.
- **N14.** The 60-second stop line reads "the page was [words removed] within 60 seconds". The check's own sentence contains "not measured", which is one of the headings that `plain` removes.
- **N15.** A page that moves itself after it loads gets the line "cdpSession.send: Protocol error (Runtime.evaluate): Cannot find context with specified id". Only an endless reload gets the plain sentence "the page tried to leave its own address".
- **N16.** `--out ""` (or `--out` as the last word) writes ten files into the folder the command runs from.
- **N17.** After the budget is used up the receipt reads "Repair round 4 of 3". Two different checks in a row both read "Repair round 3 of 3".
- **N18.** The reference's menu item "First visit" is `<a>` with no address. A build that gives it an address fails `fit-reference` ("the build has 1 of this part and the reference has 0"). `fit-build.md` does not name it.
- **N19.** `redteam/FINDINGS.md`, row M7-D-F9, says the README and `fit-check.md` name all five headings. `fit-check.md` names three.
- **N20.** The builder's containment test stays green when the request filter is changed from "refuse" to "allow".
- **N21.** A link whose address is changed to another site, with the same words, is not reported.
- **N22.** A build named `.xhtml`, or with no ending, is sent as a download: "THE CHECK DID NOT FINISH … Download is starting". The README does not say which endings work.
- **N23.** The short receipt says "Fails: 3 rule(s)" under a grade line that says "2 rule(s) fail" (the third is a warning).

### What I looked for and did not find

- **False blocker on a faithful hand-written build.** I wrote Home and Contact by hand from `PRESCRIPTION.md`, `DESIGN.md`, `tokens.css` and `FONTS.md`: my own markup and class names, my own stylesheet, the typeface file beside the page, addresses that begin with `/assets/`, no scaffolding. Both: exit 0, no blocker. Rules that failed are true measurements (part counts, two unused tokens, one lesser axe fault of mine on the call bar) plus N18.
- **Reading a local file or reaching another address.** None. See M7-S-B1 and M7-S-B2.
- **Another page or program reading the build folder through the local server.** None. See M7-AR-7.
- **Writing outside the output folder.** Only N8.

## 4. Test runs

| Command | Exit code | Result |
|---|---|---|
| `npm ci` | 0 | 213 packages |
| `npx playwright install chromium` | 0 | the pinned Chromium (158.0.8127.18) |
| `npm run check` | 0 | type check, lint and boundary rule clean; 34 test files, 2,591 tests passed; export validators: 6 bundles passed, 9 of 9 and 90 of 90 corrupt files rejected |
| `npm run e2e` | 0 | build and size budget pass (app.js 1,339 KB of 1,600 KB); 33 test files, 854 tests passed, 0 failed, 0 skipped; 5,374 s on the pinned Chromium |
| `npm run audit` | — | No such script. |
| `npm run audit:deps` | 0 | "no advisory of high or critical severity outside the recorded exceptions" |

`PROGRESS.md` states 2,591 unit tests; my count agrees. `PROGRESS.md` states 845 browser tests for commit `ab76f68` and says the full `npm run e2e` was not run again after the later repairs; on `f1e6400` it passes with 854.

## 5. What I could not check

- No model built or repaired anything. I ran the command by hand; I did not run `/fit-build`, `/fit-check` or `/fit-repair` in Claude Code, and I did not test whether a model obeys text planted in a receipt.
- I made the Prescription with `plugin/fixtures/export-bundle.mjs`, as you told me, not with the Studio's Export button. I used the light project only; I did not check the dark one or `contact.html` beyond the faithful and hand-written pages.
- One browser, on Linux. Zoom was measured in that browser set up as a phone, not on a phone.
- I could not watch name look-ups (DNS). I saw no connection and no packet, which is not the same thing.
- I did not test two accounts on one computer. The local server's name was in no command line; I did not look for other ways a second account could learn it.
- In my copy of the repository, the change that removes the dead proxy did not compile, so I did not learn whether the builder's test catches the loss of that layer.
- The e2e suite ran while my own checks ran on the same machine.
- I did not check the pull request's CI, and I did not re-run the three reviewers' whole lists: I ran every reproduction that a FINDINGS row rests on and at least one variation of my own for each blocker.

ATTACHMENT:{"url":"https://app.devin.ai/attachments/765d9927-9e68-457c-b9da-01e6a6c98545/M7-recheck-report.md","fileSize":27439}
