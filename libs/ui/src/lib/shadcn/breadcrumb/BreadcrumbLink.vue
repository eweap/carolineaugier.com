<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";
import type { PrimitiveProps } from "reka-ui";
import { Primitive } from "reka-ui";

const props = withDefaults(
  defineProps<
    PrimitiveProps & {
      class?: HTMLAttributes["class"];
    }
  >(),
  {
    as: "a",
  },
);
</script>

<template>
  <Primitive
    data-slot="breadcrumb-link"
    :as="props.as"
    :as-child="props.asChild"
    :class="
      cn('transition-colors hover:text-foreground hover:underline', props.class)
    "
  >
    <slot />
  </Primitive>
</template>
