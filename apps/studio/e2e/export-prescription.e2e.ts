import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { EXPORT_PATHS, exportPrescription, validateBundle, type ExportFile, type Project } from '@refraction/core';
import { expect, it } from 'vitest';
import { exportContext } from '../../../packages/core/test/export-fixtures.js';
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
    expect(validateBundle({ formatVersion: 1, files })).toEqual([]);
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
