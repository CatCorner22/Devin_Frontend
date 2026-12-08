import { describe, expect, it } from 'vitest';
import { HOSTILE_STEPS, RUBRIC_CRITERIA, RUBRIC_SECTIONS, blankRubricSheet, rubricCriterionSchema, rubricGaps, rubricScore, type RubricEntry, type RubricMark, type RubricSheet } from '../src/index.js';

const sheet = (mark: (id: string) => RubricMark, more: Partial<RubricSheet> = {}, change: (e: RubricEntry) => RubricEntry = (e) => e): RubricSheet => ({
  auditor: 'Owner', flow: 'Home to contact form', passes: { novice: true, keyboard: true, hostile: true },
  entries: RUBRIC_CRITERIA.map((c) => { const m = mark(c.id); return change(m === 'n/a' ? { id: c.id, mark: m, reason: 'The page has no such part.' } : { id: c.id, mark: m, evidence: 'Opened the page and tried it.' }); }),
  hostile: HOSTILE_STEPS.map((h) => ({ id: h.id, outcome: 'held' as const, note: '' })),
  ...more,
});

describe('the judging sheet: records', () => {
  it('every criterion has the required shape, a source and a review date', () => {
    for (const c of RUBRIC_CRITERIA) expect(rubricCriterionSchema.safeParse(c).error?.issues ?? [], c.id).toEqual([]);
  });
  it('holds the 42 criteria of the rubric in five sections whose weights add to 100', () => {
    expect(RUBRIC_CRITERIA.length).toBe(42);
    expect(RUBRIC_SECTIONS.map((s) => RUBRIC_CRITERIA.filter((c) => c.section === s.id).length)).toEqual([10, 7, 10, 8, 7]);
    expect(RUBRIC_SECTIONS.reduce((sum, s) => sum + s.weight, 0)).toBe(100);
    expect(new Set(RUBRIC_CRITERIA.map((c) => c.id)).size).toBe(42);
    expect(HOSTILE_STEPS.length).toBe(8);
  });
  it('no record carries a grade above "expert-opinion": the builder read the owner\'s file, not the guides it cites', () => {
    for (const c of RUBRIC_CRITERIA) expect(c.evidence, c.id).toBe('expert-opinion');
  });
  it('no record claims that a page meets a standard', () => {
    for (const c of RUBRIC_CRITERIA) expect(`${c.name} ${c.passTest}`, c.id).not.toMatch(/compliant|WCAG|\baccessible\b/i);
  });
});

