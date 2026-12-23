import { queryOptions } from "@tanstack/vue-query";
import { print } from "graphql";

import { Operations } from "@carolineaugier/auth-types";

import {
  CustomerAddressesDocument,
  CustomerOrdersDocument,
  CustomerProfileDocument,
} from "../api";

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
        const data = await request<Operations.CustomerProfileQuery>(
          print(CustomerProfileDocument),
        );

        return data.customer;
      },
    }),

  getOrders: (request: CustomerRequest) =>
    queryOptions({
      queryKey: customerQueryKeys.orders(),
      meta: { errorToast: false },
      queryFn: async () => {
        const data = await request<Operations.CustomerOrdersQuery>(
          print(CustomerOrdersDocument),
          {
            first: CUSTOMER_ORDERS_PAGE_SIZE,
          } satisfies Operations.CustomerOrdersQueryVariables,
        );

        return data.customer.orders.nodes;
      },
    }),

  getAddresses: (request: CustomerRequest) =>
    queryOptions({
      queryKey: customerQueryKeys.addresses(),
      meta: { errorToast: false },
      queryFn: async () => {
        const data = await request<Operations.CustomerAddressesQuery>(
          print(CustomerAddressesDocument),
        );

        return data.customer;
      },
    }),
};
