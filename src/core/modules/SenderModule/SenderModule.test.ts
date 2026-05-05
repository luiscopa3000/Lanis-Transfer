import { describe, it, expect, vi } from "vitest";
import { SenderModule } from "./SenderModule";
import type { IFileSliceReader } from "@/core/domain/interfaces";
import type { TransferPlan } from "@/core/domain/types";

function plan(over: Partial<TransferPlan> = {}): TransferPlan {
  return {
    transferId: "t1",
    fileName: "a.bin",
    totalBytes: 10,
    chunkSize: 4,
    ...over,
  };
}

function reader(bytes: Uint8Array): IFileSliceReader {
  return {
    get byteLength() {
      return bytes.length;
    },
    read(offset: number, length: number) {
      return Promise.resolve(bytes.slice(offset, offset + length).buffer);
    },
  };
}

describe("SenderModule", () => {
  it("emite chunks alineados al plan y completa", async () => {
    const s = new SenderModule();
    const data = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const emitted: number[] = [];
    await s.start(plan(), reader(data), async (ch) => {
      emitted.push(ch.chunkIndex);
      expect(ch.transferId).toBe("t1");
    });
    expect(emitted).toEqual([0, 1, 2]);
    expect(s.getPhase()).toBe("idle");
  });

  it("archivo vacío no emite chunks y termina", async () => {
    const s = new SenderModule();
    const emit = vi.fn();
    await s.start(
      plan({ totalBytes: 0 }),
      reader(new Uint8Array(0)),
      emit,
    );
    expect(emit).not.toHaveBeenCalled();
  });
});
