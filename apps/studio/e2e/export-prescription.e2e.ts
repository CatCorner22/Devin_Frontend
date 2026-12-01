import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EXPORT_PATHS, STEPS, exportPrescription, pick, validateBundle, type ExportFile, type Project } from '@refraction/core';
import { expect, it } from 'vitest';
import { exportContext, exportFixtures } from '../../../packages/core/test/export-fixtures.js';
import { LICENSE_TEXTS, NOTICES } from '../src/notices.generated.js';
import { browser, pageUrl, saved, visit } from './gate-support.js';

const axeSource = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const contextWithNotices = { fonts: exportContext.fonts.map((font) => {
  const notice = NOTICES.find((entry) => entry.kind === 'font' && entry.name.includes(`(@fontsource-variable/${font.id})`))!;
  return { ...font, licenseText: [...notice.copyright, LICENSE_TEXTS[notice.license as keyof typeof LICENSE_TEXTS]].join('\n\n') };
}) };

it('Prescription: downloads eight exact snapshot files without changing the project and renders both pages offline without scripts or outbound requests, with axe', async () => {
  const { context, page } = await visit();
  try {
    await page.getByLabel('Business name', { exact: true }).fill('Local studio');
    await page.getByLabel('Footer note', { exact: true }).fill('Owner <script>alert(1)</script> ``` words');
    await expect.poll(async () => (await saved(page))?.content.footerNote).toContain('<script>');
    const before = await saved(page) as Project;
    const expected = exportPrescription(before, contextWithNotices);
    if (!expected.ok) throw new Error(JSON.stringify(expected.errors));
    await page.goto(`${pageUrl}#summary`);
    await page.getByRole('button', { name: 'Export Prescription', exact: true }).click();
    const files: ExportFile[] = [];
    for (const path of EXPORT_PATHS) {
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: `Download ${path}`, exact: true }).click()]);
      expect(download.suggestedFilename()).toBe(path);
      const text = readFileSync((await download.path())!, 'utf8');
      const reference = expected.value.files.find((file) => file.path === path)!;
      expect(text, path).toBe(reference.text);
      files.push({ ...reference, text });
    }
    expect(validateBundle({ formatVersion: 1, files }, contextWithNotices)).toEqual([]);
    expect(await saved(page)).toEqual(before);
    expect(await page.getByRole('button', { name: /ZIP/ }).count()).toBe(0);
    await expect.poll(async () => page.getByRole('status').allTextContents()).toContainEqual(expect.stringContaining('cannot confirm'));
    const folder = join(process.env.HOME!, 'e2e-runs', 'm6-export-offline');
    mkdirSync(folder, { recursive: true });
    for (const file of files) writeFileSync(join(folder, file.path), file.text);
    const offline = await browser.newContext({ offline: true });
    try {
      const rendered = await offline.newPage();
      const outbound: string[] = [];
      const faults: string[] = [];
      rendered.on('request', (request) => { if (/^https?:/.test(request.url())) outbound.push(request.url()); });
      rendered.on('pageerror', (error) => faults.push(error.message));
      for (const path of ['mockup.html', 'contact.html']) {
        await rendered.goto(pathToFileURL(join(folder, path)).href);
        await rendered.evaluate(() => document.fonts.ready);
        expect(await rendered.locator('script, [onclick], [onload], [onerror]').count()).toBe(0);
        expect(await rendered.locator('h1').innerText()).not.toBe('');
        expect(await rendered.locator('body').innerText()).toContain('Owner <script>alert(1)</script> ``` words');
        expect(await rendered.evaluate(() => [...document.fonts].some((font) => font.status === 'loaded'))).toBe(true);
        await rendered.evaluate(axeSource);
        const findings = await rendered.evaluate(async () => {
          const axe = (window as unknown as { axe: { run: (root: Document, options: unknown) => Promise<{ violations: { id: string; impact: string | null }[] }> } }).axe;
          return (await axe.run(document, { resultTypes: ['violations'] })).violations.filter((finding) => finding.impact === 'serious' || finding.impact === 'critical');
        });
        expect(findings, path).toEqual([]);
      }
      await rendered.getByRole('link', { name: 'Home reference', exact: true }).click();
      expect(rendered.url()).toBe(pathToFileURL(join(folder, 'mockup.html')).href);
      await rendered.getByRole('link', { name: 'Contact reference', exact: true }).click();
      expect(rendered.url()).toBe(pathToFileURL(join(folder, 'contact.html')).href);
      expect(outbound).toEqual([]);
      expect(faults).toEqual([]);
    } finally { await offline.close(); }
    await page.locator('#project-name').fill('Changed after export');
    await expect.poll(async () => page.getByRole('status').allTextContents()).toContainEqual(expect.stringContaining('changed since this snapshot'));
    const [oldDownload] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PRESCRIPTION.md', exact: true }).click()]);
    expect(readFileSync((await oldDownload.path())!, 'utf8')).toBe(files[0]!.text);
    await page.getByRole('button', { name: 'Export Prescription', exact: true }).click();
    const [freshDownload] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PRESCRIPTION.md', exact: true }).click()]);
    expect(readFileSync((await freshDownload.path())!, 'utf8')).toContain('Changed after export');
  } finally { await context.close(); }
});

