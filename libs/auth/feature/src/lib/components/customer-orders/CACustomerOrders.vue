<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";

import EmptyOrdersIcon from "~icons/material-symbols/receipt-long-outline";
import { customerQueries } from "@carolineaugier/auth-data-access";
import { CAEmptyCard, CASkeleton } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const authStore = useAuthStore();
const {
  data: orders,
  isPending,
  isError,
} = useQuery(customerQueries.getOrders(authStore.request));

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("fr-FR");
}

function formatPrice(amount: string, currencyCode: string) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: currencyCode,
  }).format(Number(amount));
}
</script>

<template>
  <section class="space-y-2">
    <h2 class="text-xl font-semibold">Commandes</h2>

    <CASkeleton
      v-if="isPending"
      class="w-full h-20"
    />

    <p
      v-else-if="isError"
      class="text-red-600"
      role="alert"
    >
      Impossible de charger les commandes.
    </p>

    <CAEmptyCard
      v-else-if="!orders?.length"
      :icon="EmptyOrdersIcon"
      title="Aucune commande"
    >
      Aucune commande pour le moment.
    </CAEmptyCard>

    <ul
      v-else
      class="divide-y"
    >
      <li
        v-for="order in orders"
        :key="order.id"
        class="flex flex-wrap justify-between gap-2 py-3"
      >
        <span class="font-medium">{{ order.name }}</span>

        <span>{{ formatDate(order.processedAt) }}</span>

        <span>{{
          formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)
        }}</span>

        <span>{{ order.financialStatus }} / {{ order.fulfillmentStatus }}</span>

        <a
          v-if="order.statusPageUrl"
          class="underline underline-offset-4"
          :href="order.statusPageUrl"
          rel="noopener"
          >Suivre</a
        >
      </li>
    </ul>
  </section>
</template>
