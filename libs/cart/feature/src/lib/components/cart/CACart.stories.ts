import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { CART, createCartMock } from "@carolineaugier/testing";

import { withCartStore } from "../../../../.storybook/cart-mocks";
import CACart from "./CACart.vue";

const meta = {
  component: CACart,
  title: "CACart",
  args: { cart: CART },
  parameters: { layout: "padded" },
  decorators: [withCartStore],
} satisfies Meta<typeof CACart>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Empty = {
  args: {
    cart: createCartMock({ totalQuantity: 0, lines: { nodes: [] } }),
  },
} satisfies Story;

export const WithDiscount = {
  args: {
    cart: createCartMock({
      discountCodes: [{ code: "BIENVENUE", applicable: true }],
      cost: {
        subtotalAmount: { amount: "40.0", currencyCode: "EUR" },
        totalAmount: { amount: "36.0", currencyCode: "EUR" },
      },
    } as never),
  },
} satisfies Story;

export const CheckoutPending = {
  parameters: { cart: { isCheckoutPending: true } },
} satisfies Story;
