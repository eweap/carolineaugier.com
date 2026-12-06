<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import type { NumberFieldIncrementProps } from "reka-ui";
import { NumberFieldIncrement, useForwardProps } from "reka-ui";
import PlusIcon from "~icons/material-symbols/add";

const props = defineProps<
  NumberFieldIncrementProps & { class?: HTMLAttributes["class"] }
>();

const delegatedProps = reactiveOmit(props, "class");

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <NumberFieldIncrement
    data-slot="increment"
    v-bind="forwarded"
    :class="
      cn(
        'absolute inset-y-0 my-auto right-0 inline-flex size-9 shrink-0 items-center justify-center rounded-none border-2 border-primary bg-primary font-semibold text-primary-foreground transition-all outline-none hover:bg-primary/90 focus-visible:border-ring active:-translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <PlusIcon class="size-6" />
    </slot>
  </NumberFieldIncrement>
</template>
