import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { PRODUCT } from "@carolineaugier/testing";

import CAProductDetailsPrice from "./CAProductDetailsPrice.vue";

const variant = PRODUCT.variants.edges[0].node;

const meta = {
  component: CAProductDetailsPrice,
  title: "CAProductDetailsPrice",
  args: {
    variant,
  },
} satisfies Meta<typeof CAProductDetailsPrice>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Discounted = {
  args: {
    variant: {
      ...variant,
      compareAtPrice: {
        amount: String(Number(variant.price.amount) * 1.25),
        currencyCode: variant.price.currencyCode,
      },
    },
  },
} satisfies Story;
