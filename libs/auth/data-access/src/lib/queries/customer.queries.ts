import { queryOptions } from "@tanstack/vue-query";

import type {
  CustomerAddresses,
  CustomerOrder,
  CustomerProfile,
} from "@carolineaugier/auth-types";

import {
  CUSTOMER_ADDRESSES_QUERY,
  CUSTOMER_ORDERS_QUERY,
  CUSTOMER_PROFILE_QUERY,
} from "./customer.operations";

export type CustomerRequest = <T>(
  query: string,
  variables?: Record<string, unknown>,
) => Promise<T>;

const CUSTOMER_ORDERS_PAGE_SIZE = 20;

export const customerQueryKeys = {
  all: ["CUSTOMER"] as const,
  profile: () => [...customerQueryKeys.all, "profile"] as const,
  orders: () => [...customerQueryKeys.all, "orders"] as const,
  addresses: () => [...customerQueryKeys.all, "addresses"] as const,
};

export const customerQueries = {
  getProfile: (request: CustomerRequest) =>
    queryOptions({
      queryKey: customerQueryKeys.profile(),
      meta: { errorToast: false },
      queryFn: async () => {
        const data = await request<{ customer: CustomerProfile }>(
          CUSTOMER_PROFILE_QUERY,
        );

        return data.customer;
      },
    }),

  getOrders: (request: CustomerRequest) =>
    queryOptions({
      queryKey: customerQueryKeys.orders(),
      meta: { errorToast: false },
      queryFn: async () => {
        const data = await request<{
          customer: { orders: { nodes: CustomerOrder[] } };
        }>(CUSTOMER_ORDERS_QUERY, { first: CUSTOMER_ORDERS_PAGE_SIZE });

        return data.customer.orders.nodes;
      },
    }),

  getAddresses: (request: CustomerRequest) =>
    queryOptions({
      queryKey: customerQueryKeys.addresses(),
      meta: { errorToast: false },
      queryFn: async () => {
        const data = await request<{ customer: CustomerAddresses }>(
          CUSTOMER_ADDRESSES_QUERY,
        );

        return data.customer;
      },
    }),
};
