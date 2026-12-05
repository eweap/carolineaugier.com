<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

import { CATitle } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const route = useRoute();
const authStore = useAuthStore();

const error = ref<string | null>(null);

onMounted(async () => {
  const returnTo =
    typeof route.query.returnTo === "string" ? route.query.returnTo : null;

  try {
    await authStore.startLogin(returnTo ?? "/");
  } catch (caught) {
    error.value =
      caught instanceof Error ? caught.message : "Connexion impossible";
  }
});
</script>

<template>
  <section class="max-w-7xl mx-auto space-y-4">
    <CATitle>Connexion</CATitle>

    <p
      v-if="error"
      class="text-red-600"
      role="alert"
    >
      {{ error }}
    </p>

    <p v-else>Redirection vers la page de connexion Shopify…</p>
  </section>
</template>
