// The Fitter's measuring part: it draws a built page beside the Prescription's reference page at three widths, runs the
// kit's page checks, the axe scanner and the comparison with the reference, and returns findings, a grade and a receipt.
// It judges nothing itself: every line it writes is a measurement, or a question it hands to a person.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import type { Browser, Page } from 'playwright';
import { KIT_RULES, REPAIR_ROUNDS, comparePixels, grade, receipt, receiptText, repairPlan, withoutUnsetRules, type Finding, type GradeResult, type Receipt, type RepairPlan, type RuleRecord } from '../../packages/kit/src/index.js';
import * as pageChecks from '../../packages/kit/src/page-checks/index.js';
import { FITTER_RULES } from './rules.js';

export const FIT_WIDTHS = [375, 768, 1280] as const;
/** The width at which the reflow floor is measured (the kit's record of it). */
const REFLOW_WIDTH = 320;
const HEIGHT = 800;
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
export interface WidthResult { width: number; findings: Finding[]; changedShare: number; build: Uint8Array; reference: Uint8Array; /** The build's whole page as the browser holds it, so a change below the first screen is seen. */ source: string }
export interface FitResult {
  findings: Finding[];
  rules: RuleRecord[];
  grade: GradeResult;
  /** A blocker is a floor that fails. Nothing else stops a build. */
  blockers: string[];
  receipt: Receipt;
  plan: RepairPlan;
  widths: WidthResult[];
  text: string;
  /** The receipt without its last line, which names the repair round. */
  body: string;
}

const at = (width: number, finding: Finding): Finding => ({ ...finding, where: `${width} px: ${finding.where ?? 'the page'}` });

