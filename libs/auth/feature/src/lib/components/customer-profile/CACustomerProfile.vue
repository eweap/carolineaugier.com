<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";

import { customerQueries } from "@carolineaugier/auth-data-access";
import { CASkeleton } from "@carolineaugier/ui";

import { useAuthStore } from "../../store/auth.store";

const authStore = useAuthStore();
const {
  data: profile,
  isPending,
  isError,
} = useQuery(customerQueries.getProfile(authStore.request));
</script>

<template>
  <section class="space-y-2">
    <h2 class="text-xl font-semibold">Profil</h2>

    <CASkeleton
      v-if="isPending"
      class="w-full h-20"
    />

    <p
      v-else-if="isError"
      class="text-red-600"
      role="alert"
    >
      Impossible de charger le profil.
    </p>

    <dl
      v-else-if="profile"
      class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1"
    >
      <dt class="font-medium">Nom</dt>

      <dd>{{ profile.displayName }}</dd>

      <dt class="font-medium">E-mail</dt>

      <dd>{{ profile.emailAddress?.emailAddress }}</dd>
    </dl>
  </section>
</template>
