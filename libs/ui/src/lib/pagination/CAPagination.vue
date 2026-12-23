<script setup lang="ts">
import { computed } from "vue";
import ChevronsLeftIcon from "~icons/material-symbols/keyboard-double-arrow-left";
import ChevronsRightIcon from "~icons/material-symbols/keyboard-double-arrow-right";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationNext,
  PaginationPrevious,
} from "../shadcn/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../shadcn/select";

const props = withDefaults(
  defineProps<{
    total: number;
    pageSizeOptions?: number[];
  }>(),
  {
    pageSizeOptions: () => [12, 24, 48],
  },
);

const page = defineModel<number>("page", { default: 1 });
const itemsPerPage = defineModel<number>("itemsPerPage", { default: 12 });

const VISIBLE_PAGES = 3;

// Shows at most 3 consecutive pages, with an ellipsis on the side(s) hiding other pages
const items = computed(() => {
  const pageCount = Math.ceil(props.total / itemsPerPage.value);
  const first = Math.max(
    1,
    Math.min(page.value - 1, pageCount - VISIBLE_PAGES + 1),
  );
  const last = Math.min(pageCount, first + VISIBLE_PAGES - 1);

  return [
    ...(first > 1 ? [{ type: "ellipsis" as const }] : []),
    ...Array.from({ length: last - first + 1 }, (_, index) => ({
      type: "page" as const,
      value: first + index,
    })),
    ...(last < pageCount ? [{ type: "ellipsis" as const }] : []),
  ];
});

function updateItemsPerPage(value: unknown) {
  itemsPerPage.value = Number(value);
}
</script>

<template>
  <div
    v-if="props.total > Math.min(...props.pageSizeOptions)"
    class="flex flex-wrap items-center justify-between gap-4"
  >
    <div class="flex items-center gap-2">
      <label
        id="ca-pagination-page-size-label"
        class="font-sans text-sm"
        for="ca-pagination-page-size"
        >Par page</label
      >

      <Select
        :model-value="String(itemsPerPage)"
        @update:model-value="updateItemsPerPage"
      >
        <SelectTrigger
          id="ca-pagination-page-size"
          aria-labelledby="ca-pagination-page-size-label"
        >
          <SelectValue />
        </SelectTrigger>

        <SelectContent>
          <SelectItem
            v-for="option in props.pageSizeOptions"
            :key="option"
            :value="String(option)"
          >
            {{ option }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <Pagination
      v-if="props.total > itemsPerPage"
      v-model:page="page"
      class="mx-0 w-auto"
      :total="props.total"
      :items-per-page="itemsPerPage"
    >
      <PaginationContent>
        <PaginationFirst
          size="icon"
          aria-label="Première page"
        >
          <ChevronsLeftIcon />
        </PaginationFirst>

        <PaginationPrevious />

        <template
          v-for="(item, index) in items"
          :key="index"
        >
          <PaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :is-active="item.value === page"
          >
            {{ item.value }}
          </PaginationItem>

          <PaginationEllipsis v-else />
        </template>

        <PaginationNext />

        <PaginationLast
          size="icon"
          aria-label="Dernière page"
        >
          <ChevronsRightIcon />
        </PaginationLast>
      </PaginationContent>
    </Pagination>
  </div>
</template>
