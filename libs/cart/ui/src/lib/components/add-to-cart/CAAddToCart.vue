<script setup lang="ts">
import { ref } from "vue";
import CartIcon from "~icons/material-symbols/add-shopping-cart-outline";

import { CAButton, CAQuantityPicker } from "@carolineaugier/ui";

withDefaults(
  defineProps<{
    disabled?: boolean;
    isPending?: boolean;
  }>(),
  {
    disabled: false,
    isPending: false,
  },
);

const emit = defineEmits<{
  submit: [quantity: number];
}>();

const quantity = ref(1);

function onSubmit() {
  emit("submit", quantity.value);
}
</script>

<template>
  <form
    class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2"
    @submit.prevent="onSubmit"
  >
    <label
      for="quantity"
      class="col-span-2 uppercase font-medium text-sm cursor-pointer"
    >
      <span>Quantité :</span>
    </label>

    <CAQuantityPicker
      id="quantity"
      v-model="quantity"
      size="lg"
      class="w-48"
    />

    <CAButton
      type="submit"
      size="lg"
      :icon-start="CartIcon"
      :disabled="disabled || isPending"
      >{{ isPending ? "Ajout en cours..." : "Ajouter au panier" }}</CAButton
    >
  </form>
</template>
