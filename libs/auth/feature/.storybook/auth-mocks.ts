import { h, provide } from "vue";
import type { Decorator } from "@storybook/vue3-vite";
import { QueryClient, VUE_QUERY_CLIENT } from "@tanstack/vue-query";
import { createPinia, setActivePinia } from "pinia";

import type { CustomerRequest } from "@carolineaugier/auth-data-access";
import type {
  CustomerAddresses,
  CustomerOrder,
  CustomerProfile,
} from "@carolineaugier/auth-types";
import type { CustomerSession } from "@carolineaugier/auth-util";

import { useAuthStore } from "../src/lib/store/auth.store";

export type CustomerData = CustomerProfile &
  CustomerAddresses & { orders: { nodes: CustomerOrder[] } };

export type AuthStoryMocks = {
  request?: CustomerRequest;
  session?: CustomerSession | null;
  expiredNotice?: boolean;
  startLogin?: (returnTo: string) => Promise<void>;
  finishLogin?: (callbackUrl: URL) => Promise<string>;
};

function neverSettles(): Promise<never> {
  return new Promise<never>(() => undefined);
}

// Each customer query only reads its own keys, so one payload serves them all.
export function customerRequest(customer: CustomerData): CustomerRequest {
  return (async () => ({ customer })) as CustomerRequest;
}

export function pendingRequest(): Promise<never> {
  return neverSettles();
}

export function failingRequest(message: string): CustomerRequest {
  return async () => {
    throw new Error(message);
  };
}

export function rejectingLogin(message: string) {
  return async () => {
    throw new Error(message);
  };
}

export const CUSTOMER_SESSION: CustomerSession = {
  accessToken: "storybook-access-token",
  expiresAt: Date.now() + 60 * 60 * 1000,
};

export const CUSTOMER: CustomerData = {
  id: "gid://shopify/Customer/1",
  firstName: "Jane",
  lastName: "Doe",
  displayName: "Jane Doe",
  emailAddress: { emailAddress: "jane.doe@example.com" },
  defaultAddress: {
    id: "gid://shopify/MailingAddress/2",
    firstName: "Jane",
    lastName: "Doe",
    company: null,
    address1: "12 rue des Lilas",
    address2: null,
    city: "Lyon",
    province: null,
    zip: "69003",
    country: "France",
    territoryCode: "FR",
    phoneNumber: null,
  },
  addresses: {
    nodes: [
      {
        id: "gid://shopify/MailingAddress/1",
        firstName: "Jane",
        lastName: "Doe",
        company: "Atelier Doe",
        address1: "4 quai de la Mégisserie",
        address2: "Bâtiment B",
        city: "Paris",
        province: null,
        zip: "75001",
        country: "France",
        territoryCode: "FR",
        phoneNumber: null,
      },
      {
        id: "gid://shopify/MailingAddress/2",
        firstName: "Jane",
        lastName: "Doe",
        company: null,
        address1: "12 rue des Lilas",
        address2: null,
        city: "Lyon",
        province: null,
        zip: "69003",
        country: "France",
        territoryCode: "FR",
        phoneNumber: null,
      },
    ],
  },
  orders: {
    nodes: [
      {
        id: "gid://shopify/Order/1002",
        name: "#1002",
        number: 1002,
        processedAt: "2026-10-14T09:30:00Z",
        financialStatus: "PAID",
        fulfillmentStatus: "FULFILLED",
        totalPrice: { amount: "84.00", currencyCode: "EUR" },
        statusPageUrl: "https://example.com/orders/1002",
      },
      {
        id: "gid://shopify/Order/1001",
        name: "#1001",
        number: 1001,
        processedAt: "2026-08-02T16:05:00Z",
        financialStatus: "REFUNDED",
        fulfillmentStatus: "UNFULFILLED",
        totalPrice: { amount: "32.50", currencyCode: "EUR" },
        statusPageUrl: "",
      },
    ],
  },
};

// Provides a fresh Pinia and Vue Query client per story, with the auth store mocked
// so that no request is sent and no redirection happens.
export function withAuthStore(
  ...[story, context]: Parameters<Decorator>
): ReturnType<Decorator> {
  const mocks: AuthStoryMocks = context.parameters.auth ?? {};

  setActivePinia(createPinia());
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const authStore = useAuthStore();
  authStore.session = mocks.session ?? null;
  authStore.expiredNotice = mocks.expiredNotice ?? false;
  authStore.request = mocks.request ?? pendingRequest;
  authStore.startLogin = mocks.startLogin ?? (() => neverSettles());
  authStore.finishLogin = mocks.finishLogin ?? (() => neverSettles());
  authStore.logout = () => Promise.resolve();

  return {
    setup() {
      provide(VUE_QUERY_CLIENT, queryClient);

      return () => h(story());
    },
  };
}
