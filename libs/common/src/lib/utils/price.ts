import {
  Price,
  PriceRange,
  Product,
  ProductVariant,
} from "@carolineaugier/api-types";

export function getPrice(price: Price) {
  return `${Number(price.amount).toFixed(2)} ${price.currencyCode}`;
}

export function getPriceRange(priceRange: PriceRange) {
  if (priceRange.minVariantPrice.amount === priceRange.maxVariantPrice.amount) {
    return getPrice(priceRange.minVariantPrice);
  }

  return `${getPrice(priceRange.minVariantPrice)} - ${getPrice(priceRange.maxVariantPrice)}`;
}

/** Total original price of a line, or null when the line is not discounted. */
export function getCompareAtTotal(
  compareAtAmountPerQuantity: Price | null | undefined,
  quantity: number,
  total: Price,
) {
  if (!compareAtAmountPerQuantity) {
    return null;
  }

  const compareAtTotal = Number(compareAtAmountPerQuantity.amount) * quantity;

  return compareAtTotal > Number(total.amount)
    ? getPrice({
        ...compareAtAmountPerQuantity,
        amount: String(compareAtTotal),
      })
    : null;
}

/** Discount of a single variant, or null when its compare-at price is not higher than its price. */
export function getVariantDiscount({ price, compareAtPrice }: ProductVariant) {
  const current = Number(price.amount);
  const original = Number(compareAtPrice?.amount ?? 0);

  if (!compareAtPrice || !(original > current)) {
    return null;
  }

  return {
    current,
    original,
    compareAtPrice: getPrice(compareAtPrice),
    percentage: Math.round((1 - current / original) * 100),
  };
}

/**
 * Discounts are set per variant, so the product-level discount is derived from all of them:
 * - `compareAtPrice`: original price (range), only when every variant is discounted.
 * - `percentage`: highest discount among the discounted variants.
 * - `isUniform`: false when variants have different discounts or only some are discounted.
 */
export function getProductDiscount(product: Product) {
  const variants = product.variants.edges.map(({ node }) => node);

  const discounts = variants.map(getVariantDiscount);

  const discounted = discounts.filter((discount) => discount !== null);

  if (!discounted.length) {
    return null;
  }

  const percentages = discounted.map(({ percentage }) => percentage);
  const isAllDiscounted = discounted.length === variants.length;
  const isUniform = isAllDiscounted && new Set(percentages).size === 1;

  const originals = discounted.map(({ original }) => original);
  const currencyCode = variants[0].price.currencyCode;
  const compareAtPrice = isAllDiscounted
    ? getPriceRange({
        minVariantPrice: {
          amount: String(Math.min(...originals)),
          currencyCode,
        },
        maxVariantPrice: {
          amount: String(Math.max(...originals)),
          currencyCode,
        },
      })
    : null;

  return {
    compareAtPrice,
    percentage: Math.max(...percentages),
    isUniform,
  };
}
