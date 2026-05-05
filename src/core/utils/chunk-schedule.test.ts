import { describe, it, expect } from "vitest";
import { listChunkRanges } from "./chunk-schedule";

describe("listChunkRanges", () => {
  it("devuelve vacío para tamaño 0", () => {
    expect(listChunkRanges(0, 1024)).toEqual([]);
  });

  it("un solo chunk si cabe en chunkSize", () => {
    expect(listChunkRanges(100, 256)).toEqual([
      { chunkIndex: 0, byteOffset: 0, byteLength: 100 },
    ]);
  });

  it("divide en varios chunks del mismo tamaño salvo el último", () => {
    expect(listChunkRanges(10, 4)).toEqual([
      { chunkIndex: 0, byteOffset: 0, byteLength: 4 },
      { chunkIndex: 1, byteOffset: 4, byteLength: 4 },
      { chunkIndex: 2, byteOffset: 8, byteLength: 2 },
    ]);
  });

  it("rechaza chunkSize inválido", () => {
    expect(() => listChunkRanges(10, 0)).toThrow(RangeError);
  });
});
