import { useRoute } from "vue-router";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { getVariantNumericId } from "@carolineaugier/products-util";

// Products listed in a collection keep it in their URL, which drives the product page breadcrumb
export function useProductLocation() {
  const route = useRoute();

  return (handle: string, variantId?: string) => {
    const query = variantId
      ? { variant: getVariantNumericId(variantId) }
      : undefined;

    return route.name === SHOPIFY_ROUTES.CollectionDetails.name
      ? {
          name: SHOPIFY_ROUTES.CollectionProductDetails.name,
          params: { collection: String(route.params.handle), handle },
          query,
        }
      : {
          name: SHOPIFY_ROUTES.ProductDetails.name,
          params: { handle },
          query,
        };
  };
}
