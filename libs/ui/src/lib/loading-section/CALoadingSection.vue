<script setup lang="ts">
import { Spinner } from "../shadcn/spinner";

defineProps<{
  isLoading: boolean;
}>();
</script>

<template>
  <div class="flex items-center justify-center">
    <Spinner
      v-if="isLoading"
      class="size-16 text-neutral-900"
    />

    <slot v-else />
  </div>
</template>
