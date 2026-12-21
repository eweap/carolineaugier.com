import { type MaybeRefOrGetter, computed, toValue } from "vue";
import { infiniteQueryOptions, queryOptions } from "@tanstack/vue-query";
import { print } from "graphql";

import {
  GetProductByHandleDocument,
  GetProductsListDocument,
  client,
} from "@carolineaugier/api-data-access";
import { Operations } from "@carolineaugier/api-types";
import { queryKeyFactory } from "@carolineaugier/api-util";

const productsQueryKey = {
  ...queryKeyFactory("PRODUCTS"),
  featured: () => [...productsQueryKey.list(), "FEATURED"],
};

export const productsQueries = {
  getProductsInfiniteList: (pageSize: number) =>
    infiniteQueryOptions({
      queryKey: [...productsQueryKey.list(), "INFINITE", pageSize],
      initialPageParam: undefined as string | undefined,
      queryFn: async ({ pageParam }) => {
        const { data } = await client.request<Operations.GetProductsListQuery>(
          print(GetProductsListDocument),
          { variables: { first: pageSize, after: pageParam } },
        );

        return {
          products: data?.products?.edges.map((edge) => edge.node) ?? [],
          pageInfo: data?.products?.pageInfo,
        };
      },
      getNextPageParam: (lastPage) =>
        lastPage.pageInfo?.hasNextPage
          ? lastPage.pageInfo.endCursor
          : undefined,
    }),

  getProductDetails: (handle: MaybeRefOrGetter<string>) =>
    queryOptions({
      queryKey: computed(() => productsQueryKey.details(toValue(handle))),
      queryFn: async () => {
        const { data } =
          await client.request<Operations.GetProductByHandleQuery>(
            print(GetProductByHandleDocument),
            {
              variables: { handle: toValue(handle) },
            },
          );

        return data?.product;
      },
    }),
};
