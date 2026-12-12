<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";
import ArrowBackIcon from "~icons/material-symbols/chevron-left";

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

const { canScrollPrev, scrollPrev, orientation } = useCarousel();
</script>

<template>
  <Button
    data-slot="carousel-previous"
    :variant="variant"
    :size="size"
    :disabled="!canScrollPrev"
    :class="
      cn(
        'absolute z-10 bg-background',
        orientation === 'horizontal'
          ? 'inset-y-0 left-0 my-auto'
          : 'top-2 left-1/2 -translate-x-1/2 rotate-90',
        props.class,
      )
    "
    aria-label="Image précédente"
    @click="scrollPrev"
  >
    <ArrowBackIcon aria-hidden="true" />
  </Button>
</template>
