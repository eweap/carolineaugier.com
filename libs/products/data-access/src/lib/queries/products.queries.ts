import { queryOptions } from "@tanstack/vue-query";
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
  getProductsList: () =>
    queryOptions({
      queryKey: productsQueryKey.list(),
      queryFn: async () => {
        const { data } = await client.request<Operations.GetProductsListQuery>(
          print(GetProductsListDocument),
        );

        return data?.products?.edges.map((edge) => edge.node) ?? [];
      },
    }),

  getProductDetails: (handle: string) =>
    queryOptions({
      queryKey: productsQueryKey.details(handle),
      queryFn: async () => {
        const { data } =
          await client.request<Operations.GetProductByHandleQuery>(
            print(GetProductByHandleDocument),
            {
              variables: { handle },
            },
          );

        return data?.product;
      },
    }),
};
