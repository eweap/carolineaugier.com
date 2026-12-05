import { computed, ref } from "vue";

import {
  type CustomerSession,
  buildLogoutUrl,
  isRecoverableRefreshError,
  isSessionExpired,
  readCustomerAccountConfig,
  toCustomerSession,
} from "@carolineaugier/auth-util";

import { beginLogin, completeLogin } from "../oauth/oauth";
import { queryCustomerAccount } from "../api/customer.api";
import {
  clearCustomerSession,
  loadCustomerSession,
  refreshCustomerSession,
  saveCustomerSession,
} from "../session/session";

// Shared auth state: the session is restored from storage on first use.
export function useAuthSession() {
  const session = ref<CustomerSession | null>(loadCustomerSession());
  // Set when the session was dropped because it can no longer be refreshed, so the UI can inform the user.
  const expiredNotice = ref(false);

  const isAuthenticated = computed(() => session.value !== null);

  // Updates the in-memory session and keeps the persisted copy in sync.
  function setSession(next: CustomerSession | null) {
    session.value = next;

    if (next) {
      saveCustomerSession(next);
    } else {
      clearCustomerSession();
    }
  }

  // Ends the session and flags it as expired for the UI.
  function expire() {
    setSession(null);
    expiredNotice.value = true;
  }

  // Starts the OAuth flow: redirects the browser to the identity provider.
  async function startLogin(returnTo: string) {
    const url = await beginLogin(readCustomerAccountConfig(), returnTo);

    window.location.assign(url.href);
  }

  // Completes the OAuth flow from the callback URL and returns the page to go back to.
  async function finishLogin(callbackUrl: URL): Promise<string> {
    const { tokens, returnTo } = await completeLogin(
      readCustomerAccountConfig(),
      callbackUrl,
    );
    const next = toCustomerSession(tokens, Date.now());

    expiredNotice.value = false;
    setSession(next);

    return returnTo;
  }

  // Exchanges the current refresh token for a new session.
  // Non-recoverable errors expire the session; recoverable ones are rethrown and the session is kept.
  async function refresh(): Promise<CustomerSession> {
    if (!session.value) {
      throw new Error("Aucune session client active");
    }

    try {
      const next = await refreshCustomerSession(
        readCustomerAccountConfig(),
        session.value,
      );

      setSession(next);

      return next;
    } catch (error) {
      if (!isRecoverableRefreshError(error)) {
        expire();
      }

      throw error;
    }
  }

  // Returns null if the session is missing or permanently expired.
  // A transient refresh error propagates: the session is then kept.
  async function ensureValidSession(): Promise<CustomerSession | null> {
    if (!session.value) {
      return null;
    }

    if (!isSessionExpired(session.value, Date.now())) {
      return session.value;
    }

    try {
      return await refresh();
    } catch (error) {
      if (session.value === null) {
        return null;
      }

      throw error;
    }
  }

  // Runs a Customer Account API query with a valid session.
  // `refresh` is passed along so the API layer can renew the session if the token is rejected mid-request.
  async function request<T>(
    query: string,
    variables?: Record<string, unknown>,
  ): Promise<T> {
    const current = await ensureValidSession();

    if (!current) {
      throw new Error("Session client expirée");
    }

    return queryCustomerAccount<T>({
      config: readCustomerAccountConfig(),
      query,
      variables,
      session: current,
      refresh,
    });
  }

  // Clears the local session, then redirects to the provider's logout endpoint.
  // The id token is passed as a hint so the provider knows which session to end.
  async function logout() {
    const idToken = session.value?.idToken;

    setSession(null);
    expiredNotice.value = false;

    const url = await buildLogoutUrl(readCustomerAccountConfig(), idToken);

    window.location.assign(url.href);
  }

  return {
    session,
    expiredNotice,
    isAuthenticated,
    startLogin,
    finishLogin,
    ensureValidSession,
    request,
    logout,
  };
}
