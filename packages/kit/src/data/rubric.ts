// The judging sheet: the audit rubric of the owner's file "UI_UX_Reference_and_Audit_Rubric.pdf" (2026-12-07, section 7), as
// data. A person marks each criterion from 0 to 3 with evidence; `logic/rubric.ts` counts the marks. Nothing here is measured
// by a program, and the weights are the rubric's own "starting suggestion, not a standard".
import { z } from 'zod';
import { EVIDENCE, sourceRefSchema } from '../shapes.js';
import type { SourceRef } from '../shapes.js';

export const RUBRIC_SECTION_IDS = ['A', 'B', 'C', 'D', 'E'] as const;
export type RubricSectionId = (typeof RUBRIC_SECTION_IDS)[number];

export const rubricCriterionSchema = z.strictObject({
  /** The rubric's own number: the section's letter and a count. Stable and never reused. */
  id: z.string().regex(/^[A-E][1-9][0-9]?$/),
  section: z.enum(RUBRIC_SECTION_IDS),
  name: z.string().min(5),
  /** What a person must see for the criterion to be met. */
  passTest: z.string().min(15),
  typicalFailure: z.string().min(5).optional(),
  evidence: z.enum(EVIDENCE),
  sources: z.array(sourceRefSchema).min(1),
  reviewed: z.iso.date(),
});
export type RubricCriterion = z.infer<typeof rubricCriterionSchema>;

const FILE = 'https://drive.google.com/file/d/19F2N6F9oaXELXXUiQLBp62NkLcMpOwRo/view';
const from = (section: string): SourceRef => ({ title: 'The owner\'s file "UI_UX_Reference_and_Audit_Rubric.pdf" (revision of 2026-12-07)', url: FILE, section, basis: 'read' });
const reviewed = '2026-12-07';
// The builder read the owner's file, not the guides it cites, so every record carries the lowest grade.
const evidence = 'expert-opinion' as const;

/** The five sections and their share of 100. */
export const RUBRIC_SECTIONS: readonly { id: RubricSectionId; name: string; weight: number; section: string }[] = [
  { id: 'A', name: 'Nielsen heuristics', weight: 40, section: '7.2' },
  { id: 'B', name: 'Journey', weight: 20, section: '7.3' },
  { id: 'C', name: 'Component and visual', weight: 20, section: '7.4' },
  { id: 'D', name: 'Accessibility checks', weight: 15, section: '7.5' },
  { id: 'E', name: 'Customization', weight: 5, section: '7.6' },
];

const rows = (section: RubricSectionId, list: readonly (readonly [string, string, string?])[]): RubricCriterion[] => {
  const where = RUBRIC_SECTIONS.find((s) => s.id === section)?.section ?? '7';
  return list.map(([name, passTest, typicalFailure], i) => ({ id: `${section}${i + 1}`, section, name, passTest, ...(typicalFailure ? { typicalFailure } : {}), evidence, sources: [from(where)], reviewed }));
};

