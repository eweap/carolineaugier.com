import { useQuery } from "@tanstack/vue-query";
import type { RouteLocationNormalizedLoaded } from "vue-router";
import { useRouter } from "vue-router";

import { collectionsQueries } from "@carolineaugier/api";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { productsQueries } from "@carolineaugier/products";

import type { BreadcrumbLink } from "./breadcrumb";

// Links of a product page: the collection it was reached from (labelled with its title) or the shop
// when it was reached from anywhere else, then the product itself.
export function useProductBreadcrumb(route: RouteLocationNormalizedLoaded) {
  const router = useRouter();

  function collectionHandle() {
    return route.params.collection
      ? String(route.params.collection)
      : undefined;
  }

  const { data: product } = useQuery(
    productsQueries.getProductDetails(() => String(route.params.handle)),
  );

  const { data: collection } = useQuery({
    ...collectionsQueries.getCollectionDetails(() => collectionHandle() ?? ""),
    enabled: () => !!collectionHandle(),
  });

  function getParent(): BreadcrumbLink[] {
    const handle = collectionHandle();

    if (!handle) {
      return [{ label: "Boutique", to: SHOPIFY_ROUTES.Products.path }];
    }

    const collectionsLink = {
      label: "Collections",
      to: SHOPIFY_ROUTES.Collections.path,
    };

    return collection.value
      ? [
          collectionsLink,
          {
            label: collection.value.title,
            to: router.resolve({
              name: SHOPIFY_ROUTES.CollectionDetails.name,
              params: { handle },
            }).path,
          },
        ]
      : [collectionsLink];
  }

  return () => [
    ...getParent(),
    ...(product.value ? [{ label: product.value.title }] : []),
  ];
}
