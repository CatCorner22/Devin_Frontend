// The Fitter's check as a command: node plugin/scripts/fit-check.mjs --prescription <folder> --build <address or file> [--page home|contact] [--out <folder>]
// It first proves the Prescription is exactly what the Studio wrote, then measures the build. It runs from this repository,
// because it loads the Studio's own code and font files to prove that.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { loadStudio } from './studio.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((pairs, word, i, all) => (word.startsWith('--') ? [...pairs, [word.slice(2), all[i + 1] ?? '']] : pairs), []));
const stop = (message) => { console.error(message); process.exit(2); };
if (!args.prescription || !args.build) stop('Use: node plugin/scripts/fit-check.mjs --prescription <folder> --build <address or file> [--page home|contact] [--out <folder>]');
const page = args.page === 'contact' ? 'contact.html' : 'mockup.html';
const folder = resolve(args.prescription);
const out = resolve(args.out ?? join(folder, '.fit'));
// The build is opened only from this computer: a file, or an address on localhost.
const buildUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(args.build) ? args.build : existsSync(resolve(args.build)) ? pathToFileURL(resolve(args.build)).href : stop('The build must be a file on this computer or an address on localhost.');

const studio = await loadStudio();
const { core, context: exportContext, fitCheck, replan } = studio;
let code = 0;
try {
  const files = core.EXPORT_PATHS.map((path) => {
    if (!existsSync(join(folder, path))) stop(`The Prescription folder has no ${path}.`);
    return { path, mediaType: path.endsWith('.md') ? 'text/markdown' : path.endsWith('.css') ? 'text/css' : path.endsWith('.json') ? 'application/json' : 'text/html', text: readFileSync(join(folder, path), 'utf8') };
  });
  const issues = core.validateBundle({ formatVersion: 1, files }, exportContext);
  if (issues.length > 0) {
    console.error('The Prescription is not the one the Studio wrote, so nothing was measured against it:');
    for (const issue of issues.slice(0, 10)) console.error(`- ${issue.path}: ${issue.message}`);
    process.exit(2);
  }
  const parsed = core.parseProject(core.savedProject(files[0].text));
  if (!parsed.ok) stop('The saved project in PRESCRIPTION.md cannot be read.');
  const tokens = JSON.parse(files.find((file) => file.path === 'tokens.json').text).$extensions['com.refraction'].css;
  mkdirSync(out, { recursive: true });
  const roundsPath = join(out, `rounds-${page}.json`);
  // A repair round is a check of the same build after it changed. A check of another build starts again; a check that sees
  // the same page, the same pictures and the same findings as the one before is the same round, because nothing was repaired between them.
  const saved = existsSync(roundsPath) ? JSON.parse(readFileSync(roundsPath, 'utf8')) : {};
  const kept = saved.build === buildUrl && Array.isArray(saved.rounds) ? saved.rounds : [];
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  try {
    const input = { buildUrl, referenceUrl: pathToFileURL(join(folder, page)).href, tokens, leftOut: core.craftLeftOut(parsed.project) };
    let result = await fitCheck(browser, { ...input, earlier: kept.map((round) => round.findings) });
    const seen = createHash('sha256').update(JSON.stringify(result.findings)).update(Buffer.concat(result.widths.map((width) => Buffer.from(width.build)))).update(result.widths.map((width) => width.source).join('\n')).digest('hex');
    const earlier = kept.length > 0 && kept[kept.length - 1].seen === seen ? kept.slice(0, -1) : kept;
    if (earlier !== kept) result = { ...result, ...replan(result, earlier.map((round) => round.findings)) };
    // A check with no failure ends the repair: the next failure, if one comes, starts a new count.
    writeFileSync(roundsPath, JSON.stringify({ build: buildUrl, rounds: result.plan.stillOpen.length > 0 ? [...earlier, { seen, findings: result.findings }] : [] }));
    for (const width of result.widths) { writeFileSync(join(out, `build-${page}-${width.width}.png`), width.build); writeFileSync(join(out, `reference-${page}-${width.width}.png`), width.reference); }
    writeFileSync(join(out, `receipt-${page}.txt`), result.text + '\n');
    writeFileSync(join(out, `plan-${page}.json`), JSON.stringify(result.plan, null, 2) + '\n');
    console.log(result.text);
    console.log(`\nPictures, the receipt and the repair plan are in ${out}`);
    code = result.blockers.length > 0 ? 1 : 0;
  } finally { await browser.close(); }
} finally { await studio.close(); }
process.exit(code);
