import { useQueryClient } from "@tanstack/vue-query";
import { print } from "graphql";

import {
  type CustomerAddressInput,
  type CustomerProfileInput,
  Operations,
} from "@carolineaugier/auth-types";

import {
  CustomerAddressCreateDocument,
  CustomerAddressDeleteDocument,
  CustomerAddressUpdateDocument,
  CustomerUpdateDocument,
} from "../api";
import { type CustomerRequest, customerQueryKeys } from "./customer.queries";

type MutationPayload = { userErrors: { message: string }[] } | null;

function throwOnUserErrors(payload: MutationPayload) {
  if (!payload) {
    throw new Error("Réponse Customer Account API invalide");
  }

  if (payload.userErrors.length) {
    throw new Error(
      payload.userErrors.map(({ message }) => message).join(", "),
    );
  }
}

// Each mutation is run through the authenticated request, then refreshes the queries it affects.
export const customerMutations = {
  updateProfile: (request: CustomerRequest) => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async (input: CustomerProfileInput) => {
        const data = await request<Operations.CustomerUpdateMutation>(
          print(CustomerUpdateDocument),
          { input },
        );

        throwOnUserErrors(data.customerUpdate);
      },
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: customerQueryKeys.profile(),
        }),
    };
  },

  createAddress: (request: CustomerRequest) => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        address,
        defaultAddress,
      }: {
        address: CustomerAddressInput;
        defaultAddress?: boolean;
      }) => {
        const data = await request<Operations.CustomerAddressCreateMutation>(
          print(CustomerAddressCreateDocument),
          { address, defaultAddress },
        );

        throwOnUserErrors(data.customerAddressCreate);
      },
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: customerQueryKeys.addresses(),
        }),
    };
  },

  updateAddress: (request: CustomerRequest) => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async ({
        addressId,
        address,
        defaultAddress,
      }: {
        addressId: string;
        address?: CustomerAddressInput;
        defaultAddress?: boolean;
      }) => {
        const data = await request<Operations.CustomerAddressUpdateMutation>(
          print(CustomerAddressUpdateDocument),
          {
            addressId,
            address,
            defaultAddress,
          },
        );

        throwOnUserErrors(data.customerAddressUpdate);
      },
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: customerQueryKeys.addresses(),
        }),
    };
  },

  deleteAddress: (request: CustomerRequest) => {
    const queryClient = useQueryClient();

    return {
      meta: { errorToast: false },
      mutationFn: async (addressId: string) => {
        const data = await request<Operations.CustomerAddressDeleteMutation>(
          print(CustomerAddressDeleteDocument),
          { addressId },
        );

        throwOnUserErrors(data.customerAddressDelete);
      },
      onSuccess: () =>
        queryClient.invalidateQueries({
          queryKey: customerQueryKeys.addresses(),
        }),
    };
  },
};
