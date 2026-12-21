<script setup lang="ts">
import { type Component } from "vue";

defineProps<{
  icon?: Component | null;
}>();
</script>

<template>
  <div
    class="flex items-center gap-2 bg-primary-foreground text-primary px-4 py-2 text-lg uppercase"
  >
    <div class="leading-6"><slot /></div>

    <div
      v-if="icon"
      class="hidden group-hover:block"
    >
      <component
        :is="icon"
        class="size-6"
      />
    </div>
  </div>
</template>
