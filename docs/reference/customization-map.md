# [00] Customization map: living reference

Version 1.0. Owner: the owner of this repository. Scope: every part of a small-business page that the Studio lets you customize today, every further part that research says could be customized, and what each choice does to the other choices and to the finished page. It does not cover the other three Templates, and nothing in sections 30 to 70 is in the Catalog yet.

Stale-after: 90

The living-reference skill generates the text between each `start` marker and its `end` marker. Regenerate after every edit with `python3 scripts/refresh_reference.py docs/reference/customization-map.md --stale-days 90` (the script ships with the skill). Do not edit generated text by hand.

**What a "candidate" is.** A candidate is a customization that the Studio does not offer yet. Each one has a number (C-01 to C-41). A candidate becomes a Step or an Option only as a Catalog record with plain-language text, a source, an evidence grade, and a review date (hard rule 5), and only with the owner's approval because it widens scope (hard rule 2). See §78.01.

**How the sources were read.** Code sources (S1 to S6) were read in this repository on 2026-12-07 and are the authority for "what the Studio does today". Outside sources (S10 and up) were opened on 2026-12-07 and only the passage cited was read, never the whole page. No outside claim was tested by the builder. A claim marked "single source" rests on one publisher.

## [01] Attack sheet

The lines used most often. Each line ends with the ID of the section that supports it.

- Today the Studio offers 28 Steps and 6 Overlays; they change look and a few behaviors, but not which sections a page has or what is in them. §10.01, §10.02
- Eleven choices already change what another choice does; the diagram is in §20.01.
- Every new choice costs three things: one more question, more combinations to test, and one more thing the Fitter must measure. §20.03
- Best first candidates (no script, strong evidence, small): which sections appear, footer contents, form of the facts, form of the prices, questions and answers, what the header holds. §78.02
- Keep the phone number, address and hours visible; a form or chat must not replace them. §60.01
- Hiding the menu behind a button roughly halves its use on a wide screen. §30.02
- Never offer: a carousel that moves by itself, labels inside form fields, a form in several columns, an icon with no words. §50.07, §60.03, §60.04, §70.04
- A header that stays in view must stay small, and collides with the "sticky call" Overlay on a phone. §30.01
- A page longer than about four screens earns a "Back to top" link. §70.02
- A page that follows the visitor's light or dark setting doubles every contrast check. §70.06
- Body text reads best at 50 to 75 characters a line and should not pass 80. §70.05
- A full-width line or a full-height opening can make a page look finished before it is. §40.04, §50.07
- The full map of candidates and consequences is in §75.01.

