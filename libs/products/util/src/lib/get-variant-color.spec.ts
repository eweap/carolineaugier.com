import { describe, expect, it } from "vitest";

import { getVariantColor, getVariantStyle } from "./get-variant-color";

describe("getVariantColor", () => {
  it("returns the color of the variant", () => {
    expect(getVariantColor({ color: { value: "#c0392b" } })).toBe("#c0392b");
  });

  it("returns undefined without color", () => {
    expect(getVariantColor({ color: null })).toBeUndefined();
    expect(getVariantColor({ color: { value: "" } })).toBeUndefined();
  });
});

describe("getVariantStyle", () => {
  it("exposes the color as background and CSS variable", () => {
    expect(getVariantStyle({ color: { value: "#c0392b" } })).toEqual({
      backgroundColor: "#c0392b",
      "--variant-color": "#c0392b",
    });
  });

  it("returns undefined without color", () => {
    expect(getVariantStyle({ color: null })).toBeUndefined();
  });
});
