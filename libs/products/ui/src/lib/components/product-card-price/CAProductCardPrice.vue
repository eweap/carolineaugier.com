<script setup lang="ts">
import { computed } from "vue";

import { Product } from "@carolineaugier/api-types";
import { getPriceRange, getProductDiscount } from "@carolineaugier/common";

const props = defineProps<{
  product: Product;
}>();

const discount = computed(() => getProductDiscount(props.product));
</script>

<template>
  <div class="flex flex-wrap items-baseline gap-x-2 text-sm">
    <span class="tabular-nums">{{ getPriceRange(product.priceRange) }}</span>

    <s
      v-if="discount?.compareAtPrice"
      class="tabular-nums text-muted-foreground text-xs"
      aria-label="Prix avant réduction"
      >{{ discount.compareAtPrice }}</s
    >
  </div>
</template>
