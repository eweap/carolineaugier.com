<script setup lang="ts">
defineProps<{
  message?: string | null;
}>();
</script>

<template>
  <p
    v-if="message"
    class="font-sans text-sm text-destructive"
    role="alert"
  >
    {{ message }}
  </p>
</template>
