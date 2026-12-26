export interface ChunkOptions {
  chunkSize?: number;
  overlap?: number;
}

export function splitTextIntoChunks(
  text: string,
  options: ChunkOptions = {}
): string[] {
  const chunkSize = options.chunkSize ?? 800;
  const overlap = options.overlap ?? 150;

  const cleaned = text.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  if (cleaned.length <= chunkSize) {
    return [cleaned];
  }

  const chunks: string[] = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = start + chunkSize;

    // 1. Don't cut the END of the chunk in half
    if (end < cleaned.length) {
      const lastSpace = cleaned.lastIndexOf(' ', end);
      if (lastSpace > start) {
        end = lastSpace;
      }
    }

    const slice = cleaned.slice(start, end).trim();
    if (slice) {
      chunks.push(slice);
    }

    if (end >= cleaned.length) break;

    // 2. Don't cut the START of the next chunk in half
    let nextStart = end - overlap;
    const nextSpace = cleaned.indexOf(' ', nextStart);
    if (nextSpace !== -1 && nextSpace < end) {
      nextStart = nextSpace + 1;
    }

    start = nextStart;
  }

  return chunks;
}
