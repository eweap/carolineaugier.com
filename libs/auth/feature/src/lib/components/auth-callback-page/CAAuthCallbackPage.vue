<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useQueryClient } from "@tanstack/vue-query";
import { useRouter } from "vue-router";

import { customerQueryKeys } from "@carolineaugier/auth-data-access";
import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { CATitle } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const router = useRouter();
const queryClient = useQueryClient();
const authStore = useAuthStore();

const error = ref<string | null>(null);

onMounted(async () => {
  try {
    const returnTo = await authStore.finishLogin(new URL(window.location.href));

    queryClient.removeQueries({ queryKey: customerQueryKeys.all });
    await router.replace(returnTo);
  } catch (caught) {
    error.value =
      caught instanceof Error ? caught.message : "Connexion impossible";
  }
});
</script>

<template>
  <section class="max-w-7xl mx-auto space-y-4">
    <CATitle>Connexion</CATitle>

    <template v-if="error">
      <p
        class="text-red-600"
        role="alert"
      >
        {{ error }}
      </p>

      <RouterLink
        class="text-sm underline underline-offset-4"
        :to="{ name: SHOPIFY_ROUTES.AuthLogin.name }"
        >Réessayer la connexion</RouterLink
      >
    </template>

    <p v-else>Finalisation de la connexion…</p>
  </section>
</template>
