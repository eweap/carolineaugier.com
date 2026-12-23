<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import EmptyOrdersIcon from "~icons/material-symbols/receipt-long-outline";

import { customerQueries } from "@carolineaugier/auth-data-access";
import {
  CABadge,
  CACard,
  CAEmptyCard,
  CAFieldError,
  CASkeleton,
} from "@carolineaugier/ui";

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
  <CACard title="Commandes">
    <CASkeleton
      v-if="isPending"
      class="w-full h-20"
    />

    <CAFieldError
      v-else-if="isError"
      message="Impossible de charger les commandes."
    />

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
        class="grid grid-cols-2 items-center gap-2 py-3 md:grid-cols-[5rem_8rem_8rem_1fr_5rem]"
      >
        <span class="font-medium">{{ order.name }}</span>

        <span>{{ formatDate(order.processedAt) }}</span>

        <span>{{
          formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)
        }}</span>

        <span class="flex flex-wrap gap-1">
          <CABadge variant="outline">{{ order.financialStatus }}</CABadge>

          <CABadge variant="secondary">{{ order.fulfillmentStatus }}</CABadge>
        </span>

        <a
          v-if="order.statusPageUrl"
          class="underline underline-offset-4 md:text-right"
          :href="order.statusPageUrl"
          rel="noopener"
          >Suivre</a
        >
      </li>
    </ul>
  </CACard>
</template>
