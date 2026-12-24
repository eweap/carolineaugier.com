import type { ProductVariant } from "@carolineaugier/api-types";

/** Returns the color of a variant, or `undefined` when it has none. */
export function getVariantColor(
  variant: Pick<ProductVariant, "color">,
): string | undefined {
  return variant.color?.value || undefined;
}

/** Inline style exposing the variant color, or `undefined` when it has none. */
export function getVariantStyle(variant: Pick<ProductVariant, "color">) {
  const color = getVariantColor(variant);

  return color
    ? { backgroundColor: color, "--variant-color": color }
    : undefined;
}
