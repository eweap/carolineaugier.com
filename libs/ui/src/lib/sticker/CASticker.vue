<script setup lang="ts">
import { type Component } from "vue";

defineProps<{
  icon?: Component | null;
}>();
</script>

<template>
  <div
    class="flex items-center bg-primary-foreground text-slate-700 px-4 py-2 text-lg uppercase"
  >
    <div class="leading-6"><slot /></div>

    <div
      v-if="icon"
      class="ml-0 max-w-0 -translate-x-2 overflow-hidden opacity-0 transition-all duration-150 ease-out group-hover:ml-2 group-hover:max-w-4 group-hover:translate-x-0 group-hover:opacity-100"
    >
      <component
        :is="icon"
        class="size-4"
      />
    </div>
  </div>
</template>
