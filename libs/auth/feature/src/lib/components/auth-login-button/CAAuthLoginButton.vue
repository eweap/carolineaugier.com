<script setup lang="ts">
import { ref } from "vue";
import { storeToRefs } from "pinia";
import { useRoute } from "vue-router";
import UserIcon from "~icons/material-symbols/person-outline";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { CAButton, CAFieldError } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const route = useRoute();
const authStore = useAuthStore();
const { isAuthenticated, expiredNotice } = storeToRefs(authStore);

const error = ref<string | null>(null);

async function login() {
  error.value = null;

  try {
    await authStore.startLogin(route.fullPath);
  } catch (caught) {
    error.value =
      caught instanceof Error ? caught.message : "Connexion impossible";
  }
}
</script>

<template>
  <div class="flex items-center gap-2">
    <CAFieldError :message="error" />

    <RouterLink
      v-if="isAuthenticated"
      class="text-sm underline underline-offset-4"
      :to="{ name: SHOPIFY_ROUTES.AuthAccount.name }"
      >Mon compte</RouterLink
    >

    <template v-else>
      <span
        v-if="expiredNotice"
        class="text-sm"
        >Session expirée</span
      >

      <CAButton
        variant="ghost"
        :icon-start="UserIcon"
        @click="login"
        >Se connecter</CAButton
      >
    </template>
  </div>
</template>
