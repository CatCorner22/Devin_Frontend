---
description: Repair what the last fit check measured, smallest thing first, at most three rounds
argument-hint: <prescription folder> <build file or localhost address> [home|contact]
---

Repair the build from measurements, not from memory.

1. Name the screen first: Home is `mockup.html`, Contact is `contact.html`. In the `.fit` folder of the Prescription read that screen's own files, `plan-mockup.html.json` and `receipt-mockup.html.txt` (or the `contact.html` pair), and look at that screen's pictures of the build beside its pictures of the reference. Never read another screen's plan, even when it is newer. If the screen has no plan yet, run `/fit-check` for it first.
2. If the plan says `"stop": true`, stop. Tell the owner what is still open and what was not measured. The budget is three rounds; do not start a fourth.
3. Take the items in the plan's order: failed floors first, then mismatches with the design, then other rules, then warnings.
4. For each item make the smallest change that repairs it. Do not restyle a part the plan does not name. Never repair a finding by hiding the part, by removing the check's target, or by editing the Prescription.
5. Run `/fit-check` again with the same arguments. An item counts as fixed only when the new check no longer reports it. A check counts as a repair round only when the build changed since the check before it.
6. Report the new receipt as it is, with what was fixed in this round and what is still open.
