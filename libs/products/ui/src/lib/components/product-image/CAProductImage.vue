<script setup lang="ts">
import { Product } from "@carolineaugier/api-types";
import { CAImage } from "@carolineaugier/ui";

withDefaults(
  defineProps<{
    product: Product;
    animate?: boolean;
  }>(),
  { animate: true },
);
</script>

<template>
  <CAImage
    :animate="animate"
    :src="product.featuredImage?.url"
    :alt-text="product.featuredImage?.altText ?? product.title"
  />
</template>
