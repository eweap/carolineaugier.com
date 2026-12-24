export const SHOPIFY_ROUTES = {
  // General
  Home: {
    name: "home",
    path: "/",
  },
  Contact: {
    name: "contact",
    path: "/pages/contact",
  },
  GenericPage: {
    name: "generic-page",
    path: "/pages/:handle",
  },

  // Errors
  PageNotFound: {
    name: "page-not-found",
    path: "/:pathMatch(.*)*",
  },

  // Auth
  AuthLogin: {
    name: "auth-login",
    path: "/login",
  },
  AuthCallback: {
    name: "auth-callback",
    path: "/auth/callback",
  },
  AuthAccount: {
    name: "auth-account",
    path: "/account",
  },
  AuthAccountTab: {
    name: "auth-account-tab",
    path: "/account/:tab(profile|orders|addresses)",
  },

  // Collections
  Collections: {
    name: "collections",
    path: "/collections",
  },
  CollectionDetails: {
    name: "collection-details",
    path: "/collections/:handle",
  },
  CollectionProductDetails: {
    name: "collection-product-details",
    path: "/collections/:collection/products/:handle",
  },

  // Products
  Products: {
    name: "products",
    path: "/collections/all",
  },
  ProductDetails: {
    name: "product-details",
    path: "/products/:handle",
  },

  // Checkout
  Cart: {
    name: "cart",
    path: "/pages/cart",
  },
};
