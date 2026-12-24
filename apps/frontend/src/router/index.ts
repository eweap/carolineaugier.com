import { createRouter, createWebHistory } from "vue-router";

import {
  CAAuthAccountPage,
  CAAuthCallbackPage,
  CAAuthLoginPage,
  useAuthStore,
} from "@carolineaugier/auth";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";

import Layout from "../components/layout/Layout.vue";
import { productDetailsRoute } from "./product-details-route";
import { useCollectionBreadcrumb } from "./use-collection-breadcrumb";
import { setupProductViewTransition } from "./view-transition";

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  routes: [
    {
      path: "/",
      name: "root",
      component: Layout,
      children: [
        // General
        {
          path: SHOPIFY_ROUTES.Home.path,
          name: SHOPIFY_ROUTES.Home.name,
          component: () => import("../views/home/Home.vue"),
        },
        {
          path: SHOPIFY_ROUTES.Contact.path,
          name: SHOPIFY_ROUTES.Contact.name,
          component: () => import("../views/contact/Contact.vue"),
        },
        {
          path: SHOPIFY_ROUTES.GenericPage.path,
          name: SHOPIFY_ROUTES.GenericPage.name,
          component: () => import("../components/page/Page.vue"),
          props: true,
        },

        // Auth
        {
          path: SHOPIFY_ROUTES.AuthLogin.path,
          name: SHOPIFY_ROUTES.AuthLogin.name,
          component: CAAuthLoginPage,
        },
        {
          path: SHOPIFY_ROUTES.AuthCallback.path,
          name: SHOPIFY_ROUTES.AuthCallback.name,
          component: CAAuthCallbackPage,
        },
        {
          path: SHOPIFY_ROUTES.AuthAccount.path,
          name: SHOPIFY_ROUTES.AuthAccount.name,
          component: CAAuthAccountPage,
          meta: { requiresAuth: true },
        },
        {
          path: SHOPIFY_ROUTES.AuthAccountTab.path,
          name: SHOPIFY_ROUTES.AuthAccountTab.name,
          redirect: (to) => ({
            name: SHOPIFY_ROUTES.AuthAccount.name,
            query: { ...to.query, tab: to.params["tab"] },
          }),
        },

        // Products
        {
          path: SHOPIFY_ROUTES.Products.path,
          name: SHOPIFY_ROUTES.Products.name,
          component: () => import("../views/products/Products.vue"),
        },
        {
          path: SHOPIFY_ROUTES.ProductDetails.path,
          name: SHOPIFY_ROUTES.ProductDetails.name,
          ...productDetailsRoute,
        },

        // Collections
        {
          path: SHOPIFY_ROUTES.Collections.path,
          name: SHOPIFY_ROUTES.Collections.name,
          component: () => import("../views/collections/Collections.vue"),
        },
        {
          path: SHOPIFY_ROUTES.CollectionDetails.path,
          name: SHOPIFY_ROUTES.CollectionDetails.name,
          component: () => import("../views/collections/CollectionDetails.vue"),
          props: true,
          meta: { breadcrumb: useCollectionBreadcrumb },
        },
        {
          path: SHOPIFY_ROUTES.CollectionProductDetails.path,
          name: SHOPIFY_ROUTES.CollectionProductDetails.name,
          ...productDetailsRoute,
        },

        // Cart
        {
          path: SHOPIFY_ROUTES.Cart.path,
          name: SHOPIFY_ROUTES.Cart.name,
          component: () => import("../views/cart/Cart.vue"),
        },

        // Fallback: must stay last so that it only matches unknown paths
        {
          path: SHOPIFY_ROUTES.PageNotFound.path,
          name: SHOPIFY_ROUTES.PageNotFound.name,
          component: () => import("../views/page-not-found/PageNotFound.vue"),
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) {
    return true;
  }

  const authStore = useAuthStore();

  try {
    const session = await authStore.ensureValidSession();

    if (session === null) {
      return {
        name: SHOPIFY_ROUTES.AuthLogin.name,
        query: { returnTo: to.fullPath },
      };
    }
  } catch {
    // Transient refresh error: the session is kept and the page displays the error.
  }

  return true;
});

setupProductViewTransition(router);
