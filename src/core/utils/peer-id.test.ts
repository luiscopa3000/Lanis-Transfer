import { describe, it, expect } from "vitest";
import { generateShortPeerId } from "./peer-id";

describe("generateShortPeerId", () => {
  it("genera un id de longitud por defecto 6 con charset alfanumérico", () => {
    const id = generateShortPeerId();
    expect(id).toHaveLength(6);
    expect(id).toMatch(/^[a-z0-9]+$/);
  });

  it("respeta la longitud indicada", () => {
    expect(generateShortPeerId(4)).toHaveLength(4);
  });
});
