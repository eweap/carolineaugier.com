import type { Meta, StoryObj } from "@storybook/vue3-vite";

import CAPagination from "./CAPagination.vue";

const meta = {
  component: CAPagination,
  title: "CAPagination",
  args: {
    page: 1,
    total: 120,
    itemsPerPage: 12,
    pageSizeOptions: [12, 24, 48],
  },
} satisfies Meta<typeof CAPagination>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const FewPages = {
  args: { total: 36 },
} satisfies Story;

export const MiddlePage = {
  args: { page: 5 },
} satisfies Story;

export const SinglePage = {
  args: { total: 10 },
} satisfies Story;
