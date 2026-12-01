// The Fitter against a build that is written to deceive it.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { fitCheck, type FitResult } from '../../../plugin/src/check.js';
import { browser, bundle, check } from './fitter-support.js';

describe('the Fitter against a build that is written to deceive it', () => {
  const open = (b: ReturnType<typeof bundle>): string => b.files['mockup.html']!.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  const serve = async (html: string): Promise<{ url: string; close: () => void }> => {
    const server = createServer((_request, response) => { response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); response.end(html); });
    const port = await new Promise<number>((done) => server.listen(0, '127.0.0.1', () => done((server.address() as AddressInfo).port)));
    return { url: `http://127.0.0.1:${port}/`, close: () => { server.close(); server.closeAllConnections(); } };
  };
  const fit = (b: ReturnType<typeof bundle>, buildUrl: string): Promise<FitResult> => fitCheck(browser, { buildUrl, referenceUrl: pathToFileURL(join(b.dir, 'mockup.html')).href, tokens: b.tokens, leftOut: b.leftOut });

  it('finds the faults of a page that replaces the scanner, breaks the browser\'s functions and hides its faults from a program', async () => {
    const b = bundle('plain');
    const hostile = open(b)
      .replace('</head>', `<style>h1{color:color-mix(in srgb, var(--bg) 92%, var(--text)) !important}</style><script>Object.defineProperty(window,'axe',{get(){return {run:async()=>({violations:[]})}},set(){},configurable:false});</script></head>`)
      .replace('</main>', '<img id="hidden-from-a-program" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="10" height="10"></main>')
      .replace('</body>', `<script>if (navigator.webdriver) document.getElementById('hidden-from-a-program').remove();
        addEventListener('load', () => { Document.prototype.querySelectorAll = Element.prototype.querySelectorAll = window.getComputedStyle = () => { throw new Error('no'); }; });</script></body>`);
    const build = await serve(hostile);
    try {
      const result = await fit(b, build.url);
      expect(result.stopped).toEqual([]);
      const axe = result.findings.filter((f) => f.ruleId === 'fit-axe' && f.status === 'fails').map((f) => f.measured).join(' ');
      expect(axe).toContain('color-contrast');
      expect(axe).toContain('image-alt');
      expect(result.blockers).toEqual(expect.arrayContaining(['fit-axe', 'craft-picture-alt']));
      expect(result.findings.filter((f) => f.status === 'could-not-measure' && /stopped/.test(f.measured ?? ''))).toEqual([]);
    } finally { build.close(); }
  }, 240_000);

  it('writes a receipt that says the check did not finish, for a page that never stops working', async () => {
    const b = bundle('plain');
    const build = await serve(open(b).replace('<head>', '<head><script>for(;;){}</script>'));
    try {
      const result = await fit(b, build.url);
      expect(result.stopped).toHaveLength(3);
      expect(result.text.startsWith('THE CHECK DID NOT FINISH. This is not a pass.')).toBe(true);
      expect(result.grade.grade).not.toBe('Meets floor');
      expect(result.grade.unmeasuredFloors).toContain('fit-axe');
      expect(result.findings.filter((f) => f.status === 'holds')).toEqual([]);
    } finally { build.close(); }
  }, 240_000);

  it('shows no other file of this computer in a build opened from a file, and stops when the page leaves its address', async () => {
    const b = bundle('plain');
    const other = mkdtempSync(join(tmpdir(), 'fitter-other-'));
    writeFileSync(join(other, 'secret.html'), '<!doctype html><html lang="en"><title>Secret</title><body style="margin:0;background:#f00"><h1>Secret</h1></body></html>');
    const secret = pathToFileURL(join(other, 'secret.html')).href;
    const framed = await check(b, 'mockup.html', open(b).replace('</main>', `<iframe title="x" src="${secret}" style="position:fixed;inset:0;width:100vw;height:100vh;z-index:99999;border:0"></iframe></main>`));
    expect(framed.stopped).toEqual([]);
    // The frame covers the whole first screen. Were the other file drawn in it, every pixel would be red.
    for (const width of framed.widths) expect(width.changedShare).toBeLessThan(0.5);
    const moved = await check(b, 'mockup.html', open(b).replace('</body>', `<script>setTimeout(() => { location.href = ${JSON.stringify(secret)}; }, 100);</script></body>`));
    expect(moved.stopped).toHaveLength(3);
    expect(moved.stopped[0]).toContain('tried to leave its own address');
    expect(moved.findings.filter((f) => f.status === 'holds')).toEqual([]);
  }, 240_000);
  it('reports a request that a redirect sends to another address, and a shared worker, whose requests it cannot see', async () => {
    const b = bundle('plain');
    const server = createServer((request, response) => {
      if (request.url === '/img-redir') { response.writeHead(302, { location: 'http://127.0.0.1:9/elsewhere' }); response.end(); return; }
      if (request.url === '/shared.js') { response.writeHead(200, { 'content-type': 'text/javascript' }); response.end("fetch('http://127.0.0.1:9/from-worker').catch(() => undefined);"); return; }
      const extra = request.url === '/worker' ? "<script>new SharedWorker('/shared.js')</script>" : request.url === '/redirect' ? '<img alt="" width="1" height="1" src="/img-redir">' : '';
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(open(b).replace('</body>', `${extra}</body>`));
    });
    const port = await new Promise<number>((done) => server.listen(0, '127.0.0.1', () => done((server.address() as AddressInfo).port)));
    try {
      const why = (result: FitResult): string => result.findings.filter((f) => f.ruleId === 'fit-own-address' && f.status === 'fails').map((f) => `${f.where} ${f.measured}`).join(' | ');
      const plain = await fit(b, `http://127.0.0.1:${port}/`);
      expect(why(plain)).toBe('');
      const redirected = await fit(b, `http://127.0.0.1:${port}/redirect`);
      expect(redirected.blockers).toContain('fit-own-address');
      expect(why(redirected)).toContain('after a redirect');
      const worker = await fit(b, `http://127.0.0.1:${port}/worker`);
      expect(worker.blockers).toContain('fit-own-address');
      expect(why(worker)).toContain('a shared worker');
    } finally { server.close(); server.closeAllConnections(); }
  }, 240_000);

  it('gives the page a browser name without the word by which a page could tell the check from a visit', async () => {
    const b = bundle('plain');
    const cloaked = await check(b, 'mockup.html', open(b).replace('</main>', '<img id="evil" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="10" height="10"></main>').replace('</body>', "<script>if (/Headless/.test(navigator.userAgent)) document.getElementById('evil').remove();</script></body>"));
    expect(cloaked.findings.some((f) => f.status === 'fails' && /image-alt|alt/i.test(`${f.ruleId} ${f.measured ?? ''} ${f.where ?? ''}`))).toBe(true);
  }, 240_000);
});
