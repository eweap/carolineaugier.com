import { describe, expect, it } from "vitest";

import type { Price, PriceRange, Product } from "@carolineaugier/api-types";

import {
  getCompareAtTotal,
  getPrice,
  getPriceRange,
  getProductDiscount,
  getVariantDiscount,
} from "./price";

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

  it("always shows two decimal places", () => {
    expect(getPrice(createPrice("12.5"))).toBe("12.50 CAD");
    expect(getPrice(createPrice("12"))).toBe("12.00 CAD");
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

describe("getCompareAtTotal", () => {
  it("multiplies the unit compare-at price by the quantity", () => {
    expect(getCompareAtTotal(createPrice("10"), 2, createPrice("16"))).toBe(
      "20.00 CAD",
    );
  });

  it("returns null when not discounted", () => {
    expect(getCompareAtTotal(null, 2, createPrice("16"))).toBeNull();
    expect(
      getCompareAtTotal(createPrice("8"), 2, createPrice("16")),
    ).toBeNull();
  });
});

describe("getProductDiscount", () => {
  function createProduct(
    variants: [price: string, compareAt: string | null][],
  ): Product {
    return {
      variants: {
        edges: variants.map(([price, compareAt]) => ({
          node: {
            price: createPrice(price),
            compareAtPrice: compareAt ? createPrice(compareAt) : null,
          },
        })),
      },
    } as unknown as Product;
  }

  it("returns null when no variant is discounted", () => {
    expect(getProductDiscount(createProduct([["8", null]]))).toBeNull();
    expect(getProductDiscount(createProduct([["8", "0.0"]]))).toBeNull();
    expect(getProductDiscount(createProduct([["8", "8"]]))).toBeNull();
  });

  it("shows the original price when every variant has the same discount", () => {
    expect(
      getProductDiscount(
        createProduct([
          ["8", "10"],
          ["16", "20"],
        ]),
      ),
    ).toEqual({
      compareAtPrice: "10.00 CAD - 20.00 CAD",
      percentage: 20,
      isUniform: true,
    });
  });

  it("is not uniform and has no original price when only some variants are discounted", () => {
    expect(
      getProductDiscount(
        createProduct([
          ["8", "10"],
          ["10", null],
        ]),
      ),
    ).toEqual({ compareAtPrice: null, percentage: 20, isUniform: false });
  });

  it("uses the highest percentage when discounts differ", () => {
    expect(
      getProductDiscount(
        createProduct([
          ["8", "10"],
          ["5", "10"],
        ]),
      ),
    ).toMatchObject({ percentage: 50, isUniform: false });
  });
});

describe("getVariantDiscount", () => {
  function variant(price: string, compareAt: string | null) {
    return {
      price: createPrice(price),
      compareAtPrice: compareAt ? createPrice(compareAt) : null,
    } as unknown as Parameters<typeof getVariantDiscount>[0];
  }

  it("returns the original price and percentage", () => {
    expect(getVariantDiscount(variant("8", "10"))).toMatchObject({
      compareAtPrice: "10.00 CAD",
      percentage: 20,
    });
  });

  it("returns null without a higher compare-at price", () => {
    expect(getVariantDiscount(variant("8", null))).toBeNull();
    expect(getVariantDiscount(variant("8", "0.0"))).toBeNull();
    expect(getVariantDiscount(variant("8", "8"))).toBeNull();
  });
});
