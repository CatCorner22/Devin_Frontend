#!/usr/bin/env node
// fit-judge: the judging sheet of M8. A person marks 42 criteria from 0 to 3 with evidence; this command hands out the
// blank sheet and counts a filled one. It measures nothing and judges nothing: the marks are the person's, and the count is
// arithmetic on them. The sheet's words are data; the command prints them with control characters removed and never runs them.
import { constants, closeSync, existsSync, openSync, readFileSync, statSync, writeSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { root } from './studio.mjs';

const USE = 'Use: node plugin/scripts/fit-judge.mjs --new <sheet.json>\n     node plugin/scripts/fit-judge.mjs --score <sheet.json> [--second <other-auditor.json>]';
const words = process.argv.slice(2);
const args = Object.fromEntries(words.reduce((pairs, word, i, all) => (word.startsWith('--') ? [...pairs, [word.slice(2), all[i + 1] ?? '']] : pairs), []));
const stop = (message) => { console.error(message); process.exit(2); };
const named = (value) => typeof value === 'string' && value !== '' && !value.startsWith('--');
// Every word is a known flag or the value of one. A mistyped flag stops the command; it is never passed over in silence.
const FLAGS = ['--new', '--score', '--second'];
if (words.some((word, i) => (i % 2 === 0 ? !FLAGS.includes(word) || words.indexOf(word) !== i : word.startsWith('--'))) || words.length % 2 !== 0) stop(USE);
if (named(args.new) === named(args.score) || (args.second !== undefined && (!named(args.second) || !named(args.score)))) stop(USE);
// Line breaks of the command's own text are kept; every other control character, wherever it comes from, becomes a space.
const shown = (text) => String(text).split('\n').map((line) => line.replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, ' ')).join('\n');
const LIMIT = 1024 * 1024;
const read = (path) => {
  let data;
  try { if (statSync(path).size > LIMIT) stop(`${shown(path)} is larger than 1 MB; a sheet is far smaller.`); data = readFileSync(path, 'utf8'); } catch { stop(`Cannot read ${shown(path)}.`); }
  try { return JSON.parse(data); } catch { stop(`${shown(path)} is not valid JSON. A mark is a number without quotes (0, 1, 2, 3) or "n/a"; every line but the last in a list ends with a comma.`); }
};

const server = await createServer({ root: resolve(root, 'apps/studio'), server: { middlewareMode: true, hmr: false, ws: false, fs: { allow: [root] } }, appType: 'custom', logLevel: 'error' });
let kit;
try { kit = await server.ssrLoadModule(resolve(root, 'packages/kit/src/index.ts')); } finally { await server.close(); }

if (named(args.new)) {
  const path = resolve(args.new);
  if (existsSync(path)) stop(`${shown(path)} exists already. Nothing was written, so no mark is lost. Name another file.`);
  const blank = { ...kit.blankRubricSheet(), howToFill: ['auditor: your name. flow: the one flow you judged, with its entry and its exit.', 'passes: set each to true once you have made it.', ...kit.RUBRIC_MARKS.map((m) => `mark ${m.mark}: ${m.meaning}`), 'mark "n/a": the criterion does not apply; add "reason".', 'evidence: the steps you took and what you saw. Needed for every mark from 0 to 3.', ...kit.RUBRIC_SEVERITIES.map((s) => `severity "${s.id}" (${s.name}): ${s.meaning} ${s.action}.`), 'severity: only on a mark below 3; leave null otherwise. Add "fixed": true once you have seen the repair.', 'hostile: outcome "held", "broke" or "n/a"; "broke" and "n/a" need a note.'] };
  let handle;
  try { handle = openSync(path, constants.O_WRONLY | constants.O_CREAT | constants.O_EXCL | constants.O_NOFOLLOW, 0o644); } catch { stop(`Cannot write ${shown(path)}.`); }
  try { writeSync(handle, `${JSON.stringify(blank, null, 2)}\n`); } finally { closeSync(handle); }
  console.log(shown(`The blank judging sheet is ${path}\nFill it in an editor, then run: node plugin/scripts/fit-judge.mjs --score <that file>`));
  process.exit(0);
}

const sheet = read(resolve(args.score));
const result = kit.rubricScore(sheet);
const lines = [result.statement, '', 'Section            weight  marked  average (of 3)'];
for (const s of result.sections) { const name = kit.RUBRIC_SECTIONS.find((x) => x.id === s.id).name; lines.push(`${`${s.id} ${name}`.padEnd(24)}${String(s.weight).padStart(3)}${String(s.marked).padStart(8)}  ${s.average === null ? 'nothing marked' : s.average.toFixed(2)}`); }
if (named(args.second)) {
  const gaps = kit.rubricGaps(sheet, read(resolve(args.second)));
  lines.push('', gaps.length ? `The two auditors lie 2 or more apart, or disagree on "n/a", on ${gaps.length} criteria. Reconcile these: ${gaps.map((g) => `${g.id} (${g.first} and ${g.second})`).join(', ')}.` : 'On no criterion that both marked do the two auditors lie 2 or more apart.');
}
console.log(lines.map((line) => line.replaceAll('\n', ' ')).map(shown).join('\n'));
// 0: a whole sheet with no open blocker. 1: no score, or an open blocker. The score itself never sets the code.
process.exit(result.complete && result.score !== null && result.blockers.length === 0 ? 0 : 1);
