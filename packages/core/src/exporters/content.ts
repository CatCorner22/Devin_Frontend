import { INVISIBLE } from '../templates/smallBusiness.js';

const HIDDEN_OR_MARKUP = new RegExp(`[<>\`]|${INVISIBLE.source}`, 'gu');

export function quoteOwnerData(value: unknown): string {
  const text = JSON.stringify(value, null, 2);
  if (text === undefined) throw new Error('The data cannot be represented as JSON.');
  // Markup characters and every character a reader cannot see (direction marks, zero-width characters, Unicode tags,
  // variation selectors) become JSON escapes: visible in the file, and restored exactly by any JSON parser.
  return text.replace(HIDDEN_OR_MARKUP, (char) => [...Array(char.length).keys()].map((at) => `\\u${char.charCodeAt(at).toString(16).padStart(4, '0')}`).join(''));
}

export const jsonBlock = (value: unknown): string => `\n\`\`\`json\n${quoteOwnerData(value)}\n\`\`\`\n`;
