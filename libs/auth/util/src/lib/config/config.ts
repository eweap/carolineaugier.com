export type CustomerAccountConfig = {
  storeDomain: string;
  shopId: string;
  apiVersion: string;
  clientId: string;
  redirectUri: string;
  postLogoutRedirectUri: string;
};

export function readCustomerAccountConfig(): CustomerAccountConfig {
  const {
    SHOPIFY_STORE_DOMAIN: storeDomain,
    SHOPIFY_CUSTOMER_SHOP_ID: shopId,
    SHOPIFY_API_VERSION: apiVersion,
    SHOPIFY_CUSTOMER_CLIENT_ID: clientId,
    SHOPIFY_CUSTOMER_REDIRECT_URI: redirectUri,
    SHOPIFY_CUSTOMER_POST_LOGOUT_URI: postLogoutUri,
  } = import.meta.env;

  if (!storeDomain || !shopId || !apiVersion || !clientId || !redirectUri) {
    throw new Error(
      "SHOPIFY_STORE_DOMAIN, SHOPIFY_CUSTOMER_SHOP_ID, SHOPIFY_API_VERSION, SHOPIFY_CUSTOMER_CLIENT_ID and SHOPIFY_CUSTOMER_REDIRECT_URI are required for customer login",
    );
  }

  if (!/^\d+$/.test(shopId)) {
    throw new Error("SHOPIFY_CUSTOMER_SHOP_ID must be the numeric shop id");
  }

  return {
    storeDomain,
    shopId,
    apiVersion,
    clientId,
    redirectUri,
    postLogoutRedirectUri: postLogoutUri || new URL("/", redirectUri).href,
  };
}
