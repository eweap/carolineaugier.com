<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";
import ArrowForwardIcon from "~icons/material-symbols/chevron-right";

import { Button } from "../button";
import type { ButtonVariants } from "../button";
import { useCarousel } from "./context";

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariants["variant"];
    size?: ButtonVariants["size"];
    class?: HTMLAttributes["class"];
  }>(),
  {
    variant: "outline",
    size: "icon-sm",
  },
);

const { canScrollNext, scrollNext, orientation } = useCarousel();
</script>

<template>
  <Button
    data-slot="carousel-next"
    :variant="variant"
    :size="size"
    :disabled="!canScrollNext"
    :class="
      cn(
        'absolute z-10 bg-background',
        orientation === 'horizontal'
          ? 'inset-y-0 right-0 my-auto'
          : 'bottom-2 left-1/2 -translate-x-1/2 rotate-90',
        props.class,
      )
    "
    aria-label="Image suivante"
    @click="scrollNext"
  >
    <ArrowForwardIcon aria-hidden="true" />
  </Button>
</template>
