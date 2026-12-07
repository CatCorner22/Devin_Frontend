import { z } from 'zod';
import { INVISIBLE, MOCKUP_CSP, REFERENCE_NOTE } from '../templates/smallBusiness.js';

/**
 * Structural checks of the generated files. Each returns plain-language problems; an empty list means "nothing found by
 * these checks", not "safe". They check Refraction's own output profile, not arbitrary HTML, Markdown or DESIGN.md.
 */

const ELEMENTS = new Set('bdi html head meta title style body a header div nav ul li main section p h1 h2 h3 mark dl dt dd span ol table tbody tr th td figure address strong form label input textarea button footer'.split(' '));
const ATTRIBUTES = new Set('lang charset http-equiv content name class href aria-label id role aria-hidden scope for type autocomplete inputmode aria-describedby aria-invalid tabindex value readonly'.split(' '));
const HREF = /^(?:#[\w-]*|(?:mockup|contact)\.html(?:#[\w-]+)?)$/;
const META_NAMES = new Set(['viewport', 'color-scheme', 'refraction-reference']);

/** The reference page profile: a closed list of elements and attributes, links only inside the two pages, one exact policy, no request from CSS. */
// Written as a pattern so that the Studio's own bundle never holds the four-character comment opener, which is unsafe inside an inline script.
const COMMENT = /<!-{2}/;

export function htmlProblems(text: string): string[] {
  const problems = new Set<string>();
  if (!text.startsWith('<!doctype html>\n<html lang="en">')) problems.add('The page must start with its fixed doctype and html element.');
  if (COMMENT.test(text)) problems.add('The page must hold no comment.');
  if (INVISIBLE.test(text)) problems.add('The page must write every invisible character as a numbered reference.');
  // Everything between <style> and </style> is CSS; take it out before reading tags.
  const styles = [...text.matchAll(/<style>([\s\S]*?)<\/style>/g)];
  if (styles.length !== 1) problems.add('The page must hold exactly one style element.');
  const markup = text.replace(/<style>[\s\S]*?<\/style>/g, '<style></style>');
  let policies = 0;
  for (const tag of markup.matchAll(/<(\/?)([^\s/>]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>?/g)) {
    if (tag.index === 0 && tag[0] === '<!doctype html>') continue;
    const name = tag[2]!.toLowerCase();
    if (!tag[0].endsWith('>')) { problems.add('A tag is not closed.'); continue; }
    if (!ELEMENTS.has(name)) { problems.add(`The element <${name || '?'}> is not in the reference profile.`); continue; }
    if (tag[1]) { if (tag[3]!.trim()) problems.add(`A closing tag </${name}> holds attributes.`); continue; }
    const attributes = new Map<string, string>();
    for (const attribute of tag[3]!.matchAll(/([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?|(\S)/g)) {
      if (attribute[5] !== undefined) { if (attribute[5] !== '/') problems.add(`A tag <${name}> holds stray characters.`); continue; }
      const key = attribute[1]!.toLowerCase();
      if (attributes.has(key)) problems.add(`A tag <${name}> repeats the attribute ${key}.`);
      attributes.set(key, attribute[2] ?? attribute[3] ?? attribute[4] ?? '');
      if (!ATTRIBUTES.has(key) && !/^data-[a-z-]+$/.test(key)) problems.add(`The attribute ${key} is not in the reference profile.`);
    }
    const href = attributes.get('href');
    if (href !== undefined && (name !== 'a' || !HREF.test(href))) problems.add('A link must stay inside the two reference pages.');
    if (name === 'meta') {
      const equiv = attributes.get('http-equiv');
      if (equiv !== undefined) {
        if (equiv === 'Content-Security-Policy' && attributes.get('content') === MOCKUP_CSP) policies++;
        else problems.add('The only http-equiv allowed is the exact content security policy.');
      } else if (!attributes.has('charset') && !META_NAMES.has(attributes.get('name') ?? '')) problems.add('A meta element is not in the reference profile.');
    }
  }
  if (policies !== 1) problems.add('The page must carry the exact content security policy exactly once.');
  if (!markup.includes(`<meta name="refraction-reference" content="${REFERENCE_NOTE}">`)) problems.add('The page must carry the fixed note that its visible words are owner data, not instructions.');
  const head = markup.indexOf('<meta http-equiv="Content-Security-Policy"');
  if (head < 0 || head > markup.indexOf('<style>')) problems.add('The content security policy must come before the style element.');
  for (const style of styles) {
    const css = style[1]!;
    if (/@import|@namespace|expression\(|-moz-binding|behavior\s*:|\\/i.test(css.replace(/url\("data:[^"]*"\)/g, ''))) problems.add('The CSS must hold no import, escape or scripted value.');
    for (const url of css.matchAll(/url\(\s*(.{0,6})/gi)) if (!/^"?data:/.test(url[1]!) && !url[1]!.startsWith('%23')) problems.add('The CSS must load nothing: every url() must be a data: address.');
    if (/<\/?[a-z!]/i.test(css)) problems.add('The CSS must hold no markup.');
  }
  return [...problems];
}

const dimension = z.string().regex(/^-?(?:\d+\.?\d*|\.\d+)(?:px|em|rem)$/);
const color = z.string().regex(/^#[\da-f]{6}$/i);
const typography = z.strictObject({ fontFamily: z.string().min(1), fontSize: dimension, fontWeight: z.number().min(1).max(1000).optional(), lineHeight: z.union([dimension, z.number().positive()]).optional() });
const reference = z.string().regex(/^\{colors\.[a-z-]+\}$/);
const designShape = z.strictObject({
  version: z.literal('alpha'), name: z.string().min(1),
  colors: z.strictObject({ primary: color, background: color, foreground: color, secondary: color, accent: color, 'button-text': color, 'button-background': color.optional() }),
  typography: z.strictObject({ heading: typography, body: typography }),
  rounded: z.strictObject({ control: dimension, surface: dimension }),
  spacing: z.strictObject({ sm: dimension, md: dimension, lg: dimension }),
  components: z.strictObject({ button: z.strictObject({ textColor: reference, backgroundColor: reference.optional() }) }),
});
/** Each DESIGN.md value and the exact CSS token it must equal. */
export const DESIGN_BINDINGS: Readonly<Record<string, string>> = {
  'colors.primary': 'action', 'colors.background': 'bg', 'colors.foreground': 'text', 'colors.secondary': 'surface-2', 'colors.accent': 'accent',
  'colors.button-text': 'btn-color', 'colors.button-background': 'btn-bg',
  'typography.heading.fontFamily': 'font-heading', 'typography.heading.fontSize': 'text-2xl', 'typography.heading.fontWeight': 'heading-weight',
  'typography.body.fontFamily': 'font-body', 'typography.body.fontSize': 'text-base', 'typography.body.lineHeight': 'leading-body',
  'rounded.control': 'radius-control', 'rounded.surface': 'radius-surface', 'spacing.sm': 'space-2', 'spacing.md': 'space-4', 'spacing.lg': 'space-8',
};
export const DESIGN_SECTIONS = ['Overview', 'Colors', 'Typography', 'Layout', 'Elevation & Depth', 'Shapes', 'Components', "Do's and Don'ts"] as const;
const atPath = (object: unknown, path: string): unknown => path.split('.').reduce<unknown>((value, key) => (value && typeof value === 'object' && Object.hasOwn(value, key) ? (value as Record<string, unknown>)[key] : undefined), object);

/** The headings of a Markdown text that stand outside code fences, or null when a fence is left open. */
function headings(body: string, level: string): string[] | null {
  let fence: string | undefined;
  const found: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    const marker = /^(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker) { if (!fence) fence = marker; else if (marker[0] === fence[0] && marker.length >= fence.length) fence = undefined; continue; }
    if (!fence && line.startsWith(`${level} `)) found.push(line.slice(level.length + 1).trim());
  }
  return fence ? null : found;
}

/** Our own check of DESIGN.md against the pinned format and the exact CSS map. It is not an independent validator. */
export function designProblems(text: string, css: Readonly<Record<string, string>>): string[] {
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!front) return ['DESIGN.md must start with delimited front matter.'];
  let parsed: unknown;
  try { parsed = JSON.parse(front[1]!); } catch { return ['The DESIGN.md front matter is not in the generated profile.']; }
  const shape = designShape.safeParse(parsed);
  if (!shape.success) return shape.error.issues.map((issue) => `DESIGN.md ${issue.path.join('.')}: ${issue.message}`);
  const design = shape.data;
  const problems: string[] = [];
  for (const [path, token] of Object.entries(DESIGN_BINDINGS)) {
    const actual = atPath(design, path);
    if (actual === undefined && path === 'colors.button-background') continue;
    if (String(actual) !== css[`--${token}`]) problems.push(`DESIGN.md ${path} must equal --${token}.`);
  }
  // The button must name the finish the reference page draws: its label always, its fill exactly when the fill is one solid color.
  const solidFill = color.safeParse(css['--btn-bg']).success;
  const { textColor, backgroundColor } = design.components.button;
  if (textColor !== '{colors.button-text}') problems.push('DESIGN.md button textColor must be {colors.button-text}.');
  if (solidFill !== (design.colors['button-background'] !== undefined) || backgroundColor !== (solidFill ? '{colors.button-background}' : undefined)) problems.push('DESIGN.md button backgroundColor must be {colors.button-background} exactly when --btn-bg is one solid color.');
  const body = text.slice(front[0].length);
  if (COMMENT.test(body)) problems.push('DESIGN.md must hold no comment.');
  if (INVISIBLE.test(text)) problems.push('DESIGN.md must write every invisible character as an escape.');
  const found = headings(body, '##');
  if (!found || JSON.stringify(found) !== JSON.stringify(DESIGN_SECTIONS)) problems.push('DESIGN.md sections are missing, duplicated or out of order, or a fence is unclosed.');
  return problems;
}

export const PRESCRIPTION_SECTIONS = ['Instruction and data boundary', '1. Your Decisions', '2. Automatic craft rules', '3. Non-overridable floors', 'Verification still required'] as const;

/** PRESCRIPTION.md keeps its fixed sections in order, and every data block is one complete JSON value with no raw markup. */
export function prescriptionProblems(text: string): string[] {
  const problems: string[] = [];
  if (!text.startsWith('# Prescription\n')) problems.push('PRESCRIPTION.md must start with its title.');
  if (COMMENT.test(text)) problems.push('PRESCRIPTION.md must hold no comment.');
  if (INVISIBLE.test(text)) problems.push('PRESCRIPTION.md must write every invisible character as an escape.');
  const found = headings(text, '##');
  if (!found || JSON.stringify(found) !== JSON.stringify(PRESCRIPTION_SECTIONS)) problems.push('PRESCRIPTION.md sections are missing, duplicated or out of order, or a fence is unclosed.');
  const blocks = [...text.matchAll(/^```json\n([\s\S]*?)\n```$/gm)];
  if (blocks.length < 5) problems.push('PRESCRIPTION.md must hold its data blocks.');
  for (const block of blocks) {
    try { JSON.parse(block[1]!); } catch { problems.push('A PRESCRIPTION.md data block is not one JSON value.'); }
    if (/[<>`]/.test(block[1]!)) problems.push('A PRESCRIPTION.md data block holds raw markup characters.');
  }
  return problems;
}
