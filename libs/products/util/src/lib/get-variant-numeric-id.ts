/** Numeric part of a Shopify variant GID, e.g. "49302602023171". */
export function getVariantNumericId(variantId: string) {
  return variantId.split("/").pop();
}
