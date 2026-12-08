// Counts a person's marks on the judging sheet (`data/rubric.ts`). The count is arithmetic on a person's judgment: it never
// says a page is good, and an open blocker overrides it.
import { HOSTILE_STEPS, RUBRIC_CRITERIA, RUBRIC_PASSES, RUBRIC_SECTIONS } from '../data/rubric.js';
import type { RubricPassId, RubricSectionId, RubricSeverity } from '../data/rubric.js';

export type RubricMark = 0 | 1 | 2 | 3 | 'n/a';
export interface RubricEntry {
  id: string;
  mark: RubricMark;
  /** What the person saw: the steps and the result. Needed for every mark from 0 to 3. */
  evidence?: string;
  /** Why the criterion does not apply. Needed for "n/a". */
  reason?: string;
  /** How grave the fault is, when the mark is below 3. */
  severity?: RubricSeverity;
  /** True once the fault is repaired and seen repaired. */
  fixed?: boolean;
}
export interface RubricSheet {
  auditor: string;
  /** The one flow that was judged, with its entry and its exit. */
  flow: string;
  passes: Partial<Record<RubricPassId, boolean>>;
  entries: RubricEntry[];
  hostile: { id: string; outcome: 'held' | 'broke' | 'n/a'; note: string }[];
}
export const RUBRIC_BANDS = ['polish-only', 'scheduled-fixes', 'material-risk', 'redesign'] as const;
export type RubricBand = (typeof RUBRIC_BANDS)[number];
export interface RubricResult {
  /** True when every criterion carries a whole mark. Without that there is no score. */
  complete: boolean;
  missing: string[];
  faults: { id: string; fault: string }[];
  sections: { id: RubricSectionId; marked: number; average: number | null; weight: number }[];
  /** Out of 100, to one decimal place. */
  score: number | null;
  band: RubricBand | null;
  /** The criteria that carry an S4 fault not yet repaired. */
  blockers: string[];
  capped: boolean;
  passesOpen: RubricPassId[];
  hostileOpen: string[];
  hostileBroke: string[];
  statement: string;
}

const BAND_WORDS: Record<RubricBand, string> = {
  'polish-only': '85 to 100: ready, with polish only',
  'scheduled-fixes': '70 to 84: acceptable, with fixes scheduled',
  'material-risk': '50 to 69: material risk to use',
  redesign: 'below 50: redesign',
};
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
const bandOf = (score: number): RubricBand => (score >= 85 ? 'polish-only' : score >= 70 ? 'scheduled-fixes' : score >= 50 ? 'material-risk' : 'redesign');

/** A blank sheet: every criterion and every hostile step, unmarked. `mark: null` is not a mark, so a blank sheet has no score. */
export function blankRubricSheet(): { auditor: string; flow: string; passes: Record<RubricPassId, boolean>; entries: { id: string; name: string; passTest: string; mark: null; evidence: string; severity: null }[]; hostile: { id: string; step: string; outcome: null; note: string }[] } {
  return {
    auditor: '',
    flow: '',
    passes: { novice: false, keyboard: false, hostile: false },
    entries: RUBRIC_CRITERIA.map((c) => ({ id: c.id, name: c.name, passTest: c.passTest, mark: null, evidence: '', severity: null })),
    hostile: HOSTILE_STEPS.map((h) => ({ id: h.id, step: h.step, outcome: null, note: '' })),
  };
}

