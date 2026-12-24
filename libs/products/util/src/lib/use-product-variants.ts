import { type Ref, computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";

import { Product } from "@carolineaugier/api-types";

import { getVariantNumericId } from "./get-variant-numeric-id";

/**
 * Keeps track of the selected variant of a product and whether it has several variants.
 * The variant can be provided in the URL as its numeric id (e.g. `?variant=49302602023171`),
 * otherwise the first variant is selected. The URL is kept in sync with the selection.
 */
export function useProductVariants(product: Ref<Product | null | undefined>) {
  const route = useRoute();
  const router = useRouter();
  const selectedVariantId = ref<string>();

  const hasMultipleVariants = computed(
    () => (product.value?.variants.edges.length ?? 0) > 1,
  );

  const selectedVariant = computed(
    () =>
      product.value?.variants.edges.find(
        (variant) => variant.node.id === selectedVariantId.value,
      )?.node,
  );

  watch(selectedVariantId, (variantId) => {
    const numericId = variantId && getVariantNumericId(variantId);

    if (!numericId || route.query.variant === numericId) {
      return;
    }

    router.replace({ query: { ...route.query, variant: numericId } });
  });

  watch(
    () => product.value?.variants.edges,
    (variants) => {
      if (!variants) {
        return;
      }

      const firstVariantId = variants[0]?.node.id;

      if (!firstVariantId) {
        selectedVariantId.value = undefined;
        return;
      }

      if (
        !selectedVariantId.value ||
        !variants.some((variant) => variant.node.id === selectedVariantId.value)
      ) {
        const variantFromUrl =
          typeof route.query.variant === "string"
            ? route.query.variant
            : undefined;

        selectedVariantId.value =
          variants.find((variant) =>
            variant.node.id.endsWith(`/${variantFromUrl}`),
          )?.node.id ?? firstVariantId;
      }
    },
    {
      immediate: true,
    },
  );

  return { selectedVariantId, selectedVariant, hasMultipleVariants };
}
