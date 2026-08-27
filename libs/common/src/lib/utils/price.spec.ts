import { describe, expect, it } from "vitest";

import type { Price, PriceRange } from "@carolineaugier/api-types";

import { getPrice, getPriceRange } from "./price";

function createPrice(amount: string): Price {
  return {
    amount,
    currencyCode: "CAD" as Price["currencyCode"],
  };
}

describe("getPrice", () => {
  it("formats the amount with its currency code", () => {
    expect(getPrice(createPrice("12.50"))).toBe("12.50 CAD");
  });
});

describe("getPriceRange", () => {
  it("formats a single price when the minimum and maximum amounts match", () => {
    const priceRange: PriceRange = {
      minVariantPrice: createPrice("12.50"),
      maxVariantPrice: createPrice("12.50"),
    };

    expect(getPriceRange(priceRange)).toBe("12.50 CAD");
  });

  it("formats the minimum and maximum prices as a range", () => {
    const priceRange: PriceRange = {
      minVariantPrice: createPrice("10.00"),
      maxVariantPrice: createPrice("15.00"),
    };

    expect(getPriceRange(priceRange)).toBe("10.00 CAD - 15.00 CAD");
  });
});
