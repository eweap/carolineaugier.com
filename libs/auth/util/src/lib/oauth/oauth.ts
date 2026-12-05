import { type CustomerAccountConfig } from "../config/config";
import { getAuthorizationServer } from "../config/endpoints";

export const CUSTOMER_OAUTH_SCOPE = "openid email customer-account-api:full";

export const OAUTH_TRANSACTION_MAX_AGE_MS = 10 * 60 * 1000;

export type OAuthTransaction = {
  state: string;
  nonce: string;
  codeVerifier: string;
  returnTo: string;
  createdAt: number;
};

export function sanitizeReturnTo(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return "/";
  }

  // The URL parser strips tabs and newlines and treats backslashes as slashes.
  if (/[\t\n\r\\]/.test(value)) {
    return "/";
  }

  return value;
}

export function isTransactionExpired(
  transaction: OAuthTransaction,
  now: number,
): boolean {
  return now - transaction.createdAt > OAUTH_TRANSACTION_MAX_AGE_MS;
}

export async function buildAuthorizationUrl(
  config: CustomerAccountConfig,
  params: { state: string; nonce: string; codeChallenge: string },
): Promise<URL> {
  const authorizeUrl = new URL(
    (await getAuthorizationServer(config)).authorization_endpoint,
  );

  authorizeUrl.search = new URLSearchParams({
    client_id: config.clientId,
    response_type: "code",
    redirect_uri: config.redirectUri,
    scope: CUSTOMER_OAUTH_SCOPE,
    state: params.state,
    nonce: params.nonce,
    code_challenge: params.codeChallenge,
    code_challenge_method: "S256",
  }).toString();

  return authorizeUrl;
}

// Without an id_token, the Shopify session cannot be ended: we only return to the site.
export async function buildLogoutUrl(
  config: CustomerAccountConfig,
  idToken: string | undefined,
): Promise<URL> {
  if (!idToken) {
    return new URL(config.postLogoutRedirectUri);
  }

  const logoutUrl = new URL(
    (await getAuthorizationServer(config)).end_session_endpoint,
  );

  logoutUrl.search = new URLSearchParams({
    id_token_hint: idToken,
    post_logout_redirect_uri: config.postLogoutRedirectUri,
  }).toString();

  return logoutUrl;
}
