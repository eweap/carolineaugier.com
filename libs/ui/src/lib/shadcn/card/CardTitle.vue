<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <div
    data-slot="card-title"
    :class="
      cn(
        'text-primary font-sans text-xl leading-normal uppercase group-data-[size=sm]/card:text-lg',
        props.class,
      )
    "
  >
    <slot />
  </div>
</template>
