<script setup lang="ts">
import AddIcon from "~icons/material-symbols/add";
import DeleteIcon from "~icons/material-symbols/delete-outline";
import EditIcon from "~icons/material-symbols/edit-outline";
import EmptyAddressesIcon from "~icons/material-symbols/location-off-outline";
import StarIcon from "~icons/material-symbols/star-outline";

import {
  CABadge,
  CAButton,
  CACard,
  CAEmptyCard,
  CAFieldError,
  CASkeleton,
} from "@carolineaugier/ui";

import { useCustomerAddresses } from "../../composables/use-customer-addresses";
import { formatAddressLines } from "../../utils/format-address-lines";
import CACustomerAddressForm from "./CACustomerAddressForm.vue";

const {
  addresses,
  defaultAddressId,
  editingId,
  isPending,
  isError,
  isSaving,
  save: onSave,
  setDefault: onSetDefault,
  remove: onDelete,
} = useCustomerAddresses();
</script>

<template>
  <CACard title="Adresses">
    <CASkeleton
      v-if="isPending"
      class="w-full h-20"
    />

    <CAFieldError
      v-else-if="isError"
      message="Impossible de charger les adresses."
    />

    <CAEmptyCard
      v-else-if="!addresses.length && editingId !== 'new'"
      :icon="EmptyAddressesIcon"
      title="Aucune adresse"
      >Aucune adresse enregistrée.</CAEmptyCard
    >

    <ul
      v-if="!isPending && !isError && addresses.length"
      class="grid gap-4 md:grid-cols-2"
    >
      <li
        v-for="(address, index) in addresses"
        :key="address.id"
        class="flex flex-col border p-4"
      >
        <div class="mb-2 flex min-h-6 items-center justify-between gap-2">
          <h3 class="font-sans text-sm font-medium uppercase">
            Adresse {{ index + 1 }}
          </h3>

          <CABadge
            v-if="address.id === defaultAddressId"
            class="text-xs font-medium uppercase"
            >Par défaut</CABadge
          >
        </div>

        <CACustomerAddressForm
          v-if="editingId === address.id"
          :address="address"
          :is-pending="isSaving"
          @submit="onSave"
          @cancel="editingId = null"
        />

        <template v-else>
          <div class="space-y-1">
            <p
              v-for="(line, lineIndex) in formatAddressLines(address)"
              :key="lineIndex"
            >
              {{ line }}
            </p>
          </div>

          <div class="mt-auto flex flex-wrap gap-2 pt-4">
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
              :icon-start="EditIcon"
              :disabled="isSaving"
              @click="editingId = address.id"
            >
              Modifier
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
