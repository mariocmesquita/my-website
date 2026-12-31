const WORDS_PER_MINUTE = 200;

function collectText(node: unknown, parts: string[]): void {
  if (Array.isArray(node)) {
    for (const child of node) collectText(child, parts);
    return;
  }
  if (!node || typeof node !== 'object') return;
  const record = node as { type?: unknown; text?: unknown; content?: unknown };
  if (record.type === 'text' && typeof record.text === 'string') parts.push(record.text);
  if (record.content) collectText(record.content, parts);
}

function plainText(content: string): string {
  try {
    const json: unknown = JSON.parse(content);
    if (json && typeof json === 'object') {
      const parts: string[] = [];
      collectText(json, parts);
      return parts.join(' ');
    }
  } catch {
    // conteúdo legado (markdown/HTML)
  }
  return content
    .replace(/<[^>]*>/g, ' ')
    .replace(/```/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]+/g, ' ');
}

export function readingMinutes(content: string): number {
  const words = plainText(content).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