async function run(page: Page, fn: string, tokens?: Readonly<Record<string, string>>): Promise<Finding[]> {
  const source = String(CHECKS[fn]);
  try {
    return await page.evaluate(`(${source})(document${tokens ? `, ${JSON.stringify(tokens)}` : ''})`) as Finding[];
  } catch (error) {
    // A check that stops with an error has measured nothing. Its rules are reported as not measured, never as holding.
    const ids = KIT_RULES.filter((rule) => rule.check.kind === 'page-check' && (rule.check.fn === fn || rule.check.also?.includes(fn))).map((rule) => rule.id);
    return ids.map((ruleId) => ({ ruleId, status: 'could-not-measure' as const, measured: `the check ${fn} stopped: ${error instanceof Error ? error.message.slice(0, 160) : 'unknown error'}` }));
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

interface Part { key: string; x: number; y: number }
/** The parts that give a page its shape: headings, the landmarks, buttons, fields and links, each with its place. */
const outline = (page: Page): Promise<Part[]> => page.evaluate(() => {
  const parts: { key: string; x: number; y: number }[] = [];
  for (const el of document.querySelectorAll<HTMLElement>('h1, h2, h3, header, nav, main, footer, form, button, input, textarea, select, a[href]')) {
    if (el.getClientRects().length === 0 || getComputedStyle(el).visibility !== 'visible') continue;
    const box = el.getBoundingClientRect();
    const words = /^H\d$/.test(el.tagName) || el.tagName === 'BUTTON' || el.tagName === 'A' ? (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60) : el.getAttribute('name') ?? el.getAttribute('type') ?? '';
    parts.push({ key: `${el.tagName.toLowerCase()} ${words}`.trim(), x: Math.round(box.left + scrollX), y: Math.round(box.top + scrollY) });
  }
  return parts;
});

/** Compares the parts of the build with the parts of the reference: none missing, none added, the same order, about the same place. */
export function referenceFit(build: readonly Part[], reference: readonly Part[], width: number): Finding[] {
  const fails: Finding[] = [];
  const fail = (where: string, measured: string, fix: string): void => { if (fails.length < 10) fails.push({ ruleId: 'fit-reference', status: 'fails', where, measured, required: 'as on the reference page', fix }); };
  const count = (parts: readonly Part[]): Map<string, number> => { const map = new Map<string, number>(); for (const part of parts) map.set(part.key, (map.get(part.key) ?? 0) + 1); return map; };
  const inBuild = count(build);
  const inReference = count(reference);
  for (const [key, n] of inReference) if ((inBuild.get(key) ?? 0) < n) fail(key, `the reference has ${n} of this part and the build has ${inBuild.get(key) ?? 0}`, 'Add the missing part, with the words the reference gives it.');
  for (const [key, n] of inBuild) if ((inReference.get(key) ?? 0) < n) fail(key, `the build has ${n} of this part and the reference has ${inReference.get(key) ?? 0}`, 'Remove the part, or check its words against the reference.');
  if (fails.length === 0) {
    // The same parts: now their order and their places. A part may sit 5% of the width, and at least 24 px, from its place.
    const slack = Math.max(24, width * 0.05);
    for (const [i, part] of reference.entries()) {
      const other = build[i]!;
      if (other.key !== part.key) { fail(other.key, `this part comes where the reference has "${part.key}"`, 'Put the parts in the order of the reference.'); break; }
      if (Math.abs(other.x - part.x) > slack || Math.abs(other.y - part.y) > slack) fail(part.key, `at ${other.x}, ${other.y} px; the reference has it at ${part.x}, ${part.y} px`, 'Check the spacing and the layout above and beside this part against the reference.');
    }
  }
  return fails.length > 0 ? fails : [{ ruleId: 'fit-reference', status: 'holds' }];
}

const require = createRequire(import.meta.url);
let axeSource: string | undefined;
async function axeScan(page: Page): Promise<Finding[]> {
  axeSource ??= readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
  try {
    await page.evaluate(axeSource);
    const violations = await page.evaluate(async () => {
      const result = await (window as unknown as { axe: { run: (doc: Document, options: object) => Promise<{ violations: { id: string; impact: string | null; help: string; nodes: { target: unknown[] }[] }[] }> } }).axe.run(document, { resultTypes: ['violations'] });
      return result.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, target: String(v.nodes[0]?.target[0] ?? '') }));
    });
    const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    return serious.length > 0 ? serious.slice(0, 10).map((v) => ({ ruleId: 'fit-axe', status: 'fails' as const, where: v.target.slice(0, 80), measured: `axe rule ${v.id} (${v.impact}): ${v.help}`.slice(0, 200), required: 'no serious or critical fault', fix: 'Repair the part that the axe rule names.' })) : [{ ruleId: 'fit-axe', status: 'holds' }];
  } catch (error) {
    return [{ ruleId: 'fit-axe', status: 'could-not-measure', measured: `the axe scanner stopped: ${error instanceof Error ? error.message.slice(0, 160) : 'unknown error'}` }];
  }
}

/** Port 9 is the 'discard' port; nothing answers there, so a connection sent to this proxy fails. */
const DEAD_PROXY = 'http://127.0.0.1:9';

async function open(browser: Browser, url: string, width: number): Promise<Page> {
  // The page under test is data. It gets no network beyond its own address, and its scripts are left as the builder wrote them.
  const origin = new URL(url);
  // Three guards, because one request filter does not see everything. A proxy that nothing listens on takes every connection
  // that is not to the build's own address, whatever starts it: a redirect, a
  // socket, a worker. The filters then hold the page to its own address on this computer. Service workers are off, because
  // a worker's requests pass no filter.
  const context = await browser.newContext({ viewport: { width, height: HEIGHT }, deviceScaleFactor: 1, serviceWorkers: 'block', proxy: { server: DEAD_PROXY, ...(origin.protocol === 'file:' ? {} : { bypass: origin.host }) } });
  const own = (address: string): boolean => {
    const target = new URL(address);
    return target.protocol === 'file:' || target.protocol === 'data:' || target.protocol === 'blob:' || (origin.protocol !== 'file:' && target.host === origin.host);
  };
  await context.route('**/*', (route) => (own(route.request().url()) ? route.continue() : route.abort()));
  await context.routeWebSocket(/.*/, (socket) => { if (own(socket.url().replace(/^ws/, 'http'))) socket.connectToServer(); else void socket.close(); });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(400); // a page may move its content just after it loads; the layout-shift check needs that to have happened
  // A typeface that is still loading would be measured, and drawn, as its fallback.
  await page.evaluate(() => document.fonts.ready.then(() => undefined)).catch(() => undefined);
  return page;
}

