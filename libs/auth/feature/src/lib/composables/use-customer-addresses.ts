import { computed, ref } from "vue";
import { useMutation, useQuery } from "@tanstack/vue-query";

import {
  customerMutations,
  customerQueries,
} from "@carolineaugier/auth-data-access";
import type {
  CustomerAddress,
  CustomerAddressInput,
} from "@carolineaugier/auth-types";
import { useToast } from "@carolineaugier/ui";

import { useAuthStore } from "../store/auth.store";

export function useCustomerAddresses() {
  const toast = useToast();
  const authStore = useAuthStore();
  const { data, isPending, isError } = useQuery(
    customerQueries.getAddresses(authStore.request),
  );

  const { mutate: createAddress, isPending: isCreating } = useMutation(
    customerMutations.createAddress(authStore.request),
  );
  const { mutate: updateAddress, isPending: isUpdating } = useMutation(
    customerMutations.updateAddress(authStore.request),
  );
  const { mutate: deleteAddress, isPending: isDeleting } = useMutation(
    customerMutations.deleteAddress(authStore.request),
  );

  const isSaving = computed(
    () => isCreating.value || isUpdating.value || isDeleting.value,
  );
  // "new" opens the creation form; an address id opens that address for editing.
  const editingId = ref<string | "new" | null>(null);

  const defaultAddressId = computed(() => data.value?.defaultAddress?.id);

  // The default address is displayed first.
  const addresses = computed<CustomerAddress[]>(() => {
    const nodes = data.value?.addresses.nodes ?? [];

    return [...nodes].sort(
      (a, b) =>
        Number(b.id === defaultAddressId.value) -
        Number(a.id === defaultAddressId.value),
    );
  });

  function onError(error: Error) {
    console.error(error);
    toast.error("Impossible d'enregistrer l'adresse", {
      description:
        error.message || "Veuillez réessayer dans quelques instants.",
    });
  }

  function onSuccess(message: string) {
    return () => {
      editingId.value = null;
      toast.success(message);
    };
  }

  function save(address: CustomerAddressInput) {
    const id = editingId.value;

    if (id === "new") {
      createAddress(
        { address, defaultAddress: !addresses.value.length },
        { onSuccess: onSuccess("Adresse ajoutée"), onError },
      );
    } else if (id) {
      updateAddress(
        { addressId: id, address },
        { onSuccess: onSuccess("Adresse modifiée"), onError },
      );
    }
  }

  function setDefault(addressId: string) {
    updateAddress(
      { addressId, defaultAddress: true },
      { onSuccess: onSuccess("Adresse par défaut mise à jour"), onError },
    );
  }

  function remove(addressId: string) {
    deleteAddress(addressId, {
      onSuccess: onSuccess("Adresse supprimée"),
      onError,
    });
  }

  return {
    addresses,
    defaultAddressId,
    editingId,
    isPending,
    isError,
    isSaving,
    save,
    setDefault,
    remove,
  };
}
