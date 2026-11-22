import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { CART_ITEM } from "@carolineaugier/testing";

import CACartItem from "./CACartItem.vue";

const meta = {
  component: CACartItem,
  title: "CACartItem",
  args: {
    item: CART_ITEM,
  },
} satisfies Meta<typeof CACartItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
