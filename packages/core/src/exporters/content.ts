export function quoteOwnerData(value: unknown): string {
  const text = JSON.stringify(value, null, 2);
  if (text === undefined) throw new Error('The data cannot be represented as JSON.');
  return text.replace(/[<>`\p{Bidi_Control}]/gu, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

export const jsonBlock = (value: unknown): string => `\n\`\`\`json\n${quoteOwnerData(value)}\n\`\`\`\n`;