describe('the judging sheet: the count', () => {
  it('a sheet of threes scores 100 and a sheet of zeros scores 0', () => {
    expect(rubricScore(sheet(() => 3))).toMatchObject({ complete: true, score: 100, band: 'polish-only', blockers: [], capped: false });
    expect(rubricScore(sheet(() => 0))).toMatchObject({ score: 0, band: 'redesign' });
  });
  it('weighs the sections 40, 20, 20, 15 and 5', () => {
    // Section A at 3, the rest at 0: 40 of 100. Section E alone at 3: 5 of 100.
    expect(rubricScore(sheet((id) => (id.startsWith('A') ? 3 : 0))).score).toBe(40);
    expect(rubricScore(sheet((id) => (id.startsWith('E') ? 3 : 0))).score).toBe(5);
    // Every mark 2: two thirds of 100.
    expect(rubricScore(sheet(() => 2))).toMatchObject({ score: 66.7, band: 'material-risk' });
  });
  it('sets the bands at 85, 70 and 50, on the score before rounding', () => {
    // A at 3 (40), B at 3 (20), C at 3 (20), D at 1 (5), E at 0: 85.
    expect(rubricScore(sheet((id) => (id.startsWith('D') ? 1 : id.startsWith('E') ? 0 : 3)))).toMatchObject({ score: 85, band: 'polish-only' });
    // The same with one C criterion at 2: 84.33, shown as 84.3, in the lower band.
    expect(rubricScore(sheet((id) => (id === 'C1' ? 2 : id.startsWith('D') ? 1 : id.startsWith('E') ? 0 : 3)))).toMatchObject({ score: 84.3, band: 'scheduled-fixes' });
  });
  it('puts a sheet worth exactly 85, 70 or 50 in the upper band, though thirds do not add up exactly in a program', () => {
    // A at 2 (26.67), E at 2 (3.33), the rest at 3 (55): 85.
    expect(rubricScore(sheet((id) => (/^[AE]/.test(id) ? 2 : 3)))).toMatchObject({ score: 85, band: 'polish-only' });
    // A at 3 (40), B at 3 (20), C at 0, D at 1 (5), E at 3 (5): 70.
    expect(rubricScore(sheet((id) => (id.startsWith('C') ? 0 : id.startsWith('D') ? 1 : 3)))).toMatchObject({ score: 70, band: 'scheduled-fixes' });
    // A at 2 (26.67), B at 2 (13.33), C at 1 (6.67), D at 0, E at 2 (3.33): 50.
    expect(rubricScore(sheet((id) => (id.startsWith('C') ? 1 : id.startsWith('D') ? 0 : 2)))).toMatchObject({ score: 50, band: 'material-risk' });
  });
  it('leaves an "n/a" out of its section\'s average, and shares the weight of a section in which nothing applies', () => {
    expect(rubricScore(sheet((id) => (id === 'A1' ? 'n/a' : 3))).score).toBe(100);
    const noE = rubricScore(sheet((id) => (id.startsWith('E') ? 'n/a' : id.startsWith('A') ? 0 : 3)));
    expect(noE.score).toBe(57.9); // 55 of the remaining 95
    expect(noE.statement).toMatch(/Nothing in section E applied/);
    expect(rubricScore(sheet(() => 'n/a'))).toMatchObject({ complete: true, score: null, band: null });
  });
  it('an open blocker caps the result whatever the marks say; a repaired one does not', () => {
    const blocked = rubricScore(sheet((id) => (id === 'D3' ? 2 : 3), {}, (e) => (e.id === 'D3' ? { ...e, severity: 'S4' } : e)));
    expect(blocked).toMatchObject({ band: 'material-risk', capped: true, blockers: ['D3'] });
    expect(blocked.score).toBeGreaterThan(85);
    expect(blocked.statement).toMatch(/1 blocker \(S4\) is open: D3\..*overrides the marks/);
    const repaired = rubricScore(sheet((id) => (id === 'D3' ? 2 : 3), {}, (e) => (e.id === 'D3' ? { ...e, severity: 'S4', fixed: true } : e)));
    expect(repaired).toMatchObject({ band: 'polish-only', capped: false, blockers: [] });
    // A blocker never raises a result that is already lower than the cap.
    expect(rubricScore(sheet(() => 0, {}, (e) => (e.id === 'A1' ? { ...e, severity: 'S4' } : e)))).toMatchObject({ band: 'redesign', capped: false, blockers: ['A1'] });
    // A major fault is reported by its mark, not by a cap.
    expect(rubricScore(sheet((id) => (id === 'D3' ? 2 : 3), {}, (e) => (e.id === 'D3' ? { ...e, severity: 'S3' } : e))).capped).toBe(false);
  });
  it('gives no score to a sheet that is not whole, and says what is missing', () => {
    const blank = rubricScore(blankRubricSheet());
    expect(blank).toMatchObject({ complete: false, score: null, band: null });
    expect(blank.missing.length).toBe(42);
    expect(blank.statement).toMatch(/^No score: 42 of 42 criteria are not marked/);
    expect(blank.passesOpen).toEqual(['novice', 'keyboard', 'hostile']);
    expect(blank.hostileOpen.length).toBe(8);
    const oneShort = sheet(() => 3); oneShort.entries.pop();
    expect(rubricScore(oneShort)).toMatchObject({ complete: false, score: null, missing: ['E7'] });
  });
  it('refuses a mark without evidence, an "n/a" without a reason, an unknown mark, a doubled or unknown criterion, and a fault on a met criterion', () => {
    const fault = (change: (e: RubricEntry) => RubricEntry): string => { const r = rubricScore(sheet(() => 3, {}, (e) => (e.id === 'B2' ? change(e) : e))); expect(r.score).toBeNull(); return r.faults.map((f) => `${f.id}: ${f.fault}`).join('|'); };
    expect(fault((e) => ({ ...e, evidence: '  ' }))).toMatch(/B2: A mark needs evidence/);
    expect(fault((e) => ({ id: e.id, mark: 'n/a' }))).toMatch(/B2: "n\/a" needs a reason/);
    expect(fault((e) => ({ ...e, mark: 4 as RubricMark }))).toMatch(/B2: The mark must be/);
    expect(fault((e) => ({ ...e, mark: '3' as unknown as RubricMark }))).toMatch(/B2: The mark must be/);
    expect(fault((e) => ({ ...e, severity: 'S4' }))).toMatch(/B2: A criterion that is fully met/);
    expect(fault((e) => ({ ...e, mark: 1, severity: 'S9' as 'S4' }))).toMatch(/B2: The severity must be/);
    const doubled = sheet(() => 3); doubled.entries.push({ id: 'A1', mark: 0, evidence: 'x' }, { id: 'Z9', mark: 3, evidence: 'x' });
    expect(rubricScore(doubled).faults.map((f) => f.id)).toEqual(['A1', 'Z9']);
    expect(rubricScore(sheet(() => 3, { auditor: '' })).faults[0]?.fault).toMatch(/who judged/);
    expect(rubricScore(sheet(() => 3, { flow: ' ' })).score).toBeNull();
  });
  it('does not fall over on a sheet that is not a sheet', () => {
    for (const bad of [null, undefined, 7, 'sheet', [], { entries: 'none' }, { entries: [null, 7, 'x'] }]) expect(rubricScore(bad)).toMatchObject({ complete: false, score: null });
  });
  it('reports the passes and hostile steps that were not made, and where the page broke', () => {
    const r = rubricScore(sheet(() => 3, { passes: { novice: true }, hostile: [{ id: 'H1', outcome: 'broke', note: 'Two requests were sent.' }, { id: 'H2', outcome: 'broke', note: '' }, { id: 'H6', outcome: 'n/a', note: 'The page has no session.' }] }));
    expect(r.passesOpen).toEqual(['keyboard', 'hostile']);
    expect(r.hostileBroke).toEqual(['H1']);
    expect(r.hostileOpen).toEqual(['H2', 'H3', 'H4', 'H5', 'H7', 'H8']);
    expect(r.statement).toMatch(/does not record the keyboard and hostile pass/);
  });
  it('always states its limits and never calls a page good', () => {
    const r = rubricScore(sheet(() => 3));
    expect(r.statement).toMatch(/one person's marks/);
    expect(r.statement).toMatch(/likely problems, not proven ones/);
    expect(r.statement).not.toMatch(/compliant|\baccessible\b|WCAG/i);
  });
  it('names the criteria on which two auditors lie 2 or more apart', () => {
    const a = sheet((id) => (id === 'A1' ? 3 : id === 'A2' ? 2 : id === 'A3' ? 'n/a' : 3));
    const b = sheet((id) => (id === 'A1' ? 1 : id === 'A2' ? 3 : id === 'A3' ? 0 : 3));
    expect(rubricGaps(a, b)).toEqual([{ id: 'A1', first: 3, second: 1 }, { id: 'A3', first: 'n/a', second: 0 }]);
    expect(rubricGaps(a, a)).toEqual([]);
    // An entry the count refuses is not a judgment yet, so it is not a disagreement either.
    const noReason = sheet(() => 3, {}, (e) => (e.id === 'A1' ? { id: 'A1', mark: 'n/a' } : e.id === 'A2' ? { id: 'A2', mark: 0 } : e));
    expect(rubricGaps(sheet(() => 3), noReason)).toEqual([]);
    expect(rubricGaps(noReason, sheet(() => 3))).toEqual([]);
    expect(rubricGaps(null, b)).toEqual([]);
  });
});
