<script setup lang="ts">
import { computed } from "vue";
import { useQuery } from "@tanstack/vue-query";

import EmptyAddressesIcon from "~icons/material-symbols/location-off-outline";
import { customerQueries } from "@carolineaugier/auth-data-access";
import type { CustomerAddress } from "@carolineaugier/auth-types";
import { CAEmptyCard, CASkeleton } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const authStore = useAuthStore();
const { data, isPending, isError } = useQuery(
  customerQueries.getAddresses(authStore.request),
);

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
</script>

<template>
  <section class="space-y-2">
    <h2 class="text-xl font-semibold">Adresses</h2>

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
      v-else-if="!addresses.length"
      :icon="EmptyAddressesIcon"
      title="Aucune adresse"
    >
      Aucune adresse enregistrée.
    </CAEmptyCard>

    <ul
      v-else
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

        <p
          v-for="(line, index) in formatLines(address)"
          :key="index"
        >
          {{ line }}
        </p>
      </li>
    </ul>
  </section>
</template>
