import { readFileSync } from 'node:fs';
import { DIRECTIONS, FONTS, STEPS, applyDirection, createProject, pick, setSkin, skinCoversStep, skinsOf, tune, type ExportContext, type FontId, type Project } from '../src/index.js';
import { repoPath } from './helpers.js';

export const exportContext: ExportContext = { fonts: Object.keys(FONTS).filter((id) => FONTS[id as FontId].license !== null).map((id) => {
  const folder = repoPath(`node_modules/@fontsource-variable/${id}`);
  const metadata = JSON.parse(readFileSync(`${folder}/package.json`, 'utf8'));
  return { id: id as FontId, version: metadata.version as string, sourceUrl: 'https://github.com/fontsource/font-files', licenseText: readFileSync(`${folder}/LICENSE`, 'utf8'), woff2DataUrl: `data:font/woff2;base64,${readFileSync(`${folder}/files/${id}-latin-wght-normal.woff2`).toString('base64')}` };
}) };

export function exportFixtures(): Record<string, Project> {
  const plain = createProject('');
  plain.params.fontHeading = plain.base.fontHeading = 'system-sans';
  plain.params.fontBody = plain.base.fontBody = 'system-sans';
  plain.content.footerNote = '';
  let dark = applyDirection(createProject('Fixed snapshot'), 'midnight-aurora', 'lagoon-fade');
  dark = pick(dark, 'theme', 'dark', '2026-11-30T00:00:00.000Z');
  dark = setSkin(dark, null);
  dark.params.fontHeading = dark.base.fontHeading = 'system-sans';
  dark.params.fontBody = dark.base.fontBody = 'system-serif';
  dark.decisions.theme!.reason = 'Keep the owner’s reason exactly.';
  dark.overlays = ['tooltip'];
  const stamp = '2026-11-30T00:00:00.000Z';
  const system = (project: Project): Project => {
    project.params.fontHeading = project.base.fontHeading = 'system-sans';
    project.params.fontBody = project.base.fontBody = 'system-sans';
    return project;
  };
  // A light Direction other than the default, with a filled-in Brief and a voice that is not the default.
  const lightBrief = system(applyDirection(createProject('Light with a Brief'), 'paper-and-ink'));
  lightBrief.brief = { whatItDoes: 'Repairs bicycles while you wait.', audience: 'Commuters near the station.', mainJob: 'Book a repair.', voice: { tone: 'formal', length: 'detailed', stance: 'confident' }, wordsToAvoid: ['cheap', 'synergy'] };
  // A hand-tuned Decision: a picked Option, then its adjustable value moved by hand.
  const spacing = STEPS.find((step) => step.tunables?.some((tunable) => tunable.key === 'density'))!;
  const tuned = system(tune(pick(createProject('Hand-tuned'), spacing.id, spacing.options[0]!.id, stamp), spacing.id, 'density', 1.3, stamp));
  // A Skin that is on and covers the Direction's colors.
  const skinId = skinsOf(DIRECTIONS.find((direction) => direction.id === 'midnight-aurora')!)[0]!.id;
  const skinOn = system(setSkin(applyDirection(createProject('Skin on'), 'midnight-aurora'), skinId));
  // The same Skin with a later color Decision on top of it, so the Skin no longer covers that Step.
  const colorStep = STEPS.find((step) => skinCoversStep(skinOn, step.id))!;
  const skinUnder = system(pick(skinOn, colorStep.id, colorStep.options[colorStep.options.length - 1]!.id, stamp));
  skinUnder.name = 'Skin under a later Decision';
  return { plain, dark, lightBrief, tuned, skinOn, skinUnder };
}
