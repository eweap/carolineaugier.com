<script setup lang="ts">
import { CASkeleton } from "@carolineaugier/ui";
</script>

<template>
  <section class="max-w-7xl mx-auto grid md:grid-cols-2 gap-16">
    <CASkeleton class="aspect-square w-full" />

    <div class="space-y-8">
      <CASkeleton class="h-10 w-3/4" />

      <CASkeleton class="h-8 w-1/4 ml-auto" />

      <CASkeleton class="h-6 w-1/2" />

      <CASkeleton class="h-32 w-full" />

      <CASkeleton class="h-12 w-full" />
    </div>
  </section>
</template>
