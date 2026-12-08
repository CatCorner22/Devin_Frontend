// The Fitter's measuring part: it draws a built page beside the Prescription's reference page at three widths, runs the
// kit's page checks, the axe scanner and the comparison with the reference, and returns findings, a grade and a receipt.
// It judges nothing itself: every line it writes is a measurement, or a question it hands to a person.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import type { Browser, CDPSession, Page } from 'playwright';
import { KIT_RULES, REPAIR_ROUNDS, comparePixels, grade, receipt, receiptText, repairPlan, withoutUnsetRules, type Finding, type GradeResult, type Receipt, type RepairPlan, type RuleRecord } from '../../packages/kit/src/index.js';
import * as pageChecks from '../../packages/kit/src/page-checks/index.js';
import { FITTER_RULES } from './rules.js';

export const FIT_WIDTHS = [375, 768, 1280] as const;
/** The width at which the reflow floor is measured (the kit's record of it). */
const REFLOW_WIDTH = 320;
const HEIGHT = 800;
/** The longest one width may take. A page that never loads, loops without end or is too large to measure stops here. */
const WIDTH_LIMIT = 60_000;
/** The longest one measurement inside the page may take. */
const STEP_LIMIT = 20_000;
/**
 * How the browser must be started for a check. The first switch stops the browser from telling the page that a program
 * drives it. The second stops calls between browsers (WebRTC) from sending anything past the proxy, which carries nothing.
 */
