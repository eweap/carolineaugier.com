import { computed, toValue } from "vue";
import type { MaybeRefOrGetter } from "vue";
import { useRoute } from "vue-router";
import type { RouteLocationNormalizedLoaded } from "vue-router";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";

export interface BreadcrumbLink {
  label: string;
  to?: string;
}

/**
 * Called once in the page setup, so it can use composables (e.g. `useQuery`)
 * to resolve links that depend on data. Returns the links, or a getter of them.
 */
export type BreadcrumbResolver = (
  route: RouteLocationNormalizedLoaded,
) => MaybeRefOrGetter<BreadcrumbLink[] | undefined>;

declare module "vue-router" {
  interface RouteMeta {
    /** Links shown after "Accueil". */
    breadcrumb?: BreadcrumbLink[] | BreadcrumbResolver;
  }
}

/**
 * Builds the breadcrumb from the route `meta.breadcrumb`, optionally followed by the current page label.
 * A link without `to` is the current page.
 */
export function useBreadcrumb(
  currentLabel?: MaybeRefOrGetter<string | undefined>,
) {
  const route = useRoute();
  const breadcrumb = route.meta.breadcrumb;
  const parents =
    typeof breadcrumb === "function" ? breadcrumb(route) : breadcrumb;

  return computed(() => {
    const label = toValue(currentLabel);

    return [
      { label: "Accueil", to: SHOPIFY_ROUTES.Home.path },
      ...(toValue(parents) ?? []),
      ...(label ? [{ label }] : []),
    ];
  });
}
