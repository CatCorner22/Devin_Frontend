#!/usr/bin/env node
// fit-compare: the blind comparison of M8. Two builds of the same screen are measured against one Prescription: one that
// was built from the Prescription, and one that was built without it, from the product facts alone. The command hides which
// is which behind the letters X and Y, chosen by chance, and writes a sheet of pictures for a person to judge. The key and
// the figures stay in a file until the person asks for them with --reveal: the judgment comes first, the measurement after.
import { closeSync, constants, lstatSync, mkdirSync, openSync, readFileSync, writeSync } from 'node:fs';
import { randomInt } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const USE = 'Use: node plugin/scripts/fit-compare.mjs --prescription <folder> --with <build> --without <build> [--page home|contact] [--out <folder>]\n     node plugin/scripts/fit-compare.mjs --reveal [--page home|contact] --out <folder>';
const words = process.argv.slice(2);
const args = Object.fromEntries(words.reduce((pairs, word, i, all) => (word.startsWith('--') ? [...pairs, [word.slice(2), all[i + 1] ?? '']] : pairs), []));
const stop = (message) => { console.error(message); process.exit(2); };
const reveal = words.includes('--reveal');
const name = args.page === 'contact' ? 'contact.html' : 'mockup.html';
if (args.page !== undefined && args.page !== 'home' && args.page !== 'contact') stop(USE);
if (reveal ? !args.out || args.out.startsWith('--') : !args.prescription || !args.with || !args.without) stop(USE);
if (args.out === '') stop(USE);
// A name with a line break or another control character cannot be shown as a command a person can read and trust.
if (/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(args.out ?? args.prescription ?? '')) stop('The name of the folder has a character that cannot be shown. Name another folder.');
const out = resolve(args.out ?? join(resolve(args.prescription), '.fit-compare'));
const keyFile = join(out, `key-${name}.json`);
const sheetFile = join(out, `sheet-${name}.html`);
const WIDTHS = [375, 768, 1280];
// The folder's name as one word of a shell command: inside single quotes nothing in it is run.
const quoted = (text) => `'${text.replaceAll("'", "'\\''")}'`;

const plainFile = (path) => { try { const entry = lstatSync(path); return entry.isFile() && !entry.isSymbolicLink() && entry.nlink === 1; } catch (error) { return error.code === 'ENOENT'; } };
const put = (path, data) => {
  if (!plainFile(path)) stop(`${path} is a link, has a second name elsewhere, or is not a plain file. Nothing was written to it. Remove it and run the command again.`);
  const handle = openSync(path, constants.O_WRONLY | constants.O_CREAT | constants.O_TRUNC | constants.O_NOFOLLOW, 0o644);
  try { writeSync(handle, data); } finally { closeSync(handle); }
};
const isResult = (r) => typeof r === 'object' && r !== null && [r.blockers, r.failed].every((list) => Array.isArray(list) && list.length <= 500 && list.every((id) => typeof id === 'string' && /^[a-z0-9-]{1,80}$/.test(id))) && Number.isInteger(r.notMeasured) && Number.isInteger(r.stopped) && (r.pictures === undefined || (Array.isArray(r.pictures) && r.pictures.length <= 3 && r.pictures.every((p) => WIDTHS.includes(p?.width) && typeof p.whole === 'boolean')));

if (reveal) {
  let key;
  try { key = JSON.parse(readFileSync(keyFile, 'utf8')); } catch { stop(`No comparison is kept in ${out} for this page. Run the comparison first.`); }
  const sound = typeof key === 'object' && key !== null && ['x', 'y'].every((letter) => (key[letter]?.built === 'with' || key[letter]?.built === 'without') && isResult(key[letter].result)) && key.x.built !== key.y.built;
  if (!sound) stop(`${keyFile} is not in the shape this command writes. Run the comparison again.`);
  const line = (letter) => {
    const { built, result } = key[letter];
    const share = Array.isArray(result.changedShare) ? result.changedShare.filter((w) => Number.isInteger(w?.width) && typeof w?.share === 'number').map((w) => `${w.width} px: ${Math.round(w.share * 100)}%`).join(', ') : '';
    return [
      `Build ${letter.toUpperCase()} was built ${built === 'with' ? 'WITH the Prescription' : 'WITHOUT the Prescription'}.`,
      `  Floors that fail (blockers): ${result.blockers.length}${result.blockers.length ? ` (${result.blockers.join(', ')})` : ''}`,
      `  Rules that fail, floors among them: ${result.failed.length}${result.failed.length ? ` (${result.failed.join(', ')})` : ''}`,
      `  Rules the program could not measure: ${result.notMeasured}`,
      ...(result.stopped > 0 ? [`  Widths at which the check did not finish: ${result.stopped}`] : []),
      ...(share ? [`  Share of the picture that differs from the reference page: ${share}`] : [])
    ].join('\n');
  };
  console.log(['THE KEY', line('x'), line('y'), '',
    'MEASURED BY A PROGRAM', '- The figures above. Each build was measured against the same Prescription by /fit-check; the receipts are in the folders x and y.', '',
    'JUDGED BY THE MODEL', '- Nothing. This command measures and does not judge.', '',
    'A PERSON MUST STILL CHECK', '- Which build is the better page. Fewer failed rules do not make a page better to look at or to use; write down your own answer from the sheet before you weigh these figures.',
    '- One pair of builds is one trial. It shows what happened this time, not what the Prescription does in general.'].join('\n'));
  process.exit(0);
}