export const FIT_BROWSER_ARGS = ['--disable-blink-features=AutomationControlled', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp'] as const;
const CHECKS = pageChecks as unknown as Record<string, (...args: never[]) => unknown>;
/** `focusIsVisible` moves the focus and so sets off the page's own handlers; it runs last. `tokenFit` and the reflow check run apart. */
const ORDER = [...Object.keys(CHECKS).filter((fn) => !['focusIsVisible', 'tokenFit', 'noSidewaysScroll'].includes(fn)), 'focusIsVisible'];
/** The rules whose check is a scripted walk. The small-business pages have no window over the page and no row of tabs; where a page has one, the walk cannot be written without knowing its parts, and the receipt says so. */
const WALK_RULES = KIT_RULES.filter((rule) => rule.check.kind === 'walk');

export interface FitInput {
  /** Address of the built page: a file:// or http://localhost address. */
  buildUrl: string;
  /** Address of the reference page from the Prescription (mockup.html or contact.html). */
  referenceUrl: string;
  /** The exact CSS map of tokens.json: custom property name to value. */
  tokens: Readonly<Record<string, string>>;
  /** The craft rules the project does not set (the core's `craftLeftOut`). */
  leftOut: readonly string[];
  /** Earlier rounds of findings, oldest first, for the repair plan. */
  earlier?: readonly (readonly Finding[])[];
}
export interface WidthResult { /** Why this width could not be measured, when it could not. */ stopped?: string; width: number; findings: Finding[]; changedShare: number; build: Uint8Array; reference: Uint8Array; /** The build's whole page as the browser holds it, so a change below the first screen is seen. */ source: string; /** A picture of the build from its top to its bottom, for a person to look at; it is taken last and nothing is measured on it. Empty when it could not be taken. */ whole: Uint8Array }
export interface FitResult {
  findings: Finding[];
  rules: RuleRecord[];
  grade: GradeResult;
  /** A blocker is a floor that fails. Nothing else stops a build. */
  blockers: string[];
  receipt: Receipt;
  plan: RepairPlan;
  widths: WidthResult[];
  /** One line for each width the check could not finish. A check with a line here has not passed, whatever its grade. */
  stopped: string[];
  text: string;
  /** The receipt without its last line, which names the repair round. */
  body: string;
  /** The receipt in its long form: one line for each rule at each width, as the kit writes it. */
  full: string;
}

const firstLine = (message: string): string => (message.split('\n')[0] ?? '').slice(0, 160);
/** The receipt's own headings. Words from the page under test may not repeat them, so no page can forge a line of the receipt. */
const OWN_WORDS = /measured by a program|answered by a person|not measured|a person must still check|judged by the model|repair round|the check did not finish/gi;
/** Words that come from the page under test are data: no line breaks, no hidden characters, none of the receipt's headings, and a length limit. */
export const plain = (text: string, most: number): string => text.replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').replace(OWN_WORDS, '[words removed]').trim().slice(0, most);
const at = (width: number, finding: Finding): Finding => ({ ...finding, where: `${width} px: ${plain(finding.where ?? 'the page', 100)}`, ...(finding.measured === undefined ? {} : { measured: plain(finding.measured, 400) }) });

/**
 * A room of its own inside the page (an isolated world): the measuring code sees the page's parts and styles, and the
 * page's scripts cannot see or change the measuring code, replace the scanner, or break the browser's own functions for it.
 */
interface Apart { evaluate: (expression: string) => Promise<unknown> }
const rooms = new WeakMap<Page, Promise<{ session: CDPSession; contextId: number }>>();
async function apart(page: Page): Promise<Apart> {
  let room = rooms.get(page);
  if (!room) {
    room = (async () => {
      const session = await page.context().newCDPSession(page);
      const { frameTree } = await session.send('Page.getFrameTree');
      const { executionContextId } = await session.send('Page.createIsolatedWorld', { frameId: frameTree.frame.id, worldName: 'fitter' });
      return { session, contextId: executionContextId };
    })();
    rooms.set(page, room);
  }
  const { session, contextId } = await room;
  return {
    evaluate: async (expression) => {
      const answer = await session.send('Runtime.evaluate', { expression, contextId, awaitPromise: true, returnByValue: true, timeout: STEP_LIMIT });
      if (answer.exceptionDetails) throw new Error(answer.exceptionDetails.exception?.description ?? answer.exceptionDetails.text);
      return answer.result.value as unknown;
    }
  };
}
const inPage = async (page: Page, expression: string): Promise<unknown> => (await apart(page)).evaluate(expression);

async function run(page: Page, fn: string, tokens?: Readonly<Record<string, string>>): Promise<Finding[]> {
  const source = String(CHECKS[fn]);
  try {
    return await inPage(page, `(${source})(document${tokens ? `, ${JSON.stringify(tokens)}` : ''})`) as Finding[];
  } catch (error) {
    // A check that stops with an error has measured nothing. Its rules are reported as not measured, never as holding.
    const ids = KIT_RULES.filter((rule) => rule.check.kind === 'page-check' && (rule.check.fn === fn || rule.check.also?.includes(fn))).map((rule) => rule.id);
    return ids.map((ruleId) => ({ ruleId, status: 'could-not-measure' as const, measured: `the check ${fn} stopped: ${error instanceof Error ? firstLine(error.message) : 'unknown error'}` }));
  }
}

/**
 * The token values plus every color, corner radius and typeface the reference page itself draws. The reference derives
 * some values from the tokens (a text line at 45% of the text color), so a build that copies it exactly would otherwise
 * be told its colors are foreign. `tokenFit` reports at most ten values a run, so it runs until it reports none.
 */
async function referenceTokens(reference: Page, tokens: Readonly<Record<string, string>>): Promise<{ all: Record<string, string>; unused: Set<string>; notDrawn: Set<string> }> {
  // The kit takes every token that is a plain length as a corner radius of the design. A spacing or type-size token is not
  // one, so only the tokens named as radii are passed on as lengths.
  const all: Record<string, string> = Object.fromEntries(Object.entries(tokens).filter(([name, value]) => name.includes('radius') || !/^-?[\d.]+(px|rem)$/.test(value.trim())));
  let unused = new Set<string>();
  const notDrawn = new Set<string>();
  for (let round = 0; round < 40; round += 1) {
    const findings = await run(reference, 'tokenFit', all);
    unused = new Set(findings.filter((f) => f.ruleId === 'fit-unused-color' && f.status === 'fails').map((f) => f.where ?? ''));
    let added = 0;
    for (const finding of findings) {
      if (finding.status !== 'fails' || !finding.measured) continue;
      if (finding.ruleId === 'fit-fonts' && finding.measured.includes(' is named')) notDrawn.add(finding.measured);
      const color = /^.* color (.+)$/.exec(finding.measured);
      const radius = /^corner radius ([\d.]+) px$/.exec(finding.measured);
      const face = /^typeface (\S.*)$/.exec(finding.measured);
      const name = `--reference-${Object.keys(all).length}`;
      if (finding.ruleId === 'fit-colors' && color) all[name] = color[1]!;
      else if (finding.ruleId === 'fit-radii' && radius) all[name] = `${radius[1]}px`;
      else if (finding.ruleId === 'fit-fonts' && face && !face[1]!.includes(' is named')) all[`${name}-font-family`] = face[1]!;
      else continue;
      added += 1;
    }
    if (added === 0) break;
  }
  return { all, unused, notDrawn };
}

export interface Part { key: string; x: number; y: number; w: number; h: number; paint: string }
/**
 * The parts that give a page its shape: its title, headings, the landmarks, buttons, fields and links, each with its place,
 * its size and its paint (text color, background, weight and size of the letters). The reference page carries a small
 * navigation between the two reference pages; it is scaffolding of the Prescription, not part of the design, so it is left out.
 */
const outlineInPage = (): Part[] => {
  const paint = (el: Element): string => { const style = getComputedStyle(el); return `text ${style.color} on ${style.backgroundColor}, weight ${style.fontWeight}, size ${style.fontSize}`; };
  const parts: Part[] = [{ key: `title ${document.title.replace(/\s+/g, ' ').trim().slice(0, 80)}`, x: 0, y: 0, w: 0, h: 0, paint: '' }];
  if (document.body) parts.push({ key: 'the page background', x: 0, y: 0, w: 0, h: 0, paint: paint(document.body) });
  for (const el of document.querySelectorAll<HTMLElement>('h1, h2, h3, header, nav, main, footer, form, button, input, textarea, select, a[href]')) {
    if (el.closest('nav[aria-label="Reference pages"]')) continue;
    if (el.getClientRects().length === 0 || getComputedStyle(el).visibility !== 'visible') continue;
    const box = el.getBoundingClientRect();
    const words = /^H\d$/.test(el.tagName) || el.tagName === 'BUTTON' || el.tagName === 'A' ? (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60) : el.getAttribute('name') ?? el.getAttribute('type') ?? '';
    parts.push({ key: `${el.tagName.toLowerCase()} ${words}`.trim(), x: Math.round(box.left + scrollX), y: Math.round(box.top + scrollY), w: Math.round(box.width), h: Math.round(box.height), paint: paint(el) });
  }
  return parts;
};
const outline = async (page: Page): Promise<Part[]> => (await inPage(page, `(${String(outlineInPage)})()`)) as Part[];

/**
 * Compares the parts of the build with the parts of the reference: none missing, none added, the same order, the same
 * paint, about the same place. One part that is too tall pushes down every part after it; the comparison reports the place
 * where the difference begins, once, and not every part that it moved.
 */
export function referenceFit(given: readonly Part[], givenReference: readonly Part[], width: number): Finding[] {
  const fails: Finding[] = [];
  const fail = (where: string, measured: string, fix: string): void => { if (fails.length < 10) fails.push({ ruleId: 'fit-reference', status: 'fails', where, measured, required: 'as on the reference page', fix }); };
  const count = (parts: readonly Part[]): Map<string, number> => { const map = new Map<string, number>(); for (const part of parts) map.set(part.key, (map.get(part.key) ?? 0) + 1); return map; };
  // The title is compared on its own, so a wrong title does not hide a wrong color or place in the same check.
  const isTitle = (part: Part): boolean => part.key.startsWith('title ');
  const titleOf = (parts: readonly Part[]): string => parts.find(isTitle)?.key ?? 'title';
  const wrongTitle = titleOf(given) !== titleOf(givenReference);
  if (wrongTitle) fail(titleOf(givenReference), `the build has "${titleOf(given)}"`, 'Give the page the title of the reference page.');
  const build = given.filter((part) => !isTitle(part));
  const reference = givenReference.filter((part) => !isTitle(part));
  const inBuild = count(build);
  const inReference = count(reference);
  for (const [key, n] of inReference) if ((inBuild.get(key) ?? 0) < n) fail(key, `the reference has ${n} of this part and the build has ${inBuild.get(key) ?? 0}`, 'Add the missing part, with the words the reference gives it.');
  for (const [key, n] of inBuild) if ((inReference.get(key) ?? 0) < n) fail(key, `the build has ${n} of this part and the reference has ${inReference.get(key) ?? 0}`, 'Remove the part, or check its words against the reference.');
  if (fails.length === (wrongTitle ? 1 : 0)) {
    // The same parts: now their order, their paint and their places. A part may sit 5% of the width, and at least 24 px, from its place.
    const slack = Math.max(24, width * 0.05);
    // How far the parts before this one already sit from their places. Only a change in that distance is a new difference.
    let carried = { x: 0, y: 0 };
    for (const [i, part] of reference.entries()) {
      const other = build[i]!;
      if (other.key !== part.key) { fail(other.key, `this part comes where the reference has "${part.key}"`, 'Put the parts in the order of the reference.'); break; }
      if (other.paint !== part.paint) fail(part.key, `${other.paint}; the reference has ${part.paint}`, 'Give this part the color, background, weight and size of letters that the reference gives it.');
      const off = { x: other.x - part.x, y: other.y - part.y };
      if (Math.abs(off.x - carried.x) > slack || Math.abs(off.y - carried.y) > slack) {
        const before = i > 0 ? { build: build[i - 1]!, reference: reference[i - 1]! } : undefined;
        const taller = before && Math.abs(before.build.h - before.reference.h) > 2 ? ` The part before it, "${before.reference.key}", is ${before.build.h} px tall; the reference has it ${before.reference.h} px tall.` : '';
        fail(part.key, `at ${other.x}, ${other.y} px; the reference has it at ${part.x}, ${part.y} px. The difference begins here: the parts before it sit ${carried.x}, ${carried.y} px from their places.${taller}`, 'Repair this place first: compare the height of the part before it, and the gap between the two, with the reference. The parts after it move with it.');
        carried = off;
      }
    }
  }
  return fails.length > 0 ? fails : [{ ruleId: 'fit-reference', status: 'holds' }];
}

/** Every part that can take the keyboard focus is given it in turn; a part that scrolling does not then bring into the window, or that has no size, is reported. */
const focusOnScreenInPage = (): { where: string }[] => {
  const off: { where: string }[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]')) {
    if (el.tabIndex < 0 || (el as HTMLButtonElement).disabled || el.getAttribute('type') === 'hidden') continue;
    if (el.getClientRects().length === 0 || getComputedStyle(el).visibility !== 'visible') continue;
    el.focus({ preventScroll: true });
    if (document.activeElement !== el) continue;
    // A link that slides into view when it takes the focus is measured where it comes to rest.
    for (const movement of el.getAnimations()) { try { movement.finish(); } catch { /* a movement without end has no resting place */ } }
    const box = el.getBoundingClientRect();
    // Where the part lies when it has the focus is not read from the styles. The browser is asked to bring the part into view,
    // as it does when the part takes the focus: the page scrolls, and so does a part around it that scrolls inside itself or
    // sideways. The part is measured where that leaves it, and every scroll position is then put back. A part that no
    // scrolling brings into the window (far off the page, or fixed outside the window) is reported.
    // A link drawn only by a floated picture inside it has no box of its own; the picture's box is the one a person sees.
    const inner = box.width >= 1 && box.height >= 1 ? el : [...el.querySelectorAll('*')].find((part) => { const b = part.getBoundingClientRect(); return b.width >= 1 && b.height >= 1; });
    const name = `${el.tagName.toLowerCase()} ${(el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}`.trim();
    if (!inner) { off.push({ where: `${name} at ${Math.round(box.left + scrollX)}, ${Math.round(box.top + scrollY)} px, with no size` }); continue; }
    const from: [Element, number, number][] = [];
    for (let at: Element | null = el.parentElement; at; at = at.parentElement) from.push([at, at.scrollLeft, at.scrollTop]);
    const page = { left: scrollX, top: scrollY };
    inner.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    const shown = inner.getBoundingClientRect();
    for (const [at, x, y] of from) { at.scrollLeft = x; at.scrollTop = y; }
    scrollTo({ ...page, behavior: 'instant' });
    if (shown.right <= 0 || shown.bottom <= 0 || shown.left >= innerWidth || shown.top >= innerHeight) {
      let fixed = false;
      for (let at: HTMLElement | null = el; at && !fixed; at = at.parentElement) fixed = getComputedStyle(at).position === 'fixed';
      off.push({ where: fixed
        ? `${name} fixed at ${Math.round(box.left)}, ${Math.round(box.top)} px of a window ${innerWidth} by ${innerHeight} px, and not brought into it by scrolling`
        : `${name} at ${Math.round(box.left + page.left)}, ${Math.round(box.top + page.top)} px of the page, and not brought into a window ${innerWidth} by ${innerHeight} px by scrolling` });
    }
  }
  (document.activeElement as HTMLElement | null)?.blur?.();
  return off;
};
async function focusOnScreen(page: Page): Promise<Finding[]> {
  const off = (await inPage(page, `(${String(focusOnScreenInPage)})()`)) as { where: string }[];
  return off.length > 0 ? off.slice(0, 10).map(({ where }) => ({ ruleId: 'fit-focus-on-screen', status: 'fails' as const, where, measured: 'this part takes the keyboard focus and is then outside the window, where no scrolling brings it, or has no size', required: 'in the window while it has the focus', fix: 'Put the part on the page, at least while it has the focus, or take it out of the keyboard order if it is not meant to be used.' })) : [{ ruleId: 'fit-focus-on-screen', status: 'holds' }];
}

