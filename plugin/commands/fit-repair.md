---
description: Repair what the last fit check measured, smallest thing first, at most three rounds
argument-hint: <prescription folder> <build file or localhost address> [home|contact]
---

Repair the build from measurements, not from memory.

1. Read the newest `plan-*.json` and `receipt-*.txt` in the `.fit` folder of the Prescription, and look at the pictures of the build beside the pictures of the reference.
2. If the plan says `"stop": true`, stop. Tell the owner what is still open and what was not measured. The budget is three rounds; do not start a fourth.
3. Take the items in the plan's order: failed floors first, then mismatches with the design, then other rules, then warnings.
4. For each item make the smallest change that repairs it. Do not restyle a part the plan does not name. Never repair a finding by hiding the part, by removing the check's target, or by editing the Prescription.
5. Run `/fit-check` again with the same arguments. An item counts as fixed only when the new check no longer reports it.
6. Report the new receipt as it is, with what was fixed in this round and what is still open.
