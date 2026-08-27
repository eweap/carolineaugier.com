import { print } from "graphql";

import { GetCartDocument, client } from "@carolineaugier/api-data-access";
import { Cart, Operations } from "@carolineaugier/api-types";
import { queryKeyFactory } from "@carolineaugier/api-util";

const cartQueryKey = queryKeyFactory("CART");

export const cartQueries = {
  getCart: (id?: string | null) => ({
    queryKey: id ? cartQueryKey.details(id) : cartQueryKey.all,
    queryFn: async (): Promise<Cart | undefined> => {
      const cartId = id ?? window.localStorage.getItem("cartId");

      if (!cartId) {
        return undefined;
      }

      const { data } = await client.request<Operations.GetCartQuery>(
        print(GetCartDocument),
        {
          variables: { id: cartId },
        },
      );

      if (!data?.cart) {
        return undefined;
      }

      return data.cart;
    },
  }),
};
