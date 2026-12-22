<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import type { PaginationFirstProps } from "reka-ui";
import { PaginationFirst, useForwardProps } from "reka-ui";
import ChevronsLeftIcon from "~icons/material-symbols/keyboard-double-arrow-left";

import type { ButtonVariants } from "../button";
import { buttonVariants } from "../button";

const props = withDefaults(
  defineProps<
    PaginationFirstProps & {
      size?: ButtonVariants["size"];
      class?: HTMLAttributes["class"];
    }
  >(),
  {
    size: "icon",
  },
);

const delegatedProps = reactiveOmit(props, "class", "size");
const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <PaginationFirst
    data-slot="pagination-first"
    :class="cn(buttonVariants({ variant: 'ghost', size }), '', props.class)"
    v-bind="forwarded"
  >
    <slot>
      <ChevronsLeftIcon data-icon="inline-start" />

      <span class="sr-only">Première</span>
    </slot>
  </PaginationFirst>
</template>
