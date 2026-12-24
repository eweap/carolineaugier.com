<script setup lang="ts">
import { computed } from "vue";

import { ProductVariant } from "@carolineaugier/api-types";
import { getPrice, getVariantDiscount } from "@carolineaugier/common";
import { CASticker } from "@carolineaugier/ui";

const props = defineProps<{
  variant: ProductVariant;
}>();

const discount = computed(() => getVariantDiscount(props.variant));
</script>

<template>
  <div class="flex min-h-10 flex-wrap items-center justify-end gap-x-4 gap-y-2">
    <template v-if="discount">
      <CASticker>-{{ discount.percentage }}%</CASticker>

      <s
        class="text-lg tabular-nums text-muted-foreground"
        aria-label="Prix avant réduction"
        >{{ discount.compareAtPrice }}</s
      >
    </template>

    <span class="text-2xl tabular-nums">{{ getPrice(variant.price) }}</span>
  </div>
</template>