/** The entries of a sheet that are whole (a known criterion, once, with a mark and its evidence or reason), and what is wrong with the others. */
function wholeMarks(sheet: Partial<RubricSheet>): { marks: Map<string, RubricEntry>; faults: { id: string; fault: string }[] } {
  const entries: unknown[] = Array.isArray(sheet.entries) ? sheet.entries : [];
  const faults: { id: string; fault: string }[] = [];
  const marks = new Map<string, RubricEntry>();
  const known = new Set(RUBRIC_CRITERIA.map((c) => c.id));
  for (const raw of entries) {
    const e = (typeof raw === 'object' && raw !== null ? raw : {}) as Partial<RubricEntry>;
    const id = typeof e.id === 'string' ? e.id : '(no id)';
    if (!known.has(id)) { faults.push({ id, fault: 'The rubric has no criterion of this name.' }); continue; }
    if (marks.has(id)) { faults.push({ id, fault: 'The criterion is marked twice.' }); continue; }
    if (e.mark === null || e.mark === undefined) continue; // not marked yet: counted as missing below
    if (e.mark === 'n/a') { if (!text(e.reason)) { faults.push({ id, fault: '"n/a" needs a reason.' }); continue; } }
    else if (e.mark === 0 || e.mark === 1 || e.mark === 2 || e.mark === 3) { if (!text(e.evidence)) { faults.push({ id, fault: 'A mark needs evidence: the steps and what was seen.' }); continue; } }
    else { faults.push({ id, fault: 'The mark must be 0, 1, 2, 3 or "n/a".' }); continue; }
    if (e.severity !== undefined && e.severity !== null && !['S1', 'S2', 'S3', 'S4'].includes(e.severity)) { faults.push({ id, fault: 'The severity must be S1, S2, S3 or S4.' }); continue; }
    if (e.severity && (e.mark === 3 || e.mark === 'n/a')) { faults.push({ id, fault: 'A criterion that is fully met or does not apply cannot carry a fault.' }); continue; }
    marks.set(id, e as RubricEntry);
  }
  return { marks, faults };
}

const asSheet = (given: unknown): Partial<RubricSheet> => (typeof given === 'object' && given !== null ? given : {}) as Partial<RubricSheet>;

