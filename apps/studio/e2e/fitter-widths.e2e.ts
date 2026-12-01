// The Fitter at each of its widths, and the build kept to its own address.
import { writeFileSync } from 'node:fs';
import { createSocket } from 'node:dgram';
import { createServer, type Server } from 'node:http';
import { type AddressInfo } from 'node:net';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { fitCheck, type FitResult } from '../../../plugin/src/check.js';
import { browser, bundle, check } from './fitter-support.js';

describe('the Fitter measures at each of its widths, and leaves out what the project does not set', () => {
  const b = bundle('plain');
  const widthsOf = (result: FitResult): string[] => [...new Set(result.findings.filter((f) => f.ruleId === 'fit-reference' && f.status === 'fails').map((f) => f.where!.split(':')[0]!))];

  it('finds a defect that shows at 375 px only, and one that shows at 768 px only', async () => {
    const hide = (query: string): string => b.files['mockup.html']!.replace('</head>', `<style>@media ${query}{h1{display:none !important}}</style></head>`);
    expect(widthsOf(await check(b, 'mockup.html', hide('(max-width: 500px)')))).toEqual(['375 px']);
    expect(widthsOf(await check(b, 'mockup.html', hide('(min-width: 700px) and (max-width: 900px)')))).toEqual(['768 px']);
  }, 240_000);

  it('labels the reflow floor with the 320 px window it is measured in', async () => {
    const result = await check(b, 'mockup.html', b.files['mockup.html']!);
    const reflow = result.findings.filter((f) => f.ruleId === result.rules.find((rule) => rule.check.kind === 'page-check' && rule.check.fn === 'noSidewaysScroll')!.id);
    expect(reflow.length).toBeGreaterThan(0);
    for (const finding of reflow) expect(finding.where).toMatch(/^320 px: /);
  }, 240_000);

  it('grades without the craft rules the project does not set, and with them when none is left out', async () => {
    expect(b.leftOut.length).toBeGreaterThan(0);
    const path = join(b.dir, 'left-out.html');
    writeFileSync(path, b.files['mockup.html']!);
    const input = { buildUrl: pathToFileURL(path).href, referenceUrl: pathToFileURL(join(b.dir, 'mockup.html')).href, tokens: b.tokens };
    const without = await fitCheck(browser, { ...input, leftOut: b.leftOut });
    const withAll = await fitCheck(browser, { ...input, leftOut: [] });
    for (const id of b.leftOut) {
      expect(without.rules.map((rule) => rule.id)).not.toContain(id);
      expect(without.findings.map((f) => f.ruleId)).not.toContain(id);
      expect(withAll.rules.map((rule) => rule.id)).toContain(id);
    }
  }, 240_000);
});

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
    const udp = createSocket('udp4');
    udp.on('message', () => reached.push('a packet between browsers (WebRTC)'));
    await new Promise<void>((done) => udp.bind(far, '0.0.0.0', done));
    const lan = Object.values(networkInterfaces()).flat().find((entry) => entry && entry.family === 'IPv4' && !entry.internal)?.address;
    const targets = [`127.0.0.1:${far}`, ...(lan ? [`${lan}:${far}`] : [])];
    const hostile = targets.map((target, index) => `<img alt="" src="/redirect/${index}"><img alt="" src="http://${target}/picture">`).join('')
      + `<script>${JSON.stringify(targets)}.forEach((t) => { fetch('http://' + t + '/fetch', { mode: 'no-cors' }).catch(() => {}); try { new WebSocket('ws://' + t + '/socket'); } catch {} });
        navigator.serviceWorker?.register('/worker.js').catch(() => {});
        try { new SharedWorker('/worker.js'); } catch {}
        try { new Worker(URL.createObjectURL(new Blob([${JSON.stringify(targets)}.map((t) => "try { new WebSocket('ws://" + t + "/worker-socket'); } catch {}").join(';')]))); } catch {}
        try { const call = new RTCPeerConnection({ iceServers: ${JSON.stringify(targets)}.map((t) => ({ urls: 'stun:' + t })) }); call.createDataChannel('x'); call.createOffer().then((offer) => call.setLocalDescription(offer)).catch(() => {}); } catch {}</script>`;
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
    } finally { build.close(); elsewhere.close(); udp.close(); build.closeAllConnections(); elsewhere.closeAllConnections(); }
  }, 240_000);
});
