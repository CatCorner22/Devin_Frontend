// The Fitter on the defects that the first-time user of the M7 gate planted.
import { describe, expect, it } from 'vitest';
import { type FitResult } from '../../../plugin/src/check.js';
import { bundle, check } from './fitter-support.js';

describe('the Fitter on defects that the first-time user planted', () => {
  const b = bundle('plain');
  const page = (): string => b.files['mockup.html']!;
  const open = (): string => page().replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  const found = (result: FitResult, ruleId: string): string => result.findings.filter((f) => f.ruleId === ruleId && f.status === 'fails').map((f) => `${f.where} ${f.measured}`).join(' | ');

  it('a link that takes the keyboard focus off the page is a blocker', async () => {
    const result = await check(b, 'mockup.html', page().replace('</main>', '<a href="#fees" style="position:absolute;left:-9999px;top:-9999px">Hidden one</a><a href="#fees" style="position:absolute;left:-9999px;top:-9999px">Hidden two</a></main>'));
    expect(result.blockers).toContain('fit-focus-on-screen');
    expect(found(result, 'fit-focus-on-screen')).toContain('a Hidden one');
  }, 240_000);

  it('a page that forbids zoom, and a page with no viewport line, are blockers', async () => {
    const line = /<meta name="viewport"[^>]*>/;
    expect(page()).toMatch(line);
    const locked = await check(b, 'mockup.html', page().replace(line, '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">'));
    expect(locked.blockers).toContain('fit-viewport');
    expect(found(locked, 'fit-viewport')).toContain('forbids or limits zoom');
    const none = await check(b, 'mockup.html', page().replace(line, ''));
    expect(none.blockers).toContain('fit-viewport');
    expect(found(none, 'fit-viewport')).toContain('no viewport line');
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

  it('every way of writing a viewport line that the browser reads as "no zoom" is a blocker, and the ways it reads as zoom are not', async () => {
    const line = /<meta name="viewport"[^>]*>/;
    const sound = '<meta name="viewport" content="width=device-width, initial-scale=1">';
    for (const head of [
      '<meta name="viewport" content="width=device-width, initial-scale=1 user-scalable=no">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=false">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=yes">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=0.5">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable = no">',
      '<meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=yes; maximum-scale=5">',
      '<meta name="viewport" content="width=device-width; user-scalable=no">',
      `${sound}<meta name="viewport" content="width=device-width, maximum-scale=1, user-scalable=no">`
    ]) {
      const locked = await check(b, 'mockup.html', page().replace(line, head));
      expect(locked.blockers, head).toContain('fit-viewport');
    }
    for (const head of [
      '<meta name="viewport" content="width=device-width initial-scale=1">',
      '<meta name="viewport" content="width=device-width; initial-scale=1">',
      `${sound}<meta name="viewport">`,
      `<meta name="viewport" content="width=device-width, user-scalable=no">${sound}`
    ]) {
      const free = await check(b, 'mockup.html', page().replace(line, head));
      expect(found(free, 'fit-viewport'), head).toBe('');
    }
  }, 480_000);

  it('a remote script, a remote typeface sheet and an analytics tag are blockers, whether or not the page lets them load', async () => {
    const remote = '<script async src="https://www.googletagmanager.com/gtag/js?id=G-TEST"></script><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">';
    for (const source of [page(), open()]) {
      const result = await check(b, 'mockup.html', source.replace('</head>', `${remote}</head>`));
      expect(result.blockers).toContain('fit-own-address');
      expect(found(result, 'fit-own-address')).toContain('www.googletagmanager.com');
      expect(found(result, 'fit-own-address')).toContain('fonts.googleapis.com');
    }
    // A request that only a script makes is found too.
    const asked = await check(b, 'mockup.html', open().replace('</body>', '<script>fetch("https://example.com/collect").catch(() => {});</script></body>'));
    expect(found(asked, 'fit-own-address')).toContain('example.com');
  }, 240_000);

  it('a background in a color of the design that the reference does not give that part, a wrong title and a heavier letter are reported', async () => {
    const painted = await check(b, 'mockup.html', page().replace('</head>', '<style>body{background:var(--accent-soft) !important}</style></head>'));
    expect(found(painted, 'fit-reference')).toContain('the page background');
    const titled = await check(b, 'mockup.html', page().replace(/<title>[^<]*<\/title>/, '<title>Untitled</title>'));
    expect(found(titled, 'fit-reference')).toContain('title Untitled');
    const heavy = await check(b, 'mockup.html', page().replace('</head>', '<style>h2{font-weight:900 !important}</style></head>'));
    expect(found(heavy, 'fit-reference')).toContain('weight 900');
    for (const result of [painted, titled, heavy]) expect(result.blockers).toEqual([]);
  }, 300_000);

  it('a build without the reference page\'s own navigation between reference pages, and without its derived line colors, fails nothing for that', async () => {
    const without = page().replace(/<nav[^>]*aria-label="Reference pages"[\s\S]*?<\/nav>/, '');
    expect(without).not.toBe(page());
    const result = await check(b, 'mockup.html', without.replace('</head>', '<style>a{text-decoration-color:currentColor !important}</style></head>'));
    expect(found(result, 'fit-reference')).toBe('');
    expect(found(result, 'fit-unused-color')).toBe('');
    expect(result.blockers).toEqual([]);
  }, 240_000);

  it('a build without the two sentences the reference page writes about itself fails nothing for that', async () => {
    const c = bundle('plain');
    const form = c.files['contact.html']!;
    const sentence = /<p class="hint">Reference form:[^<]*<\/p>/;
    expect(form).toMatch(sentence);
    const contact = await check(c, 'contact.html', form.replace(sentence, ''));
    expect(found(contact, 'fit-reference')).toBe('');
    const none = '<p class="ov-none">No Overlay is switched on.</p>';
    expect(page()).toContain(none);
    const home = await check(b, 'mockup.html', page().replace(none, ''));
    expect(found(home, 'fit-reference')).toBe('');
    for (const result of [contact, home]) expect(result.blockers).toEqual([]);
  }, 300_000);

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

  it('a wrong title and a wrong background are reported in the same check', async () => {
    const result = await check(b, 'mockup.html', page().replace(/<title>[^<]*<\/title>/, '<title>Untitled</title>').replace('</head>', '<style>body{background:var(--accent-soft) !important}</style></head>'));
    expect(found(result, 'fit-reference')).toContain('title Untitled');
    expect(found(result, 'fit-reference')).toContain('the page background');
  }, 240_000);

  it('one part that is too tall is reported once, where the difference begins', async () => {
    const result = await check(b, 'mockup.html', page().replace('</head>', '<style>h1{padding-bottom:200px !important}</style></head>'));
    const lines = result.findings.filter((f) => f.ruleId === 'fit-reference' && f.status === 'fails' && f.where?.startsWith('1280 px'));
    expect(lines).toHaveLength(1);
    expect(lines[0]!.measured).toContain('The difference begins here');
    expect(lines[0]!.measured).toMatch(/"h1 [^"]+", is \d+ px tall; the reference has it \d+ px tall/);
    // The pictures differ too: the likeness figure is a measurement that can show a difference.
    expect(result.widths.find((w) => w.width === 1280)!.changedShare).toBeGreaterThan(0.01);
  }, 240_000);
});
