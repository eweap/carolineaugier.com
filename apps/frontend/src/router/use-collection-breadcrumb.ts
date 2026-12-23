import { useQuery } from "@tanstack/vue-query";
import type { RouteLocationNormalizedLoaded } from "vue-router";

import { collectionsQueries } from "@carolineaugier/api";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";

// Links of a collection page: the collections list, then the collection itself.
export function useCollectionBreadcrumb(route: RouteLocationNormalizedLoaded) {
  const { data: collection } = useQuery(
    collectionsQueries.getCollectionDetails(() => String(route.params.handle)),
  );

  return () => [
    { label: "Collections", to: SHOPIFY_ROUTES.Collections.path },
    ...(collection.value ? [{ label: collection.value.title }] : []),
  ];
}
