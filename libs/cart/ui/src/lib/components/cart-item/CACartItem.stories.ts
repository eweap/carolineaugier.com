import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { PRODUCT } from "@carolineaugier/testing";

import CACartItem from "./CACartItem.vue";

const meta = {
  component: CACartItem,
  title: "CACartItem",
  args: {
    product: PRODUCT,
  },
} satisfies Meta<typeof CACartItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