for (const path of [keyFile, sheetFile]) if (!plainFile(path)) stop(`${path} is a link, has a second name elsewhere, or is not a plain file. Nothing was written. Remove it and run the command again.`);
try { mkdirSync(out, { recursive: true }); } catch (error) { stop(`The output folder ${out} cannot be made (${error.code ?? 'error'}). Name another folder with --out.`); }
if (lstatSync(out).isSymbolicLink()) stop(`The output folder ${out} is a link. Name another folder with --out.`);

// Chance decides the letters, so neither the order of the arguments nor the model that runs the command gives the key away.
const xIsWith = randomInt(2) === 0;
const builds = { x: xIsWith ? 'with' : 'without', y: xIsWith ? 'without' : 'with' };
const check = join(dirname(fileURLToPath(import.meta.url)), 'fit-check.mjs');
const key = {};
for (const letter of ['x', 'y']) {
  const folder = join(out, letter);
  // The receipt of each check names the build, so it is not shown here; it is kept in the build's folder for after the reveal.
  const run = spawnSync(process.execPath, [check, '--prescription', resolve(args.prescription), '--build', args[builds[letter]], '--page', args.page === 'contact' ? 'contact' : 'home', '--out', folder], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (run.status !== 0 && run.status !== 1) {
    // Exit code 2: the check never measured (a Prescription that is not the Studio's, a build that is not on this computer).
    stop(`The check of one of the two builds did not run, so nothing was compared.\n${(run.stderr || run.stdout || '').trim().split('\n').slice(-3).join('\n')}`);
  }
  let result;
  try { result = JSON.parse(readFileSync(join(folder, `result-${name}.json`), 'utf8')); } catch { result = undefined; }
  if (!isResult(result)) stop('The check of one of the two builds left no figures, so nothing was compared. Run /fit-check on each build to see why.');
  key[letter] = { built: builds[letter], result };
}

// Only a picture that this run's check reports is shown: a picture left in the folder by an earlier run may be of the other build.
const picture = (letter, width) => {
  const taken = (key[letter].result.pictures ?? []).find((p) => p.width === width);
  if (!taken) return '<p>No picture: the check did not finish at this width.</p>';
  return `<img src="${letter}/${taken.whole ? 'whole' : 'build'}-${name}-${width}.png" alt="Build ${letter.toUpperCase()} at ${width} pixels wide" width="${Math.min(width, 620)}">${taken.whole ? '' : '<p>This picture shows the first screen of the page only; the whole page could not be drawn.</p>'}`;
};
const sheet = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; style-src 'unsafe-inline'">
<title>Blind comparison: Build X and Build Y</title>
<style>
body { font: 16px/1.5 system-ui, sans-serif; margin: 24px; color: #1a1a1a; background: #f4f4f2; }
h1, h2, h3 { line-height: 1.2; }
.pair { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
.pair > div { flex: 0 1 auto; max-width: 100%; }
img { max-width: 100%; height: auto; border: 1px solid #8a8a8a; background: #fff; }
ol li { margin-bottom: 8px; }
</style>
</head>
<body>
<h1>Blind comparison: Build X and Build Y</h1>
<p>One of these two builds was made from the Prescription and one without it. Chance chose the letters. Answer the questions below in writing before you ask for the key.</p>
<ol>
<li>Which build would you put in front of a customer: X, Y, or neither?</li>
<li>Which build looks made by a skilled person: X, Y, both, or neither?</li>
<li>What is the first thing you would change in each?</li>
</ol>
<p>The pictures show each page from top to bottom. A picture cannot show how a page behaves, and you cannot open a build without learning which one it is. So answer from the pictures first. After the key, open both builds in a browser, use them with the keyboard, and write down whether your answer changes.</p>
${WIDTHS.map((width) => `<h2>${width} pixels wide</h2>
<div class="pair">
<div><h3>Build X</h3>${picture('x', width)}</div>
<div><h3>Build Y</h3>${picture('y', width)}</div>
</div>`).join('\n')}
</body>
</html>
`;
put(sheetFile, sheet);
put(keyFile, JSON.stringify({ note: 'The key of a blind comparison. Read it with --reveal, after the judgment.', ...key }, null, 2) + '\n');
console.log([`The sheet for the blind comparison is ${sheetFile}`, 'Which build is X and which is Y is not shown here. Open the sheet, answer its three questions in writing, then run:', `  node plugin/scripts/fit-compare.mjs --reveal${args.page === 'contact' ? ' --page contact' : ''} --out ${quoted(out)}`].join('\n'));
