import { describe, expect, it } from "vitest";

import { getVariantColor } from "./get-variant-color";

describe("getVariantColor", () => {
  it("returns the color of the variant", () => {
    expect(getVariantColor({ color: { value: "#c0392b" } })).toBe("#c0392b");
  });

  it("returns undefined without color", () => {
    expect(getVariantColor({ color: null })).toBeUndefined();
    expect(getVariantColor({ color: { value: "" } })).toBeUndefined();
  });
});