/** The word the long-word check adds: a real one of 42 letters, so the check asks nothing that a translation could not. */
const LONG_WORD = 'Donaudampfschifffahrtsgesellschaftskapitän';
/**
 * Adds one very long word to each part that holds words, measures, and takes the word out again before the next part.
 * A part is reported when the page then scrolls sideways, or when the part or one around it then cuts off what it holds.
 * `null`: the page scrolls sideways before any word is added, so nothing could be told apart.
 */
const longWordsInPage = (word: string): { where: string; how: string }[] | null => {
  const root = document.documentElement;
  const sideways = (): boolean => root.scrollWidth > root.clientWidth + 1;
  if (sideways()) return null;
  const broken: { where: string; how: string }[] = [];
  const kinds = 'h1, h2, h3, h4, h5, h6, a, button, label, p, li, th, td, dt, dd, legend, summary, figcaption';
  // A part counts when it holds words of its own, or when all its words sit in marks inside it (a headline that is emphasized whole).
  const parts = [...document.querySelectorAll<HTMLElement>(kinds)]
    .filter((el) => el.getClientRects().length > 0 && ([...el.childNodes].some((node) => node.nodeType === 3 && (node.textContent ?? '').trim() !== '') || ((el.textContent ?? '').trim() !== '' && el.querySelector(kinds) === null))).slice(0, 300);
  for (const el of parts) {
    // The word goes after the part's last words, inside whatever mark holds them, so that a mark that cuts its words off is measured too.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let last: Node | null = null;
    // Words that are not drawn (display: none, or a 1 px box for screen readers) are passed over: a word added there takes no room.
    // The words themselves must take room, and so must the mark around them, unless that mark has no box of its own (display: contents).
    const roomy = (boxes: DOMRectList): boolean => [...boxes].some((box) => box.width > 1 && box.height > 1);
    const drawn = (node: Node): boolean => {
      const words = document.createRange();
      words.selectNodeContents(node);
      const mark = node.parentElement?.getClientRects();
      return roomy(words.getClientRects()) && (!mark || mark.length === 0 || roomy(mark));
    };
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if ((node.textContent ?? '').trim() !== '' && node.parentElement?.closest(kinds) === el && drawn(node)) last = node;
    // A part that draws none of its words (a button that shows only its icon at this width) holds no words to lengthen.
    if (last === null) continue;
    // Sideways, any part that does not show what runs over; downwards, only one that hides it (a part that scrolls downwards may grow).
    const around: HTMLElement[] = [];
    const short: HTMLElement[] = [];
    for (let at: HTMLElement | null = last.parentElement ?? el; at && at !== root; at = at.parentElement) {
      const style = getComputedStyle(at);
      if (style.overflowX !== 'visible') around.push(at);
      if (style.overflowY === 'hidden' || style.overflowY === 'clip') short.push(at);
    }
    const before = around.map((at) => at.scrollWidth - at.clientWidth);
    const beforeDown = short.map((at) => at.scrollHeight - at.clientHeight);
    const where = `${el.tagName.toLowerCase()} ${(el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}`.trim();
    const added = document.createTextNode(` ${word}`);
    last.parentNode?.insertBefore(added, last.nextSibling);
    const cut = around.some((at, i) => at.scrollWidth - at.clientWidth > Math.max(before[i]!, 0) + 1) || short.some((at, i) => at.scrollHeight - at.clientHeight > Math.max(beforeDown[i]!, 0) + 1);
    if (sideways()) broken.push({ where, how: 'the page scrolls sideways' });
    else if (cut) broken.push({ where, how: 'the part, or one around it, cuts the words off or scrolls sideways inside itself' });
    added.remove();
  }
  return broken;
};
/**
 * A part that breaks on the reference page too is left out: there the design keeps it on one line on purpose (a telephone
 * number, a price), and the build only does as it was told.
 */
