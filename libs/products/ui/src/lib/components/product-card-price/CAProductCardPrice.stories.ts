import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { PRODUCT } from "@carolineaugier/testing";

import CAProductCardPrice from "./CAProductCardPrice.vue";

const meta = {
  component: CAProductCardPrice,
  title: "CAProductCardPrice",
  args: {
    product: PRODUCT,
  },
} satisfies Meta<typeof CAProductCardPrice>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
