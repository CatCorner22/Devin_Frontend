// What the Fitter's browser test files share. The files are separate so that each finishes inside the CI time limit.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll } from 'vitest';
import { craftLeftOut, createProject, exportPrescription, type Project } from '../../../packages/core/src/index.js';
import { exportContext, exportFixtures } from '../../../packages/core/test/export-fixtures.js';
import { FIT_BROWSER_ARGS, fitCheck, type FitResult } from '../../../plugin/src/check.js';

const LOCAL_BROWSER = process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {};
export let browser: Browser;
beforeAll(async () => { browser = await chromium.launch({ ...LOCAL_BROWSER, args: [...FIT_BROWSER_ARGS] }); });
afterAll(async () => { await browser?.close(); });

/** A project whose words are the owner's own, so that the sample telephone number raises no warning of its own. */
export function project(name: 'plain' | 'dark'): Project {
  const base = exportFixtures()[name]!;
  return { ...base, content: { ...base.content, phone: '(212) 736-5000' } };
}
export function bundle(name: 'plain' | 'dark'): { dir: string; files: Record<string, string>; tokens: Record<string, string>; leftOut: string[] } {
  const result = exportPrescription(project(name), exportContext);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  const dir = mkdtempSync(join(tmpdir(), 'fitter-'));
  const files: Record<string, string> = {};
  for (const file of result.value.files) { files[file.path] = file.text; writeFileSync(join(dir, file.path), file.text); }
  const tokens = (JSON.parse(files['tokens.json']!) as { $extensions: { 'com.refraction': { css: Record<string, string> } } }).$extensions['com.refraction'].css;
  return { dir, files, tokens, leftOut: craftLeftOut(project(name)) };
}
export async function check(b: ReturnType<typeof bundle>, page: 'mockup.html' | 'contact.html', build: string): Promise<FitResult> {
  const path = join(b.dir, `build-${Math.random().toString(36).slice(2)}.html`);
  writeFileSync(path, build);
  return fitCheck(browser, { buildUrl: pathToFileURL(path).href, referenceUrl: pathToFileURL(join(b.dir, page)).href, tokens: b.tokens, leftOut: b.leftOut });
}
export const failing = (result: FitResult): string[] => [...new Set(result.findings.filter((f) => f.status === 'fails').map((f) => f.ruleId))].sort();

/** Runs the command as an owner would, and returns its exit code and what it printed. */
export function command(args: string[]): Promise<{ code: number; out: string }> {
  return new Promise((done) => execFile('node', ['plugin/scripts/fit-check.mjs', ...args], { maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => done({ code: error ? Number(error.code ?? 1) : 0, out: `${stdout}${stderr}` })));
}

/** A new project as the Studio starts it: its typeface is one the Studio ships, so FONTS.md carries that font's notice. */
export function shipped(): Project {
  const base = createProject('Fitter');
  return { ...base, content: { ...base.content, phone: '(212) 736-5000' } };
}

/** A Prescription folder written with the Studio's own font files and notices, as the Summary screen's Export writes it. */
export async function studioBundle(): Promise<{ dir: string; files: Record<string, string> }> {
  const dir = mkdtempSync(join(tmpdir(), 'fitter-studio-'));
  writeFileSync(join(dir, 'project.json'), JSON.stringify(shipped()));
  const folder = join(dir, 'prescription');
  await new Promise<void>((done, fail) => execFile('node', ['plugin/fixtures/export-bundle.mjs', join(dir, 'project.json'), folder], (error, _out, stderr) => (error ? fail(new Error(stderr)) : done())));
  const files: Record<string, string> = {};
  for (const path of ['tokens.css', 'mockup.html', 'FONTS.md']) files[path] = readFileSync(join(folder, path), 'utf8');
  return { dir: folder, files };
}
