<script setup lang="ts">
import type { Component } from "vue";
import { computed } from "vue";
import type { PrimitiveProps } from "reka-ui";

import { Button, type ButtonVariants } from "../shadcn/button";
import { Spinner } from "../shadcn/spinner";

const props = defineProps<{
  variant?: ButtonVariants["variant"];
  size?: ButtonVariants["size"];
  iconStart?: Component;
  iconEnd?: Component;
  isLoading?: boolean;
  as?: PrimitiveProps["as"];
}>();

// The spinner replaces iconStart, or iconEnd when it is the only icon set
const isSpinnerAtEnd = computed(
  () => props.isLoading && !props.iconStart && !!props.iconEnd,
);
const startIcon = computed(() =>
  props.isLoading && !isSpinnerAtEnd.value ? Spinner : props.iconStart,
);
const endIcon = computed(() =>
  isSpinnerAtEnd.value ? Spinner : props.iconEnd,
);

// Icon size follows the button size; other sizes keep the shadcn default icon size
const iconSizeClass: Partial<
  Record<NonNullable<ButtonVariants["size"]>, string>
> = {
  sm: "size-5",
  "icon-sm": "size-5",
  default: "size-6",
  icon: "size-6",
  lg: "size-7",
  "icon-lg": "size-7",
};
</script>

<template>
  <Button
    :variant="variant"
    :size="size"
    :as="as"
  >
    <component
      :is="startIcon"
      v-if="startIcon"
      :class="iconSizeClass[size ?? 'default']"
    />

    <span v-if="$slots.default"><slot /></span>

    <component
      :is="endIcon"
      v-if="endIcon"
      :class="iconSizeClass[size ?? 'default']"
    />
  </Button>
</template>