for (const outcome of ['declined', 'unavailable', 'saved'] as const) it(`Prescription: private download ${outcome} is reported honestly and can be retried`, async () => {
  const { context, page } = await visit('#summary');
  try {
    await page.evaluate((mode) => {
      const state = { mode, calls: [] as { filename: string; data: string }[] };
      (window as unknown as Record<string, unknown>).__exportDownloads = state;
      (window as unknown as Record<string, unknown>).claude = { use: async (name: string) => name !== 'downloads' ? null : { save: async (request: { filename: string; data: string }) => {
        state.calls.push(request);
        if (state.mode === 'declined') throw Object.assign(new Error('Cancelled'), { code: 'declined' });
        if (state.mode === 'unavailable') throw new Error('Download failed');
        return { status: 'saved' };
      } } };
    }, outcome);
    const before = await saved(page);
    await page.getByRole('button', { name: 'Export Prescription', exact: true }).click();
    await page.getByRole('button', { name: 'Download tokens.json', exact: true }).click();
    const expected = outcome === 'declined' ? 'cancelled' : outcome === 'unavailable' ? 'could not be handed over' : 'cannot confirm';
    await expect.poll(async () => page.getByRole('status').allTextContents()).toContainEqual(expect.stringContaining(expected));
    if (outcome === 'unavailable') {
      const fallback = page.getByLabel('Exact text for tokens.json', { exact: true });
      expect(JSON.parse(await fallback.inputValue()).tokens).toBeTruthy();
    }
    await page.evaluate(() => { (window as unknown as { __exportDownloads: { mode: string } }).__exportDownloads.mode = 'saved'; });
    await page.getByRole('button', { name: 'Download tokens.json', exact: true }).click();
    await expect.poll(async () => page.getByRole('status').allTextContents()).toContainEqual(expect.stringContaining('cannot confirm'));
    const calls = await page.evaluate(() => (window as unknown as { __exportDownloads: { calls: { filename: string; data: string }[] } }).__exportDownloads.calls);
    expect(calls.map((call) => call.filename)).toEqual(['tokens.json', 'tokens.json']);
    expect(calls[0]!.data).toBe(calls[1]!.data);
    expect(await saved(page)).toEqual(before);
  } finally { await context.close(); }
});

it('Prescription: empty owner fields still download as empty data', async () => {
  const { context, page } = await visit();
  try {
    await page.getByLabel('Business name', { exact: true }).fill('');
    await page.getByLabel('Footer note', { exact: true }).fill('');
    await expect.poll(async () => (await saved(page))?.content.footerNote).toBe('');
    await page.goto(`${pageUrl}#summary`);
    await page.getByRole('button', { name: 'Export Prescription', exact: true }).click();
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PRESCRIPTION.md', exact: true }).click()]);
    const blocks = [...readFileSync((await download.path())!, 'utf8').matchAll(/```json\n([\s\S]*?)\n```/g)].map((match) => JSON.parse(match[1]!));
    expect(blocks[0].content.business).toBe('');
    expect(blocks[0].content.footerNote).toBe('');
  } finally { await context.close(); }
});

