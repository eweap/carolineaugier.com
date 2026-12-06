<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import type { NumberFieldDecrementProps } from "reka-ui";
import { NumberFieldDecrement, useForwardProps } from "reka-ui";
import MinusIcon from "~icons/material-symbols/remove";

const props = defineProps<
  NumberFieldDecrementProps & { class?: HTMLAttributes["class"] }
>();

const delegatedProps = reactiveOmit(props, "class");

const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <NumberFieldDecrement
    data-slot="decrement"
    v-bind="forwarded"
    :class="
      cn(
        'absolute inset-y-0 my-auto left-0 inline-flex size-9 shrink-0 items-center justify-center rounded-none border-2 border-primary bg-primary font-semibold text-primary-foreground transition-all outline-none hover:bg-primary/90 focus-visible:border-ring active:translate-y-px disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )
    "
  >
    <slot>
      <MinusIcon class="size-6" />
    </slot>
  </NumberFieldDecrement>
</template>
