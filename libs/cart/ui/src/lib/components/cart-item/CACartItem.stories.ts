import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { CART_ITEM } from "@carolineaugier/testing";

import CACartItem from "./CACartItem.vue";

const meta = {
  component: CACartItem,
  title: "CACartItem",
  args: {
    item: CART_ITEM,
  },
  decorators: [
    () => ({ template: /* html */ `<div class="w-4xl"><story /></div>` }),
  ],
} satisfies Meta<typeof CACartItem>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithColor = {
  args: {
    item: {
      ...CART_ITEM,
      merchandise: {
        ...CART_ITEM.merchandise,
        selectedOptions: [{ name: "Couleur", value: "Rouge" }],
      },
    },
  },
} satisfies Story;

export const Discounted = {
  args: {
    item: {
      ...CART_ITEM,
      cost: {
        totalAmount: { ...CART_ITEM.cost.totalAmount, amount: "16.0" },
        compareAtAmountPerQuantity: {
          ...CART_ITEM.cost.totalAmount,
          amount: "10.0",
        },
      },
    },
  },
} satisfies Story;