async function longWords(build: Page, reference: Page): Promise<Finding[]> {
  const ruleId = 'fit-long-words';
  const ask = async (page: Page): Promise<{ where: string; how: string }[] | null> => (await inPage(page, `(${String(longWordsInPage)})(${JSON.stringify(LONG_WORD)})`)) as { where: string; how: string }[] | null;
  try {
    const built = await ask(build);
    if (built === null) return [{ ruleId, status: 'could-not-measure', measured: 'the page scrolls sideways before any word is added, so the long word could not be told apart' }];
    const design = new Set(((await ask(reference)) ?? []).map((part) => part.where));
    const own = built.filter((part) => !design.has(part.where));
    return own.length > 0 ? own.slice(0, 10).map(({ where, how }) => ({ ruleId, status: 'fails' as const, where, measured: `with a word of ${LONG_WORD.length} letters added to this part, ${how}`, required: 'the word breaks onto the next line', fix: 'Let long words break (overflow-wrap: anywhere) and let this part shrink (min-width: 0 inside a row or grid); do not keep it on one line.' })) : [{ ruleId, status: 'holds' }];
  } catch (error) {
    return [{ ruleId, status: 'could-not-measure', measured: `the check stopped: ${error instanceof Error ? firstLine(error.message) : 'unknown error'}` }];
  }
}

/** Every part that can take the keyboard focus is given it in turn; one that then shows no outline is named. Run while the browser forces the system's colors. */
const noOutlineInPage = (): string[] => {
  const bare: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]')) {
    if (el.tabIndex < 0 || (el as HTMLButtonElement).disabled || el.getAttribute('type') === 'hidden') continue;
    if (el.getClientRects().length === 0 || getComputedStyle(el).visibility !== 'visible') continue;
    el.focus({ preventScroll: true });
    if (document.activeElement !== el) continue;
    const style = getComputedStyle(el);
    if (style.outlineStyle === 'none' || parseFloat(style.outlineWidth) < 1) bare.push(`${el.tagName.toLowerCase()} ${(el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}`.trim());
  }
  (document.activeElement as HTMLElement | null)?.blur?.();
  return bare;
};
async function forcedColorsFocus(page: Page): Promise<Finding[]> {
  const ruleId = 'fit-forced-colors-focus';
  try {
    await page.emulateMedia({ forcedColors: 'active' });
    const bare = (await inPage(page, `(${String(noOutlineInPage)})()`)) as string[];
    return bare.length > 0 ? bare.slice(0, 10).map((where) => ({ ruleId, status: 'fails' as const, where, measured: 'with the system\'s colors forced, this part shows no outline while it has the keyboard focus', required: 'an outline at least 1 px wide', fix: 'Draw the focus ring as an outline. A shadow or a background color is not drawn when the system forces its colors.' })) : [{ ruleId, status: 'holds' }];
  } catch (error) {
    return [{ ruleId, status: 'could-not-measure', measured: `the check stopped: ${error instanceof Error ? firstLine(error.message) : 'unknown error'}` }];
  } finally {
    await page.emulateMedia({ forcedColors: 'none' }).catch(() => undefined);
  }
}

