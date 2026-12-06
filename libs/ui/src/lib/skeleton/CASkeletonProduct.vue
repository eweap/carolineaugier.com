<script setup lang="ts">
import { Skeleton } from "../shadcn/skeleton";
</script>

<template>
  <div class="grid grid-rows-subgrid row-span-4 gap-4">
    <Skeleton class="aspect-square" />

    <div class="px-2 grid grid-rows-subgrid row-span-3 gap-4">
      <Skeleton class="h-6" />

      <Skeleton class="h-4 w-1/2" />

      <Skeleton class="h-6 w-1/4" />
    </div>
  </div>
</template>
