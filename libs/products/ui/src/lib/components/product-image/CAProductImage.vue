<script setup lang="ts">
import { Product } from "@carolineaugier/api-types";
import { CAImage } from "@carolineaugier/ui";

defineProps<{
  product: Product;
}>();
</script>

<template>
  <CAImage
    :src="product.featuredImage?.url"
    :alt-text="product.featuredImage?.altText ?? product.title"
  />
</template>
