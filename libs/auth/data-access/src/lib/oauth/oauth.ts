import * as oauth from "oauth4webapi";

import {
  type CustomerAccountConfig,
  type OAuthTransaction,
  buildAuthorizationUrl,
  getAuthorizationServer,
  isTransactionExpired,
  sanitizeReturnTo,
} from "@carolineaugier/auth-util";

export const OAUTH_TRANSACTION_KEY = "auth.oauth.transaction";

function saveTransaction(storage: Storage, transaction: OAuthTransaction) {
  storage.setItem(OAUTH_TRANSACTION_KEY, JSON.stringify(transaction));
}

// Single-use: the transaction is removed on read, so a callback can't be replayed.
function takeTransaction(storage: Storage): OAuthTransaction | null {
  const raw = storage.getItem(OAUTH_TRANSACTION_KEY);
  storage.removeItem(OAUTH_TRANSACTION_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as OAuthTransaction;
  } catch {
    return null;
  }
}

export async function beginLogin(
  config: CustomerAccountConfig,
  returnTo: string,
  storage: Storage = sessionStorage,
  now: () => number = Date.now,
): Promise<URL> {
  // PKCE: only the challenge goes to the provider, the verifier stays in storage for the token exchange.
  const codeVerifier = oauth.generateRandomCodeVerifier();
  const transaction: OAuthTransaction = {
    state: oauth.generateRandomState(),
    nonce: oauth.generateRandomNonce(),
    codeVerifier,
    returnTo: sanitizeReturnTo(returnTo),
    createdAt: now(),
  };

  saveTransaction(storage, transaction);

  return buildAuthorizationUrl(config, {
    state: transaction.state,
    nonce: transaction.nonce,
    codeChallenge: await oauth.calculatePKCECodeChallenge(codeVerifier),
  });
}

// The state check and the callback `error` parameter are handled by oauth4webapi
// (it throws AuthorizationResponseError). The nonce is checked against the id_token claims.
export async function completeLogin(
  config: CustomerAccountConfig,
  callbackUrl: URL,
  storage: Storage = sessionStorage,
  now: () => number = Date.now,
): Promise<{ tokens: oauth.TokenEndpointResponse; returnTo: string }> {
  const transaction = takeTransaction(storage);

  if (!transaction || isTransactionExpired(transaction, now())) {
    throw new Error("Transaction OAuth expirée. Reconnectez-vous.");
  }

  const discovery = await getAuthorizationServer(config);
  // Public client: no client secret, PKCE replaces it (`oauth.None()`).
  const client: oauth.Client = { client_id: config.clientId };
  const params = oauth.validateAuthResponse(
    discovery,
    client,
    callbackUrl,
    transaction.state,
  );

  const response = await oauth.authorizationCodeGrantRequest(
    discovery,
    client,
    oauth.None(),
    params,
    config.redirectUri,
    transaction.codeVerifier,
  );

  const tokens = await oauth.processAuthorizationCodeResponse(
    discovery,
    client,
    response,
    { expectedNonce: transaction.nonce },
  );

  return { tokens, returnTo: transaction.returnTo };
}
