<script setup lang="ts">
import { RouterLink } from "vue-router";

import { SHOPIFY_ROUTES } from "@carolineaugier/common";
import { CAButton, CATitle } from "@carolineaugier/ui";
</script>

<template>
  <section class="max-w-7xl mx-auto py-24 space-y-8 text-center">
    <CATitle>Page introuvable</CATitle>

    <p class="text-lg">
      La page que vous recherchez n'existe pas ou a été déplacée.
    </p>

    <CAButton
      size="lg"
      :as="RouterLink"
      :to="{ name: SHOPIFY_ROUTES.Home.name }"
      >Retour à l'accueil</CAButton
    >
  </section>
</template>
