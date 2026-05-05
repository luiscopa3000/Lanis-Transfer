/**
 * Planificación pura de rangos de bytes por chunk (sin I/O).
 */

export interface ChunkRange {
  chunkIndex: number;
  byteOffset: number;
  byteLength: number;
}

export function listChunkRanges(
  totalBytes: number,
  chunkSize: number,
): ChunkRange[] {
  if (totalBytes < 0 || !Number.isFinite(totalBytes)) {
    throw new RangeError("totalBytes debe ser un número finito >= 0");
  }
  if (chunkSize <= 0 || !Number.isFinite(chunkSize)) {
    throw new RangeError("chunkSize debe ser > 0");
  }
  if (totalBytes === 0) {
    return [];
  }

  const ranges: ChunkRange[] = [];
  let byteOffset = 0;
  let chunkIndex = 0;
  while (byteOffset < totalBytes) {
    const byteLength = Math.min(chunkSize, totalBytes - byteOffset);
    ranges.push({ chunkIndex, byteOffset, byteLength });
    byteOffset += byteLength;
    chunkIndex += 1;
  }
  return ranges;
}
