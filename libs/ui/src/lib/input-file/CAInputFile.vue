<script setup lang="ts">
import { Input } from "../shadcn/input";

const emit = defineEmits<{ change: [files: FileList | null] }>();

function onChange(event: Event) {
  emit("change", (event.target as HTMLInputElement).files);
}
</script>

<template>
  <Input
    type="file"
    class="px-0 pr-4 py-0 file:mr-3 file:h-full file:bg-primary file:px-3 file:font-sans file:text-sm file:font-semibold file:text-primary-foreground file:uppercase file:hover:bg-primary/90"
    @change="onChange"
  />
</template>
