import { expect, it } from 'vitest';
import { buildExportModel, createProject } from '../src/index.js';
import { renderReference } from '../src/exporters/html.js';
import { exportContext } from './export-fixtures.js';

const menu = (html: string): (string | null)[] => [...html.match(/<nav aria-label="Main">[\s\S]*?<\/nav>/)![0].matchAll(/<a(?: href="([^"]*)")?>/g)].map((m) => m[1] ?? null);
const model = (edit?: (p: ReturnType<typeof createProject>) => void) => {
  const project = createProject();
  edit?.(project);
  const built = buildExportModel(project, exportContext);
  if (!built.ok) throw new Error(JSON.stringify(built.errors));
  return built.value;
};

it('gives each exported menu slot its own real destination, or none', () => {
  const home = renderReference(model(), 'home');
  expect(menu(home)).toEqual(['#services', null, '#fees', '#about', 'contact.html']);
  const contact = renderReference(model(), 'contact');
  expect(menu(contact)).toEqual(['mockup.html#services', null, 'mockup.html#fees', 'mockup.html#about', '#main']);
  for (const [page, html] of [['home', home], ['contact', contact]] as const) {
    for (const target of menu(html)) {
      if (!target) continue;
      const [file, id] = target.split('#');
      const dest = file === 'mockup.html' ? home : file === 'contact.html' ? contact : html;
      if (id) expect(dest, `${page} ${target}`).toContain(`id="${id}"`);
    }
  }
  expect(contact).toContain('<a class="brand" href="mockup.html">');
});

it('gives the fees slot no destination when the page has no fees', () => {
  expect(menu(renderReference(model((p) => { p.content.fees = []; }), 'home'))[2]).toBeNull();
});