async function measureWidth(browser: Browser, input: FitInput, width: number): Promise<WidthResult> {
  const reference = await open(browser, input.referenceUrl, width);
  const build = await open(browser, input.buildUrl, width);
  try {
    const findings: Finding[] = [];
    // Both pictures show the page at rest: a movement caught halfway would differ between two drawings of the same page.
    const referenceShot = await reference.screenshot({ fullPage: false, animations: 'disabled', caret: 'hide' });
    const buildShot = await build.screenshot({ fullPage: false, animations: 'disabled', caret: 'hide' });
    const source = await build.content().catch(() => '');
    const { all, unused, notDrawn } = await referenceTokens(reference, input.tokens);
    for (const finding of await run(build, 'tokenFit', all)) {
      // A color the reference itself never uses is no fault of the build.
      if (finding.ruleId === 'fit-unused-color' && finding.status === 'fails' && unused.has(finding.where ?? '')) continue;
      // A typeface of the design that this computer does not have (a system typeface such as Georgia is not shipped with
      // the page) is drawn as a fallback on the reference too. That says nothing about the build, so it is not measured here.
      if (finding.ruleId === 'fit-fonts' && finding.status === 'fails' && notDrawn.has(finding.measured ?? '')) { findings.push({ ruleId: 'fit-fonts', status: 'could-not-measure', measured: `${finding.measured}, on the reference page too: this computer does not have the typeface` }); continue; }
      findings.push(finding);
    }
    if (!findings.some((f) => f.ruleId === 'fit-unused-color')) findings.push({ ruleId: 'fit-unused-color', status: 'holds' });
    findings.push(...referenceFit(await outline(build), await outline(reference), width));
    findings.push(...await axeScan(build));
    for (const fn of ORDER.filter((name) => name !== 'focusIsVisible')) findings.push(...await run(build, fn));
    await build.setViewportSize({ width: REFLOW_WIDTH, height: HEIGHT });
    findings.push(...await run(build, 'noSidewaysScroll'));
    await build.setViewportSize({ width, height: HEIGHT });
    findings.push(...await run(build, 'focusIsVisible'));
    const hasWindow = await build.evaluate(() => document.querySelector('dialog, [role="dialog"], [role="alertdialog"], [aria-haspopup="dialog"]') !== null);
    const hasTabs = await build.evaluate(() => document.querySelector('[role="tablist"], [role="tab"]') !== null);
    for (const rule of WALK_RULES) {
      const applies = rule.id === 'behavior-dialog-keys' ? hasWindow : rule.id === 'behavior-tabs-keys' ? hasTabs : true;
      findings.push(applies ? { ruleId: rule.id, status: 'could-not-measure', measured: 'this walk with the keyboard needs the names of the parts, which the Fitter does not yet read from a build' } : { ruleId: rule.id, status: 'not-applicable' });
    }
    // The pictures are read on an empty page of their own: the page under test may forbid reading data (its content policy), and it is not trusted with the pictures.
    const blank = await build.context().browser()!.newPage();
    const changedShare = await likeness(blank, buildShot, referenceShot).finally(() => blank.close());
    return { width, findings: findings.map((finding) => at(width, finding)), changedShare, build: buildShot, reference: referenceShot, source };
  } finally {
    await reference.context().close();
    await build.context().close();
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
  const body = [receiptText(paper), '', 'Judged by the model: nothing. This receipt is written by a program, which measures and does not judge.', '', likeness].join('\n');
  const { plan, text } = replan({ findings, rules, body }, input.earlier ?? []);
  return { findings, rules, grade: result, blockers: result.failedFloors, receipt: paper, plan, widths, text, body };
}
