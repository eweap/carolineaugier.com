<script setup lang="ts">
import { computed, ref } from "vue";
import { useMutation, useQuery } from "@tanstack/vue-query";
import AddIcon from "~icons/material-symbols/add";
import DeleteIcon from "~icons/material-symbols/delete-outline";
import EditIcon from "~icons/material-symbols/edit-outline";
import EmptyAddressesIcon from "~icons/material-symbols/location-off-outline";
import StarIcon from "~icons/material-symbols/star-outline";

import {
  customerMutations,
  customerQueries,
} from "@carolineaugier/auth-data-access";
import type {
  CustomerAddress,
  CustomerAddressInput,
} from "@carolineaugier/auth-types";
import {
  CAButton,
  CACard,
  CAEmptyCard,
  CASkeleton,
  useToast,
} from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";
import CACustomerAddressForm from "./CACustomerAddressForm.vue";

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

function formatLines(address: CustomerAddress) {
  return [
    [address.firstName, address.lastName].filter(Boolean).join(" "),
    address.company,
    address.address1,
    address.address2,
    [address.zip, address.city].filter(Boolean).join(" "),
    address.province,
    address.country,
  ].filter((line): line is string => Boolean(line));
}

function onError(error: Error) {
  console.error(error);
  toast.error("Impossible d'enregistrer l'adresse", {
    description: error.message || "Veuillez réessayer dans quelques instants.",
  });
}

function onSuccess(message: string) {
  return () => {
    editingId.value = null;
    toast.success(message);
  };
}

function onSave(address: CustomerAddressInput) {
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

function onSetDefault(addressId: string) {
  updateAddress(
    { addressId, defaultAddress: true },
    { onSuccess: onSuccess("Adresse par défaut mise à jour"), onError },
  );
}

function onDelete(addressId: string) {
  deleteAddress(addressId, {
    onSuccess: onSuccess("Adresse supprimée"),
    onError,
  });
}
</script>

<template>
  <CACard title="Adresses">
    <CASkeleton
      v-if="isPending"
      class="w-full h-20"
    />

    <p
      v-else-if="isError"
      class="text-red-600"
      role="alert"
    >
      Impossible de charger les adresses.
    </p>

    <CAEmptyCard
      v-else-if="!addresses.length && editingId !== 'new'"
      :icon="EmptyAddressesIcon"
      title="Aucune adresse"
    >
      Aucune adresse enregistrée.
    </CAEmptyCard>

    <ul
      v-if="!isPending && !isError && addresses.length"
      class="grid gap-4 md:grid-cols-2"
    >
      <li
        v-for="address in addresses"
        :key="address.id"
        class="border p-4 space-y-1"
      >
        <span
          v-if="address.id === defaultAddressId"
          class="text-xs font-medium uppercase"
          >Par défaut</span
        >

        <CACustomerAddressForm
          v-if="editingId === address.id"
          :address="address"
          :is-pending="isSaving"
          @submit="onSave"
          @cancel="editingId = null"
        />

        <template v-else>
          <p
            v-for="(line, index) in formatLines(address)"
            :key="index"
          >
            {{ line }}
          </p>

          <div class="flex flex-wrap gap-2 pt-2">
            <CAButton
              size="sm"
              variant="outline"
              :icon-start="EditIcon"
              :disabled="isSaving"
              @click="editingId = address.id"
            >
              Modifier
            </CAButton>

            <CAButton
              v-if="address.id !== defaultAddressId"
              size="sm"
              variant="outline"
              :icon-start="StarIcon"
              :disabled="isSaving"
              @click="onSetDefault(address.id)"
            >
              Définir par défaut
            </CAButton>

            <CAButton
              size="sm"
              variant="outline"
              :icon-start="DeleteIcon"
              :disabled="isSaving"
              @click="onDelete(address.id)"
            >
              Supprimer
            </CAButton>
          </div>
        </template>
      </li>
    </ul>

    <div
      v-if="!isPending && !isError"
      class="pt-4"
    >
      <CACustomerAddressForm
        v-if="editingId === 'new'"
        :is-pending="isSaving"
        @submit="onSave"
        @cancel="editingId = null"
      />

      <CAButton
        v-else
        variant="outline"
        :icon-start="AddIcon"
        :disabled="isSaving"
        @click="editingId = 'new'"
      >
        Ajouter une adresse
      </CAButton>
    </div>
  </CACard>
</template>
