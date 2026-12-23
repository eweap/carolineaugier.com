<script setup lang="ts">
import { cn } from "cn";
import ChevronLeftIcon from "~icons/material-symbols/chevron-left";

import type { ButtonVariants } from "../button";
import { Button } from "../button";
import type { WithClassAsProps } from "./interface";
import { useCarousel } from "./useCarousel";

const props = withDefaults(
  defineProps<
    {
      variant?: ButtonVariants["variant"];
      size?: ButtonVariants["size"];
    } & WithClassAsProps
  >(),
  {
    variant: "outline",
    size: "icon-sm",
  },
);

const { orientation, canScrollPrev, scrollPrev } = useCarousel();
</script>

<template>
  <Button
    data-slot="carousel-previous"
    :disabled="!canScrollPrev"
    :class="
      cn(
        'absolute z-10 bg-background touch-manipulation',
        orientation === 'horizontal'
          ? 'inset-y-0 left-0 my-auto'
          : 'top-2 left-1/2 -translate-x-1/2 rotate-90',
        props.class,
      )
    "
    :variant="variant"
    :size="size"
    @click="scrollPrev"
  >
    <slot>
      <ChevronLeftIcon class="cn-rtl-flip" />

      <span class="sr-only">Image précédente</span>
    </slot>
  </Button>
</template>
