import { describe, it, expect } from "vitest";
import { ReceiverModule } from "./ReceiverModule";
import type { IBinarySink } from "@/core/domain/interfaces";
import type { TransferPlan, TransferChunk } from "@/core/domain/types";

function plan(p: Partial<TransferPlan> = {}): TransferPlan {
  return {
    transferId: "r1",
    fileName: "b.bin",
    totalBytes: 6,
    chunkSize: 2,
    ...p,
  };
}

function sinkCapture(): IBinarySink & { offsets: number[]; tail: Uint8Array } {
  const offsets: number[] = [];
  const pieces: Uint8Array[] = [];
  return {
    offsets,
    get tail() {
      const out = new Uint8Array(
        pieces.reduce((n, u) => n + u.length, 0),
      );
      let o = 0;
      for (const u of pieces) {
        out.set(u, o);
        o += u.length;
      }
      return out;
    },
    async prepare() {},
    async write(byteOffset: number, data: ArrayBuffer) {
      offsets.push(byteOffset);
      pieces.push(new Uint8Array(data));
    },
    async finalize() {},
    async abort() {},
  };
}

function chunk(
  plan: TransferPlan,
  index: number,
  byteOffset: number,
  byteLength: number,
  data: number[],
  isLast: boolean,
): TransferChunk {
  return {
    transferId: plan.transferId,
    chunkIndex: index,
    byteOffset,
    byteLength,
    data: new Uint8Array(data).buffer,
    isLast,
  };
}

describe("ReceiverModule", () => {
  it("reassemble ordenado y finaliza en último chunk", async () => {
    const r = new ReceiverModule();
    const sk = sinkCapture();
    const pl = plan();
    await r.acceptPlan(pl, sk);
    await r.pushChunk(chunk(pl, 0, 0, 2, [1, 2], false));
    await r.pushChunk(chunk(pl, 1, 2, 2, [3, 4], false));
    await r.pushChunk(chunk(pl, 2, 4, 2, [5, 6], true));
    expect(sk.tail).toEqual(new Uint8Array([1, 2, 3, 4, 5, 6]));
    expect(r.getPhase()).toBe("idle");
  });

  it("falla si el índice no es el esperado", async () => {
    const r = new ReceiverModule();
    const sk = sinkCapture();
    const pl = plan();
    await r.acceptPlan(pl, sk);
    await expect(
      r.pushChunk(chunk(pl, 1, 2, 2, [3, 4], false)),
    ).rejects.toThrow(/esperaba chunk 0/);
  });
});