it('Prescription on a 360 by 740 screen: the download result shows beside its button, the snapshot survives leaving Summary, and the downloaded pages carry the chosen voice, real menu destinations and a note that the form sends nothing (C-1, C-4, C-5, C-7, D-2, D-8, Review 1, Review 2)', async () => {
  const { context, page } = await visit('#directions', 360);
  try {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.getByText('from the Summary screen, a Prescription', { exact: false }).waitFor();
    expect(await page.getByText('A later version will turn them into', { exact: false }).count()).toBe(0);
    await page.goto(`${pageUrl}#brief`);
    await page.getByLabel('Voice: formal or friendly').selectOption('formal');
    await expect.poll(async () => (await saved(page))?.brief?.voice.tone).toBe('formal');
    await page.goto(`${pageUrl}#summary`);
    await page.getByRole('button', { name: 'Export Prescription', exact: true }).click();
    await page.getByText('Start with PRESCRIPTION.md', { exact: false }).waitFor();
    const folder = join(process.env.HOME!, 'e2e-runs', 'm6-export-narrow');
    mkdirSync(folder, { recursive: true });
    for (const path of ['mockup.html', 'contact.html']) {
      const button = page.getByRole('button', { name: `Download ${path}`, exact: true });
      const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
      writeFileSync(join(folder, path), readFileSync((await download.path())!, 'utf8'));
      // The result is in view without scrolling, directly under the pressed button.
      const status = page.getByRole('status').filter({ hasText: `“${path}” was handed over` });
      await status.waitFor();
      const [box, pressed] = [await status.boundingBox(), await button.boundingBox()];
      expect(box!.y).toBeGreaterThanOrEqual(pressed!.y + pressed!.height);
      expect(box!.y + box!.height).toBeLessThanOrEqual(740);
      expect(box!.y).toBeGreaterThanOrEqual(0);
    }
    // Leave Summary and return: the files and the notice are still there.
    await page.goto(`${pageUrl}#brief`);
    await page.getByLabel('Business name', { exact: true }).fill('Renamed after export');
    await expect.poll(async () => JSON.stringify((await saved(page))?.content)).toContain('Renamed after export');
    await page.goto(`${pageUrl}#summary`);
    await page.getByRole('button', { name: 'Download PRESCRIPTION.md', exact: true }).waitFor();
    await expect.poll(async () => page.getByRole('status').allTextContents()).toContainEqual(expect.stringContaining('changed since this snapshot'));
    const [old] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download mockup.html', exact: true }).click()]);
    expect(readFileSync((await old.path())!, 'utf8')).toBe(readFileSync(join(folder, 'mockup.html'), 'utf8'));

    const offline = await browser.newContext({ offline: true });
    try {
      const rendered = await offline.newPage();
      const url = (path: string): string => pathToFileURL(join(folder, path)).href;
      for (const path of ['mockup.html', 'contact.html']) {
        await rendered.goto(url(path));
        await rendered.getByText('this page has no script and sends nothing', { exact: false }).waitFor();
        await rendered.getByRole('button', { name: 'Submit enquiry', exact: true }).waitFor();
        await rendered.getByText('Full name', { exact: true }).waitFor();
        expect(await rendered.locator('form[action], form[method], button[type="submit"]').count()).toBe(0);
      }
      const menu = (name: string) => rendered.locator('header nav').getByRole('link', { name, exact: true });
      await rendered.goto(url('mockup.html'));
      for (const [name, id] of [['Services', 'services'], ['Fees', 'fees'], ['About', 'about']] as const) {
        await menu(name).click();
        expect(rendered.url()).toBe(`${url('mockup.html')}#${id}`);
        expect(await rendered.locator(`#${id}`).count()).toBe(1);
      }
      await menu('Contact').click();
      expect(rendered.url()).toBe(url('contact.html'));
      await menu('Services').click();
      expect(rendered.url()).toBe(`${url('mockup.html')}#services`);
      // A slot with no destination is plain text, not a link that goes nowhere.
      expect(await rendered.locator('header nav a:not([href])').allInnerTexts()).toEqual(['First visit']);
    } finally { await offline.close(); }
  } finally { await context.close(); }
});