## [02] Contents
<!-- toc:start -->
- [00 Customization map: living reference](#00-customization-map-living-reference)
- [01 Attack sheet](#01-attack-sheet)
- [03 How to read this file](#03-how-to-read-this-file)
- [10 What you can customize today](#10-what-you-can-customize-today)
  - [10.01 The Studio asks 28 questions and offers 6 Overlays](#1001-the-studio-asks-28-questions-and-offers-6-overlays)
  - [10.02 The sections of the page, their order, and what is inside them are fixed](#1002-the-sections-of-the-page-their-order-and-what-is-inside-them-are-fixed)
- [20 How today's choices affect each other](#20-how-todays-choices-affect-each-other)
  - [20.01 Eleven choices already change what another choice does](#2001-eleven-choices-already-change-what-another-choice-does)
  - [20.02 Six of today's Options carry a "looks machine-made" warning](#2002-six-of-todays-options-carry-a-looks-machine-made-warning)
  - [20.03 Every new choice has three costs](#2003-every-new-choice-has-three-costs)
- [30 Header and menu candidates](#30-header-and-menu-candidates)
  - [30.01 A header that stays in view must stay small and must not stack with other fixed bars](#3001-a-header-that-stays-in-view-must-stay-small-and-must-not-stack-with-other-fixed-bars)
  - [30.02 Hiding the menu behind a button roughly halves its use on a wide screen](#3002-hiding-the-menu-behind-a-button-roughly-halves-its-use-on-a-wide-screen)
  - [30.03 What the header holds beside the menu is a choice the emphasis already half makes](#3003-what-the-header-holds-beside-the-menu-is-a-choice-the-emphasis-already-half-makes)
  - [30.04 A logo, a marked current page, a trail, and a notice above the header are further header parts](#3004-a-logo-a-marked-current-page-a-trail-and-a-notice-above-the-header-are-further-header-parts)
- [40 Opening (hero) candidates](#40-opening-hero-candidates)
  - [40.01 The tag above the headline should be a choice, with a warning on the pill form](#4001-the-tag-above-the-headline-should-be-a-choice-with-a-warning-on-the-pill-form)
  - [40.02 The main button should say what happens, and how many actions the opening holds should be chosen apart from emphasis](#4002-the-main-button-should-say-what-happens-and-how-many-actions-the-opening-holds-should-be-chosen-apart-from-emphasis)
  - [40.03 A photo in the opening is the choice with the most consequences](#4003-a-photo-in-the-opening-is-the-choice-with-the-most-consequences)
  - [40.04 An opening that fills the whole first screen can make the page look finished](#4004-an-opening-that-fills-the-whole-first-screen-can-make-the-page-look-finished)
- [50 Proof and content section candidates](#50-proof-and-content-section-candidates)
  - [50.01 Which sections appear, and in what order, is the first missing choice](#5001-which-sections-appear-and-in-what-order-is-the-first-missing-choice)
  - [50.02 Facts, services and prices each have more than one sound form](#5002-facts-services-and-prices-each-have-more-than-one-sound-form)
  - [50.03 What clients say belongs on the page only in the owner's real words](#5003-what-clients-say-belongs-on-the-page-only-in-the-owners-real-words)
  - [50.04 Questions and answers can be shown open or folded, and folding has a price](#5004-questions-and-answers-can-be-shown-open-or-folded-and-folding-has-a-price)
  - [50.05 The about section can show people and credentials](#5005-the-about-section-can-show-people-and-credentials)
  - [50.06 Do not offer a carousel that moves by itself](#5006-do-not-offer-a-carousel-that-moves-by-itself)
  - [50.07 How sections are divided can make a page look finished too early](#5007-how-sections-are-divided-can-make-a-page-look-finished-too-early)
- [60 Contact and form candidates](#60-contact-and-form-candidates)
  - [60.01 The phone number, address and hours stay visible in every arrangement](#6001-the-phone-number-address-and-hours-stay-visible-in-every-arrangement)
  - [60.02 A map should be a link, not an embedded map](#6002-a-map-should-be-a-link-not-an-embedded-map)
  - [60.03 The form stays in one column](#6003-the-form-stays-in-one-column)
  - [60.04 Labels stay above their fields; how much the form asks is the real choice](#6004-labels-stay-above-their-fields-how-much-the-form-asks-is-the-real-choice)
  - [60.05 What the visitor sees after sending is a state the Studio does not ask about](#6005-what-the-visitor-sees-after-sending-is-a-state-the-studio-does-not-ask-about)
  - [60.06 The size of things a finger presses has a floor and a comfortable value](#6006-the-size-of-things-a-finger-presses-has-a-floor-and-a-comfortable-value)
- [70 Footer and whole-page candidates](#70-footer-and-whole-page-candidates)
  - [70.01 The footer is where visitors look for contact details and small print](#7001-the-footer-is-where-visitors-look-for-contact-details-and-small-print)
  - [70.02 A page longer than about four screens earns a "Back to top" link with words](#7002-a-page-longer-than-about-four-screens-earns-a-back-to-top-link-with-words)
  - [70.03 Links in text should not rely on color alone](#7003-links-in-text-should-not-rely-on-color-alone)
  - [70.04 An icon needs words beside it](#7004-an-icon-needs-words-beside-it)
  - [70.05 Line length is a consequence of three existing choices and should be shown as one](#7005-line-length-is-a-consequence-of-three-existing-choices-and-should-be-shown-as-one)
  - [70.06 Following the visitor's light or dark setting doubles the color checks](#7006-following-the-visitors-light-or-dark-setting-doubles-the-color-checks)
  - [70.07 The visitor's device can ask for more than less motion](#7007-the-visitors-device-can-ask-for-more-than-less-motion)
  - [70.08 Movement tied to scrolling is not ready to be an Option](#7008-movement-tied-to-scrolling-is-not-ready-to-be-an-option)
  - [70.09 A picture must reserve its room before it loads](#7009-a-picture-must-reserve-its-room-before-it-loads)
- [75 The option-and-consequence map](#75-the-option-and-consequence-map)
  - [75.01 Each candidate reaches the finished page through today's choices](#7501-each-candidate-reaches-the-finished-page-through-todays-choices)
- [78 From candidate to Catalog](#78-from-candidate-to-catalog)
  - [78.01 A candidate enters the Catalog only as a record, with the owner's approval](#7801-a-candidate-enters-the-catalog-only-as-a-record-with-the-owners-approval)
  - [78.02 Build first what needs no script, has a read source, and is small](#7802-build-first-what-needs-no-script-has-a-read-source-and-is-small)
  - [78.03 What this research did not cover](#7803-what-this-research-did-not-cover)
- [80 Glossary](#80-glossary)
- [85 Changelog](#85-changelog)
- [90 Sources](#90-sources)
- [91 Cite index](#91-cite-index)
- [92 Index](#92-index)
- [99 Health](#99-health)
<!-- toc:end -->

## [03] How to read this file

- Headings carry stable IDs in brackets; refer to them as `§30.02`, never by page or position.
- Cites are short keys such as `[S11]` or `[S3 at line 311]`; full citations are in §90.
- `Rule`, `Elements`, `Exceptions`, `Test`, `Examples`, `Policy`, `Open` start lines so you can scan.
- "Check" columns say who can verify a choice: **program** (the Fitter can measure it), **person** (only a person can judge it), **both**.
- "Script" means the choice needs JavaScript on the built page. The Mockup has no script (hard rule 6), so the reference page can show such a choice only in one frozen state.
- Every section ends with `Last verified:` and a date.

## [10] What you can customize today

### [10.01] The Studio asks 28 questions and offers 6 Overlays
{{index: Step | question; choice today; see also: Overlay}}
**Rule.** Today a Direction is the answer to 23 look Steps and 5 behavior Steps, plus any of 6 Overlays switched on. [S1] [S2] [S5]
**Elements.**

| Group | Steps today | What each owns |
|---|---|---|
| Structure | menu, opening, sections, content width, emphasis, density | 4 menu patterns, 4 opening layouts, 5 section rhythms, 3 widths, 3 emphases, a spacing value |
| Letters | typeface, heading treatment, size and scale, numerals | fonts, weight, spacing, case, base size, ratio, 3 number styles |
| Color | neutral, main color, color strategy, theme, contrast | hues, strength, lightness, second hue, 5 strategies, light or dark |
| Shape and depth | corner radius, elevation, border weight, signature | a radius, 8 elevations, a weight, 6 signatures |
| Finish | atmosphere, button finish, display treatment, motion | 8 backgrounds, 5 button finishes, 3 headline finishes, 3 motion levels |
| Behavior | motion timing, focus mark, empty list, form error, voice | 3 timings, 3 marks, 3 empty states, 3 error forms, 3 voice pairs |
| Overlays | tooltip, confirm, notice, field error, loading, sticky call | on or off each |

**Exceptions.** A Skin changes colors only; it is a shortcut over the color Steps, not a further choice.
**Test / steps.** Count the `stage:` lines in `steps.ts` (23), the Steps in `behavior.ts` (5), and the records in `overlays.ts` (6).
**Policy / why.** The list is the baseline that §30 to §70 add to.
**Open.** None.
Last verified: 2026-12-07

### [10.02] The sections of the page, their order, and what is inside them are fixed
{{index: fixed part | not customizable; section order; see also: Template}}
**Rule.** The Mockup always draws the same regions in the same order, and the owner can change their words but not their presence, order, or inner form. [S3 at lines 655-751]
**Elements.** In order: skip link; header (name, menu of 5 slots, phone, main button); opening (tag, headline, lede, button, link, photo placeholder); facts strip; services list with the prices table inside it; about with one promise card; contact (details and a 3-field form); Overlay examples; footer of one line.
**Exceptions.** Three things already vary by content or by a Step: the prices table is left out when the price list is empty; the photo placeholder shows only with the "split-media" opening; the facts move into the opening with the "proof" emphasis. [S3 at lines 311, 323-324]
**Examples.** A business with no price list gets no prices table, and menu slot 3 gets no address.
**Policy / why.** This is the largest gap: a real page differs from another first by what it contains, then by how it looks.
**Open.** Whether new section choices belong to the Brief (content) or to Steps (design) is undecided; see §78.01.
Last verified: 2026-12-07

## [20] How today's choices affect each other

### [20.01] Eleven choices already change what another choice does
{{index: consequence today | interaction; dependency; see also: option-and-consequence map}}
**Rule.** A choice in the left column changes the effect of the choice in the middle column; each row was read in the code. [S3] [S4] [S2]
**Elements.**

| When you pick | It changes | How |
|---|---|---|
| Theme: dark | Main color lightness | Only the band 0.48 to 0.68 changes the page; the Studio offers that band. [S2 at line 366] |
| Color strategy: two colors | Second color slider, focus mark, marker | The second-hue slider works only here; the focus mark and marker take the second color. [S2 at line 406] [S4 at lines 152, 162] |
| Color strategy: color block | Opening text, marker, headline fade, color-band signature | The opening is painted, so those parts take the opening's text color; the band signature paints the facts strip instead. [S4 at lines 134, 162, 188] [S3 at line 457] |
| Button finish: soft or outline | Which contrast pair is checked | A soft button's label is checked on its tint, not on a fill. [S4 at lines 159, 215] |
| Signature: tilted label | Contrast checks | Adds the pair "label words on the second color". [S4 at line 225] |
| Menu: side rail | Header, focus mark | The header stops staying in view at the top; the focus mark must also show on the rail's surface. [S3 at lines 277-278] [S4 at line 150] |
| Elevation: glass | Menu-link landing margin | On wide screens the margin under the header grows, except with the centered menu. [S3 at lines 250-251] |
| Heading case: capitals | Headline size | The headline is drawn at 0.7 of its size. [S4 at line 666] |
| Emphasis: action or proof | Opening contents | "Action" enlarges the button, shows the phone and hides the second link; "proof" moves the facts into the opening and hides the strip. [S3 at lines 319-325] |
| Motion: none | Motion timing, hover lift | Timing has nothing to show; cards do not lift. Only "expressive" lifts cards. [S4 at lines 559, 569] |
| Signature: big numerals with sections: ledger | Service numbers | The numbers are drawn at second-heading size. [S3 at line 454] |

```mermaid
flowchart LR
  theme[Theme] --> accentL[Main color lightness]
  strategy[Color strategy] --> second[Second color]
  strategy --> focus[Focus mark]
  strategy --> heroText[Opening text and marker]
  strategy --> band[Color-band signature]
  button[Button finish] --> pairs[Contrast pairs checked]
  signature[Signature] --> pairs
  signature --> numbers[Service numbers]
  sections[Sections] --> numbers
  nav[Menu pattern] --> header[Header stays in view]
  nav --> focus
  elevation[Elevation] --> margin[Menu-link landing margin]
  case[Heading case] --> h1[Headline size]
  emphasis[Emphasis] --> heroParts[Opening contents]
  emphasis --> facts[Facts strip]
  motion[Motion] --> timing[Motion timing]
  motion --> lift[Card lift]
```

**Exceptions.** The window also decides: the header stays in view only at 720 pixels wide and 480 high or more (D88). [S3 at line 244] [S6 at D88]
**Test / steps.** `grep -n "p\.[a-zA-Z]* ===" packages/core/src/tokens.ts` and the two-attribute selectors in `smallBusiness.ts`.
**Policy / why.** Every new candidate must name which of these rows it touches, or it will repeat faults already found (a slider that did nothing, finding U3-06).
**Open.** The table lists interactions found by reading selectors and conditions; an interaction that exists only through shared tokens (for example density with radius) is not listed.
Last verified: 2026-12-07

### [20.02] Six of today's Options carry a "looks machine-made" warning
{{index: warning | generic look; machine-made sign; see also: tag above the headline}}
**Rule.** The Catalog warns on six Options that appear on published lists of looks many AI-made pages share. [S2 at lines 85, 114, 231, 388, 499, 644]
**Elements.** Centered opening; three equal boxes in a row; Inter; violet or indigo; soft clouds of several colors; a headline that blends two colors.
**Examples.** Research record 11 names further signs the Catalog does not yet warn on: a pill badge over a centered headline, a colored border on one edge of a card, large statistics, frosted glass, colored glows. [S53]
**Policy / why.** Candidates C-08, C-16 and C-17 touch these signs, so they carry the same warning duty.
**Open.** Record 11 rests mostly on search summaries.
Last verified: 2026-12-07

### [20.03] Every new choice has three costs
{{index: cost of a choice | combinations; test load; see also: candidate}}
**Rule.** A new Step adds one question for the owner, multiplies the combinations the browser tests must walk, and adds a value the Fitter must be able to measure on a build.
**Elements.** 1) The exit test of M5 walks every Step and Option; a Step with 3 Options adds 3 walks and one axe run each. 2) A choice that a program cannot measure becomes a line under "a person must still check" on the receipt. 3) A choice that needs script cannot be shown moving on the reference page.
**Policy / why.** This is the reason §78.02 ranks candidates instead of proposing all 41.
**Open.** No count of the added test time was made.
Last verified: 2026-12-07

## [30] Header and menu candidates

### [30.01] A header that stays in view must stay small and must not stack with other fixed bars
{{index: header that stays in view | sticky header; persistent header; see also: sticky call}}
**Rule.** Offer the header's behavior on scroll as a choice of three, and keep its height small in each. [S10]
**Elements.**

| ID | Option | Consequence | Touches | Script | Check |
|---|---|---|---|---|---|
| C-01a | Stays in view (today on large windows) | Menu always reachable; costs reading height; needs the landing margin of D88 | Elevation glass, sections ledger (its titles also stay in view), "sticky call" Overlay | No | program |
| C-01b | Returns when the visitor scrolls up | Reading height kept; the source calls this "the best of both worlds" on phones | Motion level (the return is a movement) | Yes | both |
| C-01c | Scrolls away (today on small windows and side rail) | Most reading height; menu only at the top; raises the value of C-37 | Page length | No | program |

**Exceptions.** On a window under 720 by 480 pixels the header already scrolls away (D88). [S6 at D88]
**Examples.** On a phone with "sticky call" on and C-01a, two fixed bars would cover the top and bottom of a 667-pixel screen.
**Policy / why.** The source names four conditions: unobtrusive, high-contrast, minimally animated, fits the user's need. [S10]
**Open.** C-01b cannot be shown on the reference page. Single source.
Last verified: 2026-12-07

### [30.02] Hiding the menu behind a button roughly halves its use on a wide screen
{{index: small-screen menu | hamburger; hidden navigation; menu button}}
**Rule.** Keep the menu's links visible on wide screens; on narrow screens offer how five links fit. [S11]
**Elements.**

| ID | Option | Consequence | Touches | Script | Check |
|---|---|---|---|---|---|
| C-02a | Links wrap to a second row (today) | All links visible; header grows taller | Density, C-01a | No | program |
| C-02b | Links in one row that scrolls sideways | Short header; links off-screen can be missed; the focus floor must still find them | Fitter focus check (finding M7 recheck, sideways scroll) | No | both |
| C-02c | "Menu" button that opens a list | Shortest header; in the cited study people used hidden menus in 27% of cases on desktop, against 48% for visible ones | State sheet (open, closed), focus order, C-01 | Yes | both |

**Policy / why.** The cited summary: "Discoverability is cut almost in half by hiding a website's main navigation." [S11]
**Open.** The study is from one publisher and predates today's phones. Its phone figures were not read.
Last verified: 2026-12-07

### [30.03] What the header holds beside the menu is a choice the emphasis already half makes
{{index: header contents | phone in header; header button; see also: emphasis}}
**Rule.** Offer the header's extras as a choice: phone and button (today), button only, phone only, neither.
**Elements.** C-03. Touches: emphasis "action" (already shows a second phone in the opening), menu "split-cta", "sticky call" (a third copy of the same button), C-02 (fewer extras leave room for links). Check: program.
**Examples.** With emphasis "action" and "sticky call" on, a phone visitor sees the main button three times on the first screen.
**Policy / why.** Repeating one action helps reach; three copies in view is the builder's judgment of excess, not a sourced limit.
**Open.** No source was found for a limit on repeats.
Last verified: 2026-12-07

### [30.04] A logo, a marked current page, a trail, and a notice above the header are further header parts
{{index: logo | brand mark; breadcrumb; notice banner; current page}}
**Rule.** Four header parts found in public design systems are absent today and could each be a small choice. [S47] [S48]
**Elements.**

| ID | Part | Options | Consequence | Check |
|---|---|---|---|---|
| C-04 | Brand mark | Words only (today), picture and words, picture only | A picture needs the owner's file, a text alternative, and stated width and height so the page does not jump while it loads [S50] | both |
| C-05 | Current page in the menu | Not marked (today), marked | Matters only with the contact page; the mark must not rely on color alone [S42] | program |
| C-06 | Trail of pages ("breadcrumbs") | None (today), on inner pages | Worth it only when pages nest more than one level deep; Template 1 has one inner page | program |
| C-07 | Notice above the header | None (today), one line (holiday hours, a closure) | Pushes the opening down; with C-01a it adds to the fixed height unless it scrolls away | both |

**Policy / why.** GOV.UK lists breadcrumbs, notification banner, phase banner; USWDS lists breadcrumb, site alert, banner. [S47] [S48]
**Open.** The systems were read for their component lists only, not their guidance.
Last verified: 2026-12-07

## [40] Opening (hero) candidates

### [40.01] The tag above the headline should be a choice, with a warning on the pill form
{{index: tag above the headline | eyebrow; pill badge; see also: warning}}
**Rule.** Offer the small label above the headline as none, plain words (today), or a pill, and warn on the pill with a centered opening. [S53]
**Elements.** C-08. Touches: opening "centered" (already warned, §20.02), signature "corner-tag" (a second label near the headline), radius. Check: program (a page check can find a pill above a centered headline).
**Policy / why.** Record 11 lists "pill badge above a centered headline" among machine-made signs.
**Open.** Record 11 saw that claim in summaries only.
Last verified: 2026-12-07

### [40.02] The main button should say what happens, and how many actions the opening holds should be chosen apart from emphasis
{{index: main button | call to action; Get started; button label}}
**Rule.** Offer the number of opening actions (one; button and link; button and phone) as its own choice, and check the button's words for a generic label. [S19]
**Elements.** C-09 (number of actions), C-10 (a Brief warning on generic labels such as "Get started" or "Learn more"). Touches: emphasis (today it decides this), C-03, voice Step.
**Examples.** The cited summary: a generic "Get Started" label "attracts clicks, but also misleads users and acts as a roadblock for those looking to get information". [S19]
**Policy / why.** The words are the owner's (the Brief), so C-10 is a warning that never blocks saving, like the Brief's other warnings.
**Open.** Single source.
Last verified: 2026-12-07

### [40.03] A photo in the opening is the choice with the most consequences
{{index: opening picture | hero image; photo; media ratio; see also: page jump}}
**Rule.** Offer what the opening shows (nothing, a photo, a drawing, a pattern), its shape, and its side, and tie each to the checks it triggers. [S28] [S26] [S50]
**Elements.**

| ID | Choice | Options | Consequence | Check |
|---|---|---|---|---|
| C-11 | Kind | None, photo, drawing, pattern | A photo needs the owner's file and words that describe it; the source found visitors distrust generic stock photos and want to see the real people and work [S26] | person |
| C-12 | Shape | 4:5 (today), 1:1, 16:9, full width behind the text | A stated shape reserves room so the page does not jump [S50]; full width behind text adds a contrast pair over a picture, which a program measures poorly | both |
| C-13 | Side | Right (today), left, above | "Above" pushes the headline and button down; the source shows a button pushed below the first screen by a large picture [S28] | program |

**Exceptions.** Today only the "split-media" opening shows a picture at all. [S3 at line 311]
**Examples.** Touches: atmosphere (a busy background competes with a photo), color strategy "color block", display treatment, the performance floor (picture weight), emphasis "action" (the button must stay on the first screen).
**Policy / why.** "Large images are visually appealing, but they can harm the overall user experience if they aren't appropriately prioritized." [S28]
**Open.** No picture handling exists in the exporter; this is the most costly candidate.
Last verified: 2026-12-07

### [40.04] An opening that fills the whole first screen can make the page look finished
{{index: opening height | full-screen hero; false floor; illusion of completeness}}
**Rule.** Offer the opening's height as "as tall as its content" (today) or "the whole first screen", and warn that the second hides the rest of the page. [S29]
**Elements.** C-14. Touches: facts strip (today it peeks below the opening and signals more), atmosphere "horizon", C-13. Check: program (does any part of the next section show at 375, 768, 1280).
**Policy / why.** The source describes pages where a large picture and a button "make the page appear complete" and calls the effect a false floor. [S29]
**Open.** Single source.
Last verified: 2026-12-07

## [50] Proof and content section candidates

### [50.01] Which sections appear, and in what order, is the first missing choice
{{index: section presence | section order; page contents; see also: fixed part}}
**Rule.** Let the owner switch each section on or off and choose among a few sound orders. [S3 at lines 655-751]
**Elements.** C-15. Sections: facts, services, prices, about, questions and answers (new), what clients say (new), contact. Consequences: the menu's five slots are positional, so a section switched off leaves a slot with no address (as prices does today); page length changes C-01 and C-37; the "proof" emphasis needs the facts.
**Exceptions.** Contact stays: the page must always show how to reach the business (§60.01).
**Test / steps.** A program can check that every menu link lands on a section that exists.
**Policy / why.** See §10.02.
**Open.** No outside source was sought on section order for small-business pages; the orders would rest on the builder's judgment until one is found.
Last verified: 2026-12-07

### [50.02] Facts, services and prices each have more than one sound form
{{index: form of a section | facts; services; prices; statistics; cards}}
**Rule.** Offer the inner form of the three list sections separately from the section rhythm. [S21] [S17] [S53]
**Elements.**

| ID | Section | Options | Consequence | Check |
|---|---|---|---|---|
| C-16 | Facts | Strip (today), in the opening (today by emphasis), small cards, plain sentence | Large numbers are on record 11's list of machine-made signs; touches signature "big-numerals" and numerals | program |
| C-17 | Services | Number of items per row (2, 3, 4); each with a number, a small picture ("icon"), or neither; each with its own link or not | Three equal boxes is already warned (§20.02); an icon needs words beside it [S17]; own links need inner pages that Template 1 lacks | both |
| C-18 | Prices | Table (today), cards, "from" prices, left out | The source ranks price as the first thing prospects look for, and says a rough figure already helps [S21]; touches numerals and the menu's slot 3 | program |

**Policy / why.** "Prospective customers want to know the price as their #1 info need on any website." [S21]
**Open.** S21 studied business-to-business sites; its fit to local services is the builder's inference.
Last verified: 2026-12-07

### [50.03] What clients say belongs on the page only in the owner's real words
{{index: what clients say | testimonial; review; social proof; trust}}
**Rule.** Offer a section for clients' words (none; one quote; three quotes; a rating from a named outside site), and never fill it with invented text. [S27] [S26] [S22]
**Elements.** C-19. Touches: the promise card (today's only quote-like part), section rhythm, C-15. Check: person (a program cannot tell a real quote from an invented one).
**Exceptions.** With no real quotes the section stays off; the Brief has no sample text for it.
**Policy / why.** The sources say visitors compare a company's own words with outside reviews, and distrust what looks staged. [S22] [S26]
**Open.** Publishing a client's words may need that client's consent; this file gives no legal advice.
Last verified: 2026-12-07

### [50.04] Questions and answers can be shown open or folded, and folding has a price
{{index: questions and answers | FAQ; accordion; details; folded content}}
**Rule.** Offer a questions section as none, an open list, or a folded list, and prefer open when visitors need several answers at once. [S20] [S12]
**Elements.** C-20. The folded form can use the browser's own `details` part, so it needs no script and the Mockup can show it. Consequences: folded text is out of sight until opened; a long open list lengthens the page (C-37).
**Examples.** The cited summary: accordions "diminish content visibility and increase interaction cost"; use them where visitors "will not need to access content under several accordions". [S12]
**Policy / why.** "A usable website FAQ can improve products, services, information, and user experience." [S20]
**Open.** Whether find-in-page opens a folded `details` part in every browser was not checked.
Last verified: 2026-12-07

### [50.05] The about section can show people and credentials
{{index: about section | team photo; credentials; licence; see also: opening picture}}
**Rule.** Offer the about section as words only (today), words with a photo of the people, or words with a short list of credentials. [S22] [S26]
**Elements.** C-21. Touches: C-11 (same picture duties), the promise card, section rhythm "alternating". Check: person.
**Policy / why.** The source found visitors "see right through complex corporate speak, jargon, and stock photography". [S22]
**Open.** Single publisher for both sources.
Last verified: 2026-12-07

### [50.06] Do not offer a carousel that moves by itself
{{index: carousel | slider; auto-forwarding; rotating banner}}
**Rule.** If a row of sliding panels is ever offered, it holds five panels or fewer, shows which one is selected, and never moves on its own. [S13] [S14]
**Elements.** C-22 (not recommended). It needs script, a pause control, and a keyboard path; the Mockup can show one frozen panel only.
**Examples.** In the cited test the visitor's target was at the top of the page "in 98-point font", and she missed it "because the panel auto-rotated". [S14]
**Policy / why.** High cost, known harm, no need on a five-section page.
**Open.** None.
Last verified: 2026-12-07

### [50.07] How sections are divided can make a page look finished too early
{{index: section divider | horizontal line; tint band; see also: opening height}}
**Rule.** Offer the divider between sections as space only, a line, or a tinted band, and warn on a full-width line directly under the opening. [S29]
**Elements.** C-23. Touches: elevation, border weight, color strategy "tinted-surface", signature "color-band". Check: program.
**Policy / why.** The source: "A break in content marked by a horizontal line that spans the width of the page can create a visual barrier." [S29]
**Open.** Single source.
Last verified: 2026-12-07

## [60] Contact and form candidates

### [60.01] The phone number, address and hours stay visible in every arrangement
{{index: contact details | phone number; address; hours; contact page}}
**Rule.** Offer the order of the contact section (details first, form first, details only), and in each keep the phone number, address and hours as visible text. [S23] [S24]
**Elements.** C-24. Touches: emphasis "action", C-03, the contact inner page (D84). Check: program (the text is present and the phone is a link).
**Examples.** The cited summary: "Don't hide or replace these elements with automated tools such as 'Contact Us' forms or chat." [S23]
**Policy / why.** Candidate for a floor rather than an Option: no arrangement may drop the details.
**Open.** None.
Last verified: 2026-12-07

### [60.02] A map should be a link, not an embedded map
{{index: map | directions; location; embedded map}}
**Rule.** Offer location help as none (today), a "Get directions" link that opens the visitor's map app, or a still picture of the map that is such a link; do not offer an embedded live map. [S24]
**Elements.** C-25. An embedded map loads another company's script, which hard rule 7 and the Mockup's content policy forbid, and it weighs on the performance floor. A still picture carries the duties of C-11 and C-12.
**Policy / why.** The source recommends a link to "a map application where users can get directions" and hours beside it; in its study visitors found a location only 63% of the time. [S24]
**Open.** The 63% figure is from an older study of ten sites.
Last verified: 2026-12-07

### [60.03] The form stays in one column
{{index: form layout | columns; multi-column form}}
**Rule.** Do not offer a form in several columns. [S32]
**Elements.** C-26 (not recommended). Today's form is one column of three fields. [S3]
**Examples.** The source observed that several columns "draw users' attention in multiple directions" and lead to skipped required fields. [S32]
**Exceptions.** Two short related fields on one line (for example a city and a postal code) are a different case that the source's title allows ("extensive" multicolumn); it was not read in detail.
**Open.** The source studied checkout forms.
Last verified: 2026-12-07

### [60.04] Labels stay above their fields; how much the form asks is the real choice
{{index: form fields | label position; inline label; placeholder; optional field}}
**Rule.** Keep each label above its field, and offer instead the number of fields and how optional ones are marked. [S33]
**Elements.** C-27 (label inside the field: not recommended). C-28 (fields: name, phone, note today; add email; add "best time to call"). C-29 (mark optional fields with the word "optional"). Touches: error-state Step, field-error Overlay, voice Step, density.
**Examples.** The source: labels inside fields had "major usability problems" in every test, chiefly "the loss of context" once the visitor types. [S33]
**Policy / why.** Each added field is one more thing to fill and to validate.
**Open.** S33 is from 2013; a newer round was not found in this pass.
Last verified: 2026-12-07

### [60.05] What the visitor sees after sending is a state the Studio does not ask about
{{index: after sending | success state; confirmation; thank-you page}}
**Rule.** Offer the state after a sent form as a message in place of the form, or a separate page.
**Elements.** C-30. Both need a form handler on the built page; the Mockup can show the message frozen, as it does for errors. Touches: empty-state and error-state Steps, notice Overlay, voice.
**Policy / why.** The kit's state sheet already lists a success state; the Studio has no question for it.
**Open.** No outside source was read for this candidate.
Last verified: 2026-12-07

### [60.06] The size of things a finger presses has a floor and a comfortable value
{{index: press size | target size; touch target; tap target}}
**Rule.** Offer press size as "comfortable" or "compact", and never go under 24 by 24 CSS pixels. [S40] [S30]
**Elements.** C-31. Touches: density, emphasis "action" (its button is already 3.5 rem tall), menu links, C-02b. Check: program.
**Examples.** The standard's wording: "at least 24 by 24 CSS pixels", with exceptions for spacing and inline links. The practitioner source asks for 1 cm by 1 cm. [S40] [S30]
**Policy / why.** The two numbers differ because one is a minimum in a standard and the other an ease-of-use recommendation.
**Open.** Whether today's compact density keeps every target at 24 pixels was not measured in this pass.
Last verified: 2026-12-07

## [70] Footer and whole-page candidates

### [70.01] The footer is where visitors look for contact details and small print
{{index: footer | bottom of the page; legal links; small print}}
**Rule.** Offer the footer as one line (today), columns (contact, hours, menu), or columns with small-print links. [S15]
**Elements.** C-32. Touches: C-24 (details repeated), C-15, theme, "sticky call" (it must not cover the footer's last line). Check: program.
**Policy / why.** The source: visitors "intentionally scroll to the footer to find information they expect to appear there, such as contact information". [S15]
**Open.** Which small-print pages a business must have depends on its trade and place; this file gives no legal advice.
Last verified: 2026-12-07

### [70.02] A page longer than about four screens earns a "Back to top" link with words
{{index: back to top | return to top; long page}}
**Rule.** Offer "Back to top" as none, a link in the footer, or a button that stays in a corner, and label it in words. [S16]
**Elements.** C-37. A corner button collides with "sticky call" on a phone and needs script to appear only after scrolling; the footer link needs none. Touches: C-01c, C-15, C-20.
**Examples.** The source: use it "for pages that are longer than 4 screens"; "Label the button Back to Top"; an arrow alone "can be ambiguous". [S16]
**Open.** Single source.
Last verified: 2026-12-07

### [70.03] Links in text should not rely on color alone
{{index: link style | underline; link color}}
**Rule.** Offer link style as always underlined or underlined on pointing, and allow "color only" only if the link color differs from the text by 3 to 1 and another cue appears on focus and pointing. [S42] [S25]
**Elements.** C-33. Touches: main color, contrast Step, color strategy "quiet", focus mark. Check: program.
**Examples.** The practitioner source: text links "should be colored and underlined to achieve the best perceived affordance". [S25]
**Policy / why.** The standard's passage notes a palette limit: 3 to 1 against the text and 4.5 to 1 against the page leaves few colors. [S42]
**Open.** S25's date was not read.
Last verified: 2026-12-07

### [70.04] An icon needs words beside it
{{index: icon | pictogram; symbol; icon set}}
**Rule.** Offer icons as none (today) or beside words, never alone. [S17]
**Elements.** C-34. An icon set is a new dependency: its existence, licence and upkeep must be checked and recorded (hard rule 7), and the files must ship with the page (no remote loading). Touches: C-17, C-24, signature, border weight (line thickness should match).
**Policy / why.** "Due to the absence of a standard usage for most icons, text labels are necessary." [S17]
**Open.** No icon set was assessed.
Last verified: 2026-12-07

### [70.05] Line length is a consequence of three existing choices and should be shown as one
{{index: line length | measure; characters per line; reading width}}
**Rule.** Keep body text between about 50 and 75 characters a line, and never over 80. [S31] [S41]
**Elements.** C-35 (a craft rule, not an Option). Today line length results from content width, base size and typeface; "wide" at 84 rem can let a paragraph run long unless the text column is capped. Check: program (count characters per drawn line at 1280).
**Examples.** The standard's passage: "Width is no more than 80 characters or glyphs (40 if CJK)". It is a level AAA criterion, cited here as a reading aid, not as a duty. [S41]
**Test / steps.** A related detail: balanced wrapping of headlines (C-36, `text-wrap: balance`) removes a single stranded word; the reference page read lists it as widely available, and support per value was not checked. [S51]
**Open.** Whether today's Mockup already caps paragraphs under 80 characters at every width was not measured.
Last verified: 2026-12-07

### [70.06] Following the visitor's light or dark setting doubles the color checks
{{index: follow the device | dark mode; color scheme; see also: Skin}}
**Rule.** Offer theme as light, dark, or "follows the visitor's device", and treat the third as two full designs. [S18] [S45]
**Elements.** C-38. Every contrast pair, every Skin, the atmosphere and the display treatment must hold in both; the Fitter must draw and measure both; the reference bundle needs both pages or one page with both sets of tokens. A switch on the page needs script and storage; following the device needs neither.
**Examples.** The source: visitors "think about it at the system level, not the application level", and behave similarly without it. [S18]
**Policy / why.** The evidence supports following the device over a switch on the page, and supports leaving it out.
**Open.** Single source for the behavior claim.
Last verified: 2026-12-07

### [70.07] The visitor's device can ask for more than less motion
{{index: visitor settings | reduced motion; more contrast; less transparency; forced colors}}
**Rule.** Treat the device settings for more contrast, less transparency and forced colors as craft rules, as reduced motion is today. [S45] [S3 at line 563]
**Elements.** C-39. Less transparency touches elevation "glass" and atmospheres; more contrast touches the contrast Step; forced colors replaces every color, so borders and focus marks must not rely on background color alone.
**Exceptions.** The specification that defines these settings is a Working Draft, and browser support for each was not checked in this pass.
**Policy / why.** These need no question for the owner; the exporter would write them into every Prescription.
**Open.** Support per browser.
Last verified: 2026-12-07

### [70.08] Movement tied to scrolling is not ready to be an Option
{{index: scroll movement | scroll-driven animation; reveal on scroll}}
**Rule.** Do not offer sections that appear or move as the visitor scrolls until browsers support it without script. [S52]
**Elements.** C-40 (not recommended now). Touches: motion level, motion timing, the reduced-motion rule, C-01b.
**Examples.** The status page read on 2026-12-07 marks scroll-driven animations "Limited availability". [S52]
**Open.** Re-check at the next review; support changes.
Last verified: 2026-12-07

### [70.09] A picture must reserve its room before it loads
{{index: page jump | layout shift; picture size; see also: opening picture}}
**Rule.** Any candidate that adds a picture also adds a craft rule: the picture states its width and height or its shape. [S50]
**Elements.** C-41. Applies to C-04, C-11, C-21, C-25. Check: program.
**Policy / why.** The source names missing width and height on pictures as a common cause of content jumping while a page loads. [S50]
**Open.** None.
Last verified: 2026-12-07

## [75] The option-and-consequence map

### [75.01] Each candidate reaches the finished page through today's choices
{{index: option-and-consequence map | map; diagram; see also: consequence today}}
**Rule.** Read the diagram left to right: a candidate, the existing choices it changes, and the outcome it puts at risk or improves.
**Elements.**

```mermaid
flowchart LR
  subgraph Candidates
    C01[C-01 Header on scroll]
    C02[C-02 Small-screen menu]
    C03[C-03 Header contents]
    C11[C-11 to C-13 Opening picture]
    C14[C-14 Opening height]
    C15[C-15 Sections on, off, order]
    C16[C-16 to C-18 Form of facts, services, prices]
    C19[C-19 What clients say]
    C20[C-20 Questions and answers]
    C24[C-24 Contact order]
    C28[C-28 Form fields]
    C31[C-31 Press size]
    C32[C-32 Footer]
    C33[C-33 Link style]
    C37[C-37 Back to top]
    C38[C-38 Follow the device]
  end
  subgraph Today
    nav[Menu pattern]
    emphasis[Emphasis]
    sections[Section rhythm]
    density[Density]
    elevation[Elevation]
    atmosphere[Atmosphere]
    colors[Color Steps and Skins]
    signature[Signature]
    numerals[Numerals]
    motion[Motion]
    errors[Error and empty states]
    sticky[Sticky call Overlay]
  end
  subgraph Outcomes
    reach[Visitor can reach the business]
    read[Reading room on a phone]
    more[Visitor sees there is more below]
    trust[Page looks made by a person]
    contrast[Contrast pairs to check]
    length[Page length]
    weight[Page weight and jumps]
    tests[Combinations to test]
    person[Checks only a person can do]
  end
  C01 --> elevation --> read
  C01 --> sticky --> read
  C02 --> nav --> reach
  C02 --> tests
  C03 --> emphasis --> reach
  C03 --> sticky
  C11 --> atmosphere --> trust
  C11 --> colors --> contrast
  C11 --> weight
  C11 --> person
  C14 --> more
  C15 --> nav
  C15 --> emphasis
  C15 --> length
  C16 --> signature --> trust
  C16 --> numerals
  C16 --> sections
  C19 --> person
  C19 --> length
  C20 --> length
  C24 --> reach
  C28 --> errors --> tests
  C31 --> density --> read
  C32 --> reach
  C33 --> colors
  C37 --> sticky
  length --> C37
  length --> C01
  C38 --> colors
  C38 --> tests
  motion --> C01
```

**Test / steps.** For any candidate, read its row in §30 to §70, then follow its arrows here; a candidate with an arrow into "Combinations to test" or "Checks only a person can do" costs more than its question.
**Policy / why.** Three knots stand out: page length (set by C-15, C-19, C-20; decides C-01 and C-37), the bottom edge of a phone screen (sticky call, C-37, C-01), and color (C-11, C-33, C-38 all add contrast pairs).
**Open.** The arrows are the builder's reading of the code and sources; none was tested on a built page.
Last verified: 2026-12-07

## [78] From candidate to Catalog

### [78.01] A candidate enters the Catalog only as a record, with the owner's approval
{{index: candidate | proposal; new Step; new Option}}
**Rule.** No candidate in this file is a Step, Option, craft rule or floor until it is a Catalog record with plain-language text, a source, an evidence grade and a review date, and the owner has approved the wider scope. [S6 at D98]
**Elements.** 1) The owner picks candidates. 2) Each gets a record and a test that walks it. 3) A candidate that changes what the page contains (C-15, C-19, C-20) also changes the Brief and the saved-project format (D90 applies to optional fields). 4) The Fitter gains a measurement or the receipt gains a "person must check" line.
**Exceptions.** M8 is the current milestone; building candidates before M8 closes needs the owner's word (hard rule 1).
**Open.** The owner has not yet chosen any candidate.
Last verified: 2026-12-07

### [78.02] Build first what needs no script, has a read source, and is small
{{index: ranking | order of work; first candidates}}
**Rule.** Rank a candidate higher when the Mockup can show it without script, a source was read for it, a program can check it, and it touches few existing choices.
**Elements.**

| Rank | Candidates | Why |
|---|---|---|
| 1 | C-15 sections on or off; C-32 footer; C-24 contact order | Largest visible gain; no script; program-checked |
| 2 | C-16 facts, C-18 prices, C-20 questions (with `details`), C-03 header contents | Small; each has a read source |
| 3 | C-33 link style, C-31 press size, C-35 line length, C-39 device settings, C-41 picture room | Craft rules or near it; no new question, or one |
| 4 | C-01 header on scroll, C-08 tag, C-09 actions, C-14 height, C-23 dividers, C-37 back to top | Useful; each interacts with two or more choices |
| 5 | C-11 to C-13 opening picture, C-04 logo, C-19 clients' words, C-21 about photo, C-34 icons | Need the owner's files or a new dependency; person-only checks |
| Later | C-38 follow the device, C-02c menu button, C-30 after sending | Double the checks or need script |
| Not recommended | C-22 carousel, C-26 form columns, C-27 labels inside fields, C-40 scroll movement, embedded map | Sources report harm, or browsers are not ready |

**Policy / why.** The rank is the builder's judgment from §20.03, not a measured result.
**Open.** The owner's own first project (M8) may reorder this list.
Last verified: 2026-12-07

### [78.03] What this research did not cover
{{index: coverage | limits of the research; not searched}}
**Rule.** Treat this file as a first pass: it lists what was searched and what was not.
**Elements.** Read, by passage: 21 articles of one usability publisher, 3 of a second, 4 W3C pages, 2 public design systems' component lists, 3 browser-platform pages, and this repository's code. Searched but not opened: Material Design 3 (its list came back incomplete), Carbon, the Open UI component matrix (the page did not yield readable text), the design-token format (only its list of token types was read: color, dimension, font family, font weight, duration, cubic Bézier, number, stroke style, border, transition, shadow, gradient, typography [S46]). Not searched: peer-reviewed studies, competitors' site builders, sources in other languages, anything specific to the owner's trade.
**Exceptions.** Queries on token interplay and on fluid type returned nothing usable.
**Policy / why.** Most outside claims rest on one publisher (S10 to S30); a second independent source would raise their grade.
**Open.** The full stopping rule of the research skill was not met; the working folder with captures and the query list stays on the builder's machine and is not in the repository.
Last verified: 2026-12-07

## [80] Glossary

- **Candidate** (UF: proposal) — a customization the Studio does not offer yet, numbered C-01 to C-41. §78.01
- **Check** — who can verify a choice: a program, a person, or both. §03
- **Fixed part** — a region of the Mockup the owner cannot switch off, move, or reshape today. §10.02
- **Opening** (UF: hero) — the first region of the page, with the headline. §40.03
- **Script** — JavaScript on the built page; the Mockup has none. §03
- **Header that stays in view** (UF: sticky header) — a header that remains at the top while the page scrolls. §30.01

## [85] Changelog

- 2026-12-07 v1.0 — created from the code at commit `e587480` and a first research pass (D98).

## [90] Sources

- [S1] The builder, *Design parameters*, file `packages/core/src/params.ts` (2026-12-07). Accessed 2026-12-07. Grade: A.
- [S2] The builder, *Catalog Steps*, files `packages/core/src/catalog/steps.ts` and `behavior.ts` (2026-12-07). Accessed 2026-12-07. Grade: A. Pinpoints are lines of `steps.ts`.
- [S3] The builder, *Small-business Mockup*, file `packages/core/src/templates/smallBusiness.ts` (2026-12-07). Accessed 2026-12-07. Grade: A.
- [S4] The builder, *Token builder*, file `packages/core/src/tokens.ts` (2026-12-07). Accessed 2026-12-07. Grade: A.
- [S5] The builder, *Overlays*, file `packages/core/src/catalog/overlays.ts` (2026-12-07). Accessed 2026-12-07. Grade: A.
- [S6] The builder and the owner, *DECISIONS.md* (2026-12-07). Accessed 2026-12-07. Grade: A. A pinpoint names a decision.
- [S10] P. Laubheimer, *Sticky Headers: 5 Ways to Make Them Better*, Nielsen Norman Group (2021). https://www.nngroup.com/articles/sticky-headers/. Accessed 2026-12-07. Grade: B. Summary and section 4 read.
- [S11] Nielsen Norman Group, *Hamburger Menus and Hidden Navigation Hurt UX Metrics*. https://www.nngroup.com/articles/hamburger-menus/. Accessed 2026-12-07. Grade: B. Summary and desktop figures read.
- [S12] Nielsen Norman Group, *Accordions on Desktop: When and How to Use*. https://www.nngroup.com/articles/accordions-on-desktop/. Accessed 2026-12-07. Grade: B. Summary read.
- [S13] Nielsen Norman Group, *Carousel Usability*. https://www.nngroup.com/articles/designing-effective-carousels/. Accessed 2026-12-07. Grade: B. Guideline 1 read.
- [S14] Nielsen Norman Group, *Auto-Forwarding Carousels and Accordions Annoy Users*. https://www.nngroup.com/articles/auto-forwarding/. Accessed 2026-12-07. Grade: B. Summary read.
- [S15] Nielsen Norman Group, *Web Page Footers 101*. https://www.nngroup.com/articles/footers/. Accessed 2026-12-07. Grade: B. Summary and one passage read.
- [S16] Nielsen Norman Group, *Back-to-Top Button Design Guidelines*. https://www.nngroup.com/articles/back-to-top/. Accessed 2026-12-07. Grade: B. Guidelines 1 and 3 read.
- [S17] Nielsen Norman Group, *Icon Usability*. https://www.nngroup.com/articles/icon-usability/. Accessed 2026-12-07. Grade: B. Summary read.
- [S18] Nielsen Norman Group, *Dark Mode: How Users Think About It*. https://www.nngroup.com/articles/dark-mode-users-issues/. Accessed 2026-12-07. Grade: B. Summary read.
- [S19] Nielsen Norman Group, *"Get Started" Stops Users*. https://www.nngroup.com/articles/get-started/. Accessed 2026-12-07. Grade: B. Summary read.
- [S20] Nielsen Norman Group, *FAQs Still Deliver Great Value*. https://www.nngroup.com/articles/faqs-deliver-value/. Accessed 2026-12-07. Grade: B. Summary read.
- [S21] H. Loranger, *State the Price to Give B2B Sites a Competitive Advantage*, Nielsen Norman Group. https://www.nngroup.com/articles/show-price/. Accessed 2026-12-07. Grade: B. Summary and one passage read.
- [S22] Nielsen Norman Group, *'About Us' Information on Websites*. https://www.nngroup.com/articles/about-us-information-on-websites/. Accessed 2026-12-07. Grade: B. Summary and one passage read.
- [S23] Nielsen Norman Group, *'Contact Us' Page Guidelines*. https://www.nngroup.com/articles/contact-us-pages/. Accessed 2026-12-07. Grade: B. Summary read.
- [S24] Nielsen Norman Group, *Helping Users Find Physical Locations*. https://www.nngroup.com/articles/helping-users-find-physical-locations/. Accessed 2026-12-07. Grade: B. Summary and two passages read.
- [S25] Nielsen Norman Group, *Guidelines for Visualizing Links*. https://www.nngroup.com/articles/guidelines-for-visualizing-links/. Accessed 2026-12-07. Grade: B. Summary read.
- [S26] Nielsen Norman Group, *Trustworthiness in Web Design: 4 Credibility Factors*. https://www.nngroup.com/articles/trustworthy-design/. Accessed 2026-12-07. Grade: B. Passages on photos read.
- [S27] Nielsen Norman Group, *Social Proof in the User Experience*. https://www.nngroup.com/articles/social-proof-ux/. Accessed 2026-12-07. Grade: B. Summary read.
- [S28] Nielsen Norman Group, *Image-Focused Design*. https://www.nngroup.com/articles/image-focused-design/. Accessed 2026-12-07. Grade: B. Summary and one example read.
- [S29] Nielsen Norman Group, *The Illusion of Completeness*. https://www.nngroup.com/articles/illusion-of-completeness/. Accessed 2026-12-07. Grade: B. Summary and two passages read.
- [S30] Nielsen Norman Group, *Touch Targets on Touchscreens*. https://www.nngroup.com/articles/touch-target-size/. Accessed 2026-12-07. Grade: B. Summary read.
- [S31] Baymard Institute, *Readability: The Optimal Line Length*. https://baymard.com/blog/line-length-readability. Accessed 2026-12-07. Grade: B. Key takeaway read.
- [S32] E. Scott, *Form Field Usability: Avoid Extensive Multicolumn Layouts*, Baymard Institute (2023). https://baymard.com/blog/avoid-multi-column-forms. Accessed 2026-12-07. Grade: B. Opening read.
- [S33] J. Holst, *Mobile Form Usability: Never Use Inline Labels*, Baymard Institute (2013). https://baymard.com/blog/mobile-forms-avoid-inline-labels. Accessed 2026-12-07. Grade: B. Opening read.
- [S40] W3C, *Understanding SC 2.5.8 Target Size (Minimum)*, WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html. Accessed 2026-12-07. Grade: A. Criterion text read.
- [S41] W3C, *Understanding SC 1.4.8 Visual Presentation*, WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html. Accessed 2026-12-07. Grade: A. Criterion text read.
- [S42] W3C, *Understanding SC 1.4.1 Use of Color*, WCAG 2.2. https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html. Accessed 2026-12-07. Grade: A. Passages on links read.
- [S45] W3C, *Media Queries Level 5*, Working Draft. https://www.w3.org/TR/mediaqueries-5/. Accessed 2026-12-07. Grade: A. List of features read; a draft, so it may change.
- [S46] Design Tokens Community Group, *Design Tokens Format Module*. https://www.designtokens.org/tr/drafts/format/. Accessed 2026-12-07. Grade: A. Headings of the types chapters read.
- [S47] Government Digital Service, *GOV.UK Design System: Components*. https://design-system.service.gov.uk/components/. Accessed 2026-12-07. Grade: A. Component list read.
- [S48] U.S. General Services Administration, *U.S. Web Design System: Components*. https://designsystem.digital.gov/components/overview/. Accessed 2026-12-07. Grade: A. Component list read.
- [S50] Google, *Optimize Cumulative Layout Shift*, web.dev. https://web.dev/articles/optimize-cls. Accessed 2026-12-07. Grade: B. Passages on pictures read.
- [S51] Mozilla, *text-wrap*, MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap. Accessed 2026-12-07. Grade: B. Status line and one example read.
- [S52] Web Platform Status, *Scroll-driven animations*. https://webstatus.dev/features/scroll-driven-animations. Accessed 2026-12-07. Grade: B. Status line read.
- [S53] The builder, *What still separates the output from the best human work*, file `docs/research/11-north-star-gap-2026-11-24.md` (2026-11-24). Accessed 2026-12-07. Grade: C. Rests mostly on search summaries.

## [91] Cite index
<!-- authorities:start -->
- [S1] The builder, *Design parameters*, file `packages/core/src/params.ts` (2026-12-07) → §10.01
- [S2] The builder, *Catalog Steps*, files `packages/core/src/catalog/steps.ts` and `behavior.ts` → §10.01, 20.01, 20.02
- [S3] The builder, *Small-business Mockup*, file `packages/core/src/templates/smallBusiness.ts`  → §10.02, 20.01, 40.03, 50.01, 60.03, 70.07
- [S4] The builder, *Token builder*, file `packages/core/src/tokens.ts` (2026-12-07) → §20.01
- [S5] The builder, *Overlays*, file `packages/core/src/catalog/overlays.ts` (2026-12-07) → §10.01
- [S6] The builder and the owner, *DECISIONS.md* (2026-12-07) → §20.01, 30.01, 78.01
- [S10] P → §30.01
- [S11] Nielsen Norman Group, *Hamburger Menus and Hidden Navigation Hurt UX Metrics* → §30.02
- [S12] Nielsen Norman Group, *Accordions on Desktop: When and How to Use* → §50.04
- [S13] Nielsen Norman Group, *Carousel Usability* → §50.06
- [S14] Nielsen Norman Group, *Auto-Forwarding Carousels and Accordions Annoy Users* → §50.06
- [S15] Nielsen Norman Group, *Web Page Footers 101* → §70.01
- [S16] Nielsen Norman Group, *Back-to-Top Button Design Guidelines* → §70.02
- [S17] Nielsen Norman Group, *Icon Usability* → §50.02, 70.04
- [S18] Nielsen Norman Group, *Dark Mode: How Users Think About It* → §70.06
- [S19] Nielsen Norman Group, *"Get Started" Stops Users* → §40.02
- [S20] Nielsen Norman Group, *FAQs Still Deliver Great Value* → §50.04
- [S21] H → §50.02
- [S22] Nielsen Norman Group, *'About Us' Information on Websites* → §50.03, 50.05
- [S23] Nielsen Norman Group, *'Contact Us' Page Guidelines* → §60.01
- [S24] Nielsen Norman Group, *Helping Users Find Physical Locations* → §60.01, 60.02
- [S25] Nielsen Norman Group, *Guidelines for Visualizing Links* → §70.03
- [S26] Nielsen Norman Group, *Trustworthiness in Web Design: 4 Credibility Factors* → §40.03, 50.03, 50.05
- [S27] Nielsen Norman Group, *Social Proof in the User Experience* → §50.03
- [S28] Nielsen Norman Group, *Image-Focused Design* → §40.03
- [S29] Nielsen Norman Group, *The Illusion of Completeness* → §40.04, 50.07
- [S30] Nielsen Norman Group, *Touch Targets on Touchscreens* → §60.06
- [S31] Baymard Institute, *Readability: The Optimal Line Length* → §70.05
- [S32] E → §60.03
- [S33] J → §60.04
- [S40] W3C, *Understanding SC 2.5.8 Target Size (Minimum)*, WCAG 2.2 → §60.06
- [S41] W3C, *Understanding SC 1.4.8 Visual Presentation*, WCAG 2.2 → §70.05
- [S42] W3C, *Understanding SC 1.4.1 Use of Color*, WCAG 2.2 → §30.04, 70.03
- [S45] W3C, *Media Queries Level 5*, Working Draft → §70.06, 70.07
- [S46] Design Tokens Community Group, *Design Tokens Format Module* → §78.03
- [S47] Government Digital Service, *GOV.UK Design System: Components* → §30.04
- [S48] U.S → §30.04
- [S50] Google, *Optimize Cumulative Layout Shift*, web.dev → §30.04, 40.03, 70.09
- [S51] Mozilla, *text-wrap*, MDN Web Docs → §70.05
- [S52] Web Platform Status, *Scroll-driven animations* → §70.08
- [S53] The builder, *What still separates the output from the best human work*, file `docs/resear → §20.02, 40.01, 50.02
<!-- authorities:end -->

## [92] Index
<!-- index:start -->

**A**
- **about section** — §50.05 · *see also* opening picture
- accordion — *see* questions and answers
- address — *see* contact details
- **after sending** — §60.05
- auto-forwarding — *see* carousel

**B**
- **back to top** — §70.02
- bottom of the page — *see* footer
- brand mark — *see* logo
- breadcrumb — *see* logo
- button label — *see* main button

**C**
- call to action — *see* main button
- **candidate** — §78.01
- cards — *see* form of a section
- **carousel** — §50.06
- characters per line — *see* line length
- choice today — *see* Step
- color scheme — *see* follow the device
- columns — *see* form layout
- combinations — *see* cost of a choice
- confirmation — *see* after sending
- **consequence today** — §20.01 · *see also* option-and-consequence map
- **contact details** — §60.01
- contact page — *see* contact details
- **cost of a choice** — §20.03 · *see also* candidate
- **coverage** — §78.03
- credentials — *see* about section
- current page — *see* logo

**D**
- dark mode — *see* follow the device
- dependency — *see* consequence today
- details — *see* questions and answers
- diagram — *see* option-and-consequence map
- directions — *see* map

**E**
- embedded map — *see* map
- eyebrow — *see* tag above the headline

**F**
- facts — *see* form of a section
- false floor — *see* opening height
- FAQ — *see* questions and answers
- first candidates — *see* ranking
- **fixed part** — §10.02 · *see also* Template
- folded content — *see* questions and answers
- **follow the device** — §70.06 · *see also* Skin
- **footer** — §70.01
- forced colors — *see* visitor settings
- **form fields** — §60.04
- **form layout** — §60.03
- **form of a section** — §50.02
- full-screen hero — *see* opening height

**G**
- generic look — *see* warning
- Get started — *see* main button

**H**
- hamburger — *see* small-screen menu
- header button — *see* header contents
- **header contents** — §30.03 · *see also* emphasis
- **header that stays in view** — §30.01 · *see also* sticky call
- hero image — *see* opening picture
- hidden navigation — *see* small-screen menu
- horizontal line — *see* section divider
- hours — *see* contact details

**I**
- **icon** — §70.04
- icon set — *see* icon
- illusion of completeness — *see* opening height
- inline label — *see* form fields
- interaction — *see* consequence today

**L**
- label position — *see* form fields
- layout shift — *see* page jump
- legal links — *see* footer
- less transparency — *see* visitor settings
- licence — *see* about section
- limits of the research — *see* coverage
- **line length** — §70.05
- link color — *see* link style
- **link style** — §70.03
- location — *see* map
- **logo** — §30.04
- long page — *see* back to top

**M**
- machine-made sign — *see* warning
- **main button** — §40.02
- **map** — §60.02
- measure — *see* line length
- media ratio — *see* opening picture
- menu button — *see* small-screen menu
- more contrast — *see* visitor settings
- multi-column form — *see* form layout

**N**
- new Option — *see* candidate
- new Step — *see* candidate
- not customizable — *see* fixed part
- not searched — *see* coverage
- notice banner — *see* logo

**O**
- **opening height** — §40.04
- **opening picture** — §40.03 · *see also* page jump
- **option-and-consequence map** — §75.01 · *see also* consequence today
- optional field — *see* form fields
- order of work — *see* ranking

**P**
- page contents — *see* section presence
- **page jump** — §70.09 · *see also* opening picture
- persistent header — *see* header that stays in view
- phone in header — *see* header contents
- phone number — *see* contact details
- photo — *see* opening picture
- pictogram — *see* icon
- picture size — *see* page jump
- pill badge — *see* tag above the headline
- placeholder — *see* form fields
- **press size** — §60.06
- prices — *see* form of a section
- proposal — *see* candidate

**Q**
- question — *see* Step
- **questions and answers** — §50.04

**R**
- **ranking** — §78.02
- reading width — *see* line length
- reduced motion — *see* visitor settings
- return to top — *see* back to top
- reveal on scroll — *see* scroll movement
- review — *see* what clients say
- rotating banner — *see* carousel

**S**
- **scroll movement** — §70.08
- scroll-driven animation — *see* scroll movement
- **section divider** — §50.07 · *see also* opening height
- section order — *see* section presence
- **section presence** — §50.01 · *see also* fixed part
- services — *see* form of a section
- slider — *see* carousel
- small print — *see* footer
- **small-screen menu** — §30.02
- social proof — *see* what clients say
- statistics — *see* form of a section
- **Step** — §10.01 · *see also* Overlay
- sticky header — *see* header that stays in view
- success state — *see* after sending
- symbol — *see* icon

**T**
- **tag above the headline** — §40.01 · *see also* warning
- tap target — *see* press size
- target size — *see* press size
- team photo — *see* about section
- test load — *see* cost of a choice
- testimonial — *see* what clients say
- thank-you page — *see* after sending
- tint band — *see* section divider
- touch target — *see* press size
- trust — *see* what clients say

**U**
- underline — *see* link style

**V**
- **visitor settings** — §70.07

**W**
- **warning** — §20.02 · *see also* tag above the headline
- **what clients say** — §50.03
<!-- index:end -->

## [99] Health
<!-- health:start -->
_Refreshed 2026-12-07: 58 sections, 41 sources, 39 index terms._
- No findings.
<!-- health:end -->
