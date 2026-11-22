import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { PRODUCT } from "@carolineaugier/testing";

import CAProductImage from "./CAProductImage.vue";

const meta = {
  component: CAProductImage,
  title: "CAProductImage",
  args: {
    product: PRODUCT,
  },
  render: (args) => ({
    components: { CAProductImage },
    setup: () => ({ args }),
    template: '<div class="w-96"><CAProductImage v-bind="args" /></div>',
  }),
} satisfies Meta<typeof CAProductImage>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const WithoutFeaturedImage = {
  args: {
    product: {
      ...PRODUCT,
      featuredImage: null,
    },
  },
} satisfies Story;