// One short test for each menu and spacing, so that no single test nears its time limit on a slow machine.
const optionIds = (id: string): string[] => STEPS.find((step) => step.id === id)!.options.map((option) => option.id);
const EVERY_SIZE = [[900, 700], [320, 568], [360, 740], [719, 900], [720, 900], [768, 1024], [1099, 800], [1100, 800], [1280, 800], [740, 320], [740, 479], [740, 480], [1280, 480]] as const;
// With larger default text the same header is taller, so the widths and heights at which it stays in view are counted in
// text sizes (em) as well as pixels, and the larger of the two governs (smaller text does not shrink the header in proportion). These windows sit on each side of those limits at 20 and 24 pixels (second M6 re-check, F-1).
const LARGER_TEXT_SIZES = [[720, 480], [899, 700], [900, 599], [900, 600], [1079, 800], [1080, 719], [1080, 720], [1374, 800], [1375, 800], [1649, 900], [1650, 900]] as const;
const stickyCases = optionIds('nav').flatMap((one) => optionIds('density').flatMap((two) => [12, 16, 20, 24].map((text) => [one, two, text] as const)));
for (const [nav, density, textPx] of stickyCases) {
  it(`Prescription: with a header that stays in view, a menu link brings its section below the header and onto the screen (menu ${nav}, spacing ${density}, default text ${textPx} px; Review 5, Review 6, F-1)`, async () => {
    const folder = join(process.env.HOME!, 'e2e-runs', `m6-export-sticky-${nav}-${density}-${textPx}`);
    mkdirSync(folder, { recursive: true });
    const offline = await browser.newContext({ offline: true });
    try {
      const rendered = await offline.newPage();
      // The browser's own default text size, as a visitor sets it in the browser's settings.
      await (await offline.newCDPSession(rendered)).send('Page.setFontSizes', { fontSizes: { standard: textPx } });
      const stamp = '2026-12-01T00:00:00.000Z';
      {
      const result = exportPrescription(pick(pick(exportFixtures().dark!, 'nav', nav, stamp), 'density', density, stamp), contextWithNotices);
      if (!result.ok) throw new Error(JSON.stringify(result.errors));
      for (const file of result.value.files) writeFileSync(join(folder, file.path), file.text);
      for (const [width, height] of textPx <= 16 ? EVERY_SIZE : LARGER_TEXT_SIZES) {
        await rendered.setViewportSize({ width, height });
        for (const [name, id] of [['Services', 'services'], ['Fees', 'fees'], ['About', 'about']] as const) {
          await rendered.goto(pathToFileURL(join(folder, 'mockup.html')).href);
          // The Direction's header stays in view on a wide screen; on a narrow one it scrolls away with the page.
          const position = await rendered.locator('.site-header').evaluate((el) => getComputedStyle(el).position);
          expect(await rendered.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))).toBe(textPx);
          if (nav !== 'side-rail' || width < 960) expect(position, `${nav} at ${width} by ${height}`).toBe(width < Math.max(720, 45 * textPx) || height < Math.max(480, 30 * textPx) ? 'static' : 'sticky');
          await rendered.locator('header nav').getByRole('link', { name, exact: true }).click();
          const { hidden, top } = await rendered.evaluate((target) => {
            const heading = document.querySelector(`#${target} h2, #${target} h3`)!.getBoundingClientRect();
            const header = document.querySelector('.site-header')!.getBoundingClientRect();
            // Hidden when the header lies over the heading: they share a column and the heading starts above the header's lower edge.
            const overlapsAcross = heading.left < header.right && heading.right > header.left;
            return { hidden: overlapsAcross && heading.top < header.bottom && heading.bottom > header.top, top: heading.top };
          }, id);
          const where = `${name} with ${nav} and ${density} at ${width} by ${height}`;
          expect(hidden, where).toBe(false);
          // The heading is on the screen: an offset that pushes it past the lower edge is as bad as a header over it.
          // Scrolling lands on a whole device pixel, so the top edge may sit a fraction of a pixel above 0.
          expect(top, where).toBeGreaterThan(-1);
          expect(top, where).toBeLessThan(height);
        }
      }
      }
    } finally { await offline.close(); }
  });
}
