import type { RouteLocationNormalized } from "vue-router";

import { productsQueries } from "@carolineaugier/products";

import { queryClient } from "../query-client";
import { useProductBreadcrumb } from "./use-product-breadcrumb";

const PRODUCT_PRELOAD_TIMEOUT_MS = 250;

// Shared by the product routes (with and without a collection in the URL)
export const productDetailsRoute = {
  component: () => import("../views/products/ProductDetails.vue"),
  props: true,
  meta: { breadcrumb: useProductBreadcrumb },
  // The product is loaded before the navigation ends so the page renders with its image
  // already in the DOM, which the view transition needs to morph the thumbnail into it.
  // The wait is capped so a slow request doesn't make the click look unresponsive:
  // the page then renders its skeleton and the request continues in the background.
  beforeEnter: async (to: RouteLocationNormalized) => {
    const request = queryClient
      .ensureQueryData(
        productsQueries.getProductDetails(String(to.params.handle)),
      )
      .catch(() => undefined); // The page displays the error itself.

    await Promise.race([
      request,
      new Promise((resolve) => setTimeout(resolve, PRODUCT_PRELOAD_TIMEOUT_MS)),
    ]);
  },
};
