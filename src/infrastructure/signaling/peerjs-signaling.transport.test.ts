import { describe, it, expect, vi } from "vitest";

const { recordedSends } = vi.hoisted(() => ({
  recordedSends: [] as ReturnType<typeof vi.fn>[],
}));

vi.mock("peerjs", () => {
  return {
    default: class MockPeer {
      destroyed = false;
      readonly requestedId?: string;

      constructor(id?: string) {
        this.requestedId = id;
      }

      on(ev: string, cb: (...args: unknown[]) => void) {
        if (ev === "open") {
          queueMicrotask(() =>
            cb(this.requestedId ?? "generated-peer-id"),
          );
        }
      }

      connect(remotePeerId: string) {
        const send = vi.fn();
        recordedSends.push(send);
        const conn = {
          peer: remotePeerId,
          open: false,
          send,
          on(ev: string, fn: () => void) {
            if (ev === "open") {
              queueMicrotask(() => {
                conn.open = true;
                fn();
              });
            }
          },
        };
        return conn;
      }

      destroy() {
        this.destroyed = true;
      }
    },
  };
});

describe("PeerJSSignalingTransport", () => {
  it("start resuelve con el id y notifica local-id", async () => {
    const { PeerJSSignalingTransport } = await import(
      "./peerjs-signaling.transport"
    );
    const t = new PeerJSSignalingTransport();
    const types: string[] = [];
    t.subscribe((e) => types.push(e.type));
    const id = await t.start({ localPeerId: "abc123" });
    expect(id).toBe("abc123");
    expect(types).toContain("local-id");
    expect(t.localId).toBe("abc123");
    t.dispose();
  });

  it("tras connect abierto, send delega en DataConnection.send", async () => {
    recordedSends.length = 0;
    const { PeerJSSignalingTransport } = await import(
      "./peerjs-signaling.transport"
    );
    const t = new PeerJSSignalingTransport();
    await t.start({ localPeerId: "local" });
    t.connect("remote-x");
    await Promise.resolve();
    const payload = { ice: "candidate" };
    t.send("remote-x", payload);
    const last = recordedSends[recordedSends.length - 1];
    expect(last).toHaveBeenCalledWith(payload);
    t.dispose();
  });
});
