<script setup lang="ts">
import { toTypedSchema } from "@vee-validate/zod";
import { useField } from "vee-validate";
import * as zod from "zod";

import CAFieldError from "../field-error/CAFieldError.vue";
import {
  NumberField,
  NumberFieldContent,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from "../shadcn/number-field";

const props = withDefaults(
  defineProps<{
    modelValue: number;
    id?: string;
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
    invalid?: boolean;
  }>(),
  {
    id: undefined,
    size: "md",
    disabled: false,
    invalid: false,
  },
);

// Same heights for the input and the +/- buttons so they line up
const heightClass = {
  sm: "h-8",
  md: "h-9",
  lg: "h-10",
} as const;

const buttonSizeClass = {
  sm: "size-8",
  md: "size-9",
  lg: "size-10",
} as const;

const { value, errorMessage } = useField(
  "quantity",
  toTypedSchema(zod.number("Invalide").min(1, { message: "Minimum is 1" })),
  {
    initialValue: props.modelValue,
    syncVModel: true,
  },
);
</script>

<template>
  <div class="space-y-2">
    <NumberField
      v-model="value"
      :min="1"
      :disabled="disabled"
    >
      <NumberFieldContent>
        <NumberFieldDecrement
          aria-label="Diminuer la quantité"
          :class="buttonSizeClass[size]"
        />

        <NumberFieldInput
          :id="id"
          name="quantity"
          :aria-invalid="invalid || undefined"
          class="tabular-nums"
          :class="heightClass[size]"
        />

        <NumberFieldIncrement
          aria-label="Augmenter la quantité"
          :class="buttonSizeClass[size]"
        />
      </NumberFieldContent>
    </NumberField>

    <CAFieldError
      class="text-center"
      :message="errorMessage"
    />
  </div>
</template>
