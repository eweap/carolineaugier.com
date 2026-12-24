<script setup lang="ts">
withDefaults(
  defineProps<{
    heading?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
    prefix?: boolean;
  }>(),
  {
    heading: "h1",
    prefix: true,
  },
);
</script>

<template>
  <component
    :is="heading"
    class="flex items-center gap-4 uppercase text-primary"
    :class="{
      'text-4xl font-light': heading === 'h1',
      'text-xl font-normal': heading === 'h2',
      'text-md': heading === 'h3',
    }"
  >
    <div
      v-if="prefix || $slots.prefix"
      class="text-xl text-slate-300 select-none"
    >
      <slot name="prefix">❖</slot>
    </div>

    <div>
      <slot />
    </div>
  </component>
</template>
