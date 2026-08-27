<script setup lang="ts">
import { Product } from "@carolineaugier/api-types";

defineProps<{
  product: Product;
}>();
</script>

<template>
  <div>
    {{ product.title }}
  </div>
</template>
