import { mount } from "@vue/test-utils";

import { PRODUCT } from "@carolineaugier/testing";

import CAProductGallery from "./CAProductGallery.vue";

// embla-carousel needs browser layout APIs (matchMedia, ResizeObserver) that jsdom lacks
vi.mock("embla-carousel-vue", async () => {
  const { ref } = await import("vue");
  return { default: () => [ref(null), ref(undefined)] };
});

const product = {
  ...PRODUCT,
  images: {
    edges: [
      { node: { url: "https://example.com/1.jpg", altText: "first" } },
      { node: { url: "https://example.com/2.jpg", altText: "second" } },
    ],
  },
};

describe("CAProductGallery", () => {
  it("displays the featured image by default", () => {
    const wrapper = mount(CAProductGallery, { props: { product } });

    expect(wrapper.find("img").attributes("src")).toBe(
      PRODUCT.featuredImage?.url,
    );
  });

  it("shows the variant image first and hides other variants' images", () => {
    const variantNode = (url: string) => ({
      ...PRODUCT.variants.edges[0].node,
      image: { url, altText: null },
    });
    const wrapper = mount(CAProductGallery, {
      props: {
        product: {
          ...product,
          variants: {
            edges: [
              { node: variantNode("https://example.com/1.jpg") },
              { node: variantNode("https://example.com/v2.jpg") },
            ],
          },
          images: {
            edges: [
              ...product.images.edges,
              { node: { url: "https://example.com/v2.jpg", altText: null } },
            ],
          },
        },
        variantImage: { url: "https://example.com/1.jpg", altText: null },
      },
    });

    const thumbs = wrapper.findAll("button[aria-label^='Afficher']");
    expect(thumbs).toHaveLength(2);
    expect(thumbs[0].find("img").attributes("src")).toBe(
      "https://example.com/1.jpg",
    );
    expect(thumbs[1].find("img").attributes("src")).toBe(
      "https://example.com/2.jpg",
    );
  });

  it("replaces the displayed image when a thumbnail is clicked", async () => {
    const wrapper = mount(CAProductGallery, { props: { product } });

    await wrapper
      .find('button[aria-label="Afficher l\'image 2"]')
      .trigger("click");

    expect(wrapper.find("img").attributes("src")).toBe(
      "https://example.com/2.jpg",
    );
  });
});
