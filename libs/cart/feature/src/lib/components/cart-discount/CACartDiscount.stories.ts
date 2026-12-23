import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { CART, createCartMock } from "@carolineaugier/testing";

import { withCartStore } from "../../../../.storybook/cart-mocks";
import CACartDiscount from "./CACartDiscount.vue";

const meta = {
  component: CACartDiscount,
  title: "CACartDiscount",
  args: { cart: CART },
  decorators: [withCartStore],
} satisfies Meta<typeof CACartDiscount>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithAppliedCodes = {
  args: {
    cart: createCartMock({
      discountCodes: [
        { code: "BIENVENUE", applicable: true },
        { code: "ETE2026", applicable: true },
      ],
    }),
  },
} satisfies Story;
