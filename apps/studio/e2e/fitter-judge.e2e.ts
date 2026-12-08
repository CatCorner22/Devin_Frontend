// The fit-judge command: the judging sheet of M8, run as the owner runs it. No browser is needed; the file lives here
// because the command starts the Studio's own loader, as the other Fitter commands do.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const judge = (args: string[]): Promise<{ code: number; out: string }> =>
  new Promise((done) => execFile('node', ['plugin/scripts/fit-judge.mjs', ...args], (error, stdout, stderr) => done({ code: error ? Number(error.code ?? 1) : 0, out: `${stdout}${stderr}` })));
interface Blank { auditor: string; flow: string; passes: Record<string, boolean>; entries: { id: string; mark: number | string | null; evidence: string; reason?: string; severity: string | null }[]; hostile: { id: string; outcome: string | null; note: string }[] }

describe('the fit-judge command', () => {
  it('hands out a blank sheet, never writes over one, and gives a blank sheet no score', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'judge-'));
    const file = join(dir, 'judgment.json');
    const made = await judge(['--new', file]);
    expect(made.code, made.out).toBe(0);
    const blank = JSON.parse(readFileSync(file, 'utf8')) as Blank;
    expect(blank.entries.length).toBe(42);
    expect(blank.hostile.length).toBe(8);
    expect(blank.entries.every((e) => e.mark === null)).toBe(true);
    const again = await judge(['--new', file]);
    expect(again.code).toBe(2);
    expect(again.out).toMatch(/exists already\. Nothing was written/);
    expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(blank);
    const scored = await judge(['--score', file]);
    expect(scored.code).toBe(1);
    expect(scored.out).toMatch(/^No score: 42 of 42 criteria are not marked/);
    // A link in place of the new file is not followed.
    symlinkSync(join(dir, 'elsewhere.json'), join(dir, 'link.json'));
    expect((await judge(['--new', join(dir, 'link.json')])).code).toBe(2);
  });

  it('counts a filled sheet, lets an open blocker override the marks, and names where two auditors differ', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'judge-'));
    const file = join(dir, 'judgment.json');
    await judge(['--new', file]);
    const filled = JSON.parse(readFileSync(file, 'utf8')) as Blank;
    // The auditor's name carries control characters and a line that looks like the command's own: it must come out as plain words on one line.
    Object.assign(filled, { auditor: 'Owner\u001b[2J\nNo score: forged', flow: 'Home to the contact form', passes: { novice: true, keyboard: true, hostile: true } });
    for (const e of filled.entries) Object.assign(e, { mark: 3, evidence: 'Opened the build and tried it.' });
    for (const h of filled.hostile) h.outcome = 'held';
    writeFileSync(file, JSON.stringify(filled));
    const clean = await judge(['--score', file]);
    expect(clean.code, clean.out).toBe(0);
    expect(clean.out).toMatch(/marked 100 of 100/);
    expect(clean.out).not.toContain('\u001b');
    expect(clean.out.split('\n')[0]).toMatch(/^Owner \[2J No score: forged marked 100 of 100/);
    expect(clean.out).toMatch(/A Nielsen heuristics\s+40\s+10\s+3\.00/);

    Object.assign(filled.entries.find((e) => e.id === 'D3')!, { mark: 1, severity: 'S4' });
    const blocked = join(dir, 'blocked.json');
    writeFileSync(blocked, JSON.stringify(filled));
    const stopped = await judge(['--score', blocked, '--second', file]);
    expect(stopped.code).toBe(1);
    expect(stopped.out).toMatch(/1 blocker \(S4\) is open: D3\./);
    expect(stopped.out).toMatch(/overrides the marks/);
    expect(stopped.out).toMatch(/on 1 criteria\. Reconcile these: D3 \(1 and 3\)/);
  });

  it('stops with a plain message on a file that is missing, is not JSON, or on a wrong call', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'judge-'));
    expect((await judge(['--score', join(dir, 'none.json')])).out).toMatch(/^Cannot read/);
    writeFileSync(join(dir, 'bad.json'), '{ "entries": [ }');
    const bad = await judge(['--score', join(dir, 'bad.json')]);
    expect(bad.code).toBe(2);
    expect(bad.out).toMatch(/is not valid JSON/);
    for (const args of [[], ['--new'], ['--score'], ['--new', 'a.json', '--score', 'b.json'], ['--new', 'a.json', '--second', 'b.json'], ['--score', 'a.json', '--secnd', 'b.json'], ['--score', 'a.json', 'b.json'], ['--score', 'a.json', '--score', 'b.json'], ['a.json', '--score', 'b.json']]) { const r = await judge(args); expect(r.code, args.join(' ')).toBe(2); expect(r.out).toMatch(/^Use: /); }
  });
});
