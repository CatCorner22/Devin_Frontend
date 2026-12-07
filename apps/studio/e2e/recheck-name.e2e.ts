import { expect, it } from 'vitest';
import { createProject } from '../../../packages/core/src/index.js';
import { saved, visit } from './gate-support.js';

it('M5R-1: opening and saving an old name preserves hidden formatting characters', async () => {
  const { context, page } = await visit('#summary');
  const name = 'Invoice \u202efdp.exe';
  try {
    const project = { ...createProject(), name };
    await page.locator('#project-file').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
    await expect.poll(async () => (await saved(page))?.name).toBe(name);
    expect(await page.locator('body').innerText()).toContain('The saved name is unchanged.');
    expect(await page.locator('#project-name').inputValue()).toBe('Invoice �fdp.exe');
    await page.reload();
    await page.locator('#project-name:enabled').waitFor();
    expect((await saved(page)).name).toBe(name);
    expect(await page.locator('#project-name').inputValue()).toBe('Invoice �fdp.exe');
  } finally { await context.close(); }
});

it('editing an imported name makes formatting marks visible instead of silently dropping them', async () => {
  const { context, page } = await visit('#summary');
  try {
    const project = { ...createProject(), name: 'Invoice \u202efdp.exe' };
    await page.locator('#project-file').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
    await expect.poll(async () => (await saved(page))?.name).toBe(project.name);
    const field = page.getByLabel('Project name', { exact: true });
    expect(await field.inputValue()).toBe('Invoice �fdp.exe');
    await field.press('End');
    await field.pressSequentially(' revised');
    await expect.poll(async () => (await saved(page))?.name).toBe('Invoice �fdp.exe revised');
    await page.reload();
    await page.locator('#project-name:enabled').waitFor();
    expect(await field.inputValue()).toBe('Invoice �fdp.exe revised');
    await field.fill('');
    await expect.poll(async () => (await saved(page))?.name).toBe('');
    await field.fill('Ordinary name');
    await expect.poll(async () => (await saved(page))?.name).toBe('Ordinary name');
  } finally { await context.close(); }
});
