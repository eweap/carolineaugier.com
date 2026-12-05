import * as oauth from "oauth4webapi";

import {
  type CustomerAccountConfig,
  type CustomerSession,
  getAuthorizationServer,
  isRecoverableRefreshError,
  toCustomerSession,
} from "@carolineaugier/auth-util";

export const CUSTOMER_SESSION_KEY = "customer.session";

export function loadCustomerSession(
  storage: Storage = localStorage,
): CustomerSession | null {
  const raw = storage.getItem(CUSTOMER_SESSION_KEY);

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as CustomerSession;
  } catch {
    storage.removeItem(CUSTOMER_SESSION_KEY);
    return null;
  }
}

export function saveCustomerSession(
  session: CustomerSession,
  storage: Storage = localStorage,
): void {
  storage.setItem(CUSTOMER_SESSION_KEY, JSON.stringify(session));
}

export function clearCustomerSession(storage: Storage = localStorage): void {
  storage.removeItem(CUSTOMER_SESSION_KEY);
}

let pendingRefresh: Promise<CustomerSession> | null = null;

async function performRefresh(
  config: CustomerAccountConfig,
  session: CustomerSession,
  storage: Storage,
  now: () => number,
): Promise<CustomerSession> {
  if (!session.refreshToken) {
    clearCustomerSession(storage);
    throw new Error("Aucun refresh_token disponible.");
  }

  const discovery = await getAuthorizationServer(config);
  const client: oauth.Client = { client_id: config.clientId };

  try {
    const response = await oauth.refreshTokenGrantRequest(
      discovery,
      client,
      oauth.None(),
      session.refreshToken,
    );
    const tokens = await oauth.processRefreshTokenResponse(
      discovery,
      client,
      response,
    );
    const refreshed = toCustomerSession(tokens, now(), session);

    saveCustomerSession(refreshed, storage);

    return refreshed;
  } catch (error) {
    if (!isRecoverableRefreshError(error)) {
      // Another tab may have rotated the refresh token already: keep its session.
      const latest = loadCustomerSession(storage);

      if (latest && latest.refreshToken !== session.refreshToken) {
        return latest;
      }

      clearCustomerSession(storage);
    }

    throw error;
  }
}

// Only one refresh in flight: concurrent calls share the same promise.
export function refreshCustomerSession(
  config: CustomerAccountConfig,
  session: CustomerSession,
  storage: Storage = localStorage,
  now: () => number = Date.now,
): Promise<CustomerSession> {
  pendingRefresh ??= performRefresh(config, session, storage, now).finally(
    () => {
      pendingRefresh = null;
    },
  );

  return pendingRefresh;
}
