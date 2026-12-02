// The Fitter on the defects that the first-time user of the M7 gate planted.
import { describe, expect, it } from 'vitest';
import { type FitResult } from '../../../plugin/src/check.js';
import { bundle, check } from './fitter-support.js';

describe('the Fitter on defects that the first-time user planted', () => {
  const b = bundle('plain');
  const page = (): string => b.files['mockup.html']!;
  const open = (): string => page().replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '');
  const found = (result: FitResult, ruleId: string): string => result.findings.filter((f) => f.ruleId === ruleId && f.status === 'fails').map((f) => `${f.where} ${f.measured}`).join(' | ');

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
