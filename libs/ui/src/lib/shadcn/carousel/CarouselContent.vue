<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";

import { useCarousel } from "./context";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const { carouselRef, orientation } = useCarousel();
</script>

<template>
  <div
    ref="carouselRef"
    data-slot="carousel-content"
    class="overflow-hidden"
  >
    <div
      :class="
        cn(
          'flex',
          orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col',
          props.class,
        )
      "
    >
      <slot />
    </div>
  </div>
</template>
