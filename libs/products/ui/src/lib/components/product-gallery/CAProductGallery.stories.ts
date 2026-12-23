import type { Meta, StoryObj } from "@storybook/vue3-vite";

import { PRODUCT } from "@carolineaugier/testing";

import CAProductGallery from "./CAProductGallery.vue";

function createImages(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    url: `https://placehold.co/600x800?text=Photo+${index + 1}`,
    altText: `Photo ${index + 1}`,
  }));
}

function createGalleryProduct(imageCount: number) {
  const images = createImages(imageCount);

  return {
    ...PRODUCT,
    descriptionHtml: "",
    featuredImage: images[0] ?? null,
    images: { edges: images.map((node) => ({ node })) },
  };
}

const meta = {
  component: CAProductGallery,
  title: "CAProductGallery",
  args: { product: createGalleryProduct(6) },
  render: (args) => ({
    components: { CAProductGallery },
    setup: () => ({ args }),
    template: '<div class="w-96"><CAProductGallery v-bind="args" /></div>',
  }),
} satisfies Meta<typeof CAProductGallery>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const SingleImage = {
  args: { product: createGalleryProduct(1) },
} satisfies Story;

export const WithVariantImage = {
  args: {
    variantImage: {
      url: "https://placehold.co/600x800?text=Variante",
      altText: "Variante",
    },
  },
} satisfies Story;
