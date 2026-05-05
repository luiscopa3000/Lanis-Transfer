import { describe, it, expect, vi } from "vitest";
import { TransferController } from "./TransferController";
import type { IFileSliceReader, IBinarySink } from "@/core/domain/interfaces";
import type { TransferPlan, TransferChunk } from "@/core/domain/types";

function plan(bytes: number, id = "c1"): TransferPlan {
  return {
    transferId: id,
    fileName: "c.bin",
    totalBytes: bytes,
    chunkSize: bytes || 1,
  };
}

describe("TransferController", () => {
  it("no permite dos sesiones de recepción simultáneas", async () => {
    const c = new TransferController();
    const sink: IBinarySink = {
      prepare: async () => {},
      write: async () => {},
      finalize: async () => {},
      abort: async () => {},
    };
    await c.startReceiving(plan(100, "a"), sink);
    await expect(c.startReceiving(plan(100, "b"), sink)).rejects.toThrow(
      /sesión activa/,
    );
    c.abort();
  });

  it("acepta recepción de archivo vacío y libera modo", async () => {
    const c = new TransferController();
    const sink: IBinarySink = {
      prepare: async () => {},
      write: async () => {},
      finalize: async () => {},
      abort: async () => {},
    };
    const pl = plan(0);
    await c.startReceiving(pl, sink);
    expect(c.getSnapshot().mode).toBe("none");
  });

  it("bloquea envío si ya hay recepción activa", async () => {
    const c = new TransferController();
    const sink: IBinarySink = {
      prepare: async () => {},
      write: async () => {},
      finalize: async () => {},
      abort: async () => {},
    };
    await c.startReceiving(plan(50, "rx"), sink);
    const reader: IFileSliceReader = {
      byteLength: 4,
      read: async () => new ArrayBuffer(4),
    };
    await expect(
      c.startSending(plan(4, "sx"), reader, async () => {}),
    ).rejects.toThrow(/sesión activa/);
    c.abort();
  });

  it("expone progreso de envío vía snapshot", async () => {
    const c = new TransferController();
    const data = new Uint8Array([9, 9, 9]);
    const reader: IFileSliceReader = {
      byteLength: 3,
      read: async (o, l) => data.slice(o, o + l).buffer,
    };
    const emit = vi.fn(() => Promise.resolve());
    await c.startSending(plan(3, "s1"), reader, emit);
    expect(emit.mock.calls.length).toBeGreaterThan(0);
    expect(c.getSnapshot().sendProgress).toBeNull();
  });

  it("no permite receiveChunk fuera de modo recepción", async () => {
    const c = new TransferController();
    const ch: TransferChunk = {
      transferId: "x",
      chunkIndex: 0,
      byteOffset: 0,
      byteLength: 0,
      data: new ArrayBuffer(0),
      isLast: true,
    };
    await expect(c.receiveChunk(ch)).rejects.toThrow(/recepción/);
  });
});
