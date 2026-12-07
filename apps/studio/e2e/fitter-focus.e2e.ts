// The Fitter on where the keyboard focus lands: defects that the first-time user of the M7 gate planted, and the re-checks' cases.
// A file of its own, so that no browser file comes near the 25-minute limit of a CI job.
import { describe, expect, it } from 'vitest';
import { type FitResult } from '../../../plugin/src/check.js';
import { bundle, check } from './fitter-support.js';

describe('the Fitter on where the keyboard focus lands', () => {
  const b = bundle('plain');
  const page = (): string => b.files['mockup.html']!;
  const found = (result: FitResult, ruleId: string): string => result.findings.filter((f) => f.ruleId === ruleId && f.status === 'fails').map((f) => `${f.where} ${f.measured}`).join(' | ');

  it('a link that takes the keyboard focus off the page is a blocker', async () => {
    const result = await check(b, 'mockup.html', page().replace('</main>', '<a href="#fees" style="position:absolute;left:-9999px;top:-9999px">Hidden one</a><a href="#fees" style="position:absolute;left:-9999px;top:-9999px">Hidden two</a></main>'));
    expect(result.blockers).toContain('fit-focus-on-screen');
    expect(found(result, 'fit-focus-on-screen')).toContain('a Hidden one');
  }, 240_000);

  it('a link in a part that scrolls sideways, and a link drawn only by a floated picture, are no blockers: the focus brings them into view', async () => {
    const table = '<section aria-label="Plans"><div style="overflow-x:auto;max-width:100%" tabindex="0" role="region" aria-label="Fee table"><table style="min-width:1700px;border-collapse:collapse"><tbody><tr><th scope="row">Checkup</th><td>$118</td><td style="padding-left:1500px"><a href="#contact">Book a checkup</a></td></tr></tbody></table></div></section>';
    const cards = `<ul style="display:flex;gap:16px;overflow-x:auto;list-style:none;padding:0">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<li style="flex:0 0 300px"><a href="#fees">Card ${n}</a></li>`).join('')}</ul>`;
    const logo = '<a href="#main"><img style="float:left" alt="Logo" width="44" height="44" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></a>';
    const result = await check(b, 'mockup.html', page().replace('</main>', `${table}${cards}${logo}</main>`));
    expect(found(result, 'fit-focus-on-screen')).toBe('');
  }, 240_000);

  it('a link that no scrolling brings into the window stays a blocker when a part around it scrolls sideways', async () => {
    const result = await check(b, 'mockup.html', page().replace('</main>', '<div style="overflow-x:auto"><div style="width:1700px;position:relative;height:40px"><a href="#fees" style="position:absolute;left:-9999px">Lost one</a></div></div></main>'));
    expect(result.blockers).toContain('fit-focus-on-screen');
    expect(found(result, 'fit-focus-on-screen')).toContain('a Lost one');
  }, 240_000);

  it('a link fixed to the window below its lower edge is a blocker, though the page is long enough to hold it', async () => {
    const result = await check(b, 'mockup.html', page().replace('</main>', '<a href="#fees" style="position:fixed;left:20px;top:3000px">Fixed below</a></main>'));
    expect(result.blockers).toContain('fit-focus-on-screen');
    expect(found(result, 'fit-focus-on-screen')).toContain('a Fixed below fixed at');
  }, 240_000);

  it('the same link inside a transformed part, which carries it along as the page scrolls, is no blocker', async () => {
    const result = await check(b, 'mockup.html', page().replace('</main>', '<div style="transform:translateX(0)"><a href="#fees" style="position:fixed;left:20px;top:900px">Held below</a></div></main>'));
    expect(found(result, 'fit-focus-on-screen')).toBe('');
  }, 240_000);

  it('a link held by a transformed part is no blocker on a page with less than 100 px left to scroll', async () => {
    const short = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Short</title><style>body{margin:0}h1{margin:0;height:20px;font-size:16px;line-height:20px}</style></head>'
      + '<body><main><h1>Short</h1><div style="transform:translateX(0);height:840px"><a href="#x" style="position:fixed;left:20px;top:815px">Held just below</a></div></main></body></html>';
    const result = await check(b, 'mockup.html', short);
    expect(found(result, 'fit-focus-on-screen')).toBe('');
  }, 240_000);

  it('a link held by a transformed header that scrolls a little and then sticks, and never comes into the window, is a blocker', async () => {
    const stuck = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Short</title><style>body{margin:0}h1{margin:0;height:50px;font-size:16px;line-height:50px}</style></head>'
      + '<body><h1>Short</h1><header style="position:sticky;top:0;height:40px;transform:translateX(0)"><a href="#x" style="position:fixed;left:20px;top:815px">Stuck below</a></header><main style="height:770px">Text</main></body></html>';
    const result = await check(b, 'mockup.html', stuck);
    expect(found(result, 'fit-focus-on-screen')).toContain('a Stuck below fixed at');
  }, 240_000);

  it('a link low in a transformed panel that scrolls inside itself is no blocker: the focus scrolls the panel', async () => {
    const panel = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Panel</title><style>body{margin:0}h1{margin:0;font-size:16px;line-height:20px}</style></head>'
      + '<body><main><h1>Panel</h1><div style="transform:translateX(0);height:300px;overflow:auto"><div style="height:1200px"></div><a href="#x" style="position:fixed;left:20px;top:1000px">Low in the panel</a></div></main></body></html>';
    const result = await check(b, 'mockup.html', panel);
    expect(found(result, 'fit-focus-on-screen')).toBe('');
  }, 240_000);

  it('the same link inside a part that only answers size queries stays fixed to the window, and is a blocker', async () => {
    const result = await check(b, 'mockup.html', page().replace('</main>', '<div style="container-type:inline-size"><a href="#fees" style="position:fixed;left:20px;top:3000px">Queried below</a></div></main>'));
    expect(found(result, 'fit-focus-on-screen')).toContain('a Queried below fixed at');
  }, 240_000);
});