export function rubricScore(given: unknown): RubricResult {
  const sheet = asSheet(given);
  const { marks, faults: entryFaults } = wholeMarks(sheet);
  const faults = [...(text(sheet.auditor) ? [] : [{ id: 'sheet', fault: 'The sheet does not name who judged.' }]), ...(text(sheet.flow) ? [] : [{ id: 'sheet', fault: 'The sheet does not name the flow that was judged.' }]), ...entryFaults];
  const faulty = new Set(faults.map((f) => f.id));
  const missing = RUBRIC_CRITERIA.map((c) => c.id).filter((id) => !marks.has(id) && !faulty.has(id));
  const complete = missing.length === 0 && faults.length === 0;

  const sections = RUBRIC_SECTIONS.map((s) => {
    const own = RUBRIC_CRITERIA.filter((c) => c.section === s.id).map((c) => marks.get(c.id)?.mark).filter((m): m is 0 | 1 | 2 | 3 => typeof m === 'number');
    return { id: s.id, marked: own.length, average: own.length ? own.reduce<number>((sum, m) => sum + m, 0) / own.length : null, weight: s.weight };
  });
  // A section in which nothing applies has no average. Its weight is shared among the others, and the statement says so.
  const counted = sections.filter((s) => s.average !== null);
  const weight = counted.reduce((sum, s) => sum + s.weight, 0);
  // Thirds do not add up exactly in binary: a sheet worth 85 would count as 84.99999999999999 and fall a band. Six decimal
  // places are far finer than any step the marks can make, so rounding there restores the exact figure.
  const raw = complete && weight > 0 ? Math.round((counted.reduce((sum, s) => sum + ((s.average ?? 0) / 3) * s.weight, 0) / weight) * 100 * 1e6) / 1e6 : null;
  const blockers = [...marks.values()].filter((e) => e.severity === 'S4' && e.fixed !== true).map((e) => e.id);
  const own = raw === null ? null : bandOf(raw);
  const capped = blockers.length > 0 && (own === 'polish-only' || own === 'scheduled-fixes');
  const band = capped ? 'material-risk' : own;

  const passesOpen = RUBRIC_PASSES.map((p) => p.id).filter((id) => sheet.passes?.[id] !== true);
  const hostile = new Map((Array.isArray(sheet.hostile) ? sheet.hostile : []).filter((h) => typeof h === 'object' && h !== null && ['held', 'broke', 'n/a'].includes(h.outcome) && (h.outcome === 'held' || text(h.note))).map((h) => [h.id, h.outcome]));
  const hostileOpen = HOSTILE_STEPS.map((h) => h.id).filter((id) => !hostile.has(id));
  const hostileBroke = HOSTILE_STEPS.map((h) => h.id).filter((id) => hostile.get(id) === 'broke');

  const dropped = sections.filter((s) => s.average === null && complete).map((s) => s.id);
  const parts: string[] = [];
  if (!complete) parts.push(`No score: ${[missing.length ? `${missing.length} of ${RUBRIC_CRITERIA.length} criteria are not marked (${missing.join(', ')})` : '', faults.length ? `${faults.length} entr${faults.length === 1 ? 'y is' : 'ies are'} not whole (${faults.map((f) => `${f.id}: ${f.fault}`).join(' ')})` : ''].filter(Boolean).join('; ')}.`);
  else if (raw === null) parts.push('No score: every criterion is marked "n/a".');
  else parts.push(`${text(sheet.auditor) ? sheet.auditor.trim() : 'The auditor'} marked ${Math.round(raw * 10) / 10} of 100 (the rubric's band: ${BAND_WORDS[own as RubricBand]}).`);
  if (dropped.length && raw !== null) parts.push(`Nothing in section ${dropped.join(', ')} applied, so its weight is shared among the other sections.`);
  if (blockers.length) parts.push(`${blockers.length} blocker${blockers.length === 1 ? '' : 's'} (S4) ${blockers.length === 1 ? 'is' : 'are'} open: ${blockers.join(', ')}.${capped ? ` An open blocker overrides the marks: the result is "${BAND_WORDS['material-risk']}" at best.` : ''} Fix before release.`);
  if (passesOpen.length) parts.push(`The sheet does not record ${passesOpen.length === 3 ? 'any of the three passes' : `the ${passesOpen.join(' and ')} pass`}; the rubric asks for all three.`);
  if (hostileBroke.length) parts.push(`On the hostile pass the page broke at ${hostileBroke.join(', ')}.`);
  if (hostileOpen.length) parts.push(`${hostileOpen.length} of ${HOSTILE_STEPS.length} hostile steps have no outcome (${hostileOpen.join(', ')}); "broke" and "n/a" need a note.`);
  parts.push('These are one person\'s marks. The rubric asks for two auditors who work apart, and its weights are a suggestion, not a standard. An audit of this kind finds likely problems, not proven ones; it does not replace watching real people use the page.');
  return { complete, missing, faults, sections, score: raw === null ? null : Math.round(raw * 10) / 10, band, blockers, capped, passesOpen, hostileOpen, hostileBroke, statement: parts.join(' ') };
}

/** The criteria, whole on both sheets, on which two auditors' marks lie 2 or more apart, or where one says "n/a" and the other does not. The rubric asks them to reconcile these. */
export function rubricGaps(first: unknown, second: unknown): { id: string; first: RubricMark; second: RubricMark }[] {
  // Only whole entries are compared: one that the count refuses (no evidence, no reason, marked twice) is not a judgment yet.
  const read = (sheet: unknown): Map<string, RubricMark> => new Map([...wholeMarks(asSheet(sheet)).marks].map(([id, e]) => [id, e.mark]));
  const a = read(first);
  const b = read(second);
  return RUBRIC_CRITERIA.flatMap((c) => {
    const x = a.get(c.id);
    const y = b.get(c.id);
    if (x === undefined || y === undefined) return [];
    const apart = typeof x === 'number' && typeof y === 'number' ? Math.abs(x - y) >= 2 : x !== y;
    return apart ? [{ id: c.id, first: x, second: y }] : [];
  });
}
