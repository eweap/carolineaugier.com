import { useRoute } from "vue-router";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";

// Products listed in a collection keep it in their URL, which drives the product page breadcrumb
export function useProductLocation() {
  const route = useRoute();

  return (handle: string) =>
    route.name === SHOPIFY_ROUTES.CollectionDetails.name
      ? {
          name: SHOPIFY_ROUTES.CollectionProductDetails.name,
          params: { collection: String(route.params.handle), handle },
        }
      : {
          name: SHOPIFY_ROUTES.ProductDetails.name,
          params: { handle },
        };
}
