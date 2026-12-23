import { useQueryClient } from "@tanstack/vue-query";
import { print } from "graphql";

import {
  AddCartLinesDocument,
  CartBuyerIdentityUpdateDocument,
  CreateCartDocument,
  RemoveCartLinesDocument,
  UpdateCartDiscountCodesDocument,
  UpdateCartLinesDocument,
  client,
} from "@carolineaugier/api-data-access";
import { Operations } from "@carolineaugier/api-types";
import { queryKeyFactory } from "@carolineaugier/api-util";
import { Cart } from "@carolineaugier/cart-types";

const cartQueryKey = queryKeyFactory("CART");

type CartMutationUserError = {
  field: string[] | null;
  message: string;
};

class CartNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CartNotFoundError";
  }
}

function getCartMutationError(userErrors: CartMutationUserError[]) {
  const message = userErrors.map(({ message }) => message).join(", ");

  if (userErrors.some(({ field }) => field?.includes("cartId"))) {
    return new CartNotFoundError(message);
  }

  return new Error(message);
}

export const cartMutations = {
  createCart: () => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        lines,
      }: {
        lines: {
          merchandiseId: string;
          quantity: number;
        }[];
      }): Promise<Cart> => {
        const { data } = await client.request<Operations.CreateCartMutation>(
          print(CreateCartDocument),
          {
            variables: { lines },
          },
        );

        const payload = data?.cartCreate;

        if (payload?.userErrors.length) {
          throw getCartMutationError(payload.userErrors);
        }

        if (!payload?.cart) {
          throw new Error("Fail to create cart");
        }

        return payload.cart;
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey.all,
        });
      },
    };
  },
  addCartLines: () => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        cartId,
        lines,
      }: {
        cartId: string;
        lines: {
          merchandiseId: string;
          quantity: number;
        }[];
      }): Promise<Cart> => {
        const { data } = await client.request<Operations.AddCartLinesMutation>(
          print(AddCartLinesDocument),
          {
            variables: {
              cartId,
              lines,
            },
          },
        );

        const payload = data?.cartLinesAdd;

        if (payload?.userErrors.length) {
          throw getCartMutationError(payload.userErrors);
        }

        if (!payload?.cart) {
          throw new Error("Fail to update cart");
        }

        return payload.cart;
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey.all,
        });
      },
    };
  },
  updateCartLines: () => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        cartId,
        lines,
      }: {
        cartId: string;
        lines: {
          id: string;
          quantity: number;
        }[];
      }): Promise<Cart> => {
        const { data } =
          await client.request<Operations.UpdateCartLinesMutation>(
            print(UpdateCartLinesDocument),
            {
              variables: {
                cartId,
                lines,
              },
            },
          );

        const payload = data?.cartLinesUpdate;

        if (payload?.userErrors.length) {
          throw getCartMutationError(payload.userErrors);
        }

        if (!payload?.cart) {
          throw new Error("Fail to update cart line");
        }

        return payload.cart;
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey.all,
        });
      },
    };
  },
  removeCartLines: () => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        cartId,
        lineIds,
      }: {
        cartId: string;
        lineIds: string[];
      }): Promise<Cart> => {
        const { data } =
          await client.request<Operations.RemoveCartLinesMutation>(
            print(RemoveCartLinesDocument),
            {
              variables: {
                cartId,
                lineIds,
              },
            },
          );

        const payload = data?.cartLinesRemove;

        if (payload?.userErrors.length) {
          throw getCartMutationError(payload.userErrors);
        }

        if (!payload?.cart) {
          throw new Error("Fail to remove cart line");
        }

        return payload.cart;
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey.all,
        });
      },
    };
  },
  updateCartDiscountCodes: () => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        cartId,
        discountCodes,
      }: {
        cartId: string;
        discountCodes: string[];
      }): Promise<Cart> => {
        const { data } =
          await client.request<Operations.UpdateCartDiscountCodesMutation>(
            print(UpdateCartDiscountCodesDocument),
            {
              variables: {
                cartId,
                discountCodes,
              },
            },
          );

        const payload = data?.cartDiscountCodesUpdate;

        if (payload?.userErrors.length) {
          throw getCartMutationError(payload.userErrors);
        }

        if (!payload?.cart) {
          throw new Error("Fail to update cart discount codes");
        }

        return payload.cart;
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey.all,
        });
      },
    };
  },

  updateCartBuyerIdentity: () => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        cartId,
        customerAccessToken,
      }: {
        cartId: string;
        customerAccessToken: string | null; // Passing `null` as `customerAccessToken` detaches the customer from the cart
      }): Promise<void> => {
        const { data } =
          await client.request<Operations.CartBuyerIdentityUpdateMutation>(
            print(CartBuyerIdentityUpdateDocument),
            {
              variables: {
                cartId,
                buyerIdentity: { customerAccessToken },
              },
            },
          );

        const payload = data?.cartBuyerIdentityUpdate;

        if (payload?.userErrors.length) {
          throw getCartMutationError(payload.userErrors);
        }

        if (!payload?.cart) {
          throw new Error("Fail to update cart buyer identity");
        }
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: cartQueryKey.all,
        });
      },
    };
  },
};
