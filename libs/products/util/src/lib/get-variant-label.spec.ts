import { describe, expect, it } from "vitest";

import type { ProductVariant } from "@carolineaugier/api-types";

import { getVariantLabel } from "./get-variant-label";

function createVariant(compareAtAmount: string | null) {
  return {
    title: "Rouge",
    price: { amount: "8", currencyCode: "CAD" },
    compareAtPrice: compareAtAmount
      ? { amount: compareAtAmount, currencyCode: "CAD" }
      : null,
  } as unknown as ProductVariant;
}

describe("getVariantLabel", () => {
  it("appends the discount percentage to the variant title", () => {
    expect(getVariantLabel(createVariant("10"))).toBe("Rouge (-20%)");
  });

  it("returns the title alone when not discounted", () => {
    expect(getVariantLabel(createVariant(null))).toBe("Rouge");
  });
});
