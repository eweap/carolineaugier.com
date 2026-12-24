import type { ProductVariant } from "@carolineaugier/api-types";
import { getVariantDiscount } from "@carolineaugier/common";

/** Variant title followed by its discount percentage when it is discounted, e.g. "Rouge (-20%)". */
export function getVariantLabel(variant: ProductVariant) {
  const discount = getVariantDiscount(variant);

  return discount
    ? `${variant.title} (-${discount.percentage}%)`
    : variant.title;
}
