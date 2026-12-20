import { mount } from "@vue/test-utils";

import CAImage from "./CAImage.vue";

describe("CAImage", () => {
  it("renders properly", () => {
    const wrapper = mount(CAImage, {});
    expect(wrapper.exists()).toBe(true);
  });

  it("renders the image when a src is provided", () => {
    const wrapper = mount(CAImage, { props: { src: "image.jpg" } });

    expect(wrapper.find("img").exists()).toBe(true);
    expect(wrapper.find("svg").exists()).toBe(false);
  });

  it("renders a fallback icon when no src is provided", () => {
    const wrapper = mount(CAImage, {});

    expect(wrapper.find("img").exists()).toBe(false);
    expect(wrapper.find("svg").exists()).toBe(true);
  });

  it("applies the hover zoom by default", () => {
    const wrapper = mount(CAImage, { props: { src: "image.jpg" } });

    expect(wrapper.classes()).toContain("group");
    expect(wrapper.find("img").classes()).toContain("group-hover:scale-105");
  });

  it("removes the hover zoom when animate is false", () => {
    const wrapper = mount(CAImage, {
      props: { src: "image.jpg", animate: false },
    });

    expect(wrapper.classes()).not.toContain("group");
    expect(wrapper.find("img").classes()).not.toContain(
      "group-hover:scale-105",
    );
  });
});
