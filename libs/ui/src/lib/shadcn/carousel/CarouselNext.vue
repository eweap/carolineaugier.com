<script setup lang="ts">
import { cn } from "cn";
import ChevronRightIcon from "~icons/material-symbols/chevron-right";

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

const { orientation, canScrollNext, scrollNext } = useCarousel();
</script>

<template>
  <Button
    data-slot="carousel-next"
    :disabled="!canScrollNext"
    :class="
      cn(
        'absolute z-10 bg-background touch-manipulation',
        orientation === 'horizontal'
          ? 'inset-y-0 right-0 my-auto'
          : 'bottom-2 left-1/2 -translate-x-1/2 rotate-90',
        props.class,
      )
    "
    :variant="variant"
    :size="size"
    @click="scrollNext"
  >
    <slot>
      <ChevronRightIcon class="cn-rtl-flip" />

      <span class="sr-only">Image suivante</span>
    </slot>
  </Button>
</template>