/** Every inner margin, outer margin above and below, and gap that the page draws, in pixels to one decimal place, with one part that has it. */
const spacingInPage = (): [string, string][] => {
  const seen = new Map<string, string>();
  for (const el of document.querySelectorAll<HTMLElement>('body, body *')) {
    if (el.getClientRects().length === 0) continue;
    const style = getComputedStyle(el);
    for (const side of ['padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-top', 'margin-bottom', 'row-gap', 'column-gap']) {
      const size = parseFloat(style.getPropertyValue(side));
      if (!(size > 0)) continue;
      const key = String(Math.round(size * 10) / 10);
      if (!seen.has(key)) seen.set(key, `${el.tagName.toLowerCase()} ${(el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 40)}`.trim() + ` (${side})`);
    }
  }
  return [...seen];
};
/** Margins to the left and right are left out: a part centered with `margin: auto` has a margin of whatever is left over. */
async function spacingFit(build: Page, reference: Page): Promise<Finding[]> {
  const ruleId = 'fit-spacing';
  try {
    const design = ((await inPage(reference, `(${String(spacingInPage)})()`)) as [string, string][]).map(([size]) => Number(size));
    const foreign = ((await inPage(build, `(${String(spacingInPage)})()`)) as [string, string][]).filter(([size]) => !design.some((own) => Math.abs(own - Number(size)) <= 0.5));
    return foreign.length > 0 ? foreign.slice(0, 10).map(([size, where]) => ({ ruleId, status: 'fails' as const, where, measured: `a spacing of ${size} px, which the reference page uses nowhere at this width`, required: 'a spacing of the design', fix: 'Use one of the spacing tokens (--space-...) of tokens.css.' })) : [{ ruleId, status: 'holds' }];
  } catch (error) {
    return [{ ruleId, status: 'could-not-measure', measured: `the check stopped: ${error instanceof Error ? firstLine(error.message) : 'unknown error'}` }];
  }
}