export const RUBRIC_CRITERIA: readonly RubricCriterion[] = [
  ...rows('A', [
    ['Visibility of system status', 'Every action gets feedback, ideally at once; a long operation shows progress; the visitor can tell where they are.', 'Silent saves; an endless spinner'],
    ['Match between the system and the real world', 'No internal jargon; the terms were confirmed with at least 3 real users.', 'Database field names as labels'],
    ['User control and freedom', 'Every dialog and flow has a visible way out; a destructive action can be undone.', 'Delete with no undo; a dead end in a flow'],
    ['Consistency and standards', 'The same action has the same label, icon and position; the platform\'s conventions are followed.', 'Save, Submit, Done and OK mixed'],
    ['Error prevention', 'Constraints, good defaults, and a confirmation for a high-cost action; high-cost errors are prevented first.', 'Free text for structured data'],
    ['Recognition rather than recall', 'Options and labels are visible; nothing must be remembered from one screen to the next.', 'Instructions vanish before the step'],
    ['Flexibility and efficiency of use', 'Accelerators, personalization and customization exist and do not burden a newcomer.', 'Experts have no shortcuts'],
    ['Aesthetic and minimalist design', 'One clear primary action; information that does not matter is removed.', 'Several competing primary buttons'],
    ['Help users recognize, diagnose, and recover from errors', 'Plain language, the precise problem, a constructive fix, a visible treatment; what was entered is kept.', '"Error 500"; the form empties on failure'],
    ['Help and documentation', 'Searchable, in context, about the task, with concrete steps; the product is usable without it.', 'Help is a long PDF'],
  ]),
  ...rows('B', [
    ['First-run clarity', 'A new user names the primary action in about 5 seconds and reaches a first success in one guided action.'],
    ['Progressive disclosure', 'The first screens show the core options only; the path to the advanced options is obvious.'],
    ['Onboarding personalization', 'The product asks only what it needs; the content branches by the user\'s goal.'],
    ['Re-entry', 'Leaving in the middle of a flow and returning restores the progress without loss.'],
    ['Cognitive load per step', 'Count the steps, fields and choices; one decision per step where possible.'],
    ['Completion', 'A clear confirmation and a next step at the end.'],
    ['Failure paths', 'Offline, timeout, session expiry and permission denied are designed states.'],
  ]),
  ...rows('C', [
    ['Semantic element', 'A native button, link or input is used; keyboard activation works without extra code.'],
    ['Full state set', 'Default, hover, active, focus-visible, disabled, loading, success and error are all built and distinct.'],
    ['Token usage', 'No hard-coded color, size or radius; one token change reaches every use.'],
    ['Hierarchy', 'One primary action per view; the secondary and tertiary actions are clearly subordinate.'],
    ['Shape and effect consistency', 'Radius, shadow, border and motion follow one system.'],
    ['Hit area', 'At least 24 by 24 CSS pixels (exceptions apply); 44 by 44 CSS pixels for touch.'],
    ['Disabled clarity', 'A disabled control explains why it is disabled or how to enable it.'],
    ['Double-submit protection', 'Activating a control rapidly more than once causes one request.'],
    ['Responsiveness', 'Nothing overflows or is clipped at 320 pixels wide, at 200% zoom, with long labels, or in right-to-left text.'],
    ['Theme parity', 'Light, dark and forced colors keep legible contrast, borders and focus.'],
  ]),
  ...rows('D', [
    ['Text contrast', 'At least 4.5 to 1 in every state and theme.'],
    ['Non-text contrast', 'At least 3 to 1 for control boundaries, icons and focus indicators.'],
    ['Keyboard', 'Every function works by keyboard; the order is logical; nothing traps the focus.'],
    ['Focus visible and not obscured', 'The focus is always visible, and sticky parts never hide the focused control entirely.'],
    ['Names and roles', 'Every control has a name a screen reader can read (an icon-only button is labelled); pressed, busy and expanded are exposed.'],
    ['Not color alone', 'Status and errors also use text or an icon.'],
    ['Motion', 'The reduced-motion setting is honored; nothing essential exists only in an animation.'],
    ['Screen-reader pass', 'The primary flow can be completed with a screen reader; changes of status are announced.'],
  ]),
  ...rows('E', [
    ['Defaults are right', 'Sampled users complete the core flow without changing a setting.'],
    ['System preferences respected', 'Theme, text size, language and reduced motion follow the device until the user overrides them.'],
    ['Persistence', 'Choices survive a reload and reach the user\'s other devices, with a local fallback.'],
    ['Reset', 'A reset to the default exists for each section and for everything.'],
    ['Scope discipline', 'Customization changes presentation, density and shortcuts, not the core terms or the flow.'],
    ['Discoverability', 'Settings are found in under 10 seconds (a target, not a standard); grouped; searchable if many.'],
    ['No flash on load', 'The saved theme is applied before the first paint.'],
  ]),
];

/** The rubric's four grades of a fault. An open S4 caps the result whatever the marks say. */
export const RUBRIC_SEVERITIES = [
  { id: 'S4', name: 'Blocker', meaning: 'The task cannot be completed, or data is lost, or there is a safety or legal exposure.', action: 'Fix before release' },
  { id: 'S3', name: 'Major', meaning: 'The task is completed with significant difficulty or risk of error.', action: 'Fix in this cycle' },
  { id: 'S2', name: 'Minor', meaning: 'Friction or inconsistency with an easy way around it.', action: 'Schedule' },
  { id: 'S1', name: 'Cosmetic', meaning: 'Polish only.', action: 'Backlog' },
] as const;
export type RubricSeverity = (typeof RUBRIC_SEVERITIES)[number]['id'];

/** The meaning of each mark. */
export const RUBRIC_MARKS = [
  { mark: 0, meaning: 'Fails or is absent.' },
  { mark: 1, meaning: 'Partly met, with major gaps.' },
  { mark: 2, meaning: 'The basics are met, with minor gaps.' },
  { mark: 3, meaning: 'Fully met, with evidence.' },
] as const;

/** The three passes the rubric asks a person to make over one flow, with its entry and its exit. */
export const RUBRIC_PASSES = [
  { id: 'novice', name: 'Cold walk-through as a newcomer' },
  { id: 'keyboard', name: 'Expert pass by keyboard only' },
  { id: 'hostile', name: 'Hostile pass: bad input, interruptions, a slow network' },
] as const;
export type RubricPassId = (typeof RUBRIC_PASSES)[number]['id'];

/** The rubric's adversarial script (section 7.7): what to try on the hostile pass. A step that the page cannot meet (a page without a form has nothing to submit) is marked "n/a" with the reason. */
export const HOSTILE_STEPS: readonly { id: string; step: string; sources: SourceRef[]; evidence: typeof evidence; reviewed: string }[] = [
  'Double-click and rapidly tap every submit action; press Enter and Space repeatedly on a focused control that is marked disabled.',
  'Paste very long strings, emoji, right-to-left text and markup into every field.',
  'Submit empty, partly filled, and with the network off.',
  'Resize to 320 pixels wide, zoom to 200%, and enlarge the system text.',
  'Complete the whole flow with Tab, Shift+Tab, Enter, Space and Esc only.',
  'Let the session expire in the middle of a form, then press Back and Refresh.',
  'Switch the theme, the language and the reduced-motion setting in the middle of the flow.',
  'Open the same flow in two tabs and edit in both.',
].map((step, i) => ({ id: `H${i + 1}`, step, sources: [from('7.7')], evidence, reviewed }));
