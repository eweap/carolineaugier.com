import type { Product } from "@carolineaugier/api-types";

export type ProductVariant = Product["variants"]["edges"][number]["node"];

/** Returns the color of a variant, or `undefined` when it has none. */
export function getVariantColor(
  variant: Pick<ProductVariant, "color">,
): string | undefined {
  return variant.color?.value || undefined;
}