/** Reads the page's viewport line, the line in the head that tells a phone how wide to draw the page. */
async function viewportLine(page: Page): Promise<Finding[]> {
  // The browser uses the last viewport line of the page that has a content. It parts the line at commas and spaces, not at
  // semicolons: a semicolon stays on the word before it. It reads a word it does not know after user-scalable ("yes;" too)
  // as "no", reads a number up to its first strange sign, and reads a word after maximum-scale as a small number.
  const content = (await inPage(page, `(() => { const lines = document.querySelectorAll('meta[name="viewport" i][content]'); return lines.length > 0 ? String(lines[lines.length - 1].getAttribute('content') || '') : null; })()`)) as string | null;
  const fail = (measured: string, fix: string): Finding[] => [{ ruleId: 'fit-viewport', status: 'fails', where: 'the head of the page', measured, required: 'a viewport line with width=device-width that allows zoom to 2 times or more', fix }];
  if (content === null) return fail('the page has no viewport line', 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to the head.');
  const set = new Map(content.toLowerCase().replace(/\s*=\s*/g, '=').split(/[,\s]+/).map((pair) => { const [name = '', value = ''] = pair.split('='); return [name, value] as const; }));
  // "width=device-width;" is no width the browser knows, but with initial-scale=1 beside it the page is still drawn at the width of the device.
  const wide = set.get('width') ?? '';
  if (!(wide === 'device-width' || (wide.replace(/;+$/, '') === 'device-width' && Number.parseFloat(set.get('initial-scale') ?? '') === 1))) return fail(`the viewport line reads "${content.slice(0, 120)}", without width=device-width`, 'Set width=device-width in the viewport line.');
  const scalable = set.get('user-scalable');
  const most = set.get('maximum-scale');
  const count = (value: string): number => Number.parseFloat(value);
  const noZoom = scalable !== undefined && !(scalable === 'yes' || scalable === 'device-width' || scalable === 'device-height' || Math.abs(count(scalable)) >= 1);
  const lowMost = most !== undefined && !(most === 'device-width' || most === 'device-height' || count(most) >= 2);
  if (noZoom || lowMost) return fail(`the viewport line reads "${content.slice(0, 120)}", which forbids or limits zoom`, 'Remove user-scalable and maximum-scale from the viewport line.');
  return [{ ruleId: 'fit-viewport', status: 'holds' }];
}

/** What the page asked for from another address while it loaded, and what its own parts name there. The requests themselves were refused. */
async function ownAddress(page: Page, asked: readonly string[]): Promise<Finding[]> {
  const named = (await inPage(page, `(() => {
    const out = [];
    for (const el of document.querySelectorAll('script[src], link[href], iframe[src], img[src], video[src], audio[src], source[src], embed[src], object[data]')) {
      if (el.tagName === 'LINK' && !/stylesheet|preload|modulepreload|icon|manifest|preconnect|dns-prefetch/i.test(el.getAttribute('rel') || '')) continue;
      const address = el.getAttribute('src') || el.getAttribute('href') || el.getAttribute('data') || '';
      let target; try { target = new URL(address, location.href); } catch { continue; }
      if ((target.protocol === 'http:' || target.protocol === 'https:') && target.origin !== location.origin) out.push(el.tagName.toLowerCase() + ' from ' + target.host);
    }
    return out;
  })()`)) as string[];
  const all = [...new Set([...named, ...asked])];
  return all.length > 0 ? all.slice(0, 10).map((what) => ({ ruleId: 'fit-own-address', status: 'fails' as const, where: what, measured: what.startsWith('a shared worker') ? 'the page starts this, and a request from it to another address would not be seen' : 'the page asks for this from another address', required: 'nothing from another address, and nothing whose requests cannot be seen', fix: 'Ship the file with the page, or remove it. The Prescription allows no remote script, typeface or analytics.' })) : [{ ruleId: 'fit-own-address', status: 'holds' }];
}

const require = createRequire(import.meta.url);
let axeSource: string | undefined;
async function axeScan(page: Page): Promise<Finding[]> {
  axeSource ??= readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  try {
    // The scanner is loaded and run in the Fitter's own room, so a page script cannot replace it or answer for it.
    await inPage(page, `${axeSource};0`);
    const violations = await inPage(page, `axe.run(document, { resultTypes: ['violations'] }).then((result) => result.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, target: String((v.nodes[0] && v.nodes[0].target[0]) || '') })))`) as { id: string; impact: string | null; help: string; target: string }[];
    const lines = (ruleId: string, grave: boolean): Finding[] => {
      const found = violations.filter((v) => (v.impact === 'serious' || v.impact === 'critical') === grave);
      const required = grave ? 'no serious or critical fault' : 'no moderate or minor fault';
      return found.length > 0 ? found.slice(0, 10).map((v) => ({ ruleId, status: 'fails' as const, where: v.target.slice(0, 80), measured: `axe rule ${v.id} (${v.impact ?? 'no grade'}): ${v.help}`.slice(0, 200), required, fix: 'Repair the part that the axe rule names.' })) : [{ ruleId, status: 'holds' }];
    };
    return [...lines('fit-axe', true), ...lines('fit-axe-lesser', false)];
  } catch (error) {
    const measured = `the axe scanner stopped: ${error instanceof Error ? firstLine(error.message) : 'unknown error'}`;
    return [{ ruleId: 'fit-axe', status: 'could-not-measure', measured }, { ruleId: 'fit-axe-lesser', status: 'could-not-measure', measured }];
  }
}

/** Port 9 is the 'discard' port; nothing answers there, so a connection sent to this proxy fails. */
const DEAD_PROXY = 'http://127.0.0.1:9';

/** The browser's name as a visitor's browser gives it: without the word "Headless", by which a page could tell the check from a visit. */
const agents = new WeakMap<Browser, Promise<string>>();
const agentOf = (browser: Browser): Promise<string> => {
  let agent = agents.get(browser);
  if (!agent) {
    agent = (async () => { const page = await browser.newPage(); try { return String(await page.evaluate('navigator.userAgent')).replace('Headless', ''); } finally { await page.context().close(); } })();
    agents.set(browser, agent);
  }
  return agent;
};

interface Opened { page: Page; /** True once the page tried to leave its address after it loaded. */ left: () => boolean; /** What the page asked for from another address; each request was refused. */ asked: string[] }
async function open(browser: Browser, url: string, width: number, opened: Page[]): Promise<Opened> {
  // The page under test is data. It gets no network beyond its own address, and its scripts are left as the builder wrote them.
  const origin = new URL(url);
  // Guards in layers, because one request filter does not see everything. A proxy that nothing listens on takes every
  // connection that is not to the build's own address, whatever starts it: a redirect, a socket, a worker. '<-loopback>'
  // is needed because a browser otherwise sends addresses on this computer past the proxy. The filters then hold the page
  // to its own address. Service workers are off, because a worker's requests pass no filter. A page opened from a file
  // may read that one file and no other, so it cannot show another file of this computer in its picture.
  const context = await browser.newContext({ userAgent: await agentOf(browser), viewport: { width, height: HEIGHT }, deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: false, proxy: { server: DEAD_PROXY, bypass: origin.protocol === 'file:' ? '<-loopback>' : `<-loopback>,${origin.host}` } });
  const own = (address: string): boolean => {
    const target = new URL(address);
    if (target.protocol === 'data:' || target.protocol === 'blob:') return true;
    if (origin.protocol === 'file:') return target.protocol === 'file:' && target.pathname === origin.pathname;
    return target.protocol === origin.protocol && target.host === origin.host;
  };
  const page = await context.newPage();
  opened.push(page);
  let loaded = false;
  let left = false;
  const asked: string[] = [];
  const note = (kind: string, address: string): void => { try { const target = new URL(address); asked.push(target.protocol === 'file:' ? `${kind} for another file of this computer` : `${kind} to ${target.host}`); } catch { asked.push(`${kind} to an address that cannot be read`); } };
  await context.route('**/*', (route) => {
    const request = route.request();
    // Once loaded, the page stays where it is: a page that moves itself to another address would be measured as something else.
    if (loaded && request.isNavigationRequest() && request.frame() === page.mainFrame()) { left = true; return route.abort(); }
    if (own(request.url())) return route.continue();
    note(`a request (${request.resourceType()})`, request.url());
    return route.abort();
  });
  // A redirect is followed below the filter above; the browser still names the request it then makes.
  context.on('request', (request) => { if (request.redirectedFrom() && !own(request.url())) note(`a request (${request.resourceType()}, after a redirect)`, request.url()); });
  // What a shared worker asks for passes no filter and is named nowhere. The dead proxy stops it; the check reports the worker.
  if (origin.protocol !== 'file:') {
    const targets = await browser.newBrowserCDPSession();
    targets.on('Target.targetCreated', ({ targetInfo }) => { if (targetInfo.type === 'shared_worker') asked.push('a shared worker, whose requests the check cannot see'); });
    await targets.send('Target.setDiscoverTargets', { discover: true });
    page.once('close', () => { void targets.detach().catch(() => undefined); });
  }
  await context.routeWebSocket(/.*/, (socket) => { if (own(socket.url().replace(/^ws/, 'http'))) socket.connectToServer(); else { note('a socket', socket.url().replace(/^ws/, 'http')); void socket.close(); } });
  await page.goto(url, { waitUntil: 'load', timeout: STEP_LIMIT });
  loaded = true;
  await page.waitForTimeout(400); // a page may move its content just after it loads; the layout-shift check needs that to have happened
  // A typeface that is still loading would be measured, and drawn, as its fallback.
  await inPage(page, 'document.fonts.ready.then(() => undefined)').catch(() => undefined);
  return { page, left: () => left || !own(page.url()), asked };
}

/** What a width reports when the check could not finish there: every rule a program measures is 'not measured', with the reason. */
function stoppedWidth(width: number, reason: string): WidthResult {
  const findings = [...KIT_RULES, ...FITTER_RULES].filter((rule) => rule.check.kind !== 'person').map((rule): Finding => at(width, { ruleId: rule.id, status: 'could-not-measure', measured: `the check stopped: ${reason}` }));
  return { stopped: `${width} px: ${plain(reason, 200)}`, width, findings, changedShare: Number.NaN, build: new Uint8Array(), reference: new Uint8Array(), source: '', whole: new Uint8Array() };
}

async function measureWidth(browser: Browser, input: FitInput, width: number): Promise<WidthResult> {
  const opened: Page[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const work = measure(browser, input, width, opened);
  work.catch(() => undefined);
  try {
    const first = await Promise.race([work, new Promise<'late'>((done) => { timer = setTimeout(() => done('late'), WIDTH_LIMIT); })]);
    return first === 'late' ? stoppedWidth(width, `the measuring did not end within ${WIDTH_LIMIT / 1000} seconds`) : first;
  } catch (error) {
    const message = error instanceof Error ? firstLine(error.message) : 'unknown error';
    return stoppedWidth(width, /Timeout \d+ms exceeded/.test(message) ? `the page did not finish loading within ${STEP_LIMIT / 1000} seconds` : message);
  } finally {
    clearTimeout(timer);
    // Not waited for: a page that hangs may never close, and the caller closes the browser.
    for (const page of opened) void page.context().close().catch(() => undefined);
  }
}

async function measure(browser: Browser, input: FitInput, width: number, opened: Page[]): Promise<WidthResult> {
  const { page: reference } = await open(browser, input.referenceUrl, width, opened);
  const { page: build, left, asked } = await open(browser, input.buildUrl, width, opened);
  {
    const findings: Finding[] = [];
    // Both pictures show the page at rest: a movement caught halfway would differ between two drawings of the same page.
    const referenceShot = await reference.screenshot({ fullPage: false, animations: 'disabled', caret: 'hide' });
    const buildShot = await build.screenshot({ fullPage: false, animations: 'disabled', caret: 'hide' });
    const source = await build.content().catch(() => '');
    const { all, unused, notDrawn } = await referenceTokens(reference, input.tokens);
    for (const finding of await run(build, 'tokenFit', all)) {
      // A color the reference itself never uses is no fault of the build.
      // Nor is a color that only the reference derives (its name starts with --reference-): the Prescription never gave it to the builder.
      if (finding.ruleId === 'fit-unused-color' && finding.status === 'fails' && (unused.has(finding.where ?? '') || /--reference-\d/.test(`${finding.where ?? ''} ${finding.measured ?? ''}`))) continue;
      // A typeface of the design that this computer does not have (a system typeface such as Georgia is not shipped with
      // the page) is drawn as a fallback on the reference too. That says nothing about the build, so it is not measured here.
      if (finding.ruleId === 'fit-fonts' && finding.status === 'fails' && notDrawn.has(finding.measured ?? '')) { findings.push({ ruleId: 'fit-fonts', status: 'could-not-measure', measured: `${finding.measured}, on the reference page too: this computer does not have the typeface` }); continue; }
      findings.push(finding);
    }
    if (!findings.some((f) => f.ruleId === 'fit-unused-color')) findings.push({ ruleId: 'fit-unused-color', status: 'holds' });
    findings.push(...await axeScan(build));
    for (const fn of ORDER.filter((name) => name !== 'focusIsVisible')) findings.push(...await run(build, fn));
    await build.setViewportSize({ width: REFLOW_WIDTH, height: HEIGHT });
    // This one floor is measured in a narrower window than the others, and its line says so.
    const reflow = (await run(build, 'noSidewaysScroll')).map((finding) => at(REFLOW_WIDTH, finding));
    await build.setViewportSize({ width, height: HEIGHT });
    findings.push(...await run(build, 'focusIsVisible'));
    findings.push(...await viewportLine(build));
    findings.push(...await ownAddress(build, asked));
    findings.push(...await focusOnScreen(build));
    findings.push(...await forcedColorsFocus(build));
    findings.push(...await spacingFit(build, reference));
    // Last of the measurements on the pages as written: it adds a word to each part and takes it out again.
    findings.push(...await longWords(build, reference));
    const hasWindow = await inPage(build, `document.querySelector('dialog, [role="dialog"], [role="alertdialog"], [aria-haspopup="dialog"]') !== null`) === true;
    const hasTabs = await inPage(build, `document.querySelector('[role="tablist"], [role="tab"]') !== null`) === true;
    for (const rule of WALK_RULES) {
      const applies = rule.id === 'behavior-dialog-keys' ? hasWindow : rule.id === 'behavior-tabs-keys' ? hasTabs : true;
      findings.push(applies ? { ruleId: rule.id, status: 'could-not-measure', measured: 'this walk with the keyboard needs the names of the parts, which the Fitter does not yet read from a build' } : { ruleId: rule.id, status: 'not-applicable' });
    }
    // The reference page's own navigation between the two reference pages is scaffolding of the Prescription, not design.
    // A build may keep it or leave it out, so both pages are measured without it. This is the last measurement on the
    // pages: the kit's checks above saw the build as it was written.
    // The same holds for the two sentences the reference page writes about itself, which /fit-build tells the builder to leave out.
    const noScaffold = `[...document.querySelectorAll('nav[aria-label="Reference pages"]'), ...[...document.querySelectorAll('p')].filter((p) => /^(Reference form:|No Overlay is switched on\\.$)/.test((p.textContent || '').trim()))].forEach((el) => el.style.setProperty('display', 'none', 'important')); void document.body.offsetHeight; true`;
    await inPage(build, noScaffold);
    await inPage(reference, noScaffold);
    findings.push(...referenceFit(await outline(build), await outline(reference), width));
    // The pictures are read on an empty page of their own: the page under test may forbid reading data (its content policy), and it is not trusted with the pictures.
    const blank = await browser.newPage();
    opened.push(blank);
    const changedShare = await likeness(blank, buildShot, referenceShot);
    // A page that moved itself to another address was not the build for the whole check, so nothing measured on it counts.
    if (left()) throw new Error('the page tried to leave its own address during the check');
    // Taken after every measurement, because drawing the whole page changes the window for a moment.
    // The picture is for a person, who must see the page as a visitor gets it: the scaffolding hidden for the measuring is shown again.
    await inPage(build, noScaffold.replace("el.style.setProperty('display', 'none', 'important')", "el.style.removeProperty('display')")).catch(() => undefined);
    const whole = await build.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide', timeout: 10_000 }).catch(() => new Uint8Array());
    return { width, findings: [...findings.map((finding) => at(width, finding)), ...reflow], changedShare, build: buildShot, reference: referenceShot, source, whole };
  }
}

/** The share of pixels that differ between two pictures. The browser reads the pictures and the kit's own counter counts them there, so the Fitter needs no picture library. */
async function likeness(page: Page, a: Uint8Array, b: Uint8Array): Promise<number> {
  const share = await page.evaluate(`(async (pictures) => {
    const compare = ${String(comparePixels)};
    const read = async (base64) => {
      const picture = await createImageBitmap(await (await fetch('data:image/png;base64,' + base64)).blob());
      const pen = new OffscreenCanvas(picture.width, picture.height).getContext('2d');
      pen.drawImage(picture, 0, 0);
      return pen.getImageData(0, 0, picture.width, picture.height).data;
    };
    const [one, two] = [await read(pictures[0]), await read(pictures[1])];
    return one.length === two.length ? compare(one, two).changedShare : null;
  })(${JSON.stringify([Buffer.from(a).toString('base64'), Buffer.from(b).toString('base64')])})`).catch(() => null) as number | null;
  return share ?? Number.NaN;
}

/**
 * The receipt in short: the failures first, each once with the widths at which it was found, and what holds as a count.
 * The kit's receipt writes one line for each rule at each width, which put the first failure of a real page on line 118.
 * Nothing is left out of the record: the long form stays in `FitResult.full`.
 */
function shortReceipt(paper: Receipt): string {
  const WIDTH = /‹(\d+) px: /;
  // One line for the same result at several widths.
  const merged = (lines: readonly { plain: string; result: string }[]): string[] => {
    const seen = new Map<string, string[]>();
    for (const line of lines) {
      const width = WIDTH.exec(line.result)?.[1];
      const text = `${line.plain} ${line.result.replace(WIDTH, '‹')}`;
      const widths = seen.get(text) ?? [];
      if (width && !widths.includes(width)) widths.push(width);
      seen.set(text, widths);
    }
    return [...seen].map(([text, widths]) => `- ${text.replace(/\.?$/, '.')}${widths.length > 0 ? ` At ${widths.join(', ')} px.` : ''}`);
  };
  const failed = paper.measured.filter((line) => line.result.startsWith('Fails'));
  const failedRules = new Set(failed.map((line) => line.ruleId));
  const rulesOf = (start: string): number => new Set(paper.measured.filter((line) => line.result.startsWith(start) && !failedRules.has(line.ruleId)).map((line) => line.ruleId)).size;
  const list = (rows: string[]): string => (rows.length > 0 ? rows.join('\n') : '- Nothing.');
  return [
    `Grade: ${paper.grade.grade}. ${paper.grade.reason}`,
    `MEASURED BY A PROGRAM\nFails: ${failedRules.size} rule(s).\n${failed.length > 0 ? merged(failed).join('\n') : '- Nothing fails.'}\nHolds: ${rulesOf('Holds')} rule(s), at every width at which each was measured. Does not apply to this page: ${rulesOf('Does not apply')} rule(s). The full receipt names each one.`,
    `ANSWERED BY A PERSON\n${list(merged(paper.byAPerson))}`,
    `NOT MEASURED\n${list(merged(paper.notMeasured))}`,
    `A PERSON MUST STILL CHECK\n${list(paper.forAPerson.map((ask) => `- ${ask}`))}`,
    'This receipt states what was checked. It does not state that the page meets any standard.',
  ].join('\n\n');
}

/** Measures one built page against its reference at the three widths. */
/** The repair plan and the receipt's last line for a check, given the rounds that came before it. */
export function replan(result: Pick<FitResult, 'findings' | 'rules' | 'body'>, earlier: readonly (readonly Finding[])[]): Pick<FitResult, 'plan' | 'text'> {
  const plan = repairPlan([...earlier, result.findings], result.rules);
  return { plan, text: `${result.body}\nRepair round ${plan.round} of ${REPAIR_ROUNDS}. ${plan.reason}` };
}

export async function fitCheck(browser: Browser, input: FitInput): Promise<FitResult> {
  const widths: WidthResult[] = [];
  for (const width of FIT_WIDTHS) widths.push(await measureWidth(browser, input, width));
  const measured = widths.flatMap((result) => result.findings);
  const { findings, rules } = withoutUnsetRules(measured, [...KIT_RULES, ...FITTER_RULES], input.leftOut);
  const result = grade(findings, rules);
  const paper = receipt(findings, rules);
  const likeness = `Likeness to the reference picture (share of the first screen whose pixels differ; a measurement, not a verdict): ${widths.map((w) => `${w.width} px: ${Number.isNaN(w.changedShare) ? 'not measured' : `${Math.round(w.changedShare * 100)}%`}`).join(', ')}.`;
  const stopped = widths.flatMap((w) => (w.stopped ? [w.stopped] : []));
  const head = stopped.length > 0 ? ['THE CHECK DID NOT FINISH. This is not a pass. Where it stopped, every rule is reported as not measured.', ...stopped.map((line) => `- ${line}`), ''] : [];
  const limit = 'A limit of every check by a program: a page that is written to act one way under the check and another way for a visitor is not caught.';
  const close = ['', 'JUDGED BY THE MODEL', '- Nothing. This receipt is written by a program, which measures and does not judge.', '', limit, '', likeness];
  const body = [...head, shortReceipt(paper), ...close].join('\n');
  const full = [...head, receiptText(paper), ...close].join('\n');
  const { plan, text } = replan({ findings, rules, body }, input.earlier ?? []);
  return { findings, rules, grade: result, blockers: result.failedFloors, receipt: paper, plan, widths, stopped, text, body, full };
}
