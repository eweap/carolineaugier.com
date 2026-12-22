<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import type { PaginationPrevProps } from "reka-ui";
import { PaginationPrev, useForwardProps } from "reka-ui";
import ChevronLeftIcon from "~icons/material-symbols/chevron-left";

import type { ButtonVariants } from "../button";
import { buttonVariants } from "../button";

const props = withDefaults(
  defineProps<
    PaginationPrevProps & {
      size?: ButtonVariants["size"];
      class?: HTMLAttributes["class"];
    }
  >(),
  {
    size: "default",
  },
);

const delegatedProps = reactiveOmit(props, "class", "size");
const forwarded = useForwardProps(delegatedProps);
</script>

<template>
  <PaginationPrev
    data-slot="pagination-previous"
    :class="cn(buttonVariants({ variant: 'ghost', size }), props.class)"
    v-bind="forwarded"
  >
    <slot>
      <ChevronLeftIcon
        data-icon="inline-start"
        class="cn-rtl-flip"
      />

      <span>Précédent</span>
    </slot>
  </PaginationPrev>
</template>
