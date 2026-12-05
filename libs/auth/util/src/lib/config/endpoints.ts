import { type CustomerAccountConfig } from "./config";

export type AuthorizationServer = {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  end_session_endpoint: string;
};

type CustomerAccountDiscovery = {
  server: AuthorizationServer;
  graphqlUrl: string;
};

const discoveryCache = new Map<string, Promise<CustomerAccountDiscovery>>();

// Both discovery documents are CORS-enabled, so endpoints are not hardcoded.
// They are loaded once per store domain.
function loadDiscovery(
  config: CustomerAccountConfig,
): Promise<CustomerAccountDiscovery> {
  let discovery = discoveryCache.get(config.storeDomain);
  if (!discovery) {
    discovery = fetchDiscovery(config.storeDomain);
    discoveryCache.set(config.storeDomain, discovery);
    discovery.catch(() => discoveryCache.delete(config.storeDomain));
  }

  return discovery;
}

export async function getAuthorizationServer(
  config: CustomerAccountConfig,
): Promise<AuthorizationServer> {
  return (await loadDiscovery(config)).server;
}

export async function getGraphqlUrl(
  config: CustomerAccountConfig,
): Promise<string> {
  return (await loadDiscovery(config)).graphqlUrl;
}

async function fetchDiscovery(
  storeDomain: string,
): Promise<CustomerAccountDiscovery> {
  const [oidc, customerAccountApi] = await Promise.all([
    fetchJson(`${storeDomain}/.well-known/openid-configuration`),
    fetchJson(`${storeDomain}/.well-known/customer-account-api`),
  ]);

  if (
    !oidc.issuer ||
    !oidc.authorization_endpoint ||
    !oidc.token_endpoint ||
    !oidc.end_session_endpoint ||
    !customerAccountApi.graphql_api
  ) {
    throw new Error("Customer account discovery document is incomplete");
  }

  return {
    server: {
      issuer: oidc.issuer,
      authorization_endpoint: oidc.authorization_endpoint,
      token_endpoint: oidc.token_endpoint,
      end_session_endpoint: oidc.end_session_endpoint,
    },
    graphqlUrl: customerAccountApi.graphql_api,
  };
}

async function fetchJson(url: string): Promise<Record<string, string>> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Customer account discovery failed (${response.status})`);
  }

  return (await response.json()) as Record<string, string>;
}
