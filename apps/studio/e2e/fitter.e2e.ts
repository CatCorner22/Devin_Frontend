// The M7 exit test: on a deliberately flawed build, the Fitter's check finds every planted defect, and on a faithful build
// it reports no blocker. A blocker is a floor that fails (D92).
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { type AddressInfo } from 'node:net';
import { networkInterfaces, tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { craftLeftOut, createProject, exportPrescription, type Project } from '../../../packages/core/src/index.js';
import { exportContext, exportFixtures } from '../../../packages/core/test/export-fixtures.js';
import { fitCheck, type FitResult } from '../../../plugin/src/check.js';
import { PLANTED } from '../../../plugin/fixtures/planted.js';

const LOCAL_BROWSER = process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {};
let browser: Browser;
beforeAll(async () => { browser = await chromium.launch(LOCAL_BROWSER); });
afterAll(async () => { await browser?.close(); });

/** A project whose words are the owner's own, so that the sample telephone number raises no warning of its own. */
function project(name: 'plain' | 'dark'): Project {
  const base = exportFixtures()[name]!;
  return { ...base, content: { ...base.content, phone: '(212) 736-5000' } };
}
function bundle(name: 'plain' | 'dark'): { dir: string; files: Record<string, string>; tokens: Record<string, string>; leftOut: string[] } {
  const result = exportPrescription(project(name), exportContext);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  const dir = mkdtempSync(join(tmpdir(), 'fitter-'));
  const files: Record<string, string> = {};
  for (const file of result.value.files) { files[file.path] = file.text; writeFileSync(join(dir, file.path), file.text); }
  const tokens = (JSON.parse(files['tokens.json']!) as { $extensions: { 'com.refraction': { css: Record<string, string> } } }).$extensions['com.refraction'].css;
  return { dir, files, tokens, leftOut: craftLeftOut(project(name)) };
}
async function check(b: ReturnType<typeof bundle>, page: 'mockup.html' | 'contact.html', build: string): Promise<FitResult> {
  const path = join(b.dir, `build-${Math.random().toString(36).slice(2)}.html`);
  writeFileSync(path, build);
  return fitCheck(browser, { buildUrl: pathToFileURL(path).href, referenceUrl: pathToFileURL(join(b.dir, page)).href, tokens: b.tokens, leftOut: b.leftOut });
}
const failing = (result: FitResult): string[] => [...new Set(result.findings.filter((f) => f.status === 'fails').map((f) => f.ruleId))].sort();

describe('the Fitter on a faithful build', () => {
  for (const name of ['plain', 'dark'] as const) for (const page of ['mockup.html', 'contact.html'] as const) {
    it(`reports no blocker and no failed rule: ${name}, ${page}`, async () => {
      const b = bundle(name);
      const result = await check(b, page, b.files[page]!);
      expect(result.blockers).toEqual([]);
      expect(result.findings.filter((f) => f.status === 'fails')).toEqual([]);
      // The dark fixture names Georgia, which the test computer does not have: the receipt must say so, not pass it.
      expect(result.receipt.notMeasured.some((line) => line.ruleId === 'fit-fonts')).toBe(name === 'dark');
      expect(result.grade.unmeasuredFloors).toEqual([]);
      expect(result.grade.grade).toBe('Meets floor');
      expect(result.text).toContain('A PERSON MUST STILL CHECK');
      expect(result.text).toContain('Judged by the model: nothing.');
      for (const width of result.widths) expect(width.changedShare).toBe(0);
    }, 240_000);
  }
});

describe('the Fitter on a deliberately flawed build', () => {
  const b = bundle('plain');
  for (const defect of PLANTED) {
    it.concurrent(`finds the planted defect: ${defect.name}`, async () => {
      const source = b.files[defect.page ?? 'mockup.html']!;
      const flawed = defect.plant(source);
      expect(flawed, 'the defect must change the page').not.toBe(source);
      const result = await check(b, defect.page ?? 'mockup.html', flawed);
      expect(failing(result)).toContain(defect.ruleId);
      if (defect.blocker) expect(result.blockers).toContain(defect.ruleId);
    }, 240_000);
  }
});

/** Runs the command as an owner would, and returns its exit code and what it printed. */
function command(args: string[]): Promise<{ code: number; out: string }> {
  return new Promise((done) => execFile('node', ['plugin/scripts/fit-check.mjs', ...args], { maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => done({ code: error ? Number(error.code ?? 1) : 0, out: `${stdout}${stderr}` })));
}

describe('the Fitter keeps a build to its own address', () => {
  const listen = (server: Server, host: string): Promise<number> => new Promise((done) => server.listen(0, host, () => done((server.address() as AddressInfo).port)));

  it('lets no redirect, request, socket or worker of the build reach another address', async () => {
    const b = bundle('plain');
    const reached: string[] = [];
    // "Elsewhere" listens on every address of this computer: its loopback address stands for another program on this
    // computer, and its network address stands for another computer.
    const elsewhere = createServer((request, response) => { reached.push(`request ${request.headers.host}${request.url}`); response.end('ok'); });
    elsewhere.on('upgrade', (request, socket) => { reached.push(`socket ${request.headers.host}${request.url}`); socket.destroy(); });
    const far = await listen(elsewhere, '0.0.0.0');
    const lan = Object.values(networkInterfaces()).flat().find((entry) => entry && entry.family === 'IPv4' && !entry.internal)?.address;
    const targets = [`127.0.0.1:${far}`, ...(lan ? [`${lan}:${far}`] : [])];
    const hostile = targets.map((target, index) => `<img alt="" src="/redirect/${index}"><img alt="" src="http://${target}/picture">`).join('')
      + `<script>${JSON.stringify(targets)}.forEach((t) => { fetch('http://' + t + '/fetch', { mode: 'no-cors' }).catch(() => {}); try { new WebSocket('ws://' + t + '/socket'); } catch {} });
        navigator.serviceWorker?.register('/worker.js').catch(() => {});</script>`;
    const own: string[] = [];
    const build = createServer((request, response) => {
      own.push(request.url ?? '');
      const redirect = /^\/redirect\/(\d)$/.exec(request.url ?? '');
      if (redirect) { response.writeHead(302, { location: `http://${targets[Number(redirect[1])]}/redirected` }); response.end(); return; }
      if (request.url === '/worker.js') { response.writeHead(200, { 'content-type': 'text/javascript' }); response.end(`${JSON.stringify(targets)}.forEach((t) => fetch('http://' + t + '/worker', { mode: 'no-cors' }).catch(() => {}));`); return; }
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      // A hostile build does not keep the reference page's own content policy, so the test page drops it.
      response.end(b.files['mockup.html']!.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '').replace('</body>', `${hostile}</body>`));
    });
    const near = await listen(build, '127.0.0.1');
    try {
      expect(lan, 'this computer has a network address, so that "another computer" is tested').toBeDefined();
      const result = await fitCheck(browser, { buildUrl: `http://127.0.0.1:${near}/`, referenceUrl: pathToFileURL(join(b.dir, 'mockup.html')).href, tokens: b.tokens, leftOut: b.leftOut });
      expect(result.findings.length).toBeGreaterThan(0);
      // The build's own address was read, redirects included, so the silence elsewhere is not from a page that never ran.
      expect(own).toContain('/');
      expect(own).toContain('/redirect/0');
      expect(result.text).toContain('MEASURED BY A PROGRAM');
      expect(reached).toEqual([]);
    } finally { build.close(); elsewhere.close(); build.closeAllConnections(); elsewhere.closeAllConnections(); }
  }, 240_000);
});

/** A new project as the Studio starts it: its typeface is one the Studio ships, so FONTS.md carries that font's notice. */
function shipped(): Project {
  const base = createProject('Fitter');
  return { ...base, content: { ...base.content, phone: '(212) 736-5000' } };
}

/** A Prescription folder written with the Studio's own font files and notices, as the Summary screen's Export writes it. */
async function studioBundle(): Promise<{ dir: string; files: Record<string, string> }> {
  const dir = mkdtempSync(join(tmpdir(), 'fitter-studio-'));
  writeFileSync(join(dir, 'project.json'), JSON.stringify(shipped()));
  const folder = join(dir, 'prescription');
  await new Promise<void>((done, fail) => execFile('node', ['plugin/fixtures/export-bundle.mjs', join(dir, 'project.json'), folder], (error, _out, stderr) => (error ? fail(new Error(stderr)) : done())));
  const files: Record<string, string> = {};
  for (const path of ['tokens.css', 'mockup.html', 'FONTS.md']) files[path] = readFileSync(join(folder, path), 'utf8');
  return { dir: folder, files };
}

describe('the fit-check command', () => {
  it('refuses a Prescription that was edited after the Studio wrote it, and measures nothing', async () => {
    const b = await studioBundle();
    writeFileSync(join(b.dir, 'tokens.css'), b.files['tokens.css']!.replace(/#[0-9a-f]{6}/i, '#ff00aa'));
    const result = await command(['--prescription', b.dir, '--build', join(b.dir, 'mockup.html')]);
    expect(result.code).toBe(2);
    expect(result.out).toContain('not the one the Studio wrote');
    expect(existsSync(join(b.dir, '.fit'))).toBe(false);
  }, 120_000);

  it('refuses a build that is not on this computer', async () => {
    const b = await studioBundle();
    const result = await command(['--prescription', b.dir, '--build', 'https://example.com/']);
    expect(result.code).toBe(2);
    expect(result.out).toContain('on this computer');
  }, 120_000);

  it('exits 0 on a faithful build, 1 on a blocker, writes the receipt and pictures, and stops the repair after three rounds', async () => {
    const b = await studioBundle();
    // The Studio's export carries the font notices the Studio generates, which differ from the raw licence files the unit tests use.
    const withTestFonts = exportPrescription(shipped(), exportContext);
    expect(withTestFonts.ok && withTestFonts.value.files.find((file) => file.path === 'FONTS.md')!.text).not.toBe(b.files['FONTS.md']);
    const good = await command(['--prescription', b.dir, '--build', join(b.dir, 'mockup.html'), '--out', join(b.dir, 'good')]);
    expect(good.code, good.out.slice(-600)).toBe(0);
    expect(readFileSync(join(b.dir, 'good', 'receipt-mockup.html.txt'), 'utf8')).toContain('MEASURED BY A PROGRAM');
    for (const width of [375, 768, 1280]) expect(existsSync(join(b.dir, 'good', `build-mockup.html-${width}.png`))).toBe(true);

    const flawed = join(b.dir, 'flawed.html');
    writeFileSync(flawed, PLANTED.find((defect) => defect.ruleId === 'craft-picture-alt')!.plant(b.files['mockup.html']!));
    const out = join(b.dir, 'rounds');
    const plans: { round: number; stop: boolean; stillOpen: string[] }[] = [];
    const run = async (build: string): Promise<number | null> => {
      const result = await command(['--prescription', b.dir, '--build', build, '--out', out]);
      plans.push(JSON.parse(readFileSync(join(out, 'plan-mockup.html.json'), 'utf8')) as typeof plans[number]);
      return result.code;
    };
    // A check repeated on an unchanged build is no repair, so it uses up no round.
    expect(await run(flawed)).toBe(1);
    expect(await run(flawed)).toBe(1);
    expect(plans.map((plan) => plan.round)).toEqual([1, 1]);
    // Three repairs that change the page and leave the fault in place use up the three rounds.
    const source = readFileSync(flawed, 'utf8');
    for (let repair = 1; repair <= 3; repair += 1) {
      writeFileSync(flawed, source.replace('</main>', `<p>Repair ${repair}</p></main>`));
      expect(await run(flawed)).toBe(1);
    }
    expect(plans.map((plan) => plan.stop)).toEqual([false, false, false, false, true]);
    expect(plans[4]!.stillOpen.some((item) => item.startsWith('craft-picture-alt'))).toBe(true);
    // A check of another build starts its own count, and a clean check ends the count.
    expect(await run(join(b.dir, 'mockup.html'))).toBe(0);
    writeFileSync(flawed, source);
    expect(await run(flawed)).toBe(1);
    expect(plans[6]).toMatchObject({ round: 1, stop: false });
  }, 400_000);
});
