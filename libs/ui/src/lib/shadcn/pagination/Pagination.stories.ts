import type { Meta, StoryObj } from "@storybook/vue3-vite";

import Pagination from "./Pagination.vue";
import PaginationContent from "./PaginationContent.vue";
import PaginationEllipsis from "./PaginationEllipsis.vue";
import PaginationItem from "./PaginationItem.vue";
import PaginationNext from "./PaginationNext.vue";
import PaginationPrevious from "./PaginationPrevious.vue";

const components = {
  ShadcnPagination: Pagination,
  ShadcnPaginationContent: PaginationContent,
  ShadcnPaginationEllipsis: PaginationEllipsis,
  ShadcnPaginationItem: PaginationItem,
  ShadcnPaginationNext: PaginationNext,
  ShadcnPaginationPrevious: PaginationPrevious,
};

const meta: Meta<typeof Pagination> = {
  component: Pagination,
  title: "Shadcn/Pagination",
  args: {
    total: 120,
    itemsPerPage: 12,
    siblingCount: 1,
    defaultPage: 1,
  },
  render: (args) => ({
    components,
    setup() {
      return { args };
    },
    template: /* html */ `
      <ShadcnPagination
        v-bind="args"
        v-slot="{ page }"
      >
        <ShadcnPaginationContent v-slot="{ items }">
          <ShadcnPaginationPrevious />
          <template
            v-for="(item, index) in items"
            :key="index"
          >
            <ShadcnPaginationItem
              v-if="item.type === 'page'"
              :value="item.value"
              :is-active="item.value === page"
            >
              {{ item.value }}
            </ShadcnPaginationItem>
            <ShadcnPaginationEllipsis v-else />
          </template>
          <ShadcnPaginationNext />
        </ShadcnPaginationContent>
      </ShadcnPagination>
    `,
  }),
};
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const FewPages = {
  args: { total: 36 },
} satisfies Story;

export const MiddlePage = {
  args: { defaultPage: 5 },
} satisfies Story;
