<script setup lang="ts">
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../shadcn/breadcrumb";

export interface CABreadcrumbItem {
  label: string;
  to?: string;
}

defineProps<{
  items: CABreadcrumbItem[];
}>();
</script>

<template>
  <Breadcrumb class="font-sans">
    <BreadcrumbList>
      <template
        v-for="(item, index) in items"
        :key="index"
      >
        <BreadcrumbSeparator v-if="index > 0" />

        <BreadcrumbItem>
          <BreadcrumbPage v-if="index === items.length - 1 || !item.to">
            {{ item.label }}
          </BreadcrumbPage>

          <BreadcrumbLink
            v-else
            as-child
          >
            <RouterLink :to="item.to">
              {{ item.label }}
            </RouterLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
