import { mount } from "@vue/test-utils";

import { PRODUCT } from "@carolineaugier/testing";

import CAProductImage from "./CAProductImage.vue";

describe("CAProductImage", () => {
  it("renders the featured image url", () => {
    const wrapper = mount(CAProductImage, { props: { product: PRODUCT } });

    expect(wrapper.find("img").attributes("src")).toBe(
      PRODUCT.featuredImage?.url,
    );
  });

  it("uses the featured image alt text when available", () => {
    const wrapper = mount(CAProductImage, { props: { product: PRODUCT } });

    expect(wrapper.find("img").attributes("alt")).toBe(
      PRODUCT.featuredImage?.altText,
    );
  });

  it("falls back to the product title as alt text", () => {
    const wrapper = mount(CAProductImage, {
      props: {
        product: {
          ...PRODUCT,
          featuredImage: {
            url: "https://example.com/image.jpg",
            altText: null,
          },
        },
      },
    });

    expect(wrapper.find("img").attributes("alt")).toBe(PRODUCT.title);
  });

  it("renders no image when the product has no featured image", () => {
    const wrapper = mount(CAProductImage, {
      props: {
        product: { ...PRODUCT, featuredImage: null },
      },
    });

    expect(wrapper.find("img").exists()).toBe(false);
  });
});
