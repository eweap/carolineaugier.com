import { describe, expect, it } from "vitest";

import { getVariantNumericId } from "./get-variant-numeric-id";

describe("getVariantNumericId", () => {
  it("returns the numeric part of the GID", () => {
    expect(
      getVariantNumericId("gid://shopify/ProductVariant/49302602023171"),
    ).toBe("49302602023171");
  });
});
