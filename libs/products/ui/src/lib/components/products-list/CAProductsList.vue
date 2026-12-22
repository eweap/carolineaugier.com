<script setup lang="ts">
import EmptyProductsIcon from "~icons/material-symbols/inventory-2-outline";

import { Product } from "@carolineaugier/api-types";
import { CAEmptyCard, CASkeletonProduct } from "@carolineaugier/ui";

import CAProductCard from "../product-card/CAProductCard.vue";

defineProps<{
  isLoading?: boolean;
  products?: Product[] | null;
}>();
</script>

<template>
  <div
    class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8"
  >
    <template v-if="isLoading">
      <CASkeletonProduct
        v-for="(_, index) in 10"
        :key="index"
      />
    </template>

    <template v-else>
      <!-- List -->
      <template v-if="(products ?? []).length">
        <CAProductCard
          v-for="(product, index) in products"
          :key="index"
          :product="product"
        />
      </template>

      <CAEmptyCard
        v-else
        class="col-span-full"
        :icon="EmptyProductsIcon"
        title="Aucun produit"
        >Aucun produit à afficher pour le moment</CAEmptyCard
      >
    </template>
  </div>
</template>
