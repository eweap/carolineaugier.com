<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { reactiveOmit } from "@vueuse/core";
import { cn } from "cn";
import type { PaginationEllipsisProps } from "reka-ui";
import { PaginationEllipsis } from "reka-ui";
import MoreHorizontalIcon from "~icons/material-symbols/more-horiz";

const props = defineProps<
  PaginationEllipsisProps & { class?: HTMLAttributes["class"] }
>();

const delegatedProps = reactiveOmit(props, "class");
</script>

<template>
  <PaginationEllipsis
    data-slot="pagination-ellipsis"
    v-bind="delegatedProps"
    :class="
      cn(
        'size-9 [&_svg:not([class*=size-])]:size-4 flex items-center justify-center',
        props.class,
      )
    "
  >
    <slot>
      <MoreHorizontalIcon />

      <span class="sr-only">Plus de pages</span>
    </slot>
  </PaginationEllipsis>
</template>
