<script setup lang="ts">
import { Product } from "@carolineaugier/api-types";
import { CASkeletonProduct } from "@carolineaugier/ui";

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

      <p v-else>No products</p>
    </template>
  </div>
</template>
