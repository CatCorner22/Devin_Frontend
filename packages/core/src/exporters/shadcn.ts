import type { ExportModel } from './types.js';

// shadcn's accent is the hover and selected surface behind ordinary text, not the brand color. The tinted surface with
// reading text is a pair the floors already hold at 4.5 to 1, which the accent tint with accent text is not (Review 3).
export const SHADCN_ROLES = { background: '--bg', foreground: '--text', card: '--card-surface', 'card-foreground': '--text', popover: '--surface', 'popover-foreground': '--text', primary: '--action', 'primary-foreground': '--on-action', secondary: '--surface-2', 'secondary-foreground': '--text', muted: '--surface-2', 'muted-foreground': '--text-muted', accent: '--surface-2', 'accent-foreground': '--text', border: '--border-strong', input: '--border-strong', ring: '--focus' } as const;
export type ShadcnTheme = { $schema: string; name: string; type: 'registry:theme'; cssVars: { theme: Record<string, string>; light?: Record<string, string>; dark?: Record<string, string> } };

export function toShadcnTheme(model: ExportModel): ShadcnTheme {
  return { $schema: 'https://ui.shadcn.com/schema/registry-item.json', name: 'refraction-prescription', type: 'registry:theme', cssVars: { theme: { radius: model.tokens.css['--radius-control']!, 'font-sans': model.tokens.css['--font-body']! }, [model.params.theme]: Object.fromEntries(Object.entries(SHADCN_ROLES).map(([role, token]) => [role, model.tokens.css[token]!])) } };
}
