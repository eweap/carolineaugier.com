import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { COLLECTION } from "@carolineaugier/testing";

import CACollectionsShowcase from "./CACollectionsShowcase.vue";

const meta = {
  component: CACollectionsShowcase,
  title: "CACollectionsShowcase",
  args: {
    isLoading: false,
    collections: [COLLECTION, COLLECTION],
  },
} satisfies Meta<typeof CACollectionsShowcase>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Loading = {
  args: {
    isLoading: true,
  },
} satisfies Story;
