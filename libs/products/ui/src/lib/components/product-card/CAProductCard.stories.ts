import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { CurrencyCode } from "@carolineaugier/api-types";
import { PRODUCT } from "@carolineaugier/testing";

import CAProductCard from "./CAProductCard.vue";

const meta = {
  component: CAProductCard,
  title: "CAProductCard",
  args: {
    product: PRODUCT,
  },
} satisfies Meta<typeof CAProductCard>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

function withCompareAt(compareAtPrices: (string | null)[]) {
  return {
    ...PRODUCT,
    variants: {
      edges: PRODUCT.variants.edges.map(({ node }, index) => ({
        node: {
          ...node,
          compareAtPrice: compareAtPrices[index]
            ? { amount: compareAtPrices[index], currencyCode: CurrencyCode.Eur }
            : null,
        },
      })),
    },
  };
}

export const Discounted = {
  args: { product: withCompareAt(["12.5", "6.25"]) },
} satisfies Story;

export const PartiallyDiscounted = {
  args: { product: withCompareAt(["12.5", null]) },
} satisfies Story;
